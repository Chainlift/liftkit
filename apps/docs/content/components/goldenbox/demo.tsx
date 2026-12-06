import { GoldenBox, type LkGoldenBoxProps } from "liftkit";

export default function GoldenBoxDemo(knobs: LkGoldenBoxProps) {
  return (
    <GoldenBox className="bg-surfacecontainerhigh rounded-md" {...knobs}>
      <p className="heading">Thunder Ridge</p>
    </GoldenBox>
  );
}
