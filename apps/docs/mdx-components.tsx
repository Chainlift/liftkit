import type { MDXComponents } from "mdx/types";
import { MdxCodeBlock } from "@/app/docs/lib/mdx-code-block";
import { MdxTable, MdxTd, MdxTh } from "@/components/mdx/mdx-table";
import { PropsTable } from "@/components/mdx/PropsTable";
import { MiniMosaic } from "@/components/mdx/mini-mosaic";
import { TableOfContents } from "@/components/mdx/table-of-contents";
import { ColorSwatches } from "@/components/mdx/color-swatches";
import { FontClassSpecimens } from "@/components/mdx/font-class-specimens";
import { OpticalCorrection, SizeLadder, SpacingFollowsText } from "@/components/mdx/layout-visuals";
import { ContactShadowCompare, ShadowOpacity, ShadowScale } from "@/components/mdx/elevation-visuals";

function getTableHeaderClass() {}

/** Links to other sites open in a new tab. Internal links, #anchors and mailto: are left alone. */
function MdxLink(props: React.ComponentProps<"a">) {
  const external = typeof props.href === "string" && /^https?:\/\//i.test(props.href);
  return external ? <a {...props} target="_blank" rel="noopener noreferrer" /> : <a {...props} />;
}

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    pre: MdxCodeBlock,
    PropsTable, // your prop table component
    TableOfContents, // dynamic table of contents
    MiniMosaic, // a small sampler of live components (Intro page)
    ColorSwatches, // a labeled grid of color token swatches
    FontClassSpecimens, // every font class with a regular, bold and mono sample
    SizeLadder, // the size steps as bars (Layout page)
    SpacingFollowsText, // one padding class on three font sizes (Layout page)
    OpticalCorrection, // a heading with and without optical correction (Layout page)
    ShadowScale, // the seven shadow sizes (Elevation and shadow page)
    ShadowOpacity, // the shadow color at each size (Elevation and shadow page)
    ContactShadowCompare, // a shadow with and without its contact shadow (Elevation and shadow page)
    h1: (props) => <h1 className="title1-bold mb-sm mt-none" {...props} />, // example of custom heading
    h2: (props) => <h2 className="title2-bold mb-sm mt-lg" {...props} />,
    h3: (props) => <h3 className="title3-bold mb-sm mt-lg" {...props} />,
    h4: (props) => <h4 className="heading-bold mb-sm mt-lg" {...props} />,
    a: MdxLink,
    p: (props) => <p className="body mb-md" {...props} />,
    table: MdxTable,
    th: MdxTh,
    td: MdxTd,
    // .mdx-list scopes docsPage.css's inline code and link styles to Markdown lists, so it doesn't reach lists in demos
    ul: (props) => <ul className="mdx-list" {...props} />,
    ol: (props) => <ol className="mdx-list" {...props} />,
    li: (props) => <li className="body" {...props} />,
    blockquote: (props) => <blockquote className="p-md bg-surfacevariant color-onsurfacevariant border-none rounded-sm" {...props} />,
    ...components,
  };
}
