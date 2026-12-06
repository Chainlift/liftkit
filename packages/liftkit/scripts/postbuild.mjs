// Builds dist/styles.css and dist/liftkit-core.css. The package ships no compiled components: components are copied
// into the user's project by `npx liftkit add` (see build-registry.mjs), and each one imports its own stylesheet.
// So styles.css holds only what every project needs, in cascade order: normalize -> tokens -> utilities.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createRequire } from "node:module";

const root = resolve(import.meta.dirname, "..");
const css = (p) => resolve(root, "src/css", p);
const require = createRequire(import.meta.url);

function inline(file, skip = []) {
  const dir = dirname(file);
  return readFileSync(file, "utf8").replace(/^@import\s+"([^"]+)";\s*$/gm, (line, spec) => {
    if (skip.includes(spec)) return "";
    const target = spec.startsWith(".") ? resolve(dir, spec) : require.resolve(spec);
    return inline(target, skip);
  });
}

rmSync(resolve(root, "dist"), { recursive: true, force: true });
mkdirSync(resolve(root, "dist"), { recursive: true });

const out = [
  inline(require.resolve("@csstools/normalize.css")),
  inline(css("liftkit-core.css")),
  inline(css("index.css"), ["@csstools/normalize.css", "./liftkit-core.css"]),
].join("\n");
writeFileSync(resolve(root, "dist/styles.css"), out);
console.log(`dist/styles.css  ${(out.length / 1024).toFixed(1)} kB`);

// The tokens on their own. Same content as the tokens inside styles.css.
const core = inline(css("liftkit-core.css"));
writeFileSync(resolve(root, "dist/liftkit-core.css"), core);
console.log(`dist/liftkit-core.css  ${(core.length / 1024).toFixed(1)} kB`);
