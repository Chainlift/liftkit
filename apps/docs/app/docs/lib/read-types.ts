import fs from "node:fs";
import path from "node:path";

const TYPES_DIR = path.join(process.cwd(), "../../packages/liftkit/src/types");

/**
 * The string members of a global union type in the library's declaration files (e.g. `LkColor`), read at build time so
 * the reference pages can't drift from the types.
 */
export function readUnion(file: string, typeName: string): string[] {
  const source = fs.readFileSync(path.join(TYPES_DIR, file), "utf8");
  const start = source.indexOf(`type ${typeName} =`);
  if (start === -1) throw new Error(`${typeName} not found in ${file}`);
  const end = source.indexOf(";", start);
  const body = source.slice(start, end).replace(/\/\/.*$/gm, "");
  return [...body.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}
