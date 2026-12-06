import rehypePrettyCode from "rehype-pretty-code";
import { lkShikiTheme } from "./shiki-theme.mjs";

/**
 * rehype-pretty-code with LiftKit's Shiki theme. next.config.ts names plugins as strings (so Turbopack can load them),
 * and a theme object can't be passed that way, so the plugin is pre-configured here.
 */
export default function rehypeLkCode(options) {
  return rehypePrettyCode({ theme: lkShikiTheme, ...options });
}
