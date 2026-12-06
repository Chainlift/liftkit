import * as React from "react";
import {
  Field,
  FieldLabel,
  NumberField,
  type NumberFieldProps,
  NumberFieldGroup,
  NumberFieldInput,
  NumberFieldIncrement,
  NumberFieldDecrement,
} from "liftkit";
export default function NumberFieldDemo(knobs: NumberFieldProps) {
  return (
    <Field>
      <FieldLabel>Amount</FieldLabel>
      <NumberField defaultValue={100} {...knobs}>
        <NumberFieldGroup>
          <NumberFieldDecrement>
            <MinusIcon />
          </NumberFieldDecrement>
          <NumberFieldInput />
          <NumberFieldIncrement>
            <PlusIcon />
          </NumberFieldIncrement>
        </NumberFieldGroup>
      </NumberField>
    </Field>
  );
}

function PlusIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      stroke="currentcolor"
      strokeWidth="1.6"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M0 5H5M10 5H5M5 5V0M5 5V10" />
    </svg>
  );
}

function MinusIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      stroke="currentcolor"
      strokeWidth="1.6"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M0 5H10" />
    </svg>
  );
}
