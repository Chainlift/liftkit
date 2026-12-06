// Copying registry files into the project's liftkit/ folder, and the bookkeeping in config.json.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { detectPackageManager, hasDependency, installPackages, log, readJson, readText, sha, writeText } from "./util.mjs";

export function loadConfig(file) {
  const config = readJson(file);
  config.files ??= {};
  config.components ??= {};
  return config;
}

export function saveConfig(ctx) {
  if (ctx.dry) return;
  writeText(ctx.configFile, JSON.stringify(ctx.config, null, 2) + "\n");
}

/**
 * Write one registry file. Never overwrites a file the user has changed unless `overwrite` is set.
 * Returns "created" | "unchanged" | "overwritten" | "skipped".
 */
export function installFile(ctx, { path, content }, { overwrite = false } = {}) {
  const target = join(ctx.dir, path);
  const record = { version: ctx.registry.version, hash: sha(content) };
  if (existsSync(target)) {
    const current = readText(target);
    if (current === content) {
      ctx.config.files[path] ??= record;
      return "unchanged";
    }
    if (!overwrite) return "skipped";
    if (!ctx.dry) writeText(target, content);
    ctx.config.files[path] = record;
    return "overwritten";
  }
  if (!ctx.dry) writeText(target, content);
  ctx.config.files[path] = record;
  return "created";
}

/** Add `export * from ...` lines to liftkit/index.ts (the barrel) when they aren't there yet. */
export function addBarrelExports(ctx, lines) {
  const file = join(ctx.dir, "index.ts");
  const current = existsSync(file) ? readText(file) : "";
  const missing = lines.map((l) => `export * from "${l}";`).filter((line) => !current.includes(line));
  if (!missing.length) return;
  if (!ctx.dry) writeText(file, current.replace(/\s*$/, "\n") + missing.join("\n") + "\n");
}

/** Install any npm packages the project is missing, as direct dependencies. */
export function ensureDependencies(ctx, deps) {
  const missing = Object.entries(deps).filter(([name]) => !hasDependency(ctx.projectRoot, name));
  if (!missing.length) return;
  const specs = missing.map(([name, range]) => `${name}@${range}`);
  if (ctx.dry || ctx.flags["no-install"]) {
    log.info(`${ctx.dry ? "Would install" : "Install"} these packages: ${specs.join(" ")}`);
    return;
  }
  installPackages(detectPackageManager(ctx.projectRoot), ctx.projectRoot, specs);
}

/**
 * Copy the given components (and the shared lib/ and types/ files they need) into the project.
 * `names` must already include their dependencies (see resolveClosure).
 */
export function copyComponents(ctx, names, { overwrite = false } = {}) {
  const { registry } = ctx;
  const results = { created: [], unchanged: [], overwritten: [], skipped: [] };
  const deps = {};
  const barrel = [];
  let needsLib = false;

  const place = (file, options) => results[installFile(ctx, file, options)].push(file.path);

  for (const name of names) {
    const entry = registry.components[name];
    Object.assign(deps, entry.dependencies);
    if (entry.lib) needsLib = true;
    barrel.push(...entry.exports);
    for (const file of entry.files) place(file, { overwrite });
    ctx.config.components[name] = registry.version;
  }
  if (needsLib) {
    Object.assign(deps, registry.libDependencies);
    for (const file of registry.lib) place(file, { overwrite });
  }
  for (const file of registry.types) place(file, { overwrite });

  addBarrelExports(ctx, barrel);
  ctx.config.version = registry.version;
  saveConfig(ctx);
  ensureDependencies(ctx, deps);
  return results;
}
