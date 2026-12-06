// Builds dist/registry.json: the source of every component, with what each one needs, so `npx liftkit add` can copy
// components into a project. Generated from src/ on every build; never edited by hand.
//
// Shape:
//   { schema, version, lib: [file], types: [file], components: { <name>: {
//       files: [{ path, content }],        // paths relative to the project's liftkit/ folder
//       dependencies: { <npm package>: <range> },
//       registryDependencies: [<component name>],
//       exports: [<barrel path>],          // `export * from "<path>"` lines for liftkit/index.ts
//       minCoreVersion } } }
//
// Component files keep their relative imports (../../lib/cn, ../icon/icon, ./lk-x.css), so the CLI copies them into the
// same folder layout and nothing needs rewriting. This script fails if a component imports anything that layout
// can't satisfy.
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from "node:fs";
import { dirname, join, posix, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const src = join(root, "src");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

const read = (p) => readFileSync(p, "utf8");
const listFiles = (dir) =>
  readdirSync(dir)
    .filter((n) => statSync(join(dir, n)).isFile())
    .sort();

/** Every module specifier a file imports or re-exports (static and side-effect imports). */
function specifiers(code) {
  const found = [];
  for (const m of code.matchAll(/(?:^|\n)\s*(?:import|export)\s[^"';]*?from\s*["']([^"']+)["']/g)) found.push(m[1]);
  for (const m of code.matchAll(/(?:^|\n)\s*import\s*["']([^"']+)["']/g)) found.push(m[1]);
  return found;
}

/** "@base-ui/react/dialog" -> "@base-ui/react"; "clsx" -> "clsx" */
function packageName(spec) {
  const parts = spec.split("/");
  return spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

const peer = new Set(Object.keys(pkg.peerDependencies ?? {}));
const versions = pkg.dependencies ?? {};

function analyze(files, fromDir, componentName) {
  const dependencies = {};
  const registryDependencies = new Set();
  let usesLib = false;
  for (const { path, content } of files) {
    for (const spec of specifiers(content)) {
      if (!spec.startsWith(".")) {
        const name = packageName(spec);
        if (peer.has(name)) continue; // react and react-dom are the project's own
        if (!versions[name]) throw new Error(`${path} imports "${spec}", which isn't in liftkit's dependencies`);
        dependencies[name] = versions[name];
        continue;
      }
      // Resolve against the file's place in the project's liftkit/ folder
      const target = posix.normalize(posix.join(posix.dirname(path), spec));
      const [top, second] = target.split("/");
      if (top === "components" && second === componentName) continue; // its own folder
      if (top === "components" && second && !second.startsWith("..")) {
        registryDependencies.add(second);
        continue;
      }
      if (top === "lib") {
        usesLib = true;
        continue;
      }
      throw new Error(`${path} imports "${spec}", which the liftkit/ folder layout doesn't provide`);
    }
  }
  return { dependencies, registryDependencies: [...registryDependencies].sort(), usesLib };
}

// Barrel lines per component folder, from components/index.ts
const barrel = {};
for (const m of read(join(src, "components/index.ts")).matchAll(/export \* from "\.\/([^"]+)";/g)) {
  const folder = m[1].split("/")[0];
  (barrel[folder] ??= []).push(`./components/${m[1]}`);
}

const components = {};
for (const name of readdirSync(join(src, "components")).sort()) {
  const dir = join(src, "components", name);
  if (!statSync(dir).isDirectory()) continue;
  const files = listFiles(dir).map((f) => ({ path: `components/${name}/${f}`, content: read(join(dir, f)) }));
  const { dependencies, registryDependencies, usesLib } = analyze(files, dir, name);
  if (!barrel[name]) throw new Error(`components/${name} isn't exported from components/index.ts`);
  components[name] = {
    files,
    dependencies,
    registryDependencies,
    ...(usesLib ? { lib: true } : {}),
    exports: barrel[name],
    // A component may use tokens added in a core release; the CLI refuses to add it to an older core
    minCoreVersion: pkg.version,
  };
}

const lib = listFiles(join(src, "lib")).map((f) => ({ path: `lib/${f}`, content: read(join(src, "lib", f)) }));
const libDependencies = {};
for (const { path, content } of lib)
  for (const spec of specifiers(content)) {
    if (spec.startsWith(".")) throw new Error(`${path} imports "${spec}"; lib files must stand alone`);
    if (!peer.has(packageName(spec))) libDependencies[packageName(spec)] = versions[packageName(spec)];
  }
const types = listFiles(join(src, "types")).map((f) => ({ path: `types/${f}`, content: read(join(src, "types", f)) }));

const registry = { schema: 1, version: pkg.version, lib, libDependencies, types, components };
mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist/registry.json"), JSON.stringify(registry));
console.log(`dist/registry.json  ${Object.keys(components).length} components, ${lib.length} lib files, ${types.length} type files`);
