"use client";

import { useMemo } from "react";
import "./lk-goldenbox.css";

export interface LkGoldenBoxProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * The font class the padding is sized from: one font size of that class on every side. Use the largest font class
   * inside the box. `none` pads like `body`.
   */
  scaleFactor?: LkFontClass | "none";
  /**
   * Sides whose padding is optically corrected: reduced to the font size divided by its line height, which makes up
   * for the empty space a line height adds above and below text, so the text looks evenly inset.
   */
  opticalCorrection?: "top" | "left" | "right" | "bottom" | "x" | "y" | "all" | "none";
  /** Sides with no padding at all, e.g. for an image that runs to the edge. */
  noPadding?: "top" | "left" | "right" | "bottom" | "x" | "y" | "all" | "none";
  /** The box's content. */
  children?: React.ReactNode;
}

/**
 * A box padded in proportion to the text inside it, with optional optical correction. Other props go to its `<div>`.
 */
export function GoldenBox({
  scaleFactor = "body",
  opticalCorrection = "none",
  noPadding = "none",
  children,
  ...restProps
}: LkGoldenBoxProps) {
  const lkGoldenBoxAttrs = useMemo(() => propsToDataAttrs({ scaleFactor }, "golden-box"), [scaleFactor]);

  return (
    <div
      data-lk-component="golden-box"
      data-lk-golden-box-optical-correction={opticalCorrection}
      data-lk-golden-box-no-padding={noPadding}
      {...lkGoldenBoxAttrs}
      {...restProps}
    >
      {children}
    </div>
  );
}

export function propsToDataAttrs(props: Record<string, unknown>, baseAttr: string): Record<string, string> {
  const dataAttrs: Record<string, string> = {};

  Object.entries(props).forEach(([key, value]) => {
    // Only process serializable values
    if (value === undefined || value === null || typeof value === "function" || typeof value === "object") return;

    const kebabKey = key.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();

    dataAttrs[`data-lk-${baseAttr}-${kebabKey}`] = String(value);
  });

  return dataAttrs;
}
