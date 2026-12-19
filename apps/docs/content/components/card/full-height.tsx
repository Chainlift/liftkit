import { Card } from "liftkit";

export default function CardFullHeight() {
  return (
    <div className="flex gap-md">
      <div className="h-3xl w-full">
        <Card className="w-full" color="surfacecontainer">
          <p className="body">Hugs its content (default).</p>
        </Card>
      </div>
      <div className="h-3xl w-full">
        <Card className="w-full h-full" color="primarycontainer" fullHeight>
          <p className="body">Fills the height of its parent.</p>
        </Card>
      </div>
    </div>
  );
}
