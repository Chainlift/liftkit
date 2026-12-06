import { GoldenBox } from "liftkit";
import { Latex } from "./latex";

/**
 * Docs-only visual aids for the Layout page. They use the live tokens, so they follow the current theme and scale
 * factor.
 */

// Each size step is x^power times 1em, where x is the scale factor
const STEPS: { name: string; power: number }[] = [
  { name: "5xs", power: -6 },
  { name: "4xs", power: -5 },
  { name: "3xs", power: -4 },
  { name: "2xs", power: -3 },
  { name: "xs", power: -2 },
  { name: "sm", power: -1 },
  { name: "md", power: 0 },
  { name: "lg", power: 1 },
  { name: "xl", power: 2 },
  { name: "2xl", power: 3 },
  { name: "3xl", power: 4 },
  { name: "4xl", power: 5 },
  { name: "5xl", power: 6 },
];

/** The size steps (`--lk-base-*`) drawn as bars at their real width. */
export function SizeLadder() {
  return (
    <div className="mb-md p-md rounded-sm bg-surfacecontainerlow border border-color-outlinevariant">
      {STEPS.map(({ name, power }) => (
        <div
          key={name}
          className="items-center gap-md"
          style={{ display: "grid", gridTemplateColumns: "4.5rem 7rem 1fr", paddingBlock: "0.2rem" }}
        >
          <code className="caption">{name}</code>
          <span className="caption color-onsurfacelow"><Latex>{power === 0 ? "1\\,\\mathrm{em}" : `x^{${power}}`}</Latex></span>
          <div className="bg-primary" style={{ width: `var(--lk-base-${name})`, height: "0.625rem", borderRadius: "1px" }} />
        </div>
      ))}
    </div>
  );
}

/** The same padding class on three font sizes: the padding follows the text. */
export function SpacingFollowsText() {
  return (
    <div className="mb-md">
      <div className="flex items-start gap-md flex-wrap">
        {(["body", "title3", "display2"] as const).map((fontClass) => (
          <div key={fontClass} className={`${fontClass} p-md rounded-sm bg-surfacecontainerhigh border border-color-outlinevariant`}>
            {fontClass}
          </div>
        ))}
      </div>
      <p className="caption color-onsurfacelow mt-xs">
        All three have the class <code>p-md</code>. It's 1em of each one's own font size.
      </p>
    </div>
  );
}

/** A heading in a box with equal padding, and in a GoldenBox that corrects it optically. */
export function OpticalCorrection() {
  const box = "rounded-sm bg-surfacecontainerhigh border border-color-outlinevariant";
  return (
    <div className="mb-md">
      <div className="flex items-start gap-md flex-wrap">
        <div>
          <GoldenBox scaleFactor="title2" opticalCorrection="none" className={box}>
            <span className="title2-bold">Title</span>
          </GoldenBox>
          <p className="caption color-onsurfacelow mt-xs">No correction: looks lower than the padding says.</p>
        </div>
        <div>
          <GoldenBox scaleFactor="title2" opticalCorrection="y" className={box}>
            <span className="title2-bold">Title</span>
          </GoldenBox>
          <p className="caption color-onsurfacelow mt-xs">
            <code>opticalCorrection=&quot;y&quot;</code>: the padding is trimmed top and bottom.
          </p>
        </div>
      </div>
    </div>
  );
}
