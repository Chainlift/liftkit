import { GoldenBox } from "liftkit";
import "./mini-mosaic.css";

/**
 * Docs-only: the Intro page's artwork, a golden spiral laid out as four squares (mini-mosaic.css). Each square is a
 * GoldenBox, and inside its padding sits a second GoldenBox that fills the padded area. The cell above the small square
 * is left blank on purpose.
 */
function Square({ className }: { className: string }) {
  // The wrapper takes the square's place in the layout (padding on a flex item would skew the ratios)
  return (
    <div className={`gb-piece ${className}`}>
      <GoldenBox className="gb-square">
        <GoldenBox className="gb-inner" />
      </GoldenBox>
    </div>
  );
}

export function MiniMosaic() {
  return (
    <div className="gb-frame mb-xl" role="img" aria-label="A golden spiral of four nested boxes">
      <Square className="gb-a" />
      <div className="gb-column">
        <Square className="gb-b" />
        <div className="gb-row">
          <div className="gb-left">
            <div className="gb-blank" />
            <Square className="gb-c" />
          </div>
          <Square className="gb-d" />
        </div>
      </div>
    </div>
  );
}
