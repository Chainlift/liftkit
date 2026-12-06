import { Button } from "liftkit";

export default function ButtonSizing() {
  return (
    <div className="flex-v gap-sm w-5xl">
      <Button className="w-full" label="Centered without icons" />
      <Button className="w-full" startIcon="arrow-right" label="Start-aligned with an icon" />
      <Button className="w-3xl" label="A label too long for this button" />
    </div>
  );
}
