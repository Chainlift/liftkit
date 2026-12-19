"use client";

import { useMemo } from "react";

import "./lk-card.css";
import React from "react";
import { StateLayer } from "../state-layer/state-layer";
import { cn } from "../../lib/cn";
import { GoldenBox } from "../goldenbox/goldenbox";

export type LkCardProps = React.HTMLAttributes<HTMLDivElement> & {
  /**
   * The font class the card's padding and corner radius are sized from. Use the largest font class inside the card.
   */
  scaleFactor?: Extract<
    LkFontClass,
    | "display1"
    | "display2"
    | "title1"
    | "title2"
    | "title3"
    | "heading"
    | "body"
    | "callout"
    | "subheading"
    | "label"
    | "caption"
    | "capline"
  >;
  /**
   * The visual style.
   * - `fill`: a background in `color`, with text in its matching on-color.
   * - `outline`: no background, a thin outline border, text in `color`.
   * - `transparent`: no background and no border, text in `color`.
   * @default 'fill'
   */
  variant?: "fill" | "outline" | "transparent";
  /**
   * Sides whose padding is optically corrected: reduced to the font size divided by its line height, which makes up
   * for the empty space a line height adds above and below text, so the text looks evenly inset.
   */
  opticalCorrection?: "top" | "left" | "right" | "bottom" | "x" | "y" | "all" | "none";
  /** Sides with no padding at all, e.g. for an image that runs to the edge. */
  noPadding?: "top" | "left" | "right" | "bottom" | "x" | "y" | "all" | "none";
  /** The color group the card is painted with. */
  color?: LkColorWithOnToken;
  /** Classes added to the card's root `<div>`. */
  className?: string;
  /** The card's content. */
  children?: React.ReactNode;
  /** Adds a state layer, so the card shows hover and press feedback, e.g. when the whole card is clickable. */
  showStateLayer?: boolean;
  /**
   * Makes the card's content area fill the card's full height, instead of hugging its content. The card becomes a
   * column flex container and its GoldenBox and children slot grow to take all the height the card is given, so give
   * the card a height (e.g. `h-full` in a parent with a set height, or as a flex or grid item that stretches).
   * @default false
   */
  fullHeight?: boolean;
};

function cardClasses({ scaleFactor = "body", variant = "fill", opticalCorrection, color, className }: LkCardProps) {
  return cn("lk-card", "lk-card-variant--" + variant, "lk-colorgroup--" + color, className);
}

/**
 * A padded surface for grouping content, sized from the text inside it (it pads with a GoldenBox). Other props go to
 * its root `<div>`.
 */
const Card = React.forwardRef<HTMLDivElement, LkCardProps>(function Card(
  {
    scaleFactor = "body",
    variant = "fill",
    opticalCorrection,
    noPadding,
    children,
    color = "surfacecontainerlowest",
    className,
    showStateLayer = false,
    fullHeight = false,
    ...props
  }: LkCardProps,
  ref,
) {
  return (
    <div
      ref={ref}
      data-lk-component="card"
      data-lk-card-scale-factor={scaleFactor}
      data-lk-card-variant={variant}
      data-lk-card-full-height={fullHeight || undefined}
      className={cardClasses({ scaleFactor, variant, color, className })}
      {...props}
    >
      <GoldenBox scaleFactor={scaleFactor} opticalCorrection={opticalCorrection} noPadding={noPadding}>
        <div data-lk-component="slot" data-lk-slot="children">
          {children}
        </div>
        {showStateLayer && <StateLayer />}
      </GoldenBox>
    </div>
  );
});

export { Card };
