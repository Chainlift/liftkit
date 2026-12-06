import "./lk-placeholder.css";

export type LkPlaceholderProps = {
  /** The text shown in the box, e.g. "Sidebar". */
  label: string;
};

/**
 * A labeled box that fills its parent, marking where content will go (for wireframes and layout work). Section and
 * Container render one when they have no children.
 */
export function Placeholder({ label }: LkPlaceholderProps) {
  return (
    <div data-lk-component="placeholder">
      <span className="capline">{label}</span>
    </div>
  );
}
