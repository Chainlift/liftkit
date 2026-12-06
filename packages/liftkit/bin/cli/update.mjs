// `liftkit diff [name...]` and `liftkit update [name...]`.
//
// update: upgrade the liftkit package, then bring the copied files up to the new release. A file the user hasn't
// touched is overwritten; one they edited is three-way merged (the version it came from, their copy, the new
// release); if the base version can't be fetched, the new version is written beside it as <file>.new.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { copyComponents, ensureDependencies, loadConfig, saveConfig } from "./files.mjs";
import { fetchRegistry, loadRegistry, normalizeName, resolveClosure } from "./registry.mjs";
import {
  detectPackageManager,
  fail,
  findConfig,
  findProjectRoot,
  hasGit,
  installPackages,
  log,
  readText,
  sha,
  writeText,
} from "./util.mjs";

function context(flags, cwd, registry) {
  const projectRoot = findProjectRoot(cwd);
  const found = findConfig(cwd, flags.config);
  if (!found) fail("LiftKit isn't set up here yet. Run `npx liftkit init` first.");
  return {
    cwd,
    projectRoot,
    dir: found.dir,
    configFile: found.file,
    config: loadConfig(found.file),
    registry: registry ?? loadRegistry(projectRoot),
    flags,
    dry: Boolean(flags["dry-run"]),
  };
}

/** Every [path, registryFile] for the given component names (or every installed one), plus the shared files. */
function filesFor(ctx, names) {
  const installed = Object.keys(ctx.config.components);
  const chosen = names.length ? resolveClosure(ctx.registry, names.map(normalizeName)) : installed.filter((n) => ctx.registry.components[n]);
  const files = new Map();
  for (const name of chosen) for (const f of ctx.registry.components[name].files) files.set(f.path, f);
  for (const f of [...ctx.registry.lib, ...ctx.registry.types]) if (ctx.config.files[f.path]) files.set(f.path, f);
  return files;
}

