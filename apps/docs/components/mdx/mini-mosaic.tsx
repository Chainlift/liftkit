"use client";

import {
  Avatar,
  Badge,
  Button,
  Card,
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

/**
 * Docs-only: a small sampler of live LiftKit components for the top of the Intro page, a handful of cards in a grid that
 * wraps to however many columns fit. Everything is a real component, so the sampler follows the theme.
 */
function MiniCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card scaleFactor="callout" opticalCorrection="top">
      <p className="capline color-onsurfacelow mb-sm">{title}</p>
      {children}
    </Card>
  );
}

export function MiniMosaic() {
  return (
    // The column width is a fixed rem, like the home mosaic's: length tokens grow with the Scale Factor and would
    // reshuffle the columns while it changes
    <div
      className="mb-xl"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))",
        gap: "var(--lk-base-md)",
      }}
    >
      <MiniCard title="Buttons">
        <div className="flex-h flex-wrap items-center gap-sm">
          <Button fontClass="callout" label="Fill" />
          <Button
            fontClass="callout"
            variant="outline"
            color="secondary"
            label="Outline"
          />
          <Button
            fontClass="callout"
            variant="text"
            color="tertiary"
            label="Text"
          />
        </div>
      </MiniCard>

      <MiniCard title="Icon buttons">
        <div className="flex-h flex-wrap items-center gap-sm">
          <IconButton fontClass="callout" iconName="heart" aria-label="Heart" />
          <IconButton
            fontClass="callout"
            iconName="star"
            color="secondary"
            aria-label="Star"
          />
          <IconButton
            fontClass="callout"
            iconName="zap"
            color="tertiary"
            aria-label="Zap"
          />
          <IconButton
            fontClass="callout"
            iconName="plus"
            variant="outline"
            aria-label="Add"
          />
        </div>
      </MiniCard>

      <MiniCard title="Toggles">
        <div className="flex-h items-center justify-between gap-md">
          <Switch defaultChecked aria-label="Notifications">
            <SwitchThumb />
          </Switch>
          <ToggleGroup aria-label="Range" defaultValue={["day"]}>
            <Toggle value="day">Day</Toggle>
            <Toggle value="week">Week</Toggle>
          </ToggleGroup>
        </div>
      </MiniCard>

      <MiniCard title="Badges">
        <div className="flex-h flex-wrap items-center gap-sm">
          <Badge fontClass="caption" label="New" startIcon="sparkles" />
          <Badge fontClass="caption" color="secondary" label="Alpha" />
          <Badge fontClass="caption" color="tertiary" label="v2" />
          <Avatar>LK</Avatar>
        </div>
      </MiniCard>

      <MiniCard title="Meter">
        <Meter value={72}>
          <MeterLabel>Capacity</MeterLabel>
          <MeterValue />
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      </MiniCard>

      <MiniCard title="Slider">
        <Slider defaultValue={40}>
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb aria-label="Volume" />
            </SliderTrack>
          </SliderControl>
        </Slider>
      </MiniCard>
    </div>
  );
}
