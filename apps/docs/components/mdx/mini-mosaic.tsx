"use client";

import {
  Badge,
  Button,
  IconButton,
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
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
 * Docs-only: a pop art display made of live LiftKit components, for the top of the Intro page: flat, saturated tiles in
 * the theme's colors, each with one oversized component, hard offset shadows, heavy outlines and halftone dots on a few
 * (mini-mosaic.css). Everything is a real component, so the display follows the theme.
 *
 * Contrast: a component on a tile uses the container of the tile's own color (or the reverse), since a role and its
 * container stay about 50 tone steps apart in light and dark mode and in any theme.
 */
function PopTile({
  color,
  halftone,
  children,
}: {
  color: string;
  halftone?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`pop-tile bg-${color}${halftone ? " pop-halftone" : ""}`}>
      {children}
    </div>
  );
}

export function MiniMosaic() {
  return (
    <div className="pop-board mb-xl">
      <PopTile color="primary" halftone>
        <IconButton
          fontClass="display1"
          iconName="star"
          color="primarycontainer"
          aria-label="Star"
        />
      </PopTile>

      <PopTile color="secondarycontainer">
        <Meter value={87} className="pop-wide">
          <MeterLabel>Power</MeterLabel>
          <MeterValue />
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      </PopTile>

      <PopTile color="tertiary">
        <Badge
          fontClass="title2"
          color="tertiarycontainer"
          startIcon="sparkles"
          label="WOW!"
        />
      </PopTile>

      <PopTile color="primarycontainer" halftone>
        <Switch className="display1" defaultChecked aria-label="Switch">
          <SwitchThumb />
        </Switch>
      </PopTile>

      <PopTile color="secondary">
        <Button fontClass="title1" color="secondarycontainer" label="POW!" />
      </PopTile>

      <PopTile color="tertiarycontainer" halftone>
        <div className="flex-h items-center gap-sm">
          <IconButton
            fontClass="display2"
            iconName="heart"
            aria-label="Heart"
          />
          <IconButton
            fontClass="display2"
            iconName="zap"
            color="secondary"
            aria-label="Zap"
          />
          <IconButton
            fontClass="display2"
            iconName="flame"
            color="tertiary"
            aria-label="Flame"
          />
        </div>
      </PopTile>

      <PopTile color="primarycontainer">
        <Slider defaultValue={65} className="pop-wide">
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb aria-label="Volume" />
            </SliderTrack>
          </SliderControl>
        </Slider>
      </PopTile>

      <PopTile color="primary">
        <ToggleGroup aria-label="Range" defaultValue={["day"]}>
          <Toggle value="day">Day</Toggle>
          <Toggle value="week">Week</Toggle>
        </ToggleGroup>
      </PopTile>
    </div>
  );
}
