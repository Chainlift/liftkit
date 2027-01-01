"use client";

import React from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { cn } from "../../lib/cn";
import type { LkStateLayerProps } from "../state-layer/state-layer";
import { Icon } from "../icon/icon";

import "./lk-button.css";
import { StateLayer } from "../state-layer/state-layer";

//define the type

export type ButtonProps = React.ComponentPropsWithoutRef<typeof BaseButton> & {
  /**
   * The text on the button. Use this rather than children: children are only a fallback, for a host that renders the
   * button (`render={<Button />}` on a Base UI trigger) and passes its own children in.
   * @default 'Button'
   */
  label?: string;
  /**
   * The visual style.
   * - `fill`: a solid background in `color`, with the label in its matching on-color.
   * - `outline`: a border and label in `color`, no background.
   * - `text`: the label in `color`, no border or background.
   * @default 'fill'
   */
  variant?: "fill" | "outline" | "text";
  /**
   * The color group the button is painted with: the background for `fill`, the label and border otherwise.
   * @default 'primary'
   */
  color?: LkColorWithOnToken;
  /** Not used yet: Button accepts it but doesn't apply it. */
  material?: string;
  /** An icon before the label: a lucide icon name, or the name of an icon registered with IconProvider. */
  startIcon?: LkIconName;
  /** An icon after the label: a lucide icon name, or the name of an icon registered with IconProvider. */
  endIcon?: LkIconName;
  /** Not used yet: Button accepts it but doesn't apply it. */
  opticShiftLabelDown?: boolean;
  /** Not used yet: Button accepts it but doesn't apply it. */
  modifiers?: string;
  /**
   * Props for the button's state layer, the overlay that shows hover, focus and press: `bgColor` tints it with
   * another color token, `forcedState` shows one state all the time.
   */
  stateLayerOverride?: LkStateLayerProps;
  /** Sizes the button: its label, icons, padding and corners scale from this font class. */
  fontClass?: Extract<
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
};

//define a button class generator function
function buttonClasses({ variant = "fill", color = "primary", fontClass, className }: ButtonProps) {
  return cn("lk-btn", "lk-btn-variant--" + variant, "lk-colorgroup--" + color, fontClass && fontClass, className);
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant,
    color,
    label,
    material,
    startIcon,
    endIcon,
    opticShiftLabelDown,
    modifiers,
    stateLayerOverride,
    fontClass = "body",
    ...props
  },
  ref,
) {
  return (
    <BaseButton ref={ref} className={buttonClasses({ className, variant, color, fontClass })} {...props}>
      {startIcon && <Icon strokeWidth={2.5} name={startIcon} data-lk-icon-position="start" />}
      <span data-lk-button-child="button-text">{label ?? props.children ?? "Button"}</span>
      {endIcon && <Icon strokeWidth={2.5} name={endIcon} data-lk-icon-position="end" />}
      <StateLayer {...stateLayerOverride}></StateLayer>
    </BaseButton>
  );
});
