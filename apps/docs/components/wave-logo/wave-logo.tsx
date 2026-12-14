"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { LIFTKIT_LOGO } from "@/components/liftkit-logo";
import "./wave-logo.css";

/*
 * Docs-only, not a LiftKit component: the home hero's big LiftKit lockup, filled with a three-striped flag waving in the
 * breeze. The logo's outline is a clip path, so the flag only shows inside the letters; the letters themselves hold
 * still while the cloth ripples behind them.
 *
 * Sizes are in the logo's own units (its viewBox is about 1080 wide and 149 tall). The flag is pinned at its left edge,
 * like it's on a pole, and swings more the further it is from it. Ripples travel toward the free end. Each one is
 * shaded darker on the side that tips away from the light, which is what makes the cloth look folded.
 *
 * The cloth moves as one: the stripes' edges, and the letters' outlines too, are moved up and down by the same swing,
 * so the letters ripple with the shading instead of sitting still on it.
 */

const STRIPES = ["primary", "secondary", "tertiary"]; // top to bottom
const SHADE_COLOR = "scrim"; // the folds darken with this token's color, at partial opacity

const REACH = 16; // how far the cloth swings up and down at the free end
const OVERTONE = 0.35; // size of the second, faster ripple, relative to the first
const CYCLES = 2.2; // ripples across the flag's length
const SECONDS_PER_RIPPLE = 3.6; // how long a ripple takes to travel one of its own lengths
const MAX_SHADE = 0.3;
const STEEPEST = 0.2; // the slope that gets the full shade: about the steepest the cloth gets at the free end

const [LEFT, , WIDTH, HEIGHT] = LIFTKIT_LOGO.viewBox.split(" ").map(Number);
// Room above and below the logo for the ripples (the most the cloth can swing, plus a little), or the viewBox would clip them
const MARGIN = Math.ceil(REACH * (1 + OVERTONE)) + 2;
const BOTTOM = HEIGHT + 60; // the cloth hangs past the logo, so its swing never uncovers a letter
const POINTS = 90; // along the flag, for each wavy edge
const SHADE_STOPS = 100; // color stops along the one gradient that carries the shading
const OUTLINE_STEP = 4; // the letters' outlines are cut into pieces about this long, so their edges can follow the ripples

/** How far the cloth is moved up (negative) or down at x, `seconds` into the breeze. */
function swing(x: number, seconds: number): number {
  const along = (x - LEFT) / WIDTH;
  const pinned = 0.12 + 0.88 * along; // nearly still at the pole
  const phase = 2 * Math.PI * (CYCLES * along - seconds / SECONDS_PER_RIPPLE);
  // A second, faster ripple riding on the first keeps it from looking like a plain sine
  return REACH * pinned * (Math.sin(phase) + OVERTONE * Math.sin(1.7 * phase + 1));
}

/** How steeply the cloth tilts at x, as rise over run. */
function slope(x: number, seconds: number): number {
  return swing(x + 0.5, seconds) - swing(x - 0.5, seconds);
}

/** A stripe starting at `top` and running to the bottom, its top edge following the cloth. */
function stripePath(top: number, seconds: number): string {
  const points: string[] = [];
  for (let i = 0; i <= POINTS; i++) {
    const x = LEFT + (i / POINTS) * WIDTH;
    points.push(`${x.toFixed(1)} ${(top + swing(x, seconds)).toFixed(2)}`);
  }
  return `M${points.join("L")}V${BOTTOM}H${LEFT}Z`;
}

/** How dark the shading is at stop `i`: only where the cloth tips away, and more the steeper it is. */
function shade(i: number, seconds: number): number {
  const x = LEFT + (i / (SHADE_STOPS - 1)) * WIDTH;
  return Math.min(1, Math.max(0, -slope(x, seconds) / STEEPEST)) * MAX_SHADE;
}

type Point = { x: number; y: number; text: string }; // text is x, formatted once

/**
 * The logo's outline (M, L, C and Z commands only), cut into short straight pieces: one list of points per letter. Long
 * straight edges and curves both need the cuts, or the ripples couldn't bend them.
 */
