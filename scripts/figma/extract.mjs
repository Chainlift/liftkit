// Writes figma-spec.json: the LiftKit tokens and components as a browser computes them, for building the Figma
// library. Run with `pnpm figma:spec` (needs Google Chrome). It touches nothing in Figma.
//
// - Numbers are px (or percent, where the name says so) rounded to 1 decimal place.
// - Sizes are namespaced: base/{size} are the --lk-base-* tokens at the root; {fontclass}/{size} are the same tokens
//   as they compute on an element with that font class.
// - Component colors are read in a "probe" theme where every color token has its own color, so each painted color
//   names its token. Component sizes are matched to size variables by value, which is a best guess when two variables
//   of a namespace are equal.
import { build } from "esbuild";
import { chromium } from "playwright-core";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const repo = resolve(import.meta.dirname, "../..");
const out = resolve(import.meta.dirname, "figma-spec.json");

const SIZES = ["5xs", "4xs", "3xs", "2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl"];
const FONT_CLASSES = [
  "display1",
  "display2",
  "title1",
  "title2",
  "title3",
  "heading",
  "body",
  "callout",
  "subheading",
  "label",
  "caption",
  "capline",
];
const STYLE_VARIANTS = ["", "-bold", "-mono"];
const LAYOUT_MODES = ["dynamic", "standard"];
const SCHEMES = ["light", "dark"];
const SHADOWS = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"];
// Knobs that don't become variants: colors and icons are swapped in Figma (variable modes, instance swap), and text
// is a text property.
const SKIPPED_KNOBS = new Set(["color", "bgColor", "startIcon", "endIcon", "icon", "name", "label", "children"]);

// How to open what a demo keeps closed. The target is the demo's first button, input or other trigger.
const OPEN = {
  accordion: "click",
  "alert-dialog": "click",
  autocomplete: "type",
  collapsible: "click",
  combobox: "click",
  "context-menu": "contextmenu",
  dialog: "click",
  menu: "click",
  menubar: "click",
  "navigation-menu": "click",
  popover: "click",
  "preview-card": "hover",
  select: "click",
  toast: "click",
  tooltip: "hover",
};

const colorTokens = [
  ...readFileSync(resolve(repo, "packages/liftkit/src/types/lk-color.d.ts"), "utf8")
    .match(/type LkColor =([^;]+);/)[1]
    .matchAll(/"([a-z]+)"/g),
]
  .map((m) => m[1])
  .filter((name) => name !== "transparent");

// --- bundle -----------------------------------------------------------------------------------------------------------

console.log("bundling");
const bundle = await build({
  entryPoints: [resolve(import.meta.dirname, "harness.tsx")],
  bundle: true,
  write: false,
  outdir: "out",
  format: "iife",
  jsx: "automatic",
  tsconfig: resolve(repo, "apps/docs/tsconfig.json"),
  // One React, the docs' own. The harness sits outside the workspace packages, so a plain lookup would walk up past the
  // repo and could find some other version there.
  alias: Object.fromEntries(["react", "react-dom"].map((name) => [name, resolve(repo, "apps/docs/node_modules", name)])),
  nodePaths: [resolve(repo, "apps/docs/node_modules")],
  define: { "process.env.NODE_ENV": '"production"' },
  loader: { ".woff2": "dataurl" },
  logLevel: "warning",
});
const js = bundle.outputFiles.find((f) => f.path.endsWith(".js")).text;
const css = bundle.outputFiles.find((f) => f.path.endsWith(".css")).text;

const FONTS = `https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600;700&display=block`;
const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="${FONTS}">
<style>${css}</style>
<style>
  :root { --lk-font-family-1: "Inter", sans-serif; --lk-font-family-3: "Geist Mono", monospace; }
  html, body { font-family: var(--lk-font-family-1); }
  *, *::before, *::after { transition: none !important; animation: none !important; }
  #root { width: 400px; padding: 40px; }
