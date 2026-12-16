"use client";

import { Fragment, type CSSProperties, type ReactNode } from "react";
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
 * Docs-only: a mosaic made of nothing but live LiftKit components, for the top of the Intro page. The components are
 * laid out on an 8 by 5 grid at a few sizes, each one filling most of its place in the grid, packed close with nothing
 * between them: no tiles, backgrounds or decoration, and nothing clipped. The color comes from the components
 * themselves (their color props and parts), so the display follows the theme.
 *
 * Each component's size is its font size (everything in LiftKit is measured in ems), set as a percentage of the
 * display's width (mini-mosaic.css), so the whole display scales with its width and the Scale Factor only nudges the
 * proportions. The sizes below were worked out so each component is a bit smaller than its place.
 */
type Piece = {
  /** Where its place is: starting column, columns it spans, starting row, rows it spans (1 based) */
  at: [number, number, number, number];
  /** Its font size, as a percentage of the display's width: how big the component is */
  size: number;
  render: (props: { className: string; style: CSSProperties }) => ReactNode;
};

function CheckIcon() {
  return (
    <svg fill="currentcolor" width="10" height="10" viewBox="0 0 10 10">
      <path d="M9.1603 1.12218C9.50684 1.34873 9.60427 1.81354 9.37792 2.16038L5.13603 8.66012C5.01614 8.8438 4.82192 8.96576 4.60451 8.99384C4.3871 9.02194 4.1683 8.95335 4.00574 8.80615L1.24664 6.30769C0.939709 6.02975 0.916013 5.55541 1.19372 5.24822C1.47142 4.94102 1.94536 4.91731 2.2523 5.19524L4.36085 7.10461L8.12299 1.33999C8.34934 0.993152 8.81376 0.895638 9.1603 1.12218Z" />
    </svg>
  );
}

// Together their places cover all 40 cells of the grid: columns 1 to 8 by rows 1 to 5
const PIECES: Piece[] = [
  {
    at: [1, 3, 1, 3],
    size: 14.5,
    render: (p) => (
      <IconButton iconName="star" color="primary" aria-label="Star" {...p} />
    ),
  },
  {
    at: [4, 3, 1, 1],
    size: 4.5,
    render: (p) => (
      <ToggleGroup aria-label="Style" defaultValue={["bold"]} {...p}>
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
    at: [7, 1, 1, 1],
    size: 4.8,
    render: (p) => (
      <IconButton iconName="heart" color="error" aria-label="Heart" {...p} />
    ),
  },
  {
    at: [8, 1, 1, 2],
    size: 4.8,
    render: (p) => (
      <Switch defaultChecked aria-label="Switch" {...p}>
        <SwitchThumb />
      </Switch>
    ),
  },
  {
    at: [4, 2, 2, 2],
    size: 15,
    render: (p) => (
      <Checkbox defaultChecked aria-label="Checkbox" {...p}>
        <CheckboxIndicator>
          <CheckIcon />
        </CheckboxIndicator>
      </Checkbox>
    ),
  },
  {
    at: [6, 2, 2, 1],
    size: 10,
    render: (p) => (
      <Meter value={74} aria-label="Meter" {...p}>
        <MeterTrack>
          <MeterIndicator className="bg-tertiary" />
        </MeterTrack>
      </Meter>
    ),
  },
  {
    at: [6, 1, 3, 1],
    size: 4.8,
    render: (p) => (
      <IconButton iconName="sun" color="warning" aria-label="Sun" {...p} />
    ),
  },
  {
    at: [7, 2, 3, 1],
    size: 3.3,
    render: (p) => (
      <div
        className={`flex-h items-center gap-xs ${p.className}`}
        style={p.style}
      >
        <IconButton iconName="cloud" color="info" aria-label="Cloud" />
        <IconButton iconName="leaf" color="success" aria-label="Leaf" />
        <IconButton iconName="moon" color="tertiary" aria-label="Moon" />
      </div>
    ),
  },
  {
    at: [1, 2, 4, 2],
    size: 9.7,
    render: (p) => (
      <Switch defaultChecked aria-label="Switch" {...p}>
        <SwitchThumb />
      </Switch>
    ),
  },
  {
    at: [3, 1, 4, 1],
    size: 4.8,
    render: (p) => (
      <IconButton
        iconName="sparkles"
        color="secondary"
        aria-label="Sparkles"
        {...p}
      />
    ),
  },
  {
    at: [4, 3, 4, 1],
    size: 7,
    render: (p) => (
      <Slider defaultValue={48} {...p}>
        <SliderControl>
          <SliderTrack>
            <SliderIndicator className="bg-secondary" />
            <SliderThumb aria-label="Volume" />
          </SliderTrack>
        </SliderControl>
      </Slider>
    ),
  },
  {
    at: [7, 2, 4, 2],
    size: 9.5,
    render: (p) => (
      <IconButton iconName="zap" color="tertiary" aria-label="Zap" {...p} />
    ),
  },
  {
    at: [3, 1, 5, 1],
    size: 6.9,
    render: (p) => (
      <Checkbox defaultChecked aria-label="Checkbox" {...p}>
        <CheckboxIndicator>
          <CheckIcon />
        </CheckboxIndicator>
      </Checkbox>
    ),
  },
  {
    at: [4, 1, 5, 1],
    size: 4.8,
    render: (p) => (
      <IconButton iconName="flame" color="error" aria-label="Flame" {...p} />
    ),
  },
  {
    at: [5, 2, 5, 1],
    size: 7,
    render: (p) => (
      <Slider defaultValue={35} {...p}>
        <SliderControl>
          <SliderTrack>
            <SliderIndicator className="bg-info" />
            <SliderThumb aria-label="Brightness" />
          </SliderTrack>
        </SliderControl>
      </Slider>
    ),
  },
];

export function MiniMosaic() {
  return (
    // The frame is what the display measures its sizes against: container units on an element refer to its container
    <div className="pop-frame mb-xl">
      <div className="pop-board" role="group" aria-label="LiftKit components">
        {PIECES.map(
          ({ at: [column, columns, row, rows], size, render }, index) => (
            <Fragment key={index}>
              {render({
                className: "pop-piece",
                style: {
                  gridColumn: `${column} / span ${columns}`,
                  gridRow: `${row} / span ${rows}`,
                  "--pop-size": size,
                } as CSSProperties,
              })}
            </Fragment>
          ),
        )}
      </div>
    </div>
  );
}
