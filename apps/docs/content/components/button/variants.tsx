import { Button } from "liftkit";

export default function ButtonVariants() {
  return (
    <div className="flex-h items-center gap-sm">
      <Button variant="fill" label="Fill" />
      <Button variant="outline" label="Outline" />
      <Button variant="text" label="Text" />
    </div>
  );
}
