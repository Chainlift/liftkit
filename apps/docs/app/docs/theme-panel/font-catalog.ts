import catalogJson from "../../../content/google-fonts.json";

export interface FontCatalogEntry {
  family: string;
  category: "Sans Serif" | "Serif" | "Display" | "Handwriting" | "Monospace";
  /** The upright weights the family ships, ascending. */
  weights: number[];
}

interface CatalogJson {
  fetchedAt: string;
  families: FontCatalogEntry[];
}

export const FONT_CATALOG: FontCatalogEntry[] = (catalogJson as CatalogJson).families;

const byFamily = new Map(FONT_CATALOG.map((entry) => [entry.family, entry]));

export function getCategoryFor(family: string): FontCatalogEntry["category"] | undefined {
  return byFamily.get(family)?.category;
}

/** Every weight CSS can name. Offered when a family isn't known (an empty slot inherits the page's font). */
export const ALL_WEIGHTS = [100, 200, 300, 400, 500, 600, 700, 800, 900];

/** The weights a family ships, ascending. Unknown or empty families get every weight. */
export function getWeightsFor(family: string | undefined): number[] {
  const weights = family ? byFamily.get(family)?.weights : undefined;
  return weights && weights.length > 0 ? weights : ALL_WEIGHTS;
}

/** One `family=` parameter for the Google Fonts css2 URL: every weight the family ships, so any of them can be picked. */
export function googleFamilyParam(family: string): string {
  const name = encodeURIComponent(family).replace(/%20/g, "+");
  const weights = byFamily.get(family)?.weights;
  return weights && weights.length > 0 ? `family=${name}:wght@${weights.join(";")}` : `family=${name}`;
}
