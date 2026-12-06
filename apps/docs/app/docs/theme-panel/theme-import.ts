import type { ThemeState } from "./types";
import { INPUTS_MARKER } from "./theme-export";
import { parsePersistedTheme } from "./theme-persistence";

/**
 * Reads an exported theme CSS file back into a theme state, from the comment that exportThemeCSS puts at the end of the
 * file. Returns null if the text has no such comment or it isn't a LiftKit theme, so a stray CSS file is never applied.
 * Anything missing or invalid inside it falls back to the defaults, like a saved theme does.
 */
export function parseThemeCSS(text: string): Partial<ThemeState> | null {
  const match = text.match(new RegExp(`/\\*\\s*${INPUTS_MARKER}\\s*([\\s\\S]*?)\\*/`));
  if (!match) return null;
  try {
    // exportThemeCSS wrote "*\/" for any "*/" inside the JSON, so the comment couldn't end early
    const data = JSON.parse(match[1].replace(/\*\\\//g, "*/"));
    if (!data || typeof data !== "object" || data.format !== "liftkit-theme" || data.version !== 1) return null;
    return parsePersistedTheme({ ...data, version: 1, activePresetId: data.basedOnPreset ?? null });
  } catch {
    return null;
  }
}
