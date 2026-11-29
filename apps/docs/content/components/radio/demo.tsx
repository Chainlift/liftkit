"use client";
import { Field, FieldLabel, Radio, RadioIndicator, RadioGroup } from "liftkit";

export default function RadioDemo() {
  return (
    <Field>
      <FieldLabel nativeLabel={false} render={<div />}>
        Best apple
      </FieldLabel>
      <RadioGroup defaultValue="fuji-apple" className="flex-v gap-xs">
        <label>
          <Radio value="fuji-apple">
            <RadioIndicator />
          </Radio>
          Fuji
        </label>

        <label>
          <Radio value="gala-apple">
            <RadioIndicator />
          </Radio>
          Gala
        </label>

        <label>
          <Radio value="granny-smith-apple">
            <RadioIndicator />
          </Radio>
          Granny Smith
        </label>
      </RadioGroup>
    </Field>
  );
}
