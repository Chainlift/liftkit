import fs from "node:fs";
import path from "node:path";
import { cssToLatex, simplifiedLatex } from "./to-latex";

/** Docs-only: reads liftkit-core.css and lists the tokens that compute to a length. */

const CORE_CSS = path.join(process.cwd(), "node_modules", "liftkit", "src", "css", "utilities", "liftkit-core.css");

/** `width` is the CSS that draws the token's line. Unitless tokens (`unitlessVar`) are drawn as that many em, and read out as a plain number. */
export type SheetToken = { name: string; latex: string; width: string; unitlessVar?: string };
export type SheetCategory = { title: string; tokens: SheetToken[] };

const SIZE_ORDER = ["5xs", "4xs", "3xs", "2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl"];
// Smallest to largest at the default scale; the sheet keeps this order while the scale factor moves.
const FONT_CLASS_ORDER = [
  "caption",
  "capline",
  "label",
  "subheading",
  "callout",
  "body",
  "heading",
  "title3",
  "title2",
  "title1",
  "display2",
  "display1",
];

const CATEGORIES: { title: string; pattern: RegExp; order: string[] }[] = [
  { title: "Size (base)", pattern: /^--lk-base-(?!.*unitless)(.+)$/, order: SIZE_ORDER },
  { title: "Font size", pattern: /^--lk-(.+)-font-size$/, order: FONT_CLASS_ORDER },
  { title: "Font class offset", pattern: /^--lk-(.+)-offset$/, order: FONT_CLASS_ORDER },
];

const CONSTANTS = [
  "--lk-scalefactor",
];

const STEPS = [
  "--lk-wholestep",
  "--lk-halfstep",
  "--lk-quarterstep",
  "--lk-eighthstep",
  "--lk-wholestep-dec",
  "--lk-halfstep-dec",
  "--lk-quarterstep-dec",
  "--lk-eighthstep-dec",
];

export function readSheetCategories(): SheetCategory[] {
  const css = fs.readFileSync(CORE_CSS, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const declarations = new Map<string, string>();
  for (const [, name, value] of css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    if (!declarations.has(name)) declarations.set(name, value.replace(/\s+/g, " ").trim());
  }

  // The foundation everything else derives from: the root font size, then the scale factor (as its declared default)
  const declaredRootFontSize = css.match(/:root\s*\{[^}]*?(?<![\w-])font-size:\s*([^;]+);/)?.[1].trim() ?? "1rem";
  // The root font size points at --lk-base-font-size, whose own value (1rem) is the one to show
  const rootFontSize = declaredRootFontSize.startsWith("var(")
    ? (declarations.get(declaredRootFontSize.match(/var\((--[\w-]+)/)![1]) ?? "1rem")
    : declaredRootFontSize;
  const constants: SheetCategory = {
    title: "Constants",
    tokens: [
      { name: "font-size", latex: cssToLatex(rootFontSize), width: rootFontSize },
      ...CONSTANTS.filter((name) => declarations.has(name)).map((name) => ({
        name,
        latex: cssToLatex(declarations.get(name)!),
        width: `calc(var(${name}) * 1em)`,
        unitlessVar: name,
      })),
    ],
  };

  const steps: SheetCategory = {
    title: "Steps",
    tokens: STEPS.filter((name) => declarations.has(name)).map((name) => ({
      name,
      latex: simplifiedLatex(declarations.get(name)!),
      width: `calc(var(${name}) * 1em)`,
      unitlessVar: name,
    })),
  };

  const derived = CATEGORIES.map(({ title, pattern, order }) => {
    const found: { key: string; token: SheetToken }[] = [];
    for (const [cssVar, value] of declarations) {
      const key = cssVar.match(pattern)?.[1];
      if (key)
        found.push({
          key,
          token: { name: cssVar, latex: simplifiedLatex(value), width: `var(${cssVar})` },
        });
    }
    const rank = (key: string) => (order.includes(key) ? order.indexOf(key) : order.length);
    found.sort((a, b) => rank(a.key) - rank(b.key));
    return { title, tokens: found.map((entry) => entry.token) };
  }).filter((category) => category.tokens.length > 0);

  return [constants, steps, ...derived];
}
