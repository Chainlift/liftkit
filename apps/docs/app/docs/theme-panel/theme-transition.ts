import "./theme-transition.css";
import { flushSync } from "react-dom";

/** How long a theme swap takes (theme-transition.css reads the same number). */
const SWAP_MS = 600;
/** The longest to wait for web fonts before showing the new theme anyway. */
const FONT_WAIT_MS = 500;

/**
 * Docs-only: runs a theme swap as a view transition, so the page eases from the old theme to the new one instead of
 * jumping. Everything cross-fades (colors, fonts, the rest of the page), and the elements named in
 * theme-transition.css (the header and the home page's logo, slogan and button) morph from their old box to their new
 * one, which is how the position and size changes of a new scale factor are animated. The browser animates snapshots,
 * so no layout runs per frame.
 *
 * Use it for one-shot swaps (a preset, a random theme, a reset), not for a slider, which sends a change per tick.
 * Browsers without view transitions, and visitors who prefer reduced motion, get the swap with no animation.
 */
export function swapTheme(update: () => void) {
  const startViewTransition = (
    document as Document & {
      startViewTransition?: (callback: () => Promise<void>) => {
        ready: Promise<unknown>;
        finished: Promise<unknown>;
      };
    }
  ).startViewTransition;
  if (
    !startViewTransition ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    update();
    return;
  }
  const root = document.documentElement;
  root.dataset.themeSwap = "";
  root.style.setProperty("--theme-swap-duration", `${SWAP_MS}ms`);
  const transition = startViewTransition.call(document, async () => {
    // flushSync, so React has rendered the new theme, and the injector has put its CSS in the document, by the time the
    // transition takes its "after" snapshot
    flushSync(update);
    // Let the new styles settle, and give a new web font a moment to arrive, so the "after" frame isn't the fallback.
    // (A timeout, not requestAnimationFrame: rendering is paused while this runs.)
    await new Promise((resolve) => setTimeout(resolve, 0));
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS)),
    ]);
  });
  // If the browser can't take a snapshot (say, two elements share a name) it skips the animation; the theme still
  // changes, so the rejections are swallowed rather than reported as errors
  transition.ready.catch(() => {});
  transition.finished
    .catch(() => {})
    .finally(() => {
      delete root.dataset.themeSwap;
      root.style.removeProperty("--theme-swap-duration");
    });
}
