import { Field, FieldLabel, Input, type InputProps } from "liftkit";

export default function InputDemo(knobs: InputProps) {
  return (
    <Field>
      <FieldLabel>Name</FieldLabel>
      <Input placeholder="Enter your name" {...knobs} />
    </Field>
  );
}
