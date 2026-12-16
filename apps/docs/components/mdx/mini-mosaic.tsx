"use client";

import type { CSSProperties, ReactNode } from "react";
import {
  Checkbox,
  CheckboxIndicator,
  Icon,
  IconButton,
  Meter,
  MeterIndicator,
  MeterTrack,
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  Switch,
  SwitchThumb,
  Toggle,
  ToggleGroup,
} from "liftkit";
import "./mini-mosaic.css";

/**
 * Docs-only: a pop art mosaic of live LiftKit components for the top of the Intro page. Flat theme-colored tiles are
 * packed edge to edge on an 8 by 5 grid, in a few sizes, each holding one component with no text on it, and the
 * display follows the theme because every piece is a real component.
 *
 * Each tile's contents are sized from the tile (mini-mosaic.css sets the font size in units of the tile's smaller side),
 * so the components stay in proportion to their tile at any width and Scale Factor.
 *
 * Contrast: a component on a tile uses the container of the tile's color (or the reverse), since a role and its container
 * stay about 50 tone steps apart in light and dark mode and in any theme.
 */
type Tile = {
  /** Where the tile sits: starting column, columns it spans, starting row, rows it spans (1 based) */
  at: [number, number, number, number];
  color: string;
  /** Printed texture on the tile */
  pattern?: "dots" | "stripes";
  /** The font size of the tile's contents, as a percentage of its smaller side: how big the component looks */
  size: number;
  /** A bar that runs across the tile (slider, meter) rather than sitting in the middle of it */
  wide?: boolean;
  content: ReactNode;
};

function CheckIcon() {
  return (
    <svg fill="currentcolor" width="10" height="10" viewBox="0 0 10 10">
      <path d="M9.1603 1.12218C9.50684 1.34873 9.60427 1.81354 9.37792 2.16038L5.13603 8.66012C5.01614 8.8438 4.82192 8.96576 4.60451 8.99384C4.3871 9.02194 4.1683 8.95335 4.00574 8.80615L1.24664 6.30769C0.939709 6.02975 0.916013 5.55541 1.19372 5.24822C1.47142 4.94102 1.94536 4.91731 2.2523 5.19524L4.36085 7.10461L8.12299 1.33999C8.34934 0.993152 8.81376 0.895638 9.1603 1.12218Z" />
    </svg>
  );
}

const slider = (label: string, value: number) => (
  <Slider defaultValue={value}>
    <SliderControl>
      <SliderTrack>
        <SliderIndicator />
        <SliderThumb aria-label={label} />
      </SliderTrack>
    </SliderControl>
  </Slider>
);

const meter = (value: number) => (
  <Meter value={value} aria-label="Meter">
    <MeterTrack>
      <MeterIndicator />
    </MeterTrack>
  </Meter>
);

const checkbox = (
  <Checkbox defaultChecked aria-label="Checkbox">
    <CheckboxIndicator>
      <CheckIcon />
    </CheckboxIndicator>
  </Checkbox>
);

// Together these cover all 40 cells of the grid: columns 1 to 8 by rows 1 to 5
const TILES: Tile[] = [
  {
    at: [1, 3, 1, 3],
    color: "primary",
    pattern: "dots",
    size: 30,
    content: (
      <IconButton iconName="star" color="primarycontainer" aria-label="Star" />
    ),
  },
  {
    at: [4, 3, 1, 1],
    color: "secondarycontainer",
    size: 34,
    wide: true,
    content: slider("Volume", 62),
  },
  {
    at: [7, 1, 1, 1],
    color: "tertiary",
    size: 30,
    content: (
      <IconButton
        iconName="heart"
        color="tertiarycontainer"
        aria-label="Heart"
      />
    ),
  },
  {
    at: [8, 1, 1, 2],
    color: "tertiarycontainer",
    pattern: "stripes",
    size: 30,
    content: (
      <Switch defaultChecked aria-label="Switch">
        <SwitchThumb />
      </Switch>
    ),
  },
  {
    at: [4, 2, 2, 2],
    color: "secondary",
    pattern: "stripes",
    size: 22,
    content: (
      <ToggleGroup aria-label="Style" defaultValue={["bold"]}>
        <Toggle value="bold" aria-label="Bold">
          <Icon name="bold" />
        </Toggle>
        <Toggle value="italic" aria-label="Italic">
          <Icon name="italic" />
        </Toggle>
        <Toggle value="underline" aria-label="Underline">
          <Icon name="underline" />
        </Toggle>
      </ToggleGroup>
    ),
  },
  {
    at: [6, 2, 2, 1],
    color: "primarycontainer",
    size: 38,
    wide: true,
    content: meter(74),
  },
  {
    at: [6, 1, 3, 1],
    color: "secondarycontainer",
    size: 38,
    content: checkbox,
  },
  {
    at: [7, 2, 3, 1],
    color: "primary",
    size: 22,
    content: (
      <div className="flex-h items-center gap-xs">
        <IconButton iconName="sun" color="primarycontainer" aria-label="Sun" />
        <IconButton
          iconName="moon"
          color="secondarycontainer"
          aria-label="Moon"
        />
        <IconButton
          iconName="cloud"
          color="tertiarycontainer"
          aria-label="Cloud"
        />
      </div>
    ),
  },
  {
    at: [1, 2, 4, 2],
    color: "tertiary",
    pattern: "dots",
    size: 28,
    content: (
      <Switch className="display1" aria-label="Switch">
        <SwitchThumb />
      </Switch>
    ),
  },
  {
    at: [3, 1, 4, 1],
    color: "secondary",
    size: 30,
    content: (
      <IconButton
        iconName="sparkles"
        color="secondarycontainer"
        aria-label="Sparkles"
      />
    ),
  },
  {
    at: [4, 3, 4, 1],
    color: "secondarycontainer",
    size: 38,
    wide: true,
    content: meter(48),
  },
  {
    at: [7, 2, 4, 2],
    color: "primarycontainer",
    pattern: "stripes",
    size: 30,
    content: <IconButton iconName="zap" aria-label="Zap" />,
  },
  { at: [3, 1, 5, 1], color: "tertiarycontainer", size: 38, content: checkbox },
  {
    at: [4, 1, 5, 1],
    color: "primary",
    size: 30,
    content: (
      <IconButton
        iconName="flame"
        color="tertiarycontainer"
        aria-label="Flame"
      />
    ),
  },
  {
    at: [5, 2, 5, 1],
    color: "primarycontainer",
    size: 34,
    wide: true,
    content: slider("Brightness", 35),
  },
];

export function MiniMosaic() {
  return (
    // The frame is what the board measures itself against: container units on an element refer to its container
    <div className="pop-frame mb-xl">
      <div className="pop-board" role="group" aria-label="LiftKit components">
        {TILES.map(
          (
            {
              at: [column, columns, row, rows],
              color,
              pattern,
              size,
              wide,
              content,
            },
            index,
          ) => (
            <div
              key={index}
              className={`pop-tile bg-${color}${pattern ? ` pop-${pattern}` : ""}`}
              style={{
                gridColumn: `${column} / span ${columns}`,
                gridRow: `${row} / span ${rows}`,
              }}
            >
              <div
                className={`pop-content${wide ? " pop-wide" : ""}`}
                style={{ "--pop-size": size } as CSSProperties}
              >
                {content}
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
