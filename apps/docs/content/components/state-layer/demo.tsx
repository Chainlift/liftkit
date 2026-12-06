import { StateLayer, type LkStateLayerProps } from "liftkit";

export default function StateLayerDemo(knobs: LkStateLayerProps) {
  return (
    <div className="relative p-md rounded-md bg-surfacecontainerhigh cursor-pointer" tabIndex={0}>
      <p className="body">Hover, focus or press me</p>
      <StateLayer {...knobs} />
    </div>
  );
}
