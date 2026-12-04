import { Button, Card, Form, Input } from "liftkit";

export function MyCard() {
  return (
    <Card>
      <h2 className="title3-bold mb-xs">Save changes?</h2>
      <p>Saving will overwrite the previous version.</p>
      <Form>
        <Input />
      </Form>
      <div className="flex justify-end gap-sm">
        <Button variant="outline" label="Discard" />
        <Button label="Save" />
      </div>
    </Card>
  );
}
