import katex from "katex";

/** Docs-only: an inline formula, typeset at build time. For the MDX pages' own `$…$` use the markdown syntax instead. */
export function Latex({ children }: { children: string }) {
  return <span dangerouslySetInnerHTML={{ __html: katex.renderToString(children, { throwOnError: false }) }} />;
}
