import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import path from "node:path";

const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-gfm", "remark-toc", "remark-math"],
    rehypePlugins: [
      "rehype-slug",
      "rehype-katex",
      ["rehype-autolink-headings", { behavior: "wrap" }],
      path.join(__dirname, "app/docs/lib/rehype-lk-code.mjs"),
    ],
  },
});

const nextConfig: NextConfig = {
  // Pages publishes a directory of files. `.next` contains links Pages cannot follow.
  output: "export",
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // The library is consumed as TypeScript source from the workspace.
  transpilePackages: ["liftkit"],
  turbopack: { root: path.join(__dirname, "../..") },
};

export default withMDX(nextConfig);
