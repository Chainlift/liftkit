/*
 * Turns any drawing's SVG path into points the wave logo can ripple.
 *
 * Nothing here depends on which letter, or which path command, an edge comes from. Every edge (straight, curved, or the
 * one that closes a shape) first becomes the same thing, a cubic curve, and then one function cuts them all the same way.
 */

export type Point = { x: number; y: number; text: string }; // text is x, formatted once

/** A cubic curve: start, two control points, end, as x and y pairs. */
type Curve = [number, number, number, number, number, number, number, number];

// How many numbers each path command takes. Arcs (A) aren't here: convert them to curves when exporting the drawing.
const ARGUMENTS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, Z: 0 };

/** A straight edge as a curve, its control points a third of the way in from each end so even steps stay even. */
function line(x: number, y: number, endX: number, endY: number): Curve {
  const dx = (endX - x) / 3;
  const dy = (endY - y) / 3;
  return [x, y, x + dx, y + dy, endX - dx, endY - dy, endX, endY];
}

/** A path as curves only: one list per shape, each ending where it starts. */
function toCurves(path: string): Curve[][] {
  const shapes: Curve[][] = [];
  let shape: Curve[] = [];
  let [x, y, startX, startY] = [0, 0, 0, 0];
  // The last curve's control point, which S and T mirror to carry on smoothly, and the kind of curve it belongs to
  let [controlX, controlY, controlKind] = [0, 0, ""];

  // A fill closes every shape, whether or not the path says Z, so the closing edge is always an edge like the others
  const close = () => {
    if (shape.length === 0) return;
    if (x !== startX || y !== startY) shape.push(line(x, y, startX, startY));
    shapes.push(shape);
    shape = [];
  };

  for (const [, letter, args] of path.matchAll(/([a-df-z])([^a-df-z]*)/gi)) {
    const numbers = (args.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? []).map(Number);
    const relative = letter !== letter.toUpperCase();
    let command = letter.toUpperCase();
    const size = ARGUMENTS[command];
    if (size === undefined || (size === 0 ? numbers.length > 0 : numbers.length === 0 || numbers.length % size !== 0))
      throw new Error(`Wave logo: can't read "${letter}${args}" in the drawing's path`);

    if (command === "Z") {
      close();
      [x, y, controlKind] = [startX, startY, ""];
      continue;
    }

    // A command can be followed by several sets of numbers, which repeat it
    for (let i = 0; i < numbers.length; i += size) {
      const n = numbers
        .slice(i, i + size)
        .map((value, j) => (relative ? value + (command === "V" || (command !== "H" && j % 2) ? y : x) : value));
      const endX = command === "V" ? x : n[size - (command === "H" ? 1 : 2)];
      const endY = command === "H" ? y : n[size - 1];

      if (command === "M") {
        close();
        [startX, startY, controlKind] = [endX, endY, ""];
        command = "L"; // more numbers after a move are lines
      } else if (command === "C" || command === "S") {
        const mirrored = controlKind === "cubic" ? [2 * x - controlX, 2 * y - controlY] : [x, y];
        const [ax, ay, bx, by] = command === "C" ? n : [...mirrored, ...n];
        shape.push([x, y, ax, ay, bx, by, endX, endY]);
        [controlX, controlY, controlKind] = [bx, by, "cubic"];
      } else if (command === "Q" || command === "T") {
        const mirrored = controlKind === "quadratic" ? [2 * x - controlX, 2 * y - controlY] : [x, y];
        const [qx, qy] = command === "Q" ? n : mirrored;
        const toward = (from: number, to: number) => from + (2 / 3) * (to - from);
        shape.push([x, y, toward(x, qx), toward(y, qy), toward(endX, qx), toward(endY, qy), endX, endY]);
        [controlX, controlY, controlKind] = [qx, qy, "quadratic"];
      } else {
        shape.push(line(x, y, endX, endY));
        controlKind = "";
      }
      [x, y] = [endX, endY];
    }
  }
  close();
  return shapes;
}

/** Points along a curve, about `step` apart at most. Its start is left out: it's the end of the edge before. */
function cut([x0, y0, x1, y1, x2, y2, x3, y3]: Curve, step: number): Point[] {
  const length = Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2);
  const pieces = Math.max(1, Math.ceil(length / step));
  return Array.from({ length: pieces }, (_, i) => {
    const t = (i + 1) / pieces;
    const u = 1 - t;
    const at = (a: number, b: number, c: number, d: number) =>
      u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
    return point(at(x0, x1, x2, x3), at(y0, y1, y2, y3));
  });
}

const point = (x: number, y: number): Point => ({ x, y, text: x.toFixed(1) });

/**
 * A drawing's outline, cut into short straight pieces `step` long at most: one list of points per shape. Every edge needs
 * the cuts, straight ones too, or the ripples couldn't bend it.
 */
export function outline(path: string, step: number): Point[][] {
  return toCurves(path).map((shape) => [
    point(shape[0][0], shape[0][1]),
    ...shape.flatMap((curve) => cut(curve, step)),
  ]);
}
