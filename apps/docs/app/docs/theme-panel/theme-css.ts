import { getCategoryFor, googleFamilyParam } from "./font-catalog";
import { FAMILY_2_FALLBACK, MONOSPACE_FALLBACK } from "./defaults";
import {
  STANDARD_FONT_SIZES,
  buildFontClassOverrideRules,
  buildFontSizeRules,
} from "./font-class-tokens";
import type {
  BaseFontSize,
  ColorMode,
  CssFramework,
  ColorScheme,
  FontAssignments,
  FontClassGroup,
  FontClassOverrides,
  FontFamilies,
  FontSizeSteps,
  LayoutMode,
  ResolvedTheme,
} from "./types";

/** Plain module (no "use client"): the injector uses it in the browser, the root layout on the server. */

export function buildCssBlock(
  tokens: Record<string, string>,
  indent: string = "  ",
): string {
  return Object.entries(tokens)
    .map(([varName, hex]) => `${indent}--lk-${varName}: ${hex};`)
    .join("\n");
}

/** The scale factor and base font size settings that become CSS. */
export interface ScaleSettings {
  scaleFactor: number;
  layoutMode: LayoutMode;
  cssFramework: CssFramework;
  baseFontSize: BaseFontSize;
  minFontSizePx: number;
  maxFontSizePx: number;
}

/**
 * The Standard layout mode: the scale factor is fixed at 1.5 and every step, size and font size that liftkit-core.css
 * computes from it is written out as a fixed value instead (in rem, so the root font size still scales them).
 */
const STANDARD_LAYOUT_TOKENS: Record<string, string> = {
  scalefactor: "1.5",

  wholestep: "1.5",
  halfstep: "1.25",
  quarterstep: "1.125",
  eighthstep: "1.0625",
  "wholestep-dec": "0.5",
  "halfstep-dec": "0.25",
  "quarterstep-dec": "0.125",
  "eighthstep-dec": "0.0625",

  "base-md": "1rem",
  "base-sm": "0.75rem",
  "base-xs": "0.5rem",
  "base-2xs": "0.25rem",
  "base-3xs": "0.125rem",
  // "super smalls", only used for border widths and thin lines
  "base-4xs": "0.0625rem",
  "base-5xs": "var(--lk-base-4xs)",
  "base-lg": "1.5rem",
  "base-xl": "2.25rem",
  "base-2xl": "3.375rem",
  "base-3xl": "5rem",
  "base-4xl": "7.5rem",
  "base-5xl": "11.25rem",

  "input-radius": "var(--lk-base-sm)",

  "base-sm-unitless": "0.75",
  "base-xs-unitless": "0.5",
  "base-2xs-unitless": "0.25",
  "base-lg-unitless": "1.25",
  "base-xl-unitless": "1.5",
  "base-2xl-unitless": "1.75",

  "display1-font-size": "3rem",
  "display2-font-size": "2.25rem",
  "title1-font-size": "1.875rem",
  "title2-font-size": "1.5rem",
  "title3-font-size": "1.25rem",
  "heading-font-size": "1.125rem",
  "body-font-size": "1rem",
  // Left as the Dynamic formula on purpose: callout is being deprecated soon, so it isn't given a fixed Standard size.
  "callout-font-size": "calc(1em / var(--lk-eighthstep))",
  "subheading-font-size": "0.875rem",
  "label-font-size": "0.75rem",
  "caption-font-size": "0.6875rem",
  "capline-font-size": "0.6875rem",
};

/**
 * The scale factor (or, in the Standard layout mode, the fixed tokens that replace it), plus the fluid font size when
 * it's chosen: liftkit-core.css has --lk-fluid-font-size (1vw between --lk-font-size-min and --lk-font-size-max), and
 * --lk-base-font-size picks it.
 */
