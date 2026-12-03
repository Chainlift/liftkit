export {};

declare global {
  type LkHeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  type LkSemanticTag = keyof React.JSX.IntrinsicElements;
}
