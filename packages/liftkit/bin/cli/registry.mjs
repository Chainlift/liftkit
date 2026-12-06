// Loading registries: the installed one (in the project's node_modules, or this package as a fallback) and older
// versions fetched from npm (the base for three-way merges).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ancestors, fail, readJson } from "./util.mjs";

const ownRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

/** The registry of the liftkit package installed in the project, or of the package running this CLI. */
export function loadRegistry(projectRoot) {
  for (const dir of ancestors(projectRoot)) {
    const file = join(dir, "node_modules/liftkit/dist/registry.json");
    if (existsSync(file)) return readJson(file);
  }
  const own = join(ownRoot, "dist/registry.json");
  if (existsSync(own)) return readJson(own);
  return fail("Couldn't find the liftkit package's registry. Install it first: npm i liftkit");
}

/** The registry of a specific published version, or null if it can't be fetched (offline, unpublished). */
export function fetchRegistry(version) {
  const dir = join(tmpdir(), "liftkit-registry-cache", version);
  const file = join(dir, "package/dist/registry.json");
  try {
    if (!existsSync(file)) {
      mkdirSync(dir, { recursive: true });
      const shell = process.platform === "win32";
      execFileSync("npm", ["pack", `liftkit@${version}`, "--pack-destination", dir, "--silent"], {
        stdio: "ignore",
        shell,
      });
      const tarball = readdirSync(dir).find((f) => f.endsWith(".tgz"));
      if (!tarball) return null;
      execFileSync("tar", ["-xzf", join(dir, tarball), "-C", dir, "package/dist/registry.json"], { stdio: "ignore" });
    }
    return readJson(file);
  } catch {
    return null;
  }
}

/** The names `names` needs, including everything they depend on, in a stable order. */
export function resolveClosure(registry, names) {
  const wanted = new Set();
  const visit = (name) => {
    if (wanted.has(name)) return;
    const entry = registry.components[name];
    if (!entry) fail(`No component called "${name}". Run \`npx liftkit list\` to see them all.`);
    wanted.add(name);
    entry.registryDependencies.forEach(visit);
  };
  names.forEach(visit);
  return [...wanted].sort();
}

/** Accept "Select", "select" and "icon button" as names. */
export function normalizeName(name) {
  return name.trim().toLowerCase().replace(/[\s_]+/g, "-");
}
