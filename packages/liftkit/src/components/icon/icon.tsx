"use client";

import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import { useCustomIcons } from "./icon-provider";
import "./lk-icon.css";

export interface LkIconProps extends React.HTMLAttributes<HTMLElement> {
  name?: LkIconName;
  fontClass?: Exclude<LkFontClass, `${string}-bold` | `${string}-mono`>;
  color?: LkColor | "currentColor";
  display?: "block" | "inline-block" | "inline";
  width?: string;
  height?: string;
  strokeWidth?: number;
  opticShift?: boolean; //if true, pulls icon slightly upward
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
