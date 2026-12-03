import type {
  ColorMode,
  FontAssignments,
  FontClassOverrides,
  FontFamilies,
  FontSizeSteps,
  SchemeVariant,
  ThemeSeedColors,
  ThemeState,
  ToneOverrides,
} from "./types";
import { resolveTheme } from "./theme-engine";
import { getCategoryFor, googleFamilyParam } from "./font-catalog";
import { buildScaleRules } from "./theme-css";
import { FAMILY_2_FALLBACK, MONOSPACE_FALLBACK } from "./defaults";
import {
  buildFontClassOverrideRules,
  buildFontSizeRules,
} from "./font-class-tokens";

function buildCssBlock(tokens: Record<string, string>, indent: string): string {
  return Object.entries(tokens)
    .map(([varName, hex]) => `${indent}--lk-${varName}: ${hex};`)
    .join("\n");
}

function genericFallback(category: string | undefined): string {
  switch (category) {
    case "Serif":
      return "serif";
    case "Monospace":
      return "monospace";
    case "Handwriting":
      return "cursive";
    case "Display":
    case "Sans Serif":
    default:
      return "sans-serif";
  }
}

function slotValue(family: string, emptyValue = "inherit"): string {
  if (!family) return emptyValue;
  const needsQuote = /\s/.test(family);
  const quoted = needsQuote ? `"${family}"` : family;
  return `${quoted}, ${genericFallback(getCategoryFor(family))}`;
}

function buildFontsImport(fontFamilies: FontFamilies): string {
  const unique = Array.from(new Set(fontFamilies.filter((f) => f.length > 0)));
  if (unique.length === 0) return "";
  const params = unique
    .map(googleFamilyParam)
    .join("&");
  return `@import url("https://fonts.googleapis.com/css2?${params}&display=swap");\n\n`;
}

function buildFontRules(
  fontFamilies: FontFamilies,
  fontAssignments: FontAssignments,
  fontClassOverrides: FontClassOverrides,
  fontSizeSteps: FontSizeSteps,
  indent: string,
): string {
  const slots = [
    `${indent}--lk-font-family-1: ${slotValue(fontFamilies[0])};`,
    `${indent}--lk-font-family-2: ${slotValue(fontFamilies[1], FAMILY_2_FALLBACK)};`,
    `${indent}--lk-font-family-3: ${slotValue(fontFamilies[2], MONOSPACE_FALLBACK)};`,
  ];
  const assignments = Object.entries(fontAssignments).map(
    ([group, slot]) =>
      `${indent}--lk-${group}-font-family: var(--lk-font-family-${slot});`,
  );
  return [
    ...slots,
    ...assignments,
    ...buildFontClassOverrideRules(fontClassOverrides, indent),
    ...buildFontSizeRules(fontSizeSteps, indent),
  ].join("\n");
}

/**
 * Generate a complete CSS file with both light and dark schemes.
 */
export function exportThemeCSS(state: ThemeState): string {
  const resolved = resolveTheme(state);

  let css = `/* LiftKit Theme — Generated ${new Date().toISOString()} */\n`;
  css += `/* Seeds: primary=${state.seedColors.primary}, secondary=${state.seedColors.secondary}, tertiary=${state.seedColors.tertiary} */\n\n`;

  css += buildFontsImport(state.fontFamilies);

  const fontRules = buildFontRules(
    state.fontFamilies,
    state.fontAssignments,
    state.fontClassOverrides,
    state.fontSizeSteps,
    "  ",
  );
  css += `:root {\n${buildScaleRules(state)}\n${buildCssBlock(resolved.light, "  ")}\n${fontRules}\n}\n\n`;
  css += `@media (prefers-color-scheme: dark) {\n  :root {\n${buildCssBlock(resolved.dark, "    ")}\n  }\n}\n`;

  return css;
}

/**
 * Every input the theme panel holds, as a JSON file. The field names match ThemePreset (presets.ts), so an export can
 * become a preset by pasting it in and adding an id and a name. `basedOnPreset` is the preset the theme started from
 * (it may have been modified since), or null.
 */