</style>
<style id="layout"></style><style id="probe"></style>
</head><body><div id="root"></div></body></html>`;

// --- in-page helpers ----------------------------------------------------------------------------------------------------

function installHelpers({ SIZES, FONT_CLASSES }) {
  const round = (n) => Math.round(n * 10) / 10;

  /** Any computed CSS color as [r, g, b, a], r g b in 0-255. */
  const parseColor = (value) => {
    let m = value.match(/^rgba?\(([^)]+)\)$/);
    if (m) {
      const [r, g, b, a = 1] = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
      return [r, g, b, a];
    }
    m = value.match(/^color\(srgb ([^)]+)\)$/);
    if (m) {
      const [r, g, b, a = 1] = m[1].split(/[\s/]+/).filter(Boolean).map(Number);
      return [r * 255, g * 255, b * 255, a];
    }
    return null;
  };

  /** What a length expression computes to, in px, on a child of `context`. */
  const measure = (context, expression) => {
    const probe = document.createElement("div");
    probe.style.cssText = `position:absolute;visibility:hidden;width:${expression};padding:0;border:0;min-width:0;max-width:none`;
    context.appendChild(probe);
    const width = parseFloat(getComputedStyle(probe).width);
    probe.remove();
    return width;
  };

  const withElement = (className, read) => {
    const el = document.createElement("div");
    el.className = className;
    document.body.appendChild(el);
    const result = read(el);
    el.remove();
    return result;
  };

  const namespaceSizes = (ns) =>
    withElement(ns === "base" ? "" : ns, (el) => {
      const sizes = Object.fromEntries(SIZES.map((s) => [s, round(measure(el, `var(--lk-base-${s})`))]));
      sizes["control-pad-y"] = round(measure(el, "var(--lk-control-pad-y)"));
      return sizes;
    });

  const textStyle = (className) =>
    withElement(className, (el) => {
      const s = getComputedStyle(el);
      const size = parseFloat(s.fontSize);
      return {
        fontFamily: s.fontFamily.split(",")[0].replaceAll('"', ""),
        fontWeight: Number(s.fontWeight),
        fontSize: round(size),
        lineHeight: round(parseFloat(s.lineHeight)),
        letterSpacingPercent: round(((parseFloat(s.letterSpacing) || 0) / size) * 100),
        ...(s.textTransform !== "none" && { textCase: s.textTransform }),
      };
    });

  const FONT_CLASS = new RegExp(`^(${FONT_CLASSES.join("|")})(-bold|-mono)?$`);

  /**
   * Walks what is rendered and describes each element. `bindings` is { tokens: names in probe order,
   * sizes: { namespace: { size: px } } }.
   */
  const capture = ({ tokens, sizes }) => {
    const icons = {};

    const color = (value) => {
      const c = parseColor(value);
      if (!c || c[3] === 0) return undefined;
      const [r, g, b, a] = c;
      const alpha = a < 1 ? { opacityPercent: round(a * 100) } : {};
      const index = (r - 1) / 4;
      if (Math.abs(g - 7) < 1.5 && Math.abs(b - 249) < 1.5 && tokens[Math.round(index)]) {
        return { token: tokens[Math.round(index)], ...alpha };
      }
      const hex = [r, g, b].map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");
      return { hex: `#${hex}`, ...alpha };
    };

    const size = (px, ns) => {
      const value = round(px);
      if (value === 0) return undefined;
      for (const name of ns === "base" ? ["base"] : [ns, "base"]) {
        const order = ["md", "sm", "xs", "lg", "2xs", "xl", "control-pad-y", ...SIZES];
        const match = order.find((s) => Math.abs(sizes[name][s] - value) < 0.05);
        if (match) return { value, variable: `${name}/${match}` };
      }
      return { value };
    };

    const box = (element, origin) => {
      const r = element.getBoundingClientRect();
      return { x: round(r.x - origin.x), y: round(r.y - origin.y), width: round(r.width), height: round(r.height) };
    };

    const styleOf = (s, ns) => {
      const style = {};
      const set = (key, value) => value !== undefined && (style[key] = value);

      if (/flex|grid/.test(s.display)) {
        style.layout = {
          display: s.display,
          direction: s.flexDirection,
          align: s.alignItems,
          justify: s.justifyContent,
        };
      }
      set("rowGap", size(parseFloat(s.rowGap) || 0, ns));
      set("columnGap", size(parseFloat(s.columnGap) || 0, ns));
      for (const side of ["Top", "Right", "Bottom", "Left"]) {
        set(`padding${side}`, size(parseFloat(s[`padding${side}`]), ns));
        set(`margin${side}`, size(parseFloat(s[`margin${side}`]) || 0, ns));
        const width = parseFloat(s[`border${side}Width`]);
        if (width && s[`border${side}Style`] !== "none") {
          const paint = color(s[`border${side}Color`]);
          if (paint) set(`border${side}`, { width: round(width), color: paint });
        }
      }
      for (const corner of ["TopLeft", "TopRight", "BottomRight", "BottomLeft"]) {
        const raw = s[`border${corner}Radius`];
        const px = parseFloat(raw);
        set(`radius${corner}`, px > 500 || (raw.endsWith("%") && px >= 50) ? { value: "full" } : size(px, ns));
      }
      set("fill", color(s.backgroundColor));
      if (s.backgroundImage !== "none") style.backgroundImage = s.backgroundImage;
      if (s.outlineStyle !== "none" && parseFloat(s.outlineWidth)) {
        set("outline", {
          width: round(parseFloat(s.outlineWidth)),
          offset: round(parseFloat(s.outlineOffset)),
          color: color(s.outlineColor),
        });
      }
      if (s.boxShadow !== "none") {
        style.shadow = s.boxShadow.split(/,(?![^(]*\))/).map((layer) => {
          const paint = layer.match(/(rgba?|color)\([^)]*\)/)?.[0] ?? "";
          const [x, y, blur = 0, spread = 0] = layer
            .replace(paint, "")
            .trim()
            .split(/\s+/)
            .filter((part) => part !== "inset")
            .map((part) => round(parseFloat(part)));
          return { x, y, blur, spread, color: color(paint), ...(layer.includes("inset") && { inset: true }) };
        });
      }
      if (s.opacity !== "1") style.opacityPercent = round(Number(s.opacity) * 100);
      return style;
    };

    const walk = (element, inherited, origin) => {
      const s = getComputedStyle(element);
      if (s.display === "none") return null;
      // Screen-reader-only and hidden form inputs take no part in the design.
      const rect = element.getBoundingClientRect();
      if (element.tagName === "INPUT" && (rect.width <= 1 || s.opacity === "0")) return null;

      const fontClass = [...element.classList].find((c) => FONT_CLASS.test(c));
      const ns = fontClass ? fontClass.replace(/-(bold|mono)$/, "") : inherited;

      if (element.tagName.toLowerCase() === "svg") {
        const name = [...element.classList].find((c) => c.startsWith("lucide-"))?.slice("lucide-".length);
        const key = name ?? `custom-${Object.keys(icons).length}`;
        icons[key] ??= element.outerHTML;
        return { type: "icon", name: key, box: box(element, origin), color: color(s.color) };
      }

      const node = { tag: element.tagName.toLowerCase() };
      for (const attr of ["data-lk-component", "data-slot", "data-lk-slot", "data-lk-forced-state"]) {
        const value = element.getAttribute(attr);
        if (value !== null) node[attr.replace("data-", "")] = value;
      }
      if (fontClass) node.fontClass = fontClass;
      node.box = box(element, origin);
      Object.assign(node, styleOf(s, ns));

      let text = [...element.childNodes]
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent)
        .join("")
        .trim();
      if (element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
        text = element.value || element.placeholder;
      }
      if (text) {
        node.text = {
          characters: text,
          color: color(s.color),
          fontSize: round(parseFloat(s.fontSize)),
          fontWeight: Number(s.fontWeight),
          lineHeight: s.lineHeight === "normal" ? "auto" : round(parseFloat(s.lineHeight)),
        };
      }

      for (const pseudo of ["::before", "::after"]) {
        const p = getComputedStyle(element, pseudo);
        if (p.content === "none" || p.content === "normal") continue;
        node[pseudo.slice(2)] = { width: round(parseFloat(p.width) || 0), height: round(parseFloat(p.height) || 0), ...styleOf(p, ns) };
      }

      const children = [...element.children].map((child) => walk(child, ns, origin)).filter(Boolean);
      if (children.length) node.children = children;
      return node;
    };

    // The demo itself, then anything it portals to the body (popups, backdrops).
    const host = document.getElementById("root");
    const roots = [...host.children, ...[...document.body.children].filter((el) => el !== host && el.tagName !== "SCRIPT")];
    const nodes = roots
      .map((el) => {
        const r = el.getBoundingClientRect();
        return walk(el, "base", { x: r.x, y: r.y });
      })
      .filter(Boolean);
    return { nodes, icons };
  };

  window.spec = { round, parseColor, measure, withElement, namespaceSizes, textStyle, capture };
}