export function buildScaleRules(scale: ScaleSettings, indent: string = "  "): string {
  const rules =
    scale.layoutMode === "standard"
      ? [buildCssBlock(STANDARD_LAYOUT_TOKENS, indent)]
      : [`${indent}--lk-scalefactor: ${scale.scaleFactor};`];
  // Tailwind's (and shadcn's) controls are a fixed half step down in vertical padding: the base-xs size (0.5rem in Standard)
  if (scale.cssFramework !== "vanilla") rules.push(`${indent}--lk-control-pad-y: var(--lk-base-xs);`);
  if (scale.baseFontSize === "1vw") {
    rules.push(`${indent}--lk-font-size-min: ${scale.minFontSizePx}px;`);
    rules.push(`${indent}--lk-font-size-max: ${scale.maxFontSizePx}px;`);
    rules.push(`${indent}--lk-base-font-size: var(--lk-fluid-font-size);`);
  }
  return rules.join("\n");
}

/**
 * Every semantic color token (the LkColor type, less `transparent`, which Tailwind already has), in the order the type
 * lists them. Each one is defined as `--lk-{name}` in liftkit-core.css.
 */
const TAILWIND_COLOR_TOKENS = [
  "primary", "onprimary", "primarycontainer", "onprimarycontainer",
  "secondary", "onsecondary", "secondarycontainer", "onsecondarycontainer",
  "tertiary", "ontertiary", "tertiarycontainer", "ontertiarycontainer",
  "error", "onerror", "errorcontainer", "onerrorcontainer",
  "surface", "onsurface", "onsurfacelow", "onsurfacelowest", "surfacevariant", "onsurfacevariant",
  "shadow", "inversesurface", "scrim", "inverseonsurface", "inverseprimary",
  "success", "onsuccess", "successcontainer", "onsuccesscontainer",
  "warning", "onwarning", "warningcontainer", "onwarningcontainer",
  "info", "oninfo", "infocontainer", "oninfocontainer",
  "primaryfixed", "onprimaryfixed", "primaryfixeddim", "onprimaryfixedvariant",
  "secondaryfixed", "onsecondaryfixed", "secondaryfixeddim", "onsecondaryfixedvariant",
  "tertiaryfixed", "ontertiaryfixed", "tertiaryfixeddim", "ontertiaryfixedvariant",
  "surfacedim", "surfacebright",
  "surfacecontainerlowest", "surfacecontainerlow", "surfacecontainer", "surfacecontainerhigh", "surfacecontainerhighest",
  "outline", "outlinevariant",
] as const satisfies readonly LkColor[];

/** The size steps of the `--lk-base-*` length tokens (liftkit-core.css), smallest to largest. The unitless variants aren't lengths, so they aren't here. */
const TAILWIND_SPACING_SIZES = ["5xs", "4xs", "3xs", "2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl"] as const;

/**
 * The Tailwind output: an `@theme inline` block that adds every semantic color to Tailwind's color namespace
 * (`bg-surface`, `text-onsurface`, `border-outlinevariant`...) and every `--lk-base-*` size to its spacing namespace
 * (`p-md`, `gap-xl`, `mt-3xs`, `w-2xl`...). `inline` makes each utility use `var(--lk-{name})` directly, so the colors
 * still follow the light and dark schemes and the sizes the theme's scale. Tailwind v4 only: the block is for the
 * exported file (Tailwind reads it), not for the stylesheet the docs inject.
 */
export function buildTailwindThemeBlock(): string {
  const colors = TAILWIND_COLOR_TOKENS.map((name) => `  --color-${name}: var(--lk-${name});`).join("\n");
  const spacing = TAILWIND_SPACING_SIZES.map((size) => `  --spacing-${size}: var(--lk-base-${size});`).join("\n");
  return `@theme inline {\n${colors}\n\n${spacing}\n}`;
}

