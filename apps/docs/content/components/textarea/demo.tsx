import { Field, FieldLabel, Textarea, type LkTextareaProps } from "liftkit";

export default function TextareaDemo(knobs: LkTextareaProps) {
  return (
    <Field>
      <FieldLabel>Message</FieldLabel>
      <Textarea placeholder="Write a message" {...knobs} />
    </Field>
  );
}