// --- run --------------------------------------------------------------------------------------------------------------

console.log("launching Chrome");
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];

async function newPage() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: "light" });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("http://liftkit.test/", (route) => route.fulfill({ contentType: "text/html", body: html }));
  return page;
}
let page = await newPage();

/** A fresh page, so nothing from the last capture (open popups, scroll locks, hover) is left over. */
async function load(layoutMode = "dynamic") {
  await page.mouse.move(0, 0);
  await page.goto("http://liftkit.test/");
  await page.addScriptTag({ content: js });
  await page.evaluate(installHelpers, { SIZES, FONT_CLASSES });
  await page.evaluate((mode) => {
    document.getElementById("layout").textContent = window.lk.layoutCss(mode);
  }, layoutMode);
  await page.evaluate(() => document.fonts.ready);
}

console.log("reading tokens");
// Tokens
const sizes = {};
const textStyles = {};
const constants = {};
for (const mode of LAYOUT_MODES) {
  await load(mode);
  for (const ns of ["base", ...FONT_CLASSES]) {
    sizes[ns] ??= {};
    for (const [size, value] of Object.entries(await page.evaluate((n) => window.spec.namespaceSizes(n), ns))) {
      (sizes[ns][size] ??= {})[mode] = value;
    }
  }
  for (const fontClass of FONT_CLASSES) {
    for (const suffix of STYLE_VARIANTS) {
      const name = fontClass + suffix;
      (textStyles[name] ??= {})[mode] = await page.evaluate((c) => window.spec.textStyle(c), name);
    }
  }
  constants[mode] = await page.evaluate(() => ({
    borderWidth: window.spec.round(window.spec.measure(document.body, "var(--lk-border-width)")),
    inputRadius: window.spec.round(window.spec.measure(document.body, "var(--lk-input-radius)")),
  }));
}

