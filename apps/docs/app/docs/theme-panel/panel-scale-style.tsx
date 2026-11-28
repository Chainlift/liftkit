import fs from "node:fs";
import path from "node:path";

/** The class on the panel the generated rule targets. (theme-panel.tsx, a client file, repeats the name.) */
const PANEL_PINNED_CLASS = "lk-panel-pinned";

const CORE_CSS = path.join(
  process.cwd(),
  "node_modules",
  "liftkit",
  "src",
  "css",
  "utilities",
  "liftkit-core.css",
);

/**
 * The custom properties in liftkit-core.css's `:root` that depend, directly or through other properties, on
 * --lk-scalefactor, with the values the stylesheet gives them. Read at build time, so it can't drift from the library.
 */
function scaleDependentDeclarations(): [string, string][] {
  const css = fs.readFileSync(CORE_CSS, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  // Every top-level :root block (colors and so on included; they're filtered out below)
  const declarations = new Map<string, string>();
  for (const match of css.matchAll(/(?:^|\})\s*:root\s*\{([^}]*)\}/g)) {
    for (const decl of match[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
      declarations.set(decl[1], decl[2].trim());
    }
  }
  const dependent = new Set<string>(["--lk-scalefactor"]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const [name, value] of declarations) {
      if (dependent.has(name)) continue;
      const refs = [...value.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]);
      if (refs.some((ref) => dependent.has(ref))) {
        dependent.add(name);
        grew = true;
      }
    }
  }
  return [...declarations].filter(([name]) => dependent.has(name));
}

/**
 * Docs-only. Re-declares every scale-dependent token on the theme panel, at the stylesheet's own values, so the panel
 * stays the same size while the Global scale factor changes the rest of the page. (A custom property that uses var() is
 * worked out where it's declared, so setting --lk-scalefactor on the panel alone wouldn't reach the steps and base sizes
 * declared on :root; they have to be declared again here.)
 */
export function PanelScaleStyle() {
  const body = scaleDependentDeclarations()
    .map(([name, value]) => `  ${name}: ${value};`)
    .join("\n");
  // font-size: the base font size can follow the viewport, and the panel's em-based sizes would follow it
  return <style>{`.${PANEL_PINNED_CLASS} {\n  font-size: 16px;\n${body}\n}`}</style>;
}
