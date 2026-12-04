import { DEFAULT_FONT_ASSIGNMENTS } from "./defaults";
import type { FontAssignments, FontFamilies, SchemeVariant, ThemeSeedColors, ThemeState, ToneOverrides } from "./types";

/**
 * A preset is a fixed set of inputs the Theme panel would otherwise collect
 * from its sliders and swatches. Applying one just dispatches the
 * corresponding actions; nothing else changes.
 *
 * Each entry's `id` is stable — it's what the panel remembers so it can tell
 * whether what's on screen still matches the preset it came from.
 */
export interface ThemePreset {
  id: string;
  name: string;
  masterSeed: string;
  seedColors: ThemeSeedColors;
  schemeVariant?: SchemeVariant;
  scaleFactor?: number;
  /** The three font slots, as Google Fonts family names (they must be in content/google-fonts.json). "" = inherit. */
  fontFamilies: FontFamilies;
  /** Which slot (1, 2 or 3) each of the 12 font class groups uses. Start from DEFAULT_FONT_ASSIGNMENTS and override. */
  fontAssignments: FontAssignments;
  /**
   * Tone overrides per scheme, keyed by the token names in token-map.ts (e.g. "onPrimary"). Leave it out for none.
   * A preset that doesn't set them clears any the visitor had.
   */
  toneOverrides?: ToneOverrides;
}

/**
 * Three filler entries while we wait on the real screenshots.
 * Replace freely — the id is what matters for the "modified" marker.
 */
