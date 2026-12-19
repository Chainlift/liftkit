import type { ReactNode } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  GoldenBox,
  IconButton,
} from "liftkit";
import "./mini-mosaic.css";

// Box 3's badges: each a different Badge color, with a label short enough to show whole
const BADGES: { color: LkColorWithOnToken; label: string }[] = [
  { color: "primary", label: "Primary" },
  { color: "secondary", label: "Second" },
  { color: "tertiary", label: "Third" },
  { color: "error", label: "Error" },
  { color: "success", label: "Done" },
  { color: "warning", label: "Warn" },
  { color: "surfacecontainerhighest", label: "Surface" },
  { color: "inversesurface", label: "Inverse" },
];

/**
 * Docs-only: the Intro page's artwork, a golden spiral laid out as four squares (mini-mosaic.css), numbered 1 to 4 from
 * the largest to the smallest. Each square is a GoldenBox, and its content sits directly inside its padding, in a plain
 * container that carries the square's tint. The cell above square 4 is left blank on purpose.
 */
function Square({ className, children }: { className: string; children?: ReactNode }) {
  // The wrapper takes the square's place in the layout (padding on a flex item would skew the ratios)
  return (
    <div className={`gb-piece ${className}`}>
      <GoldenBox className="gb-square">
        <div className="gb-fill">{children}</div>
      </GoldenBox>
    </div>
  );
}

export function MiniMosaic() {
  return (
    <div className="gb-frame mb-xl" role="group" aria-label="A golden spiral of four boxes">
      {/* Square 1: the large one on the left */}
      <Square className="gb-a">
        <div className="display-grid h-full gap-md">
          <div className="flex items-center justify-center bg-primary">
            <IconButton iconName="star" color="primarycontainer" fontClass="display1" aria-label="Favorite" />
          </div>
          <div className="flex items-center justify-center bg-tertiarycontainer">
            <IconButton iconName="heart" color="tertiary" fontClass="display1" aria-label="Like" />
          </div>
          <div className="flex items-center justify-center bg-surfacecontainer">
            <IconButton iconName="bell" color="inversesurface" fontClass="display1" aria-label="Notifications" />
          </div>
          <div className="flex items-center justify-center bg-secondary">
            <IconButton iconName="settings" color="secondarycontainer" fontClass="display1" aria-label="Settings" />
          </div>
        </div>
      </Square>
      <div className="gb-column">
        {/* Square 2: top right */}
        <Square className="gb-b">
          <Accordion multiple={false}>
            {["One", "Two", "Three"].map((name) => (
              <AccordionItem key={name}>
                <AccordionTrigger>
                  <GoldenBox opticalCorrection="all">Item {name}</GoldenBox>
                </AccordionTrigger>
                <AccordionContent>
                  <GoldenBox noPadding="top">Short content.</GoldenBox>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Square>
        <div className="gb-row">
          <div className="gb-left">
            <div className="gb-blank" />
            {/* Square 4: the small one, bottom left */}
            <Square className="gb-c" />
          </div>
          {/* Square 3: bottom right */}
          <Square className="gb-d">
            <div className="display-grid gap-xs">
              {BADGES.map(({ color, label }) => (
                <Badge key={color} color={color} label={label} />
              ))}
            </div>
          </Square>
        </div>
      </div>
    </div>
  );
}
