// Runs in the browser. extract.mjs bundles this with the library's CSS and the docs' component demos, so the
// spec is measured from the same code the docs site shows.
import React from "react";
import { createRoot, type Root } from "react-dom/client";
import { flushSync } from "react-dom";

import "../../packages/liftkit/src/css/index.css";
import * as registryModule from "../../apps/docs/content/components/registry";
import { buildScaleRules } from "../../apps/docs/app/docs/theme-panel/theme-css";

type Entry = { meta: { title: string; knobs?: Record<string, unknown> }; Demo: React.ComponentType<never> };

const registry = Object.values(registryModule).find(
  (value) => typeof value === "object" && value !== null && "button" in value,
) as unknown as Record<string, Entry>;

let root: Root | undefined;

const api = {
  components: () =>
    Object.entries(registry).map(([slug, { meta }]) => ({ slug, title: meta.title, knobs: meta.knobs ?? {} })),

  mount(slug: string, knobs: Record<string, unknown>) {
    root?.unmount();
    const host = document.getElementById("root")!;
    root = createRoot(host);
    const Demo = registry[slug].Demo as React.ComponentType<Record<string, unknown>>;
    flushSync(() => root!.render(<Demo {...knobs} />));
  },

  /** The CSS the theme panel writes for a layout mode. */
  layoutCss: (mode: "dynamic" | "standard") =>
    `:root {\n${buildScaleRules({
      scaleFactor: 1.618,
      layoutMode: mode,
      cssFramework: "none",
      baseFontSize: "1rem",
      minFontSizePx: 14,
      maxFontSizePx: 17,
    } as Parameters<typeof buildScaleRules>[0])}\n}`,
};

declare global {
  interface Window {
    lk: typeof api;
  }
}
window.lk = api;