export interface ThemeExportJSON {
  format: "liftkit-theme";
  version: 2;
  exportedAt: string;
  basedOnPreset: string | null;
  colorMode: ColorMode;
  schemeVariant: SchemeVariant;
  scaleFactor: number;
  baseFontSize: ThemeState["baseFontSize"];
  minFontSizePx: number;
  maxFontSizePx: number;
  masterSeed: string;
  seedColors: ThemeSeedColors;
  toneOverrides: ToneOverrides;
  sameTones: boolean;
  fontFamilies: FontFamilies;
  fontAssignments: FontAssignments;
  fontClassOverrides: FontClassOverrides;
  fontSizeSteps: FontSizeSteps;
  /** Every CSS property the theme sets, computed, for `npx liftkit theme` to write into a liftkit-core.css. */
  tokens: ThemeExportTokens;
}

/**
 * The theme as plain CSS custom properties (names with their `--lk-` prefix), so the command line tool needs no color
 * engine: it only swaps values in the user's liftkit-core.css.
 */
export interface ThemeExportTokens {
  /** Set in :root: the scale, the font slots and class mappings, and the font class weights and sizes. */
  root: Record<string, string>;
  /** The light palette, as --lk-light-* properties. */
  light: Record<string, string>;
  /** The dark palette, as --lk-dark-* properties. */
  dark: Record<string, string>;
  /** The Google Fonts @import line for the chosen families, or null when there are none. */
  fontsImport: string | null;
}

/** The `--name: value;` declarations in some CSS, as a map. */
function declarations(css: string): Record<string, string> {
  const found: Record<string, string> = {};
  for (const match of css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) found[match[1]] = match[2].trim();
  return found;
}

function buildExportTokens(state: ThemeState): ThemeExportTokens {
  const resolved = resolveTheme(state);
  // liftkit-core.css derives these two from onsurface (a translucent version of it), so it has no palette value for them
  const derived = new Set(["onsurfacelow", "onsurfacelowest"]);
  const prefixed = (scheme: "light" | "dark") =>
    Object.fromEntries(
      Object.entries(resolved[scheme])
        .filter(([name]) => !derived.has(name))
        .map(([name, hex]) => [`--lk-${scheme}-${name}`, hex]),
    );
  const fontRules = buildFontRules(
    state.fontFamilies,
    state.fontAssignments,
    state.fontClassOverrides,
    state.fontSizeSteps,
    "  ",
  );
  return {
    root: declarations(`${buildScaleRules(state)}\n${fontRules}`),
    light: prefixed("light"),
    dark: prefixed("dark"),
    fontsImport: buildFontsImport(state.fontFamilies).trim() || null,
  };
}

/** The panel's inputs as JSON text. */
export function exportThemeJSON(state: ThemeState): string {
  const data: ThemeExportJSON = {
    format: "liftkit-theme",
    version: 2,
    exportedAt: new Date().toISOString(),
    basedOnPreset: state.activePresetId,
    colorMode: state.colorMode,
    schemeVariant: state.schemeVariant,
    scaleFactor: state.scaleFactor,
    baseFontSize: state.baseFontSize,
    minFontSizePx: state.minFontSizePx,
    maxFontSizePx: state.maxFontSizePx,
    masterSeed: state.masterSeed,
    seedColors: state.seedColors,
    toneOverrides: state.toneOverrides,
    sameTones: state.sameTones,
    fontFamilies: state.fontFamilies,
    fontAssignments: state.fontAssignments,
    fontClassOverrides: state.fontClassOverrides,
    fontSizeSteps: state.fontSizeSteps,
    tokens: buildExportTokens(state),
  };
  return JSON.stringify(data, null, 2) + "\n";
}

function downloadFile(filename: string, text: string, type: string): void {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Trigger a file download of the generated CSS.
 */
export function downloadThemeCSS(state: ThemeState): void {
  downloadFile("liftkit-theme.css", exportThemeCSS(state), "text/css");
}

/**
 * Trigger a file download of the panel's inputs as JSON.
 */
export function downloadThemeJSON(state: ThemeState): void {
  downloadFile(
    "liftkit-theme.json",
    exportThemeJSON(state),
    "application/json",
  );
}

/**
 * The panel's Export: the CSS and the JSON, as two downloads. The second waits a moment, because some browsers drop
 * a download that starts in the same instant as another. (Chrome asks once whether the site may download multiple
 * files.)
 */
export function downloadThemeFiles(state: ThemeState): void {
  downloadThemeCSS(state);
  setTimeout(() => downloadThemeJSON(state), 150);
}

/**
 * Copy the generated CSS to the clipboard.
 */
export async function copyThemeCSS(state: ThemeState): Promise<void> {
  const css = exportThemeCSS(state);
  await navigator.clipboard.writeText(css);
}
