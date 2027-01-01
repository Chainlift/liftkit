"use client";

import React from "react";
import { cn } from "../../lib/cn";
import { Button as BaseButton } from "@base-ui/react/button";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { Icon } from "../icon/icon";
import { StateLayer } from "../state-layer/state-layer";
import { Tooltip, TooltipContent } from "../tooltip/tooltip";
import type { LkStateLayerProps } from "../state-layer/state-layer";
import "./lk-icon-button.css";

// declare global {
//   type LkIconButtonSize = "xs" | "sm" | "md" | "lg" | "xl";
// }

// interface LkIconButtonBaseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
//   icon: IconName;
//   size?: LkIconButtonSize;
//   fontClass?: LkFontClass; //optional, if present it will control the size directly via fontClass
//   className?: string; //optional, making explicit here so we can control how it mixes in with locally-passed props
// }

// type IconButtonColor<T extends "fill" | "outline" | "text"> = T extends "fill" ? LkColorWithOnToken : LkColor;

// export interface LkIconButtonProps<T extends "fill" | "outline" | "text" = "fill"> extends LkIconButtonBaseProps {
//   icon: IconName;
//   variant?: T;
//   color?: IconButtonColor<T>;
// }

/**
 * An icon has no text, so the button needs an accessible name from one of these. Required by the type; `aria-label` is
 * the usual choice.
 */
type IconButtonAccessibleName =
  | {
      /** The button's accessible name, e.g. "Close". Required unless `aria-labelledby` is given. */
      "aria-label": string;
      "aria-labelledby"?: string;
    }
  | {
      /** The id of an element that names the button. Required unless `aria-label` is given. */
      "aria-labelledby": string;
      "aria-label"?: string;
    };

/** How long the pointer rests on an icon button before its tooltip appears (Base UI's default is 600). */
const TOOLTIP_DELAY_MS = 100;

export type IconButtonProps = React.ComponentPropsWithoutRef<
  typeof BaseButton
> &
  IconButtonAccessibleName & {
    /** A lucide icon name, or the name of an icon registered with IconProvider. */
    iconName: LkIconName;
    /** Sizes the button: its icon, padding and corners scale from this font class. Larger classes get a thinner stroke. */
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
    /** Not used yet: IconButton accepts it but doesn't pass it to its state layer (Button does). */
    stateLayerOverride?: LkStateLayerProps;
    /**
     * Multiplies the size of the icon by a step of the scale factor, without changing the size of the button.
     * The icon is scaled from its center, so a large step can crowd the button's edge.
     */
    iconSizeModifier?: "wholestep" | "halfstep" | "quarterstep" | "eighthstep";
    /**
     * The visual style.
     * - `fill`: a solid background in `color`, with the icon in its matching on-color.
     * - `outline`: a border and icon in `color`, no background.
     * - `text`: the icon in `color`, no border or background.
     */
    variant?: "fill" | "outline" | "text";
    /** The color group the button is painted with: the background for `fill`, the icon and border otherwise. */
    color?: LkColorWithOnToken;
    /** Shows a tooltip on hover and focus, after a 100ms delay. Off by default. Needs `tooltipContent` to show anything. */
    showTooltip?: boolean;
    /** What the tooltip says. Ignored unless `showTooltip` is true. */
    tooltipContent?: React.ReactNode;
  };

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    {
      className,
      variant = "fill",
      color = "primary",
      iconName,
      fontClass = "body",
      stateLayerOverride,
      iconSizeModifier,
      showTooltip = false,
      tooltipContent,
      ...props
    },
    ref,
  ) {
    function getIconStrokeWidth(fontClass: LkFontClass) {
      switch (fontClass) {
        case "display1":
        case "display2":
        case "title1":
          return 1.5;
        case "subheading":
        case "label":
        case "caption":
        case "capline":
          return 2;
        default:
          return 1.75;
      }
    }

    function buttonClasses({
      variant,
      color,
      fontClass,
      className,
    }: Pick<IconButtonProps, "variant" | "color" | "fontClass" | "className">) {
      return cn(
        "lk-icon-btn-variant--" + variant,
        "lk-colorgroup--" + color,
        fontClass && fontClass,
        className,
      );
    }

    const button = (
      <BaseButton
        ref={ref}
        className={buttonClasses({ variant, color, fontClass, className })}
        data-lk-icon-size-modifier={iconSizeModifier}
        {...props}
        // After the spread, so a host that renders the button (MenuTrigger, TooltipTrigger) can't replace it and unstyle it
        data-slot="icon-button"
      >
        <div>
          <Icon
            name={iconName}
            strokeWidth={getIconStrokeWidth(fontClass)}
          ></Icon>
        </div>
        <StateLayer></StateLayer>
      </BaseButton>
    );

    // No tooltip unless it's turned on and has something to say
    if (
      !showTooltip ||
      tooltipContent === undefined ||
      tooltipContent === null ||
      tooltipContent === false
    ) {
      return button;
    }

    // Base UI's trigger directly, not LiftKit's TooltipTrigger, which would replace the button's data-slot
    return (
      <Tooltip>
        <TooltipPrimitive.Trigger render={button} delay={TOOLTIP_DELAY_MS} />
        <TooltipContent>{tooltipContent}</TooltipContent>
      </Tooltip>
    );
  },
);
