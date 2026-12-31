import type {
  ColorMode,
  ColorScheme,
  FontAssignments,
  FontClassOverrides,
  FontFamilies,
  FontSizeSteps,
  LayoutMode,
  SchemeVariant,
  ThemeSeedColors,
  ThemeState,
  ToneOverrides,
} from "./types";
import { resolveTheme } from "./theme-engine";
import { getCategoryFor, googleFamilyParam } from "./font-catalog";
import {
  SHADCN_DARK_VARIANT,
  SHADCN_IMPORTS,
  SHADCN_TOKENS_COMMENT,
  buildShadcnSemanticSection,
  buildShadcnThemeBridge,
} from "./theme-shadcn";
import { buildLockedSchemeRules, buildScaleRules, buildTailwindFontClassUtilities, buildTailwindThemeBlock } from "./theme-css";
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
  layoutMode: LayoutMode,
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
    ...buildFontClassOverrideRules(fontClassOverrides, indent, layoutMode),
    ...buildFontSizeRules(fontSizeSteps, indent, layoutMode),
  ].join("\n");
}

/** Marks the comment at the end of an exported file that holds the panel's inputs (read back by theme-import.ts). */
export const INPUTS_MARKER = "liftkit-theme:inputs";

/**
 * The panel's inputs as embedded in an exported CSS file, so the file can be loaded back into Customize. The field
 * names match ThemePreset (presets.ts), so the block can become a preset by adding an id and a name. `basedOnPreset` is
 * the preset the theme started from (it may have been modified since), or null.
 */
export interface ThemeCSSInputs {
  format: "liftkit-theme";
  version: 1;
  basedOnPreset: string | null;
  colorMode: ColorMode;
  colorScheme: ColorScheme;
  schemeVariant: SchemeVariant;
  scaleFactor: number;
  layoutMode: ThemeState["layoutMode"];
  cssFramework: ThemeState["cssFramework"];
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
}

