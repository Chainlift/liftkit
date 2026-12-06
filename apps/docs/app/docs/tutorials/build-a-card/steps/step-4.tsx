import { Button, Card, Field, FieldLabel, Form, Input } from "liftkit";

export function MyCard() {
  return (
    <Card>
      <h2 className="title3-bold mb-xs">Save changes?</h2>
      <p>Saving will overwrite the previous version.</p>
      <Form>
        <Field>
          <FieldLabel>Change note</FieldLabel>
          <Input />
        </Field>
      </Form>
      <div className="flex justify-end gap-sm">
        <Button variant="outline" label="Discard" />
        <Button label="Save" />
      </div>
    </Card>
  );
}
