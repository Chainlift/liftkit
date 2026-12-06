import { readUnion } from "@/app/docs/lib/read-types";

type Entry = {
  /** A regular font class name, like "heading". */
  name: string;
  /** What to use it for. */
  use?: string;
  /** Its size, for the default scale factor (shown as written, like "1.13em"). */
  size?: string;
};

const SUFFIXES = ["", "-bold", "-mono"];

/**
 * Docs-only, for MDX pages: every font class, largest first, as a card with what it's for, its size, and a sample in
 * its regular, `-bold` and `-mono` forms. The class list is read from the `LkFontClass` type at build time, so a class
 * added to the library shows up here even before it has an entry; `classes` only supplies the notes. Samples use the
 * live classes, so they follow the current theme.
 *
 *   <FontClassSpecimens classes={[{ name: "body", size: "1em", use: "The default for content." }]} />
 */
export function FontClassSpecimens({ classes }: { classes: Entry[] }) {
  const names = readUnion("lk-typography.d.ts", "LkFontClass").filter((name) => !name.includes("-"));
  const notes = new Map(classes.map((entry) => [entry.name, entry]));
  return (
    <div className="flex-v gap-md mb-md">
      {names.map((name) => {
        const { use, size } = notes.get(name) ?? {};
        return (
          <div key={name} className="p-md rounded-md bg-surfacecontainerlow border border-color-outlinevariant">
            <div className="flex items-baseline gap-sm flex-wrap mb-sm">
              <code className="subheading-bold">{name}</code>
              {size && <span className="caption color-onsurfacelow">{size}</span>}
              {use && <span className="caption color-onsurfacelow">{use}</span>}
            </div>
            {SUFFIXES.map((suffix) => (
              <div key={suffix} className="flex items-baseline gap-md">
                <code className="caption color-onsurfacelow" style={{ minWidth: "11rem" }}>
                  {name + suffix}
                </code>
                <span className={name + suffix}>Thunder Ridge opens at nine</span>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
