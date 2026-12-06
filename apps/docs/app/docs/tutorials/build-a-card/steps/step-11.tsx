import { Button, Card, Field, FieldLabel, Form, Input } from "liftkit";

export function MyCard() {
  return (
    <Card scaleFactor="title3" opticalCorrection="top" className="shadow-xl">
      <h2 className="title3-bold mb-xs">Save changes?</h2>
      <p className="color-onsurfacelow mb-md">Saving will overwrite the previous version.</p>
      <Form className="mb-md">
        <Field>
          <FieldLabel>Change note</FieldLabel>
          <Input />
        </Field>
      </Form>
      <div className="flex justify-end gap-sm">
        <Button variant="outline" color="error" label="Discard" startIcon="x" />
        <Button label="Save" startIcon="check" />
      </div>
    </Card>
  );
}