export const PRESETS: ThemePreset[] = [
  {
    id: "cerulean-grove",
    name: "Cerulean Grove",
    masterSeed: "#1e6fb5",
    seedColors: {
      primary: "#1e6fb5",
      secondary: "#4a7c94",
      tertiary: "#2f8f7a",
      error: "#c23e4b",
      neutral: "#5f6366",
      neutralVariant: "#5c6a6b",
      success: "#2e8b57",
      warning: "#c38a1f",
      info: "#2c6ec5",
    },
    schemeVariant: "tonalSpot",
    scaleFactor: 1.618,
    fontFamilies: ["Inter", "Inter", "Inter"],
    fontAssignments: DEFAULT_FONT_ASSIGNMENTS,
  },
  {
    id: "ember-plum",
    name: "Ember Plum",
    masterSeed: "#8b3a62",
    seedColors: {
      primary: "#8b3a62",
      secondary: "#7a4a63",
      tertiary: "#a05231",
      error: "#b41e3c",
      neutral: "#665f61",
      neutralVariant: "#6b5f66",
      success: "#4a7c3a",
      warning: "#c47415",
      info: "#4f4b9c",
    },
    schemeVariant: "expressive",
    scaleFactor: 1.618,
    fontFamilies: ["Inter", "Inter", "Inter"],
    fontAssignments: DEFAULT_FONT_ASSIGNMENTS,
  },
  {
    id: "harbor-mint",
    name: "Harbor Mint",
    masterSeed: "#2a8f6e",
    seedColors: {
      primary: "#2a8f6e",
      secondary: "#4e847a",
      tertiary: "#3b6e8f",
      error: "#b53a3a",
      neutral: "#5e6563",
      neutralVariant: "#5c6a66",
      success: "#2e8b57",
      warning: "#b78419",
      info: "#2f6ab2",
    },
    schemeVariant: "vibrant",
    scaleFactor: 1.618,
    fontFamilies: ["Inter", "Inter", "Inter"],
    fontAssignments: DEFAULT_FONT_ASSIGNMENTS,
  },
  {
    id: "floptropica",
    name: "Floptropica",
    masterSeed: "#ff00c8",
    seedColors: {
      primary: "#00fffb",
      secondary: "#cd61ff",
      tertiary: "#ffdd00",
      error: "#ba1a1a",
      neutral: "#ff0080",
      neutralVariant: "#ff0084",
      success: "#006b55",
      warning: "#7d5800",
      info: "#004ee7",
    },
    schemeVariant: "fidelity",
    scaleFactor: 1.618,
    fontFamilies: ["Inter", "", ""],
    fontAssignments: DEFAULT_FONT_ASSIGNMENTS,
    // From an export of the Theme panel (floptropica.json). Its color mode (Light at export) isn't part of a preset.
    toneOverrides: {
      light: {
        surface: 50,
        surfaceContainerLowest: 55,
        primary: 95,
        onPrimary: 33,
        onPrimaryContainer: 30,
        onPrimaryFixed: 30,
        secondary: 80,
        onSecondary: 20,
        onSecondaryContainer: 20,
        secondaryContainer: 80,
        tertiary: 90,
        onTertiary: 20,
        surfaceContainerLow: 48,
        surfaceContainer: 46,
        surfaceContainerHigh: 44,
        surfaceContainerHighest: 42,
        onSurfaceLow: 86,
        onSurfaceLowest: 90,
        onSurface: 100,
        surfaceVariant: 24,
        onSurfaceVariant: 80,
        outline: 64,
        outlineVariant: 58,
        warning: 90,
        onWarning: 10,
        success: 80,
        successContainer: 80,
        onSuccessContainer: 20,
        onSuccess: 20,
        error: 90,
        onError: 10,
        shadow: 10,
        scrim: 0,
      },
      dark: {
        surface: 50,
        onSurface: 100,
        surfaceContainerLowest: 55,
        primary: 90,
      },
    },
  },
  {
    id: "lime-time",
    name: "Lime Time",
    masterSeed: "#2a8f6e",
    seedColors: {
      primary: "#006c50",
      secondary: "#436557",
      tertiary: "#974541",
      error: "#ba1a1a",
      neutral: "#016a24",
      neutralVariant: "#56615b",
      success: "#006b55",
      warning: "#7d5800",
      info: "#004ee7",
    },
    schemeVariant: "fidelity",
    scaleFactor: 1.618,
    fontFamilies: ["Manrope", "", ""],
    fontAssignments: DEFAULT_FONT_ASSIGNMENTS,
    // From an export of the Theme panel (lime time.json). Its color mode (Light at export) isn't part of a preset.
    toneOverrides: {
      light: {
        surfaceContainerLowest: 99,
        surfaceContainerLow: 97,
        surfaceContainer: 96,
        surfaceContainerHigh: 95,
        surfaceContainerHighest: 90,
        surfaceBright: 99,
        onSurfaceLowest: 40,
        onSurfaceLow: 30,
      },
      dark: {
        surfaceContainerLowest: 10,
        surfaceContainerLow: 12,
        surfaceContainer: 14,
        surface: 6,
        onSurface: 80,
      },
    },
  },
  {
    id: "jelly",
    name: "Jelly",
    masterSeed: "#8152a7",
    seedColors: {
      primary: "#78499e",
      secondary: "#724b72",
      tertiary: "#7a5765",
      error: "#8f325b",
      neutral: "#634b68",
      neutralVariant: "#706076",
      success: "#3d7166",
      warning: "#a17145",
      info: "#004ee7",
    },
    schemeVariant: "fidelity",
    scaleFactor: 1.5,
    fontFamilies: ["Space Grotesk", "Nunito", ""],
    fontAssignments: {
      ...DEFAULT_FONT_ASSIGNMENTS,
      display1: 1,
      display2: 2,
      title1: 2,
      title2: 2,
      title3: 2,
      heading: 2,
      body: 1,
      callout: 1,
      subheading: 1,
      label: 1,
      caption: 1,
      capline: 1,
    },
    // From an export of the Customizer (jelly.json). Its color mode (Light at export), per-class font weights and font
    // size steps aren't part of a preset.
    toneOverrides: {
      light: {
        surface: 94,
        surfaceContainerLowest: 95,
        surfaceBright: 95,
        onSurface: 30,
        onSurfaceLow: 35,
        onSurfaceLowest: 40,
        scrim: 30,
        shadow: 35,
        inverseSurface: 39,
        primary: 45,
        surfaceContainerLow: 93,
        surfaceContainer: 91,
        surfaceContainerHigh: 88,
        surfaceContainerHighest: 84,
        outline: 51,
        outlineVariant: 76,
      },
      dark: {
        inverseSurface: 80,
        surface: 6,
        surfaceContainerLowest: 6,
        onSurfaceLowest: 65,
        onSurfaceLow: 75,
        onSurface: 84,
      },
    },
  },
  {
    id: "powderpuff",
    name: "Powderpuff",
    masterSeed: "#5261a7",
    seedColors: {
      primary: "#006eff",
      secondary: "#152179",
      tertiary: "#7e1ba1",
      error: "#ba1a1a",
      neutral: "#002d57",
      neutralVariant: "#1f3e6f",
      success: "#c2fff5",
      warning: "#7d5800",
      info: "#004ee7",
    },
    schemeVariant: "vibrant",
    scaleFactor: 1.75,
    fontFamilies: ["Work Sans", "Nunito", ""],
    fontAssignments: {
      ...DEFAULT_FONT_ASSIGNMENTS,
      display1: 2,
      display2: 1,
      title1: 1,
      title2: 1,
      title3: 1,
      heading: 1,
      body: 1,
      callout: 1,
      subheading: 1,
      label: 1,
      caption: 1,
      capline: 1,
    },
    // From an export of the Customizer (powderpuff.json). Its color mode (Light at export), base font size, per-class
    // font weights and font size steps aren't part of a preset.
    toneOverrides: {
      light: {
        surface: 94,
        surfaceContainerLowest: 95,
        surfaceBright: 95,
        onSurface: 30,
        onSurfaceLow: 35,
        onSurfaceLowest: 40,
        scrim: 30,
        shadow: 35,
        inverseSurface: 39,
        primary: 45,
        surfaceContainerLow: 93,
        surfaceContainer: 91,
        surfaceContainerHigh: 88,
        surfaceContainerHighest: 84,
        outline: 51,
        outlineVariant: 76,
        primaryContainer: 95,
        tertiaryContainer: 95,
        secondaryContainer: 90,
        successContainer: 95,
      },
      dark: {
        inverseSurface: 80,
        surface: 6,
        surfaceContainerLowest: 6,
        onSurfaceLowest: 65,
        onSurfaceLow: 75,
        onSurface: 84,
        primaryContainer: 70,
        primary: 80,
        onPrimary: 30,
        onPrimaryContainer: 30,
        primaryFixed: 80,
        primaryFixedDim: 70,
        successContainer: 80,
        onSuccessContainer: 30,
        onWarningContainer: 24,
        warningContainer: 91,
        errorContainer: 90,
        onErrorContainer: 30,
      },
    },
  },
  {
    id: "grayscale",
    name: "Grayscale",
    masterSeed: "#000000",
    seedColors: {
      primary: "#5e5e5e",
      secondary: "#5e5e5e",
      tertiary: "#5e5e5e",
      error: "#ba1a1a",
      neutral: "#5e5e5e",
      neutralVariant: "#5e5e5e",
      success: "#006b55",
      warning: "#7d5800",
      info: "#004ee7",
    },
    schemeVariant: "monochrome",
    scaleFactor: 1.618,
    fontFamilies: ["", "", ""],
    fontAssignments: DEFAULT_FONT_ASSIGNMENTS,
    // From an export of the Customizer (grayscale.json). Its color mode (Light at export) isn't part of a preset.
    toneOverrides: {
      light: {
        primary: 20,
        success: 90,
        onSuccess: 10,
        warning: 90,
        onWarning: 20,
        info: 90,
        onInfo: 20,
        inverseOnSurface: 100,
      },
      dark: {
        primary: 90,
      },
    },
  },
];

