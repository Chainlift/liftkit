import { createCssVariablesTheme } from "shiki/bundle/web";

/**
 * The one Shiki theme every code block uses. It paints tokens with CSS variables (--shiki-token-keyword and so on)
 * instead of fixed colors; syntax-highlight.css maps those to LiftKit color tokens, so code follows the Customizer's
 * palette and light/dark mode. A .mjs file because next.config.ts's MDX plugin loads it too.
 */
export const lkShikiTheme = createCssVariablesTheme({
  name: "liftkit",
  variablePrefix: "--shiki-",
  variableDefaults: {},
  fontStyle: true,
});