function buildInputsComment(state: ThemeState): string {
  const inputs: ThemeCSSInputs = {
    format: "liftkit-theme",
    version: 1,
    basedOnPreset: state.activePresetId,
    colorMode: state.colorMode,
    colorScheme: state.colorScheme,
    schemeVariant: state.schemeVariant,
    scaleFactor: state.scaleFactor,
    layoutMode: state.layoutMode,
    cssFramework: state.cssFramework,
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
  };
  // A "*/" in the JSON would end the comment early; "*\/" is the same string in JSON
  const json = JSON.stringify(inputs, null, 2).replace(/\*\//g, "*\\/");
  return `/* ${INPUTS_MARKER}\n${json}\n*/\n`;
}

/**
 * The theme as one CSS file, meant to be saved in the user's project and imported once in their root file, in place of
 * `liftkit/styles.css`. It imports that stylesheet first, then re-declares the values Customize controls on
 * :root (and in the dark scheme), so the later declarations win. The panel's inputs are embedded at the end so the file
 * can be loaded back into Customize. No timestamp, so exporting the same theme twice gives the same file.
 */
export function exportThemeCSS(state: ThemeState): string {
  if (state.cssFramework === "shadcn") return exportShadcnCSS(state);
  const resolved = resolveTheme(state);

  let css = `/* LiftKit custom theme, made with LiftKit Customize.\n`;
  if (state.cssFramework === "tailwind") {
    // Tailwind only reads @theme and @utility from CSS it compiles, so the file has to be imported from its entry stylesheet
    css += `   Import this file once, in place of "liftkit/styles.css", from the stylesheet that imports Tailwind\n`;
    css += `   (Tailwind only reads the @theme and @utility rules below from CSS it compiles), like this:\n`;
    css += `     @import "tailwindcss";\n`;
    css += `     @import "./custom-theme.css";\n`;
    css += `   It loads liftkit/styles.css first, then replaces the values below. To edit it later, open Customize and use\n`;
    css += `   Load theme CSS. */\n`;
  } else {
    css += `   Import this file once, in your app's root file, in place of "liftkit/styles.css": it loads that stylesheet\n`;
    css += `   first, then replaces the values below. To edit it later, open Customize and use Load theme CSS. */\n`;
  }
  css += `@import "liftkit/styles.css";\n`;
  // A Google Fonts @import (when there are families) must come before any rule; it ends with a blank line
  css += buildFontsImport(state.fontFamilies) || "\n";

  const fontRules = buildFontRules(
    state.fontFamilies,
    state.fontAssignments,
    state.fontClassOverrides,
    state.fontSizeSteps,
    state.layoutMode,
    "  ",
  );
  // A locked Color scheme: resolveTheme already gave both palettes the same values; each block also carries that
  // scheme's shadow and component tokens and its color-scheme, so nothing of the other scheme is left.
  const locked = state.colorScheme === "system" ? null : state.colorScheme;
  const lockedLight = locked ? `\n${buildLockedSchemeRules(locked, "  ")}` : "";
  const lockedDark = locked ? `\n${buildLockedSchemeRules(locked, "    ")}` : "";
  css += `:root {\n${buildScaleRules(state)}\n${buildCssBlock(resolved.light, "  ")}${lockedLight}\n${fontRules}\n}\n\n`;
  css += `@media (prefers-color-scheme: dark) {\n  :root {\n${buildCssBlock(resolved.dark, "    ")}${lockedDark}\n  }\n}\n\n`;
  // Tailwind: the semantic colors and spacing sizes as theme variables, and the font classes as utilities, so Tailwind's classes can use them
  if (state.cssFramework === "tailwind")
    css += `${buildTailwindThemeBlock()}\n\n${buildTailwindFontClassUtilities()}\n\n`;
  css += buildInputsComment(state);

  return css;
}

/**
 * The shadcn version of the theme file. It doesn't import `liftkit/styles.css`: it opens with Tailwind and shadcn's
 * stylesheet, writes the LiftKit tokens (light on :root, dark on .dark, since shadcn switches on the class, not the OS
 * preference), points shadcn's semantic tokens at them, and bridges those into Tailwind's theme.
 */
function exportShadcnCSS(state: ThemeState): string {
  const resolved = resolveTheme(state);
  const fontRules = buildFontRules(
    state.fontFamilies,
    state.fontAssignments,
    state.fontClassOverrides,
    state.fontSizeSteps,
    state.layoutMode,
    "  ",
  );
  // A locked Color scheme adds that scheme's shadow and component tokens to both blocks, as in the other output
  const locked = state.colorScheme === "system" ? null : state.colorScheme;
  const lockedRules = locked ? `\n${buildLockedSchemeRules(locked, "  ")}` : "";

  let css = `/* LiftKit custom theme for shadcn, made with LiftKit Customize.\n`;
  css += `   Import this file once, in your app's root CSS file, in place of the theme variables shadcn generated.\n`;
  css += `   To edit it later, open Customize and use Load theme CSS. */\n`;
  css += SHADCN_IMPORTS;
  // A Google Fonts @import has to come with the other @imports, before any rule
  css += buildFontsImport(state.fontFamilies) || "\n";
  css += `${SHADCN_DARK_VARIANT}\n\n`;
  css += `${SHADCN_TOKENS_COMMENT}\n\n`;
  css += `:root {\n${buildScaleRules(state)}\n${buildCssBlock(resolved.light, "  ")}${lockedRules}\n${fontRules}\n}\n\n`;
  css += `.dark {\n${buildCssBlock(resolved.dark, "  ")}${lockedRules}\n}\n\n`;
  css += `${buildShadcnSemanticSection()}\n\n`;
  css += `${buildShadcnThemeBridge()}\n\n`;
  css += buildInputsComment(state);
  return css;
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
 * Trigger a file download of the theme as one CSS file.
 */
export function downloadThemeCSS(state: ThemeState): void {
  downloadFile("custom-theme.css", exportThemeCSS(state), "text/css");
}

/** Copy the theme CSS (what the download would contain) to the clipboard. Resolves false if the browser refuses. */
export async function copyThemeCSS(state: ThemeState): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(exportThemeCSS(state));
    return true;
  } catch {
    return false;
  }
}
