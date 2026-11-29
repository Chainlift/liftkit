"use client";

import React from "react";
import { cn } from "../../lib/cn";
import { Button as BaseButton } from "@base-ui/react/button";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { Icon } from "../icon/icon";
import { StateLayer } from "../state-layer/state-layer";
import { Tooltip, TooltipContent } from "../tooltip/tooltip";
import { LkStateLayerProps } from "../state-layer/state-layer";
import { IconName } from "lucide-react/dynamic";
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

/** What the button shows: a lucide icon by name, or your own glyph. Pass one. */
type IconButtonGlyphProps =
  | {
      /** The name of a lucide icon. */
      iconName: IconName;
      customGlyph?: undefined;
    }
  | {
      /**
       * A React component, such as an svg, rendered instead of a LiftKit Icon. It receives `width` and `height` of 1em
       * and `aria-hidden`. Paint it with `currentColor` so it follows the button's color.
       */
      customGlyph: React.ComponentType<React.SVGProps<SVGSVGElement>>;
      iconName?: undefined;
    };

export type IconButtonProps = React.ComponentPropsWithoutRef<typeof BaseButton> &
  IconButtonGlyphProps & {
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
  stateLayerOverride?: LkStateLayerProps; // Optional override for state layer properties
  variant?: "fill" | "outline" | "text";
  color?: LkColorWithOnToken;
  /** Shows a tooltip on hover and focus. Off by default. Needs `tooltipContent` to show anything. */
  showTooltip?: boolean;
  /** What the tooltip says. Ignored unless `showTooltip` is true. */
  tooltipContent?: React.ReactNode;
};

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    className,
    variant = "fill",
    color = "primary",
    iconName,
    customGlyph: CustomGlyph,
    fontClass = "body",
    stateLayerOverride,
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
    return cn("lk-icon-btn-variant--" + variant, "lk-colorgroup--" + color, fontClass && fontClass, className);
  }

  const button = (
    <BaseButton
      ref={ref}
      className={buttonClasses({ variant, color, fontClass, className })}
      {...props}
      // After the spread, so a host that renders the button (MenuTrigger, TooltipTrigger) can't replace it and unstyle it
      data-slot="icon-button"
    >
      <div>
        {CustomGlyph ? (
          // Same wrapper attributes as Icon, so the icon stylesheet sizes and centers it the same way
          <div data-lk-component="icon" data-slot="icon">
            <CustomGlyph width="1em" height="1em" aria-hidden="true" focusable="false" />
          </div>
        ) : (
          <Icon name={iconName} strokeWidth={getIconStrokeWidth(fontClass)}></Icon>
        )}
      </div>
      <StateLayer></StateLayer>
    </BaseButton>
  );

  // No tooltip unless it's turned on and has something to say
  if (!showTooltip || tooltipContent === undefined || tooltipContent === null || tooltipContent === false) {
    return button;
  }

  // Base UI's trigger directly, not LiftKit's TooltipTrigger, which would replace the button's data-slot
  return (
    <Tooltip>
      <TooltipPrimitive.Trigger render={button} />
      <TooltipContent>{tooltipContent}</TooltipContent>
    </Tooltip>
  );
});