function outline(path: string): Point[][] {
  const shapes: Point[][] = [];
  let current: Point[] = [];
  const add = (x: number, y: number) => current.push({ x, y, text: x.toFixed(1) });
  for (const [, command, args] of path.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const n = (args.match(/-?[\d.]+/g) ?? []).map(Number);
    const last = current[current.length - 1];
    if (command === "M") {
      current = [];
      shapes.push(current);
      add(n[0], n[1]);
    } else if (command === "L") {
      const pieces = Math.max(1, Math.ceil(Math.hypot(n[0] - last.x, n[1] - last.y) / OUTLINE_STEP));
      for (let i = 1; i <= pieces; i++) add(last.x + ((n[0] - last.x) * i) / pieces, last.y + ((n[1] - last.y) * i) / pieces);
    } else if (command === "C") {
      const length = Math.hypot(n[0] - last.x, n[1] - last.y) + Math.hypot(n[2] - n[0], n[3] - n[1]) + Math.hypot(n[4] - n[2], n[5] - n[3]);
      const pieces = Math.max(1, Math.ceil(length / OUTLINE_STEP));
      for (let i = 1; i <= pieces; i++) {
        const t = i / pieces;
        const u = 1 - t;
        const at = (a: number, b: number, c: number, d: number) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
        add(at(last.x, n[0], n[2], n[4]), at(last.y, n[1], n[3], n[5]));
      }
    }
  }
  return shapes;
}

const OUTLINE = outline(LIFTKIT_LOGO.path);

/** The logo's outline with the cloth's swing applied: the same shapes, rippling. */
function logoPath(seconds: number): string {
  return OUTLINE.map((shape) => `M${shape.map((p) => `${p.text} ${(p.y + swing(p.x, seconds)).toFixed(1)}`).join("L")}Z`).join("");
}

const STRIPE_HEIGHT = HEIGHT / STRIPES.length;

export function WaveLogo({ className, ...props }: ComponentProps<"svg">) {
  const secondPathRef = useRef<SVGPathElement>(null);
  const thirdPathRef = useRef<SVGPathElement>(null);
  const clipRef = useRef<SVGPathElement>(null);
  const shadeRef = useRef<SVGLinearGradientElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const second = secondPathRef.current;
    const third = thirdPathRef.current;
    const clip = clipRef.current;
    const shades = shadeRef.current;
    if (!svg || !second || !third || !clip || !shades) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = true;

    const draw = (time: number) => {
      const seconds = time / 1000;
      second.setAttribute("d", stripePath(STRIPE_HEIGHT, seconds));
      third.setAttribute("d", stripePath(STRIPE_HEIGHT * 2, seconds));
      clip.setAttribute("d", logoPath(seconds));
      for (let i = 0; i < SHADE_STOPS; i++) shades.children[i].setAttribute("stop-opacity", shade(i, seconds).toFixed(3));
      frame = requestAnimationFrame(draw);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (visible && !reducedMotion.matches) frame = requestAnimationFrame(draw);
    };

    // Stop drawing while the hero is scrolled out of view
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(svg);
    reducedMotion.addEventListener("change", update);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reducedMotion.removeEventListener("change", update);
    };
  }, []);

  return (
    <svg ref={svgRef} viewBox={`${LEFT} ${-MARGIN} ${WIDTH} ${HEIGHT + 2 * MARGIN}`} role="img" aria-label="LiftKit" className={className ? `wave-logo ${className}` : "wave-logo"} {...props}>
      <defs>
        <clipPath id="wave-logo-clip">
          <path ref={clipRef} clipRule="evenodd" d={logoPath(0)} />
        </clipPath>
        {/* One gradient across the flag, rather than slices: slices leave seams where they meet */}
        <linearGradient ref={shadeRef} id="wave-logo-shade">
          {Array.from({ length: SHADE_STOPS }, (_, i) => (
            <stop
              key={i}
              offset={i / (SHADE_STOPS - 1)}
              style={{ stopColor: `var(--lk-${SHADE_COLOR})` }}
              stopOpacity={shade(i, 0).toFixed(3)}
            />
          ))}
        </linearGradient>
      </defs>
      <g clipPath="url(#wave-logo-clip)">
        {/* The top stripe is the backdrop; the others are laid over it, each with a wavy top edge */}
        <rect x={LEFT} y={-60} width={WIDTH} height={HEIGHT + 120} style={{ fill: `var(--lk-${STRIPES[0]})` }} />
        <path ref={secondPathRef} d={stripePath(STRIPE_HEIGHT, 0)} style={{ fill: `var(--lk-${STRIPES[1]})` }} />
        <path ref={thirdPathRef} d={stripePath(STRIPE_HEIGHT * 2, 0)} style={{ fill: `var(--lk-${STRIPES[2]})` }} />
        <rect x={LEFT} y={-60} width={WIDTH} height={HEIGHT + 120} fill="url(#wave-logo-shade)" />
      </g>
    </svg>
  );
}
