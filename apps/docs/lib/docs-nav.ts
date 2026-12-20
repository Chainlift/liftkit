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
 * directly under app/docs, like intro) plus any `extraItems`.
 *
 * Pages are sorted alphabetically by title. To put some first, give the section an `order`: the last segment of each
 * page's URL (the folder name, like "intro", or a component's slug, like "button"), in the order you want.
 * Listed pages come first, in that order; every page not listed follows alphabetically, so new pages still appear
 * without touching this file. Slugs that don't match a page are ignored.
 *
 *   { title: "Overview", dir: ".", order: ["intro", "install", "customize"] },
 */
const SECTIONS: { title: string; dir: string | null; extraItems?: () => NavItem[]; order?: string[] }[] = [
  { title: "Overview", dir: ".", order: ["intro", "install", "customize"] },
  { title: "Design system", dir: "design-system", order: ["overview"] },
  { title: "Tutorials", dir: "tutorials" },
  {
    title: "Components",
    // Every component page is rendered by the shared template at components/[slug]
    dir: null,
    extraItems: () =>
      Object.entries(componentDocs).map(([slug, { meta }]) => ({ title: meta.title, href: `/docs/components/${slug}` })),
  },
  {
    title: "Static utility classes",
    // One page per utility stylesheet, rendered by the shared template at utilities/[slug]
    dir: null,
    extraItems: () => readUtilities().map(({ slug, title }) => ({ title, href: `/docs/utilities/${slug}` })),
  },
];

/** Page titles that the folder name can't produce (the default capitalizes every word). */
const TITLE_OVERRIDES: Record<string, string> = {
  "build-a-card": "Build a card",
  icons: "Icon names",
  "elevation-and-shadow": "Elevation and shadow",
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

const slugOf = (item: NavItem) => item.href.split("/").pop() ?? "";

/** Alphabetical by title, except pages named in `order`, which come first in that order. */
function sortItems(items: NavItem[], order: string[] = []): NavItem[] {
  const rank = (item: NavItem) => {
    const i = order.indexOf(slugOf(item));
    return i === -1 ? Infinity : i;
  };
  return [...items].sort((a, b) => {
    const byRank = rank(a) - rank(b);
    // Infinity - Infinity is NaN, so two unlisted pages fall through to the title comparison
    return Number.isNaN(byRank) || byRank === 0 ? a.title.localeCompare(b.title) : byRank;
  });
}

export function getDocsNav(): NavSection[] {
  return SECTIONS.map(({ title, dir, extraItems, order }) => ({
    title,
    items: sortItems([...(dir ? pagesIn(dir) : []), ...(extraItems?.() ?? [])], order),
  })).filter((s) => s.items.length);
}
