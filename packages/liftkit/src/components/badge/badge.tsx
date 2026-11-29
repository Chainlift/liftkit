/**
 * LIFTKIT COMPONENT. Not a Base UI component: Base UI has no Badge, so LiftKit builds this one itself.
 */
import type { ComponentProps } from "react";
import type { IconName } from "lucide-react/dynamic";
import { cn } from "../../lib/cn";
import { Icon } from "../icon/icon";
import "./lk-badge.css";

export type LkBadgeProps = Omit<ComponentProps<"span">, "color"> & {
  /** Text content for the badge. Falls back to children. */
  label?: string;
  /** Visual style variant. @default "fill" */
  variant?: "fill" | "outline";
  /** The color group the badge is painted with. @default "primary" */
  color?: LkColorWithOnToken;
  /** An icon before the label. */
  startIcon?: IconName;
  /** An icon after the label. */
  endIcon?: IconName;
  /**
   * Sizes the badge proportionally: text, padding, and gap all scale from this font class.
   * Defaults to the size of the surrounding text.
   */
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

/**
 * A small, non-interactive pill for a status or a count: a Button's look without the click. It has no state layer
 * and no text variant.
 *
 * @param label - Text content. Falls back to children
 * @param variant - "fill" or "outline". Defaults to "fill"
 * @param color - Any color group with an on-token. Defaults to "primary"
 * @param startIcon - Icon before the label
 * @param endIcon - Icon after the label
 * @param fontClass - Sizes the badge from a font class. Defaults to the surrounding text size
 * @param props - Additional props passed through to the root span element
 */
export function Badge({
  label,
  variant = "fill",
  color = "primary",
  startIcon,
  endIcon,
  fontClass = "caption",
  className,
  children,
  ...props
}: LkBadgeProps) {
  return (
    <span
      data-lk-component="badge"
      data-lk-badge-variant={variant}
      className={cn("lk-colorgroup--" + color, fontClass, className)}
      {...props}
    >
      {startIcon && <Icon strokeWidth={2.5} name={startIcon} data-lk-icon-position="start" />}
      <span data-lk-badge-child="badge-text">{label ?? children}</span>
      {endIcon && <Icon strokeWidth={2.5} name={endIcon} data-lk-icon-position="end" />}
    </span>
  );
}