/**
 * The Tailwind output's font classes: an `@utility` block for each of the 36 LiftKit classes (display1 through capline,
 * each as regular, -bold and -mono), so they work as Tailwind classes with variants (`md:title1`) and sit in Tailwind's
 * utilities layer. Each sets what typography.css sets (size, line height, letter spacing, weight, family) from the same
 * `--lk-{class}-*` tokens, so the panel's changes follow. Unlike typography.css it does not rebase the `--lk-base-*`
 * spacing sizes on the class's line height; that isn't supported in Tailwind mode yet.
 */
export function buildTailwindFontClassUtilities(): string {
  const groups = Object.keys(STANDARD_FONT_SIZES) as FontClassGroup[];
  const block = (name: string, group: string, weight: string, family: string) =>
    `@utility ${name} {\n` +
    `  font-family: ${family};\n` +
    `  font-size: var(--lk-${group}-font-size);\n` +
    `  font-weight: var(--lk-${group}-${weight}font-weight);\n` +
    `  line-height: var(--lk-${group}-line-height);\n` +
    `  letter-spacing: var(--lk-${group}-letter-spacing);\n` +
    // typography.css sets this on every capline class (regular, -bold and -mono)
    (group === "capline" ? `  text-transform: uppercase;\n` : "") +
    `}`;
  return groups
    .flatMap((group) => [
      block(group, group, "", `var(--lk-${group}-font-family)`),
      block(`${group}-bold`, group, "bold-", `var(--lk-${group}-font-family)`),
      block(`${group}-mono`, group, "mono-", "var(--lk-font-family-3, monospace)"),
    ])
    .join("\n\n");
}

/**
 * The tokens liftkit-core.css sets differently per color scheme besides the palette: shadow strength and the
 * scheme-dependent component tokens (popup outline and shadow, dialog scrim, switch inset shadow, glass blend...).
 * A forced mode writes one set of these so the OS preference can't bring back the other. Keep in sync with the
 * `:root` block in the dark media query at the end of liftkit-core.css, and the light values near the shadows there.
 */
const SCHEME_TOKENS: Record<"light" | "dark", Record<string, string>> = {
  light: {
    "shadow-2xl-opacity": "calc(calc(var(--lk-scalefactor) - 1) * 100%)",
    "shadow-blur-multiplier": "var(--lk-wholestep)",
    "popup-outline-offset": "0px",
    "popup-shadow": "var(--lk-shadow-md)",
    "popup-arrow-outer-stroke": "var(--lk-outlinevariant)",
    "popup-arrow-inner-stroke": "none",
    "tooltip-outline": "none",
    "dialog-scrim-opacity": "0.2",
    "inset-shadow": "var(--lk-outline) 0 1.5px 2px inset",
    "inset-shadow-checked": "var(--lk-inset-shadow)",
    "glass-blend-mode": "normal",
    "glass-text-color": "currentcolor",
    "onshadow": "var(--lk-inverseonsurface)",
    "onscrim": "var(--lk-inverseonsurface)",
  },
  dark: {
    "shadow-2xl-opacity": "80%",
    "shadow-blur-multiplier": "1",
    "popup-outline-offset": "-1px",
    "popup-shadow": "none",
    "popup-arrow-outer-stroke": "none",
    "popup-arrow-inner-stroke": "var(--lk-outlinevariant)",
    "tooltip-outline": "1px solid var(--lk-outlinevariant)",
    "dialog-scrim-opacity": "0.7",
    "inset-shadow": "rgb(0 0 0 / 75%) 0 1.5px 2px inset",
    "inset-shadow-checked": "none",
    "glass-blend-mode": "plus-lighter",
    "glass-text-color": "var(--lk-onsurface)",
    "onshadow": "var(--lk-onsurface)",
    "onscrim": "var(--lk-onsurface)",
  },
};

/**
 * The mode to show: a locked Color scheme wins over the previewed mode (the navbar switch and the tone tabs), which
 * only matters while the scheme follows the system.
 */
export function effectiveColorMode(
  colorScheme: ColorScheme,
  colorMode: ColorMode,
): ColorMode {
  return colorScheme === "system" ? colorMode : colorScheme;
}

