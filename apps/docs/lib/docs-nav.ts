import fs from "node:fs";
import path from "node:path";
import { componentDocs } from "@/content/components/registry";
import { readUtilities } from "@/app/docs/utilities/read-utilities";

const DOCS_DIR = path.join(process.cwd(), "app", "docs");

export type NavItem = { title: string; href: string };
export type NavSection = { title: string; items: NavItem[] };

/**
 * Sidebar sections, in display order. A section lists the pages found in `dir`
 * (relative to app/docs, so new pages appear automatically; "." means pages
 * directly under app/docs, like getting-started) plus any `extraItems`.
 */
const SECTIONS: { title: string; dir: string | null; extraItems?: () => NavItem[] }[] = [
  { title: "Overview", dir: "." },
  { title: "Tutorials", dir: "tutorials" },
  {
    title: "Components",
    // Every component page is rendered by the shared template at components/[slug]
    dir: null,
    extraItems: () =>
      Object.entries(componentDocs).map(([slug, { meta }]) => ({ title: meta.title, href: `/docs/components/${slug}` })),
  },
  { title: "Reference", dir: "reference" },
  {
    title: "Utilities",
    // One page per utility stylesheet, rendered by the shared template at utilities/[slug]
    dir: null,
    extraItems: () => readUtilities().map(({ slug, title }) => ({ title, href: `/docs/utilities/${slug}` })),
  },
];

/** Page titles that the folder name can't produce (the default capitalizes every word). */
const TITLE_OVERRIDES: Record<string, string> = {
  "build-a-card": "Build a card",
  icons: "Icon names",
  colors: "Color tokens",
};

function titleFromSegment(seg: string) {
  return seg.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function hasPage(dir: string) {
  return fs.existsSync(path.join(dir, "page.mdx")) || fs.existsSync(path.join(dir, "page.tsx"));
}

function pagesIn(relDir: string): NavItem[] {
  const dir = path.join(DOCS_DIR, relDir);
  const baseHref = relDir === "." ? "/docs" : `/docs/${relDir}`;

  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith("[") && hasPage(path.join(dir, e.name)))
    .map((e) => ({ title: TITLE_OVERRIDES[e.name] ?? titleFromSegment(e.name), href: `${baseHref}/${e.name}` }));
}

export function getDocsNav(): NavSection[] {
  return SECTIONS.map(({ title, dir, extraItems }) => ({
    title,
    items: [...(dir ? pagesIn(dir) : []), ...(extraItems?.() ?? [])].sort((a, b) => a.title.localeCompare(b.title)),
  })).filter((s) => s.items.length);
}
