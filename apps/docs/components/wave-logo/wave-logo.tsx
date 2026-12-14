"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { LIFTKIT_LOGO } from "@/components/liftkit-logo";

/*
 * Docs-only, not a LiftKit component: the home hero's big LiftKit lockup, filled with a three-striped flag waving in the
 * breeze. The logo's outline is a clip path, so the flag only shows inside the letters; the letters themselves hold
 * still while the cloth ripples behind them.
 *
 * Sizes are in the logo's own units (its viewBox is about 1080 wide and 149 tall). The flag is pinned at its left edge,
 * like it's on a pole, and swings more the further it is from it. Ripples travel toward the free end. Each one is
 * shaded darker on the side that tips away from the light, which is what makes the cloth look folded.
 */

const STRIPES = ["primary", "secondary", "tertiary"]; // top to bottom
const SHADE_COLOR = "scrim"; // the folds darken with this token's color, at partial opacity

const REACH = 16; // how far the cloth swings up and down at the free end
const CYCLES = 2.2; // ripples across the flag's length
const SECONDS_PER_RIPPLE = 3.6; // how long a ripple takes to travel one of its own lengths
const MAX_SHADE = 0.3;
const STEEPEST = 0.2; // the slope that gets the full shade: about the steepest the cloth gets at the free end

const [LEFT, , WIDTH, HEIGHT] = LIFTKIT_LOGO.viewBox.split(" ").map(Number);
const RIGHT = LEFT + WIDTH;
const BOTTOM = HEIGHT + 60; // the cloth hangs past the logo, so its swing never uncovers a letter
const POINTS = 90; // along the flag, for each wavy edge
const SHADE_STRIPS = 70; // vertical slices that carry the shading

/** How far the cloth is moved up (negative) or down at x, `seconds` into the breeze. */
function swing(x: number, seconds: number): number {
  const along = (x - LEFT) / WIDTH;
  const pinned = 0.12 + 0.88 * along; // nearly still at the pole
  const phase = 2 * Math.PI * (CYCLES * along - seconds / SECONDS_PER_RIPPLE);
  // A second, faster ripple riding on the first keeps it from looking like a plain sine
  return REACH * pinned * (Math.sin(phase) + 0.35 * Math.sin(1.7 * phase + 1));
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

/** How dark the shading is on slice `i`: only where the cloth tips away, and more the steeper it is. */
function shade(i: number, seconds: number): number {
  const x = LEFT + ((i + 0.5) / SHADE_STRIPS) * WIDTH;
  return Math.min(1, Math.max(0, -slope(x, seconds) / STEEPEST)) * MAX_SHADE;
}

const STRIPE_HEIGHT = HEIGHT / STRIPES.length;

export function WaveLogo(props: ComponentProps<"svg">) {
  const secondPathRef = useRef<SVGPathElement>(null);
  const thirdPathRef = useRef<SVGPathElement>(null);
  const shadeRef = useRef<SVGGElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const second = secondPathRef.current;
    const third = thirdPathRef.current;
    const shades = shadeRef.current;
    if (!svg || !second || !third || !shades) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = true;

    const draw = (time: number) => {
      const seconds = time / 1000;
      second.setAttribute("d", stripePath(STRIPE_HEIGHT, seconds));
      third.setAttribute("d", stripePath(STRIPE_HEIGHT * 2, seconds));
      for (let i = 0; i < SHADE_STRIPS; i++) shades.children[i].setAttribute("fill-opacity", shade(i, seconds).toFixed(3));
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
    <svg ref={svgRef} viewBox={LIFTKIT_LOGO.viewBox} role="img" aria-label="LiftKit" {...props}>
      <defs>
        <clipPath id="wave-logo-clip">
          <path d={LIFTKIT_LOGO.path} />
        </clipPath>
      </defs>
      <g clipPath="url(#wave-logo-clip)">
        {/* The top stripe is the backdrop; the others are laid over it, each with a wavy top edge */}
        <rect x={LEFT} y={-60} width={WIDTH} height={HEIGHT + 120} style={{ fill: `var(--lk-${STRIPES[0]})` }} />
        <path ref={secondPathRef} d={stripePath(STRIPE_HEIGHT, 0)} style={{ fill: `var(--lk-${STRIPES[1]})` }} />
        <path ref={thirdPathRef} d={stripePath(STRIPE_HEIGHT * 2, 0)} style={{ fill: `var(--lk-${STRIPES[2]})` }} />
        <g ref={shadeRef} style={{ fill: `var(--lk-${SHADE_COLOR})` }}>
          {Array.from({ length: SHADE_STRIPS }, (_, i) => (
            <rect
              key={i}
              // A hair wider than its slot, so the slices don't show seams
              x={LEFT + (i / SHADE_STRIPS) * WIDTH}
              y={-60}
              width={WIDTH / SHADE_STRIPS + 0.5}
              height={HEIGHT + 120}
              fillOpacity={shade(i, 0).toFixed(3)}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}
