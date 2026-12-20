import { SITE_NAME, SITE_SUMMARY, SITE_URL, getSiteSections } from "@/lib/site-pages";

export const dynamic = "force-static";

/** llms.txt (https://llmstxt.org): a Markdown index of the site for language models, built from the same pages as the sitemap. */
export function GET() {
  const sections = getSiteSections()
    .map(({ title, pages }) => {
      const links = pages.map(({ title: pageTitle, href, description }) => {
        const link = `- [${pageTitle}](${href === "/" ? SITE_URL : SITE_URL + href})`;
        return description ? `${link}: ${description}` : link;
      });
      return `## ${title}\n\n${links.join("\n")}`;
    })
    .join("\n\n");

  const body = `# ${SITE_NAME}\n\n> ${SITE_SUMMARY}\n\n${sections}\n`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
