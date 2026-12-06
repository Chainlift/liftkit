"use client";

import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import { useCustomIcons } from "./icon-provider";
import "./lk-icon.css";

export interface LkIconProps extends React.HTMLAttributes<HTMLElement> {
  /**
   * The icon to show: a [lucide](https://lucide.dev/icons) icon name in kebab case (`arrow-right`), or the name of an
   * icon registered with IconProvider, which wins over a lucide icon of the same name.
   */
  name?: LkIconName;
  /** Sizes the icon like text in this font class. Without it, the icon follows the font size it sits in. */
  fontClass?: Exclude<LkFontClass, `${string}-bold` | `${string}-mono`>;
  /** The color token the icon is drawn in. `currentColor` takes the color of the surrounding text. */
  color?: LkColor | "currentColor";
  /** Not used yet: Icon doesn't apply it. Set the display with a class or `style` instead. */
  display?: "block" | "inline-block" | "inline";
  /** The width of the drawing (the SVG) inside the icon's box, as a CSS length. */
  width?: string;
  /** The height of the drawing (the SVG) inside the icon's box, as a CSS length. */
  height?: string;
  /** The thickness of the icon's lines, in SVG units (lucide icons are drawn on a 24-unit grid). */
  strokeWidth?: number;
  /** Pulls the icon up a little (a quarter step of the scale factor), so it lines up optically with the text beside it. */
  opticShift?: boolean;
  /** Fills the icon's shapes, with any SVG `fill` value (`currentColor`, a color). Lucide icons are outlines, so they're unfilled without it. */
  fill?: string;
}

export function Icon({
  name = "roller-coaster",
  fontClass,
  color = "currentColor",
  width = "1em",
  height = "1em",
  strokeWidth = 2,
  opticShift = false,
  fill,
  ...props
}: LkIconProps) {
  // An icon registered with IconProvider wins over a lucide icon of the same name
  const CustomIcon = useCustomIcons()[name];
  const paint = color === "currentColor" ? "currentColor" : `var(--lk-${color})`;
  return (
    <div data-lk-component="icon" data-slot="icon" data-lk-icon-offset={opticShift} {...props} data-lk-icon-font-class={fontClass}>
      {CustomIcon ? (
        <CustomIcon
          width={width}
          height={height}
          color={paint}
          strokeWidth={strokeWidth}
          aria-hidden="true"
          focusable="false"
          {...(fill && { fill })}
        />
      ) : (
        <DynamicIcon
          name={name as IconName}
          width={width}
          height={height}
          color={paint}
          strokeWidth={strokeWidth}
          {...(fill && { fill })}
        />
      )}
    </div>
  );
}