console.log("reading colors and shadows");
const colors = {};
const shadows = {};
for (const scheme of SCHEMES) {
  await page.emulateMedia({ colorScheme: scheme });
  await load();
  const values = await page.evaluate((tokens) => {
    const { parseColor, withElement, round } = window.spec;
    return tokens.map((token) =>
      withElement("", (el) => {
        el.style.color = `var(--lk-${token})`;
        const [r, g, b, a] = parseColor(getComputedStyle(el).color);
        const hex = [r, g, b].map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");
        return a < 1 ? { hex: `#${hex}`, opacityPercent: round(a * 100) } : { hex: `#${hex}` };
      }),
    );
  }, colorTokens);
  colorTokens.forEach((token, i) => ((colors[token] ??= {})[scheme] = values[i]));

  const levels = await page.evaluate((names) => {
    const { parseColor, withElement, round } = window.spec;
    return names.map((name) =>
      withElement("", (el) => {
        el.style.boxShadow = `var(--lk-shadow-${name})`;
        return getComputedStyle(el)
          .boxShadow.split(/,(?![^(]*\))/)
          .map((layer) => {
            const paint = layer.match(/(rgba?|color)\([^)]*\)/)[0];
            const [x, y, blur = 0, spread = 0] = layer.replace(paint, "").trim().split(/\s+/).map((p) => round(parseFloat(p)));
            const [r, g, b, a] = parseColor(paint);
            const hex = [r, g, b].map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");
            return { x, y, blur, spread, color: { hex: `#${hex}`, opacityPercent: round(a * 100) } };
          });
      }),
    );
  }, SHADOWS);
  SHADOWS.forEach((name, i) => ((shadows[name] ??= {})[scheme] = levels[i]));
}
await page.emulateMedia({ colorScheme: "light" });

console.log("capturing components");
// Components, in the Dynamic layout and the probe theme
const probeCss = `:root {\n${colorTokens.map((t, i) => `  --lk-${t}: rgb(${1 + i * 4}, 7, 249) !important;`).join("\n")}\n}`;
const dynamicSizes = Object.fromEntries(
  Object.entries(sizes).map(([ns, all]) => [ns, Object.fromEntries(Object.entries(all).map(([s, v]) => [s, v.dynamic]))]),
);
const bindings = { tokens: colorTokens, sizes: dynamicSizes };

await load();
const components = (await page.evaluate(() => window.lk.components())).map(({ slug, title, knobs }) => ({ slug, title, knobs }));
const icons = {};
const failures = [];

const defaultsOf = (knobs) =>
  Object.fromEntries(
    Object.entries(knobs)
      .filter(([, knob]) => knob.default !== undefined && knob.default !== "")
      .map(([name, knob]) => [name, knob.default]),
  );

/** One knob at a time, away from the defaults: the variants Figma needs, not every combination of them. */
function variantsOf(knobs) {
  const variants = [{ props: {} }];
  for (const [name, knob] of Object.entries(knobs)) {
    if (SKIPPED_KNOBS.has(name)) continue;
    const values =
      knob.kind === "boolean"
        ? [!knob.default]
        : knob.kind === "select" || knob.kind === "radio"
          ? knob.options.map((o) => o.value).filter((v) => v !== "" && v !== knob.default)
          : [];
    for (const value of values) variants.push({ props: { [name]: value } });
  }
  return variants;
}

