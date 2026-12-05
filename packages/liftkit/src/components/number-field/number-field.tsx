"use client";

import { cn } from "../../lib/cn";
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";
import type { InputProps } from "../input/input";
import "./lk-number-field.css";

export type NumberFieldProps = NumberFieldPrimitive.Root.Props & {
  /**
   * Sizes the field proportionally: text, padding, and corners all scale from this font class.
   * Defaults to the size of the surrounding text.
   */
  fontClass?: InputProps["fontClass"];
};

function NumberField({ className, fontClass, ...props }: NumberFieldProps) {
  return <NumberFieldPrimitive.Root data-slot="number-field" className={cn(fontClass, className)} {...props} />;
}

function NumberFieldScrubArea({ className, ...props }: NumberFieldPrimitive.ScrubArea.Props) {
  return <NumberFieldPrimitive.ScrubArea data-slot="number-field-scrub-area" className={cn(className)} {...props} />;
}

function NumberFieldScrubAreaCursor({ className, ...props }: NumberFieldPrimitive.ScrubAreaCursor.Props) {
  return (
    <NumberFieldPrimitive.ScrubAreaCursor
      data-slot="number-field-scrub-area-cursor"
      className={cn(className)}
      {...props}
    />
  );
}

function NumberFieldGroup({ className, ...props }: NumberFieldPrimitive.Group.Props) {
  return <NumberFieldPrimitive.Group data-slot="number-field-group" className={cn(className)} {...props} />;
}

function NumberFieldInput({ className, ...props }: NumberFieldPrimitive.Input.Props) {
  return <NumberFieldPrimitive.Input data-slot="number-field-input" className={cn(className)} {...props} />;
}

function NumberFieldIncrement({ className, ...props }: NumberFieldPrimitive.Increment.Props) {
  return <NumberFieldPrimitive.Increment data-slot="number-field-increment" className={cn(className)} {...props} />;
}

function NumberFieldDecrement({ className, ...props }: NumberFieldPrimitive.Decrement.Props) {
  return <NumberFieldPrimitive.Decrement data-slot="number-field-decrement" className={cn(className)} {...props} />;
}

export {
  NumberField,
  NumberFieldScrubArea,
  NumberFieldScrubAreaCursor,
  NumberFieldGroup,
  NumberFieldInput,
  NumberFieldIncrement,
  NumberFieldDecrement,
};
