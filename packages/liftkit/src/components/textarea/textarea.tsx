/**
 * LIFTKIT COMPONENT. Not a Base UI component: Base UI has no Textarea. It is built on Base UI's Input, rendered as a
 * `<textarea>`, so the Field wiring (label, description, error, validity) comes from Base UI.
 */
"use client";

import type { ComponentProps } from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "../../lib/cn";
import type { InputProps } from "../input/input";
import "./lk-textarea.css";

export type LkTextareaProps = Omit<ComponentProps<"textarea">, "value" | "defaultValue"> & {
  /** The value of the textarea. Use when controlled. */
  value?: string;
  /** The default value of the textarea. Use when uncontrolled. */
  defaultValue?: string;
  /** Called with the new value whenever it changes. Use when controlled. */
  onValueChange?: InputPrimitive.Props["onValueChange"];
  /**
   * Sizes the textarea proportionally: text, padding, and corners all scale from this font class.
   * Defaults to the size of the surrounding text.
   */
  fontClass?: InputProps["fontClass"];
};

/**
 * A multi-line text field that works with Field. Same look as Input.
 *
 * @param rows - Visible lines of text. Defaults to 3
 * @param fontClass - Sizes the textarea from a font class. Defaults to the surrounding text size
 * @param onValueChange - Called with the new value whenever it changes
 * @param props - Additional props passed through to the textarea element
 */
export function Textarea({ rows = 3, fontClass, className, ...props }: LkTextareaProps) {
  return (
    <InputPrimitive
      data-lk-component="textarea"
      render={<textarea rows={rows} />}
      className={cn(fontClass, className)}
      // Base UI types Input's props for an <input>; this renders a <textarea>, so the event types differ
      {...(props as InputPrimitive.Props)}
    />
  );
}
