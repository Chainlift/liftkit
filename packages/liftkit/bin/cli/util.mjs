// Shared helpers for the liftkit CLI: output, files, hashes, project discovery, package manager.
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

export const log = {
  info: (m) => console.log(m),
  step: (m) => console.log(`  ${m}`),
  warn: (m) => console.warn(`! ${m}`),
};

export class CliError extends Error {}
export const fail = (message) => {
  throw new CliError(message);
};

export const sha = (text) => createHash("sha256").update(text).digest("hex").slice(0, 16);
export const readText = (p) => readFileSync(p, "utf8");
export const readJson = (p) => JSON.parse(readText(p));

export function writeText(path, text) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

/** Directories from `start` up to the filesystem root. */
export function* ancestors(start) {
  let dir = resolve(start);
  for (;;) {
    yield dir;
    const parent = dirname(dir);
    if (parent === dir) return;
    dir = parent;
  }
}

/** The nearest folder at or above `start` that has a package.json. */
export function findProjectRoot(start) {
  for (const dir of ancestors(start)) if (existsSync(join(dir, "package.json"))) return dir;
  return fail("No package.json found here or in any parent folder. Run this inside your project.");
}

/**
 * Where the project's liftkit/ folder is. Looks, in order, at: --config, then from the current folder up: the
 * "liftkit": { "dir" } key in package.json, ./liftkit/config.json, ./src/liftkit/config.json.
 */
export function findConfig(cwd, configFlag) {
  if (configFlag) {
    const p = resolve(cwd, configFlag);
    const file = p.endsWith(".json") ? p : join(p, "config.json");
    if (!existsSync(file)) fail(`No config file at ${file}`);
    return { dir: dirname(file), file };
  }
  for (const dir of ancestors(cwd)) {
    const pkgFile = join(dir, "package.json");
    if (existsSync(pkgFile)) {
      const custom = readJson(pkgFile).liftkit?.dir;
      if (custom && existsSync(join(dir, custom, "config.json"))) {
        return { dir: join(dir, custom), file: join(dir, custom, "config.json") };
      }
    }
    for (const rel of ["liftkit", "src/liftkit"]) {
      const file = join(dir, rel, "config.json");
      if (existsSync(file)) return { dir: join(dir, rel), file };
    }
  }
  return null;
}

/** The package manager the project uses, from its lockfile (then from how the CLI was started). */
export function detectPackageManager(projectRoot) {
  for (const dir of ancestors(projectRoot)) {
    if (existsSync(join(dir, "pnpm-lock.yaml"))) return "pnpm";
    if (existsSync(join(dir, "yarn.lock"))) return "yarn";
    if (existsSync(join(dir, "bun.lock")) || existsSync(join(dir, "bun.lockb"))) return "bun";
    if (existsSync(join(dir, "package-lock.json"))) return "npm";
  }
  const agent = process.env.npm_config_user_agent ?? "";
  for (const pm of ["pnpm", "yarn", "bun"]) if (agent.startsWith(pm)) return pm;
  return "npm";
}

/** Install packages as direct dependencies. `specs` are "name@range" strings. */
export function installPackages(pm, projectRoot, specs) {
  const args = pm === "npm" ? ["install", ...specs] : ["add", ...specs];
  log.step(`${pm} ${args.join(" ")}`);
  const result = spawnSync(pm, args, { cwd: projectRoot, stdio: "inherit", shell: process.platform === "win32" });
  if (result.status !== 0) fail(`${pm} failed. Install these yourself and run the command again: ${specs.join(" ")}`);
}

export function hasGit() {
  try {
    execFileSync("git", ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

/** Does the project's package.json list `name` (as a dependency of any kind)? */
export function hasDependency(projectRoot, name) {
  const pkg = readJson(join(projectRoot, "package.json"));
  return Boolean(pkg.dependencies?.[name] ?? pkg.devDependencies?.[name] ?? pkg.peerDependencies?.[name]);
}
