import type { ComponentProps, CSSProperties } from "react";
import { LIFTKIT_LOGO } from "@/components/liftkit-logo";
import "./wave-logo.css";

/*
 * Docs-only, not a LiftKit component: the home hero's big LiftKit lockup, filled with slow flat waves. The logo's outline
 * is a clip path; behind it are a base color and a few overlapping waves in theme colors, each drifting sideways at its
 * own pace, so they only show inside the letters.
 *
 * Sizes are in the logo's own units (its viewBox is about 1080 wide and 149 tall). Each wave fills from its wavy top
 * edge down to the bottom, covering the ones before it. The wave's pattern repeats every `length`, and the animation
 * (wave-logo.css) slides it by exactly one `length`, so it loops without a jump.
 */

type Wave = {
  /** A theme color token: primary, secondary, tertiary and so on */
  color: string;
  /** Where the wave's middle sits, from the top of the logo */
  baseline: number;
  /** How far the crests and troughs are from the middle */
  amplitude: number;
  /** One full crest-to-crest distance */
  length: number;
  /** How long one slide of a full `length` takes */
  seconds: number;
  /** Drifts left to right instead of right to left */
  reverse?: boolean;
  /** Where in its cycle the wave starts, in radians, so the waves don't line up */
  phase: number;
};

const BASE_COLOR = "primary";
const WAVES: Wave[] = [
  { color: "secondary", baseline: 38, amplitude: 7, length: 340, seconds: 22, phase: 0 },
  { color: "tertiary", baseline: 66, amplitude: 9, length: 260, seconds: 17, reverse: true, phase: 1.2 },
  { color: "primary", baseline: 94, amplitude: 8, length: 400, seconds: 26, phase: 2.4 },
  { color: "secondary", baseline: 120, amplitude: 6, length: 300, seconds: 19, reverse: true, phase: 3.6 },
];

const [LEFT, , WIDTH, HEIGHT] = LIFTKIT_LOGO.viewBox.split(" ").map(Number);
const STEPS_PER_LENGTH = 40; // straight segments per wave length; plenty to look smooth

/** A wave as a closed path: a sine along its top edge, long enough to slide one full length and still cover the logo. */
function wavePath({ baseline, amplitude, length, phase }: Wave): string {
  const steps = Math.ceil(((WIDTH + length) / length) * STEPS_PER_LENGTH);
  const points: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = LEFT + (i / STEPS_PER_LENGTH) * length;
    const y = baseline + amplitude * Math.sin((2 * Math.PI * (x - LEFT)) / length + phase);
    points.push(`${x.toFixed(1)} ${y.toFixed(2)}`);
  }
  return `M${points.join("L")}V${HEIGHT + 2}H${LEFT}Z`;
}

const PATHS = WAVES.map(wavePath);

export function WaveLogo(props: ComponentProps<"svg">) {
  return (
    <svg viewBox={LIFTKIT_LOGO.viewBox} role="img" aria-label="LiftKit" {...props}>
      <defs>
        <clipPath id="wave-logo-clip">
          <path d={LIFTKIT_LOGO.path} />
        </clipPath>
      </defs>
      <g clipPath="url(#wave-logo-clip)">
        <rect x={LEFT} y={0} width={WIDTH} height={HEIGHT} style={{ fill: `var(--lk-${BASE_COLOR})` }} />
        {WAVES.map((wave, i) => (
          <g
            key={i}
            className="wave-logo-wave"
            style={
              {
                "--wave-length": wave.length,
                animationDuration: `${wave.seconds}s`,
                animationDirection: wave.reverse ? "reverse" : "normal",
              } as CSSProperties
            }
          >
            <path d={PATHS[i]} style={{ fill: `var(--lk-${wave.color})` }} />
          </g>
        ))}
      </g>
    </svg>
  );
}