/** A unified diff between two texts, using git when available. */
function unifiedDiff(label, before, after) {
  if (!hasGit()) return `${label} differs`;
  const dir = mkdtempSync(join(tmpdir(), "liftkit-diff-"));
  try {
    writeText(join(dir, "yours"), before);
    writeText(join(dir, "new"), after);
    const out = spawnSync("git", ["diff", "--no-index", "--no-color", "--", join(dir, "yours"), join(dir, "new")], {
      encoding: "utf8",
    }).stdout;
    return out.split("\n").slice(4).join("\n").trimEnd() || `${label} differs`;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export function diff(names, flags, cwd) {
  const ctx = context(flags, cwd);
  let differing = 0;
  for (const [path, file] of filesFor(ctx, names)) {
    const target = join(ctx.dir, path);
    if (!existsSync(target)) {
      log.info(`${path}: missing from your project`);
      differing++;
      continue;
    }
    const current = readText(target);
    if (current === file.content) continue;
    differing++;
    log.info(`\n--- ${path} (yours) vs ${ctx.registry.version}\n${unifiedDiff(path, current, file.content)}`);
  }
  if (!differing) log.info("Everything matches the installed LiftKit.");
}

/** Merge `ours` (the user's file) with `theirs` (the new release) against `base`. Returns { text, conflicts } or null. */
function threeWayMerge(base, ours, theirs) {
  if (!hasGit()) return null;
  const dir = mkdtempSync(join(tmpdir(), "liftkit-merge-"));
  try {
    writeText(join(dir, "ours"), ours);
    writeText(join(dir, "base"), base);
    writeText(join(dir, "theirs"), theirs);
    const result = spawnSync("git", ["merge-file", "-L", "yours", "-L", "previous release", "-L", "new release", join(dir, "ours"), join(dir, "base"), join(dir, "theirs")], {
      encoding: "utf8",
    });
    if (result.status === null || result.status < 0 || result.status > 127) return null;
    return { text: readFileSync(join(dir, "ours"), "utf8"), conflicts: result.status };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export async function update(names, flags, cwd) {
  let ctx = context(flags, cwd);

  // 1. Upgrade the package itself (the new registry comes with it)
  if (!flags["no-upgrade"] && !ctx.dry) {
    const tag = flags.tag ?? "latest";
    installPackages(detectPackageManager(ctx.projectRoot), ctx.projectRoot, [`liftkit@${tag}`]);
    ctx = context(flags, cwd); // reads the freshly installed registry
  } else if (!flags["no-upgrade"] && ctx.dry) {
    log.info(`Would upgrade the liftkit package (${flags.tag ?? "latest"}), then update the copied files.`);
  }

  const next = ctx.registry;
  const baseRegistries = new Map();
  const baseFor = (version) => {
    if (!baseRegistries.has(version)) baseRegistries.set(version, fetchRegistry(version));
    return baseRegistries.get(version);
  };

  const summary = { updated: [], unchanged: 0, merged: [], conflicts: [], savedNew: [], missing: [], gone: [] };
  const files = filesFor(ctx, names);

  for (const [path, file] of files) {
    const target = join(ctx.dir, path);
    const record = ctx.config.files[path];
    const newHash = sha(file.content);
    if (!existsSync(target)) {
      if (record) summary.missing.push(path); // deleted on purpose: leave it that way
      continue;
    }
    const current = readText(target);
    if (current === file.content) {
      ctx.config.files[path] = { version: next.version, hash: newHash };
      summary.unchanged++;
      continue;
    }
    const untouched = record && sha(current) === record.hash;
    if (untouched || flags.overwrite) {
      if (!ctx.dry) writeText(target, file.content);
      ctx.config.files[path] = { version: next.version, hash: newHash };
      summary.updated.push(path);
      continue;
    }
    // Edited by the user. If the release didn't change this file, there's nothing to bring in.
    if (record && record.hash === newHash) {
      summary.unchanged++;
      continue;
    }
    let baseText = null;
    if (record) {
      const reg = baseFor(record.version);
      const all = reg ? [...Object.values(reg.components).flatMap((c) => c.files), ...reg.lib, ...reg.types] : [];
      baseText = all.find((f) => f.path === path)?.content ?? null;
    }
    const merged = baseText === null ? null : threeWayMerge(baseText, current, file.content);
    if (merged) {
      if (!ctx.dry) writeText(target, merged.text);
      ctx.config.files[path] = { version: next.version, hash: newHash };
      (merged.conflicts ? summary.conflicts : summary.merged).push(path);
    } else {
      if (!ctx.dry) writeText(`${target}.new`, file.content);
      summary.savedNew.push(path);
      if (ctx.dry || flags.verbose) log.info(`\n${path}\n${unifiedDiff(path, current, file.content)}`);
    }
  }

  // New files in components you already have, and components they now need
  const installed = Object.keys(ctx.config.components).filter((n) => next.components[n]);
  const closure = resolveClosure(next, installed);
  const fresh = [];
  for (const name of closure) {
    for (const f of next.components[name].files) {
      if (!existsSync(join(ctx.dir, f.path)) && !ctx.config.files[f.path]) fresh.push(name);
    }
  }
  if (fresh.length && !names.length) copyComponents(ctx, [...new Set(fresh)], {});
  const deps = {};
  for (const name of closure) Object.assign(deps, next.components[name].dependencies);
  ensureDependencies(ctx, deps);

  for (const name of installed) ctx.config.components[name] = next.version;
  ctx.config.version = next.version;
  saveConfig(ctx);

  const rel = (p) => `${relative(cwd, ctx.dir).replaceAll("\\", "/") || "."}/${p}`;
  const would = ctx.dry ? "Would " : "";
  log.info(`\n${ctx.dry ? "Dry run: nothing was written.\n" : ""}LiftKit ${next.version}`);
  if (summary.updated.length) log.info(`${would}${ctx.dry ? "update" : "Updated"} ${summary.updated.length} file(s) you hadn't changed`);
  if (summary.merged.length) {
    log.info(`${would}${ctx.dry ? "merge" : "Merged"} the new release into ${summary.merged.length} file(s) you had edited:`);
    summary.merged.forEach((p) => log.step(rel(p)));
  }
  if (summary.conflicts.length) {
    log.warn(`Conflicts in ${summary.conflicts.length} file(s). Search for <<<<<<< and choose what to keep:`);
    summary.conflicts.forEach((p) => log.step(rel(p)));
  }
  if (summary.savedNew.length) {
    log.warn(`Couldn't merge ${summary.savedNew.length} edited file(s) (no copy of the version they came from). The new version is next to each one as <file>.new:`);
    summary.savedNew.forEach((p) => log.step(rel(p)));
  }
  if (summary.missing.length) log.info(`${summary.missing.length} file(s) you deleted were left deleted.`);
  if (!summary.updated.length && !summary.merged.length && !summary.conflicts.length && !summary.savedNew.length) {
    log.info("Your files are already up to date.");
  }
}
