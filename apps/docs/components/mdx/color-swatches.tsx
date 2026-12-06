import { readUnion } from "@/app/docs/lib/read-types";

/**
 * Docs-only, for MDX pages: a grid of swatches for a chosen set of color tokens, each labeled with its name. The
 * swatches are painted with the live `--lk-*` tokens, so they follow the current theme and color mode. A token that
 * the `color` prop of Button, Badge and Card accepts (the `LkColorWithOnToken` type, read at build time) is marked.
 *
 *   <ColorSwatches colors={["primary", "onprimary", "primarycontainer", "onprimarycontainer"]} />
 */
export function ColorSwatches({ colors }: { colors: LkColor[] }) {
  const colorProp = new Set(readUnion("lk-color.d.ts", "LkColorWithOnToken"));
  return (
    <div
      className="mb-md"
      style={{
        display: "grid",
        gap: "var(--lk-base-sm)",
        gridTemplateColumns: "repeat(auto-fill, minmax(var(--lk-base-4xl), 1fr))",
      }}
    >
      {colors.map((name) => (
        <div key={name}>
          <div
            className="rounded-xs border border-color-outlinevariant mb-xs"
            style={{
              background: `var(--lk-${name})`,
              height: "var(--lk-base-xl)",
              // Transparent shows nothing on its own, so it gets a checkerboard
              backgroundImage:
                name === "transparent"
                  ? "repeating-conic-gradient(var(--lk-outlinevariant) 0 25%, transparent 0 50%)"
                  : undefined,
              backgroundSize: "1rem 1rem",
            }}
          />
          <div className="label mb-2xs" style={{ overflowWrap: "anywhere" }}>
            {name}
          </div>
          {colorProp.has(name) && <div className="caption color-onsurfacelow">color prop</div>}
        </div>
      ))}
    </div>
  );
}
