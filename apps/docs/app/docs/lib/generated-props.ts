import fs from "node:fs";
import path from "node:path";
import type { SubComponentEntry } from "./component-doc";

/**
 * Server-only. The API reference data that scripts/generate-props.mjs writes from the real types
 * (content/components/<slug>/props.generated.json), merged with the hand-written entries in meta.ts.
 */
export type GeneratedProps = {
  /** The Base UI version the data was read from, e.g. "@base-ui/react@1.9.0". */
  generatedFrom: string;
  parts: Record<string, SubComponentEntry>;
};

export function readGeneratedProps(slug: string): GeneratedProps | null {
  const file = path.join(process.cwd(), "content/components", slug, "props.generated.json");
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8")) as GeneratedProps;
}

/** Generated rows, with a hand-written row replacing the generated one of the same name; hand-written-only rows last. */
function mergeRows<T extends { name: string }>(generated: T[] | undefined, written: T[] | undefined): T[] | undefined {
  if (!generated?.length) return written;
  if (!written?.length) return generated;
  const byName = new Map(written.map((row) => [row.name, row]));
  const merged = generated.map((row) => (byName.has(row.name) ? { ...row, ...byName.get(row.name)! } : row));
  const generatedNames = new Set(generated.map((row) => row.name));
  return [...merged, ...written.filter((row) => !generatedNames.has(row.name))];
}

/**
 * meta.ts's sub-components merged with the generated ones. Hand-written values win field by field; parts only in meta.ts
 * keep their place first, then parts only found in the source follow in export order.
 */
export function mergeSubComponents(
  written: Record<string, SubComponentEntry> | undefined,
  generated: GeneratedProps | null,
): Record<string, SubComponentEntry> | undefined {
  if (!generated) return written;
  const result: Record<string, SubComponentEntry> = {};
  const names = [...Object.keys(written ?? {}), ...Object.keys(generated.parts).filter((n) => !written?.[n])];
  for (const name of names) {
    const w = written?.[name];
    const g = generated.parts[name];
    if (!g) {
      result[name] = w!;
      continue;
    }
    result[name] = {
      ...g,
      ...w,
      description: w?.description ?? g.description,
      renders: w?.renders !== undefined ? w.renders : g.renders,
      props: mergeRows(g.props, w?.props),
      dataAttributes: mergeRows(g.dataAttributes, w?.dataAttributes),
      cssVariables: mergeRows(g.cssVariables, w?.cssVariables),
    };
  }
  return result;
}
