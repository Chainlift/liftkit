import fs from "node:fs";
import path from "node:path";
import { getDocsNav } from "@/lib/docs-nav";
import { componentDocs } from "@/content/components/registry";
import { readUtilities } from "@/app/docs/utilities/read-utilities";

/**
 * The public site's address, used for the sitemap, robots.txt and llms.txt. It is the homepage already published in
 * the repo's README, package.json and GitHub settings; change it here when the site moves.
 */
export const SITE_URL = "https://liftkitui.com";

export const SITE_NAME = "LiftKit";
export const SITE_SUMMARY =
  "The UI framework for perfectionists. Components built on Base UI with golden-ratio scaling, optical correction, and Material-based color.";

export type SitePage = { title: string; href: string; description?: string };
export type SiteSection = { title: string; pages: SitePage[] };

/** A page's description: the one in its `metadata` export (MDX or TSX), if it has one. */
function describedByMetadata(href: string): string | undefined {
  const dir = path.join(process.cwd(), "app", href);
  for (const file of ["page.mdx", "page.tsx"]) {
    const filePath = path.join(dir, file);
    if (!fs.existsSync(filePath)) continue;
    return fs.readFileSync(filePath, "utf8").match(/^\s*description:\s*"([^"]+)"/m)?.[1];
  }
}

/** Every public page, grouped like the docs sidebar. Built from the nav and the content folders, so new pages appear on their own. */
export function getSiteSections(): SiteSection[] {
  const utilityCounts = new Map(readUtilities().map((group) => [`/docs/utilities/${group.slug}`, group.classes.length]));

  const docs = getDocsNav().map(({ title, items }) => ({
    title,
    pages: items.map(({ title: pageTitle, href }): SitePage => {
      const component = href.startsWith("/docs/components/") ? componentDocs[href.split("/").pop() ?? ""] : undefined;
      const classCount = utilityCounts.get(href);
      return {
        title: pageTitle,
        href,
        description:
          component?.meta.description ??
          (classCount ? `The ${classCount} utility classes in ${pageTitle.toLowerCase()}.css, with the CSS each one applies.` : describedByMetadata(href)),
      };
    }),
  }));

  return [
    {
      title: "Site",
      pages: [
        { title: "Home", href: "/", description: SITE_SUMMARY },
        { title: "Customize", href: "/customize", description: "Build a LiftKit theme: colors, scale factor, fonts and tokens, with a live preview and a downloadable custom-theme.css." },
      ],
    },
    ...docs,
  ];
}
