"use client";

import {
  useEffect,
  useRef,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { LIFTKIT_LOGO, LIFTKIT_MARK } from "@/components/liftkit-logo";
import "./wave-logo.css";

/*
 * Docs-only, not a LiftKit component: the home hero's big LiftKit logo, filled with a slowly shifting mesh gradient (or a
 * flag's stripes) and rippling like cloth in a breeze. The logo's outline is a clip path, so the fill only shows inside
 * the letters; the outline itself ripples with the cloth.
 *
 * There are two drawings to choose from: the wide lockup, and the square mark that stands in for it where the page is too
 * narrow (wave-logo.css swaps them at 992px; the page renders both). Everything is tuned on the lockup, in its own units
 * (about 977 wide and 151 tall), and scaled to fit the other drawing's ink.
 *
 * The flag is pinned at its left edge, like it's on a pole, and swings more the further it is from it. Ripples travel
 * toward the free end. Each one is shaded darker on the side that tips away from the light, which is what makes the cloth
 * look folded.
 *
 * The cloth moves as one: the stripes' edges, and the letters' outlines too, are moved up and down by the same swing,
 * so the letters ripple with the shading instead of sitting still on it.
 */

// The cloth's stripes, top to bottom: two big ones. They scroll down the flag and wrap around, so each takes a turn at
// every height.
//
// Neighbors must always contrast, in light and dark mode and in any theme, without muddying the colors (mixing in grey
// or black would). A color role and its container are the pair that does it: the role is mid-tone (40) in light mode
// and pale (80) in dark, while the container is pale (90) in light mode and deep (30) in dark, so they are always about
// 50 tone steps apart and both stay fully saturated. So keep the stripes alternating between a role and a container
// (and the list an even length, or the two ends would meet as the same kind when it wraps).
const PALETTE = ["primarycontainer", "tertiarycontainer"];
const stripeColor = (index: number) => `var(--lk-${PALETTE[index]})`;
const SECONDS_PER_STRIPE = 6; // how long the stripes take to scroll down by one stripe height
const SHADE_COLOR = "scrim"; // the folds darken with this token's color, at partial opacity

const REACH = 20; // how far the cloth swings up and down at the free end
const OVERTONE = 0.35; // size of the second, faster ripple, relative to the first
const CYCLES = 2.2; // ripples across the flag's length
const SECONDS_PER_RIPPLE = 3.6; // how long a ripple takes to travel one of its own lengths
const MAX_SHADE = 0.15; // light: the folds only tint the colors; a heavy black would turn them muddy
const STEEPEST = 0.2; // the slope that gets the full shade: about the steepest the cloth gets at the free end

const POINTS = 90; // along the flag, for each wavy edge
const SHADE_STOPS = 100; // color stops along the one gradient that carries the shading
const OUTLINE_STEP = 4; // the letters' outlines are cut into pieces about this long, so their edges can follow the ripples

// The mesh: soft blobs of color, each a radial gradient that fades to nothing at its edge, laid over a base color and
// drifting slowly (wave-logo.css), so the colors melt into each other like a mesh gradient. Sizes and moves are in the
// lockup's units. Role colors only, so the mesh stays vivid and stays clear of the page in any theme.
const MESH_BASE = "primary";
type Blob = {
  color: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  /** How far it wanders from where it starts, across and down */
  dx: number;
  dy: number;
  /** How much it swells or shrinks over the wander */
  grow: number;
  seconds: number;
  /** Negative, so the blobs start part way round their loops and don't all begin together */
  delay: number;
};
const BLOBS: Blob[] = [
  {
    color: "secondary",
    cx: 250,
    cy: 50,
    rx: 300,
    ry: 110,
    dx: 260,
    dy: 30,
    grow: 1.25,
    seconds: 31,
    delay: -6,
  },
  {
    color: "tertiary",
    cx: 80,
    cy: 130,
    rx: 260,
    ry: 100,
    dx: 200,
    dy: -50,
    grow: 1.1,
    seconds: 27,
    delay: -14,
  },
  {
    color: "primary",
    cx: 700,
    cy: 30,
    rx: 340,
    ry: 120,
    dx: -280,
    dy: 40,
    grow: 1.2,
    seconds: 35,
    delay: -20,
  },
  {
    color: "secondary",
    cx: 560,
    cy: 140,
    rx: 320,
    ry: 100,
    dx: 300,
    dy: -40,
    grow: 0.85,
    seconds: 29,
    delay: -3,
  },
  {
    color: "tertiary",
    cx: 900,
    cy: 110,
    rx: 200,
    ry: 80,
    dx: -420,
    dy: -30,
    grow: 1.3,
    seconds: 38,
    delay: -25,
  },
];

type Point = { x: number; y: number; text: string }; // text is x, formatted once
type Drawing = { viewBox: string; path: string };

/**
 * A drawing's outline (M, L, C and Z commands only), cut into short straight pieces, `step` long at most: one list of
 * points per shape. Long straight edges and curves both need the cuts, or the ripples couldn't bend them.
 */
function outline(path: string, step: number): Point[][] {
  const shapes: Point[][] = [];
  let current: Point[] = [];
  const add = (x: number, y: number) =>
    current.push({ x, y, text: x.toFixed(1) });
  for (const [, command, args] of path.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const n = (args.match(/-?[\d.]+/g) ?? []).map(Number);
    const last = current[current.length - 1];
    if (command === "M") {
      current = [];
      shapes.push(current);
      add(n[0], n[1]);
    } else if (command === "L") {
      const pieces = Math.max(
        1,
        Math.ceil(Math.hypot(n[0] - last.x, n[1] - last.y) / step),
      );
      for (let i = 1; i <= pieces; i++)
        add(
          last.x + ((n[0] - last.x) * i) / pieces,
          last.y + ((n[1] - last.y) * i) / pieces,
        );
    } else if (command === "C") {
      const length =
        Math.hypot(n[0] - last.x, n[1] - last.y) +
        Math.hypot(n[2] - n[0], n[3] - n[1]) +
        Math.hypot(n[4] - n[2], n[5] - n[3]);
      const pieces = Math.max(1, Math.ceil(length / step));
      for (let i = 1; i <= pieces; i++) {
        const t = i / pieces;
        const u = 1 - t;
        const at = (a: number, b: number, c: number, d: number) =>
          u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
        add(at(last.x, n[0], n[2], n[4]), at(last.y, n[1], n[3], n[5]));
      }
    }
  }
  return shapes;
}

/** The box around a drawing's ink: where its shapes actually are, inside whatever padding the artwork has. */
function inkBox(shapes: Point[][]) {
  const points = shapes.flat();
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  return {
    left,
    top,
    width: Math.max(...xs) - left,
    height: Math.max(...ys) - top,
  };
}

// The lockup's ink is what everything is tuned against; the other drawing's numbers are scaled by how its ink compares
const REFERENCE = inkBox(outline(LIFTKIT_LOGO.path, OUTLINE_STEP));

/**
 * Everything that depends on the drawing: its outline, the ripples scaled to fit it, and the geometry for the fill. The
 * cloth is laid out across the drawing's ink, so a drawing with padding around it still has its pole at its left edge.
 */
function createArt(drawing: Drawing) {
  const [boxX, boxY, boxWidth, boxHeight] = drawing.viewBox
    .split(" ")
    .map(Number);
  // How much bigger this drawing's ink is than the lockup's, across and down (cutting it up doesn't change its box)
  const measured = inkBox(outline(drawing.path, OUTLINE_STEP));
  const scaleX = measured.width / REFERENCE.width;
  const scaleY = measured.height / REFERENCE.height;
  const shapes = outline(drawing.path, OUTLINE_STEP * scaleY);
  const ink = inkBox(shapes);
  // The ripples run along the width, so how steep they are depends on the swing against the width, not the height: scale
  // the swing with the width, or a drawing taller than the lockup (the square mark) would get steeper, folded-over ripples
  const reach = REACH * scaleX;
  const pad = 60 * scaleY; // the fill hangs past the ink, so the cloth's swing never uncovers a letter

  // Room for the ripples above and below the ink (the most the cloth can swing, plus a little). The artwork's own padding
  // counts, so a drawing with plenty of it needs no extra room in its viewBox, which also keeps its layout box unchanged.
  const swingMost = reach * (1 + OVERTONE) + 2;
  const marginTop = Math.max(0, Math.ceil(swingMost - (ink.top - boxY)));
  const marginBottom = Math.max(
    0,
    Math.ceil(swingMost - (boxY + boxHeight - (ink.top + ink.height))),
  );

  /** How far the cloth is moved up (negative) or down at x, `seconds` into the breeze. */
  function swing(x: number, seconds: number): number {
    const along = (x - ink.left) / ink.width;
    const pinned = 0.12 + 0.88 * along; // nearly still at the pole
    const phase = 2 * Math.PI * (CYCLES * along - seconds / SECONDS_PER_RIPPLE);
    // A second, faster ripple riding on the first keeps it from looking like a plain sine
    return (
      reach * pinned * (Math.sin(phase) + OVERTONE * Math.sin(1.7 * phase + 1))
    );
  }

  /** How steeply the cloth tilts at x, as rise over run. */
  function slope(x: number, seconds: number): number {
    return swing(x + 0.5, seconds) - swing(x - 0.5, seconds);
  }

  const stripeHeight = ink.height / PALETTE.length;

  return {
    viewBox: `${boxX} ${boxY - marginTop} ${boxWidth} ${boxHeight + marginTop + marginBottom}`,
    ink,
    pad,

    /** A stripe starting at `top` and running to the bottom, its top edge following the cloth. */
    stripePath(top: number, seconds: number): string {
      const points: string[] = [];
      for (let i = 0; i <= POINTS; i++) {
        const x = ink.left + (i / POINTS) * ink.width;
        points.push(`${x.toFixed(1)} ${(top + swing(x, seconds)).toFixed(2)}`);
      }
      return `M${points.join("L")}V${ink.top + ink.height + pad}H${ink.left}Z`;
    },

    /** How dark the shading is at stop `i`: only where the cloth tips away, and more the steeper it is. */
    shade(i: number, seconds: number): number {
      const x = ink.left + (i / (SHADE_STOPS - 1)) * ink.width;
      return (
        Math.min(1, Math.max(0, -slope(x, seconds) / STEEPEST)) * MAX_SHADE
      );
    },

    /** The drawing's outline with the cloth's swing applied: the same shapes, rippling. */
    logoPath(seconds: number): string {
      return shapes
        .map(
          (shape) =>
            `M${shape.map((p) => `${p.text} ${(p.y + swing(p.x, seconds)).toFixed(1)}`).join("L")}Z`,
        )
        .join("");
    },

    /** The mesh's blobs, moved and sized to sit on this drawing's ink as they sit on the lockup's. */
    blobs: BLOBS.map((blob) => ({
      ...blob,
      cx: ink.left + blob.cx * scaleX,
      cy: ink.top + blob.cy * scaleY,
      rx: blob.rx * scaleX,
      ry: blob.ry * scaleY,
      dx: blob.dx * scaleX,
      dy: blob.dy * scaleY,
    })),

    stripeHeight,

    /** The stripes `seconds` in: where the scroll has got to, and which palette color each stripe wears. */
    scroll(seconds: number) {
      const stripes = seconds / SECONDS_PER_STRIPE;
      const whole = Math.floor(stripes);
      // Stripe j (-1 is the one entering at the top) keeps its color as it moves down; when a whole stripe has passed,
      // every stripe takes its neighbour's place, so the numbering shifts with it and nothing jumps
      const color = (j: number) =>
        stripeColor(
          (((j - whole) % PALETTE.length) + PALETTE.length) % PALETTE.length,
        );
      return { offset: (stripes - whole) * stripeHeight, color };
    },
  };
}

const ARTS = {
  /** The lockup: LIFTKIT with its mark */
  wide: createArt(LIFTKIT_LOGO),
  /** The mark on its own, in a square */
  square: createArt(LIFTKIT_MARK),
};

export function WaveLogo({
  className,
  variant = "mesh",
  drawing = "wide",
  ...props
}: ComponentProps<"svg"> & {
  /** What fills the letters: a slowly shifting mesh gradient, or scrolling flag stripes. @default "mesh" */
  variant?: "mesh" | "stripes";
  /** The drawing: the wide lockup, or the square mark. The page shows the wide one above 992px and the square one below. @default "wide" */
  drawing?: "wide" | "square";
}) {
  const art = ARTS[drawing];
  const id = `wave-logo-${drawing}`; // each drawing has its own gradients and clip, since the page can hold both
  const backdropRef = useRef<SVGRectElement>(null);
  const stripesRef = useRef<SVGGElement>(null);
  const clipRef = useRef<SVGPathElement>(null);
  const shadeRef = useRef<SVGLinearGradientElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const backdrop = backdropRef.current;
    const stripes = stripesRef.current;
    const clip = clipRef.current;
    const shades = shadeRef.current;
    if (!svg || !clip || !shades) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = true;

    const draw = (time: number) => {
      const seconds = time / 1000;
      if (backdrop && stripes) {
        const { offset, color } = art.scroll(seconds);
        backdrop.style.fill = color(-1);
        for (let j = 0; j < PALETTE.length; j++) {
          const stripe = stripes.children[j] as SVGPathElement;
          stripe.setAttribute(
            "d",
            art.stripePath(
              art.ink.top + j * art.stripeHeight + offset,
              seconds,
            ),
          );
          stripe.style.fill = color(j);
        }
      }
      clip.setAttribute("d", art.logoPath(seconds));
      for (let i = 0; i < SHADE_STOPS; i++)
        shades.children[i].setAttribute(
          "stop-opacity",
          art.shade(i, seconds).toFixed(3),
        );
      frame = requestAnimationFrame(draw);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (visible && !reducedMotion.matches)
        frame = requestAnimationFrame(draw);
    };

    // Stop drawing while the hero is scrolled out of view, or this drawing is hidden (display: none never intersects)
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
  }, [art]);

  const { ink, pad } = art;
  const [boxX, , boxWidth] = art.viewBox.split(" ").map(Number);
  const fillTop = ink.top - pad;
  const fillHeight = ink.height + 2 * pad;

  return (
    <svg
      ref={svgRef}
      viewBox={art.viewBox}
      role="img"
      aria-label="LiftKit"
      className={className ? `wave-logo ${className}` : "wave-logo"}
      data-drawing={drawing}
      {...props}
    >
      <defs>
        <clipPath id={`${id}-clip`}>
          <path ref={clipRef} clipRule="evenodd" d={art.logoPath(0)} />
        </clipPath>
        {/* One gradient across the flag, rather than slices: slices leave seams where they meet */}
        <linearGradient ref={shadeRef} id={`${id}-shade`}>
          {Array.from({ length: SHADE_STOPS }, (_, i) => (
            <stop
              key={i}
              offset={i / (SHADE_STOPS - 1)}
              style={{ stopColor: `var(--lk-${SHADE_COLOR})` }}
              stopOpacity={art.shade(i, 0).toFixed(3)}
            />
          ))}
        </linearGradient>
        {art.blobs.map((blob, i) => (
          <radialGradient key={i} id={`${id}-blob-${i}`}>
            <stop offset="0" style={{ stopColor: `var(--lk-${blob.color})` }} />
            <stop
              offset="0.55"
              style={{ stopColor: `var(--lk-${blob.color})` }}
              stopOpacity="0.55"
            />
            <stop
              offset="1"
              style={{ stopColor: `var(--lk-${blob.color})` }}
              stopOpacity="0"
            />
          </radialGradient>
        ))}
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        {variant === "mesh" ? (
          <>
            <rect
              x={boxX}
              y={fillTop}
              width={boxWidth}
              height={fillHeight}
              style={{ fill: `var(--lk-${MESH_BASE})` }}
            />
            {art.blobs.map((blob, i) => (
              <ellipse
                key={i}
                className="wave-logo-blob"
                cx={blob.cx}
                cy={blob.cy}
                rx={blob.rx}
                ry={blob.ry}
                fill={`url(#${id}-blob-${i})`}
                style={
                  {
                    "--dx": blob.dx,
                    "--dy": blob.dy,
                    "--grow": blob.grow,
                    animationDuration: `${blob.seconds}s`,
                    animationDelay: `${blob.delay}s`,
                  } as CSSProperties
                }
              />
            ))}
          </>
        ) : (
          <>
            {/* The stripe entering at the top is the backdrop; the rest are laid over it, each with a wavy top edge */}
            <rect
              ref={backdropRef}
              x={boxX}
              y={fillTop}
              width={boxWidth}
              height={fillHeight}
              style={{ fill: art.scroll(0).color(-1) }}
            />
            <g ref={stripesRef}>
              {PALETTE.map((_, j) => (
                <path
                  key={j}
                  d={art.stripePath(ink.top + j * art.stripeHeight, 0)}
                  style={{ fill: art.scroll(0).color(j) }}
                />
              ))}
            </g>
          </>
        )}
        <rect
          x={ink.left}
          y={fillTop}
          width={ink.width}
          height={fillHeight}
          fill={`url(#${id}-shade)`}
        />
      </g>
    </svg>
  );
}
