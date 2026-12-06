import { readUnion } from "../read-types";

export const metadata = {
  title: "Color tokens",
  description: "Every color name LiftKit's color props and classes accept.",
};

export default function ColorTokensPage() {
  const all = readUnion("lk-color.d.ts", "LkColor");
  const withOn = new Set(readUnion("lk-color.d.ts", "LkColorWithOnToken"));
  return (
    <>
      <h1 className="title1-bold mb-sm mt-none">Color tokens</h1>
      <p className="body mb-md">
        {all.length} color names make up the <code>LkColor</code> type. Each one is the CSS variable{" "}
        <code>--lk-name</code>, the utility classes <code>bg-name</code>, <code>color-name</code> and{" "}
        <code>border-color-name</code>, and a valid value for props typed <code>LkColor</code>. Names marked
        &ldquo;paired&rdquo; are in <code>LkColorWithOnToken</code>, the type of <code>color</code> on Button, Badge and
        Card: they have a matching <code>on</code> color for the text on top. Swatches follow the current theme.
      </p>
      <div style={{ display: "grid", gap: "var(--lk-base-sm)", gridTemplateColumns: "repeat(auto-fill, minmax(11rem, 1fr))" }}>
        {all.map((name) => (
          <div key={name} className="rounded-md border border-color-outlinevariant" style={{ overflow: "hidden" }}>
            <div
              style={{
                background: `var(--lk-${name})`,
                height: "4rem",
                backgroundImage: name === "transparent" ? "repeating-conic-gradient(var(--lk-outlinevariant) 0 25%, transparent 0 50%)" : undefined,
                backgroundSize: "1rem 1rem",
              }}
            />
            <div className="p-sm">
              <div className="subheading-bold" style={{ overflowWrap: "anywhere" }}>{name}</div>
              <div className="caption color-onsurfacelow">{withOn.has(name) ? "paired" : "no pair"}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
