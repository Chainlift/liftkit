"use client";

import { Fragment, type CSSProperties, type ReactNode } from "react";
import {
  Avatar,
  Badge,
  Button,
  Checkbox,
  CheckboxIndicator,
  Icon,
  IconButton,
  Input,
  Progress,
  ProgressIndicator,
  ProgressTrack,
  Radio,
  RadioGroup,
  RadioIndicator,
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  Switch,
  SwitchThumb,
  Textarea,
  Toggle,
} from "liftkit";
import "./mini-mosaic.css";

/**
 * Docs-only: a mosaic made of nothing but live LiftKit components, for the top of the Intro page. The components are
 * laid out on an 8 by 5 grid at a few sizes, each one filling most of its place in the grid, packed close with nothing
 * between them: no tiles, backgrounds or decoration, and nothing clipped. Every component appears once: no two pieces
 * are the same component (so there is a single Icon in it, inside the checkbox, and no groups of repeated parts). The color comes from the components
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
    at: [4, 2, 1, 1],
    size: 4.8,
    render: (p) => (
      <Badge color="error" startIcon="sparkles" label="NEW" {...p} />
    ),
  },
  {
    at: [6, 1, 1, 1],
    size: 4.8,
    render: (p) => (
      <Toggle value="bold" defaultPressed aria-label="Bold" {...p}>
        B
      </Toggle>
    ),
  },
  {
    at: [7, 1, 1, 1],
    size: 3.8,
    render: (p) => <Avatar {...p}>LK</Avatar>,
  },
  {
    at: [8, 1, 1, 1],
    size: 7,
    render: (p) => (
      <RadioGroup defaultValue="on" aria-label="Radio" {...p}>
        <Radio value="on" aria-label="On">
          <RadioIndicator />
        </Radio>
      </RadioGroup>
    ),
  },
  {
    at: [4, 2, 2, 2],
    size: 15,
    render: (p) => (
      <Checkbox defaultChecked aria-label="Checkbox" {...p}>
        <CheckboxIndicator>
          <Icon name="check" width="0.8em" height="0.8em" />
        </CheckboxIndicator>
      </Checkbox>
    ),
  },
  {
    at: [6, 3, 2, 2],
    size: 5,
    render: (p) => (
      <Textarea rows={2} placeholder="Notes" aria-label="Notes" {...p} />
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
    at: [3, 3, 4, 1],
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
    at: [6, 3, 4, 1],
    size: 4.6,
    render: (p) => (
      <Button color="tertiary" startIcon="rocket" label="Launch" {...p} />
    ),
  },
  {
    at: [3, 3, 5, 1],
    size: 10,
    render: (p) => (
      <Progress value={42} aria-label="Progress" {...p}>
        <ProgressTrack>
          <ProgressIndicator className="bg-info" />
        </ProgressTrack>
      </Progress>
    ),
  },
  {
    at: [6, 3, 5, 1],
    size: 4.8,
    render: (p) => <Input placeholder="Type here" aria-label="Text" {...p} />,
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
