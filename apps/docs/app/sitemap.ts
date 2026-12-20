import type { MetadataRoute } from "next";
import { SITE_URL, getSiteSections } from "@/lib/site-pages";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return getSiteSections()
    .flatMap((section) => section.pages)
    .map((page) => ({ url: page.href === "/" ? SITE_URL : `${SITE_URL}${page.href}` }));
}