/**
 * What a locked Color scheme adds to each of the two token sets (the :root block and the dark media query block), next
 * to the palette: that scheme's shadow and component tokens, and its `color-scheme`. Both blocks get the same lines, so
 * the other scheme can't show.
 */
export function buildLockedSchemeRules(
  scheme: "light" | "dark",
  indent: string,
): string {
  return `${buildCssBlock(SCHEME_TOKENS[scheme], indent)}\n${indent}color-scheme: ${scheme};`;
}

/** Colors and scale settings, for the selected color mode. */
export function buildThemeCss(
  resolved: ResolvedTheme,
  colorMode: ColorMode,
  scale: ScaleSettings,
): string {
  const scaleRule = buildScaleRules(scale);
  if (colorMode === "system") {
    // Inject both schemes; let the browser pick via media query. The scheme tokens come from liftkit-core.css.
    return `:root {\n${scaleRule}\n${buildCssBlock(resolved.light)}\n}\n\n@media (prefers-color-scheme: dark) {\n  :root {\n${buildCssBlock(resolved.dark, "    ")}\n  }\n}`;
  }
  // Forced mode: write that scheme's palette and scheme tokens at :root, which come after the library's own media query
  // block in the cascade, so the OS preference can't change anything.
  const scheme = colorMode === "dark" ? "dark" : "light";
  return `:root {\n${scaleRule}\n${buildCssBlock(resolved[scheme])}\n${buildCssBlock(SCHEME_TOKENS[scheme])}\n}\n\nhtml {\n  color-scheme: ${scheme};\n}`;
}

/** CSS generic family to append as a final fallback. */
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

/**
 * CSS value for `--lk-font-family-N`. Empty slot → "inherit" (matches the
 * library default). Named slot → the family quoted (if it contains spaces)
 * followed by its generic fallback.
 */
export function slotValue(family: string, emptyValue = "inherit"): string {
  if (!family) return emptyValue;
  const needsQuote = /\s/.test(family);
  const quoted = needsQuote ? `"${family}"` : family;
  return `${quoted}, ${genericFallback(getCategoryFor(family))}`;
}

/**
 * Build the <link> href that loads every non-empty slot from the public
 * Google Fonts css2 endpoint. Returns null if no families are chosen.
 */
export function buildFontsHref(fontFamilies: readonly string[]): string | null {
  const unique = Array.from(new Set(fontFamilies.filter((f) => f.length > 0)));
  if (unique.length === 0) return null;
  const params = unique
    .map(googleFamilyParam)
    .join("&");
  return `https://fonts.googleapis.com/css2?${params}&display=swap`;
}

/** The font slot variables, the 12 per-group assignments, and any font class tokens the visitor changed. */
export function buildFontCss(
  fontFamilies: FontFamilies,
  fontAssignments: FontAssignments,
  fontClassOverrides: FontClassOverrides,
  fontSizeSteps: FontSizeSteps,
  layoutMode: LayoutMode = "dynamic",
): string {
  const slotRules = [
    `  --lk-font-family-1: ${slotValue(fontFamilies[0])};`,
    `  --lk-font-family-2: ${slotValue(fontFamilies[1], FAMILY_2_FALLBACK)};`,
    `  --lk-font-family-3: ${slotValue(fontFamilies[2], MONOSPACE_FALLBACK)};`,
  ].join("\n");
  const assignmentRules = Object.entries(fontAssignments)
    .map(
      ([group, slot]) =>
        `  --lk-${group}-font-family: var(--lk-font-family-${slot});`,
    )
    .join("\n");
  const overrideRules = [
    ...buildFontClassOverrideRules(fontClassOverrides, "  ", layoutMode),
    ...buildFontSizeRules(fontSizeSteps, "  ", layoutMode),
  ];
  return `:root {\n${[slotRules, assignmentRules, ...overrideRules].join("\n")}\n}`;
}