async function openDemo(action) {
  const target = page.locator("#root :is(button, input, [aria-haspopup], [data-slot$='trigger'], a)").first();
  const trigger = (await target.count()) ? target : page.locator("#root > *").first();
  if (action === "hover") await trigger.hover();
  else if (action === "contextmenu") await trigger.click({ button: "right" });
  else if (action === "type") {
    await trigger.click();
    await page.keyboard.press("ArrowDown");
  } else await trigger.click();
  await page.waitForTimeout(action === "hover" ? 900 : 200);
}

for (const component of components) {
  const { slug, knobs } = component;
  if (process.env.ONLY && !process.env.ONLY.split(",").includes(slug)) continue;
  const defaults = defaultsOf(knobs);

  const shoot = async (props, state, prepare) => {
    const label = `${slug} ${state ?? JSON.stringify(props)}`;
    if (process.env.VERBOSE) console.log(label);
    let timer;
    const run = async () => {
      await load();
      await page.evaluate((text) => (document.getElementById("probe").textContent = text), probeCss);
      await page.evaluate(([s, k]) => window.lk.mount(s, k), [slug, { ...defaults, ...props }]);
      // Icons load lazily
      await page.waitForTimeout(120);
      await prepare?.();
      const { nodes, icons: found } = await page.evaluate((b) => window.spec.capture(b), bindings);
      if (!nodes.length) throw new Error("rendered nothing");
      Object.assign(icons, found);
      return { props, ...(state && { state }), nodes };
    };
    // page.evaluate has no timeout of its own, so a page that hangs would stall the whole run.
    const limit = new Promise((_, reject) => (timer = setTimeout(() => reject(new Error("timed out after 20s")), 20000)));
    try {
      return await Promise.race([run(), limit]);
    } catch (error) {
      failures.push(`${label}: ${error.message.split("\n")[0]}`);
      console.log(`\n  failed ${label}: ${error.message.split("\n")[0]}`);
      // The page may be stuck in a loop, so start over with a new one
      await page.close({ runBeforeUnload: false }).catch(() => {});
      page = await newPage();
      return null;
    } finally {
      clearTimeout(timer);
    }
  };

  const captures = [];
  for (const { props } of variantsOf(knobs)) captures.push(await shoot(props));

  // Hover and focus, for what has a state layer
  const hasStateLayer = await page.locator("#root [data-lk-component='state-layer']").count();
  if (hasStateLayer) {
    const target = () => page.locator("#root :is(button, a, [tabindex]):has([data-lk-component='state-layer'])").first();
    if (await target().count()) {
      captures.push(await shoot({}, "hover", () => target().hover({ timeout: 2000 })));
      captures.push(await shoot({}, "focus", () => page.keyboard.press("Tab")));
    }
  }

  if (OPEN[slug]) captures.push(await shoot({}, "open", () => openDemo(OPEN[slug])));

  component.defaults = defaults;
  component.captures = captures.filter(Boolean);
  delete component.knobs;
  process.stdout.write(`${slug} (${component.captures.length})  `);
}

await load();
const fontsLoaded = await page.evaluate(() => document.fonts.check('16px "Inter"') && document.fonts.size > 0);
await browser.close();

const spec = {
  units: "px unless the key says percent; 1 decimal place",
  modes: { layout: LAYOUT_MODES, scheme: SCHEMES },
  colors: Object.fromEntries(Object.entries(colors).map(([name, v]) => [name, { codeSyntax: `var(--lk-${name})`, ...v }])),
  sizes: Object.entries(sizes).flatMap(([ns, all]) =>
    Object.entries(all).map(([size, values]) => ({
      name: `${ns}/${size}`,
      codeSyntax: size === "control-pad-y" ? "var(--lk-control-pad-y)" : `var(--lk-base-${size})`,
      values,
    })),
  ),
  constants,
  textStyles,
  shadows,
  components,
  icons,
};

// One line per leaf object keeps the file readable and its diffs small.
const json = JSON.stringify(spec, null, 2).replace(/\{\n\s+([^{}\[\]]*?)\n\s+\}/g, (_, body) => `{ ${body.replace(/\n\s+/g, " ")} }`);
writeFileSync(out, json + "\n");

console.log(`\n\n${out}  ${(json.length / 1024).toFixed(0)} kB`);
console.log(`${colorTokens.length} colors, ${spec.sizes.length} size variables, ${Object.keys(textStyles).length} text styles`);
console.log(`${components.length} components, ${Object.keys(icons).length} icons`);
if (!fontsLoaded) console.warn("Inter did not load: text widths were measured in a fallback font.");
if (failures.length) console.warn(`Failed captures:\n  ${failures.join("\n  ")}`);
if (errors.length) console.warn(`Page errors:\n  ${[...new Set(errors)].join("\n  ")}`);
