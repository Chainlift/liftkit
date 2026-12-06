import { flushSync } from "react-dom";

/**
 * Docs-only: runs a screen change in the theme panel as a view transition, so the old screen slides out and the new
 * one slides in (the animations are in theme-panel.css, on the element with the lk-panel-screen class). "forward"
 * goes deeper into the panel, "back" returns. Browsers without view transitions, and visitors who prefer reduced
 * motion, get the change with no animation.
 */
export function navigatePanel(update: () => void, direction: "forward" | "back") {
  const root = document.documentElement;
  const startViewTransition = (document as Document & { startViewTransition?: (callback: () => void) => { finished: Promise<unknown> } })
    .startViewTransition;
  if (!startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update();
    return;
  }
  root.dataset.panelNav = direction;
  // flushSync, so the new screen is in the DOM when the transition takes its "after" snapshot
  const transition = startViewTransition.call(document, () => flushSync(update));
  transition.finished.finally(() => delete root.dataset.panelNav);
}