export function findPreset(id: string | null): ThemePreset | undefined {
  if (!id) return undefined;
  return PRESETS.find((p) => p.id === id);
}

/**
 * True if any field the preset carries (colors, scale, fonts, font mappings, tone overrides) differs from the
 * current state. Used to decide whether to show a "(modified)" marker next to the preset's name.
 */
export function isPresetModified(
  preset: ThemePreset,
  state: {
    masterSeed: string;
    seedColors: ThemeSeedColors;
    schemeVariant: SchemeVariant;
    scaleFactor: number;
    fontFamilies: FontFamilies;
    fontAssignments: FontAssignments;
    toneOverrides: Record<"light" | "dark", Record<string, number>>;
  }
): boolean {
  if (state.masterSeed.toLowerCase() !== preset.masterSeed.toLowerCase()) return true;
  for (const key of Object.keys(preset.seedColors) as (keyof ThemeSeedColors)[]) {
    if (state.seedColors[key].toLowerCase() !== preset.seedColors[key].toLowerCase()) return true;
  }
  if (preset.schemeVariant && state.schemeVariant !== preset.schemeVariant) return true;
  if (preset.scaleFactor !== undefined && state.scaleFactor !== preset.scaleFactor) return true;
  for (const group of Object.keys(preset.fontAssignments) as (keyof FontAssignments)[]) {
    if (state.fontAssignments[group] !== preset.fontAssignments[group]) return true;
  }
  for (const scheme of ["light", "dark"] as const) {
    const wanted = preset.toneOverrides?.[scheme] ?? {};
    const actual = state.toneOverrides[scheme];
    const tokens = new Set([...Object.keys(wanted), ...Object.keys(actual)]);
    for (const token of tokens) if (wanted[token] !== actual[token]) return true;
  }
  return false;
}

/** The state after applying a preset. */
export function applyPreset(state: ThemeState, preset: ThemePreset): ThemeState {
  return {
    ...state,
    masterSeed: preset.masterSeed,
    seedColors: preset.seedColors,
    schemeVariant: preset.schemeVariant ?? state.schemeVariant,
    scaleFactor: preset.scaleFactor ?? state.scaleFactor,
    // Presets leave the font families alone: they only change when the visitor changes them
    fontAssignments: preset.fontAssignments,
    // The visitor's tone overrides do not survive a preset switch: they were tied to the previous palette.
    toneOverrides: preset.toneOverrides ?? { light: {}, dark: {} },
    activePresetId: preset.id,
  };
}
