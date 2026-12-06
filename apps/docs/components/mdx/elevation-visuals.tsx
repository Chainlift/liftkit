/**
 * Docs-only visual aids for the Elevation and shadow page. They use the live shadow tokens and classes, so they follow the
 * current theme, scale factor and color mode.
 */

const SIZES = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"] as const;

/** A tile for each of the seven shadow sizes, on the page surface. */
export function ShadowScale() {
  return (
    <div
      className="mb-md p-xl rounded-sm bg-surface border border-color-outlinevariant"
      style={{ display: "grid", gap: "var(--lk-base-xl)", gridTemplateColumns: "repeat(auto-fill, minmax(5.5rem, 1fr))" }}
    >
      {SIZES.map((size) => (
        <div key={size} className="text-align-center">
          <div
            className={`shadow-${size} rounded-xs bg-surfacecontainerlowest mb-sm`}
            style={{ height: "var(--lk-base-3xl)" }}
          />
          <code className="caption">shadow-{size}</code>
        </div>
      ))}
    </div>
  );
}

/** The shadow color at each size's opacity (largest first), over the surface. */
export function ShadowOpacity() {
  return (
    <div
      className="mb-md p-md rounded-sm bg-surface border border-color-outlinevariant"
      style={{ display: "grid", gap: "var(--lk-base-sm)", gridTemplateColumns: "repeat(auto-fill, minmax(5rem, 1fr))" }}
    >
      {[...SIZES].reverse().filter((size) => size !== "2xs").map((size) => (
        <div key={size}>
          <div
            className="rounded-xs mb-xs border border-color-outlinevariant"
            style={{ background: `var(--lk-shadow-color-${size})`, height: "var(--lk-base-xl)" }}
          />
          <code className="caption">{size}</code>
        </div>
      ))}
    </div>
  );
}

/** The md shadow with its contact shadow, and the same shadow without it. */
export function ContactShadowCompare() {
  const tile = "rounded-xs bg-surfacecontainerlowest";
  const size = { height: "var(--lk-base-3xl)", width: "var(--lk-base-4xl)" } as const;
  return (
    <div className="mb-md p-xl rounded-sm bg-surface border border-color-outlinevariant flex gap-xl flex-wrap">
      <div>
        <div className={tile} style={{ ...size, boxShadow: "var(--lk-shadow-md)" }} />
        <p className="caption color-onsurfacelow mt-sm">
          <code>shadow-md</code>, with its contact shadow
        </p>
      </div>
      <div>
        <div
          className={tile}
          style={{
            ...size,
            boxShadow: "0 var(--lk-shadow-yoffset-md) var(--lk-shadow-blur-md) 0 var(--lk-shadow-color-md)",
          }}
        />
        <p className="caption color-onsurfacelow mt-sm">The same shadow without it</p>
      </div>
    </div>
  );
}
