import { Card, type LkCardProps } from "liftkit";

export default function CardDemo(knobs: LkCardProps) {
  return (
    <Card className="max-w-6xl" {...knobs}>
      <h3 className="heading-bold mb-2xs">Thunder Ridge</h3>
      <p className="body">Running normally. The wait is about 25 minutes.</p>
    </Card>
  );
}
