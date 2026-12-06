import "./lk-state-layer.css";

export interface LkStateLayerProps {
  /** The color of the overlay. `currentColor` uses the parent's text color, so it suits any background. */
  bgColor?: LkColor | "currentColor";
  /**
   * Shows a state all the time instead of on interaction, when something higher up controls it (e.g. an option that
   * stays marked while selected). `hover` looks like a hovered element, `focus` like a focused or pressed one, and
   * `active` is a fainter marker for "selected".
   */
  forcedState?: "hover" | "active" | "focus";
}

/**
 * The overlay that shows hover, focus and press feedback on an interactive element. Put it as the last child of an
 * element with `position: relative`: it covers the element and fades in when the element is hovered, focused or
 * pressed. Button, IconButton and Card include one.
 */

export function StateLayer({ bgColor = "currentColor", forcedState }: LkStateLayerProps) {
  return (
    <>
      <div
        data-lk-component="state-layer"
        className={bgColor !== "currentColor" ? `bg-${bgColor}` : ""}
        style={bgColor === "currentColor" ? { backgroundColor: "currentColor" } : {}}
        {...(forcedState && { "data-lk-forced-state": forcedState })}
      ></div>
    </>
  );
}
