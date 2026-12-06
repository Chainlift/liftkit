"use client";

import { useMemo, useState } from "react";
import * as lucide from "lucide-react";
import { Button, Input, StateLayer } from "liftkit";

const PAGE = 240;

/** "arrow-up-right" -> "ArrowUpRight", lucide-react's export name. */
const exportName = (name: string) =>
  name
    .split("-")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("");

/**
 * A searchable grid of every Lucide icon. Clicking one copies its name and briefly shows "Copied!" in place of the label. The drawings are lucide-react's static
 * components rather than LiftKit's Icon, which loads each icon on demand and would fetch thousands of files here.
 */
export function IconIndex({ names }: { names: string[] }) {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [copied, setCopied] = useState<string | null>(null);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/\s+/g, "-");
    return q ? names.filter((name) => name.includes(q)) : names;
  }, [names, query]);

  function copy(name: string) {
    navigator.clipboard.writeText(name).then(() => {
      setCopied(name);
      setTimeout(() => setCopied((current) => (current === name ? null : current)), 1500);
    });
  }

  return (
    <div>
      <Input
        aria-label="Search icons"
        placeholder={`Search ${names.length} icons`}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setShown(PAGE);
        }}
        className="w-full mb-sm"
      />
      <p className="caption color-onsurfacelow mb-md" aria-live="polite">
        {matches.length} {matches.length === 1 ? "icon" : "icons"}
      </p>
      <div
        className="mb-md"
        style={{ display: "grid", gap: "var(--lk-base-xs)", gridTemplateColumns: "repeat(auto-fill, minmax(7.5rem, 1fr))" }}
      >
        {matches.slice(0, shown).map((name) => {
          const Glyph = lucide[exportName(name) as keyof typeof lucide] as React.ComponentType<{ size?: number }>;
          return (
            <button
              key={name}
              type="button"
              onClick={() => copy(name)}
              title={`Copy "${name}"`}
              className="flex-v items-center gap-xs p-sm rounded-xs bg-surfacecontainerlow cursor-pointer border border-color-outlinevariant relative overflow-hidden"
              style={{ color: "inherit", font: "inherit" }}
            >
              {Glyph && <Glyph size={24} />}
              <span className="caption" aria-live="polite" style={{ overflowWrap: "anywhere", textAlign: "center", textTransform: "none" }}>
                {copied === name ? "Copied!" : name}
              </span>
              <StateLayer/>
            </button>
          );
        })}
      </div>
      {matches.length > shown && (
        <Button variant="outline" label={`Show more (${matches.length - shown} left)`} onClick={() => setShown(shown + PAGE)} />
      )}
    </div>
  );
}
