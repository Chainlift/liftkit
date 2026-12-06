import { Fragment, type ReactNode } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { useMDXComponents } from "@/mdx-components";

/**
 * Server-only. Renders a Markdown string (e.g. a prop description from Base UI's JSDoc) with the same pipeline and
 * element mappings as the docs' MDX pages (mdx-components.tsx), so inline code, lists and links look the same.
 * `inline` drops the paragraph wrapper, for text that goes inside an existing <p>.
 */
const processor = unified().use(remarkParse).use(remarkGfm).use(remarkRehype);

const inlineComponents = { p: ({ children }: { children?: ReactNode }) => <>{children}</> };

export function Markdown({ children, inline = false }: { children: string; inline?: boolean }) {
  const tree = processor.runSync(processor.parse(children));
  const components = useMDXComponents(inline ? inlineComponents : {});
  return toJsxRuntime(tree, { Fragment, jsx, jsxs, components: components as never });
}
