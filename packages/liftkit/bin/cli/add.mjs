// `liftkit add <name...>` and `liftkit add all`, and `liftkit list`.
import { relative } from "node:path";
import { copyComponents, loadConfig } from "./files.mjs";
import { init } from "./init.mjs";
import { loadRegistry, normalizeName, resolveClosure } from "./registry.mjs";
import { fail, findConfig, findProjectRoot, log } from "./util.mjs";

export function list(cwd) {
  const registry = loadRegistry(findProjectRoot(cwd));
  const found = findConfig(cwd);
  const installed = found ? loadConfig(found.file).components : {};
  log.info(`LiftKit ${registry.version}: ${Object.keys(registry.components).length} components\n`);
  for (const name of Object.keys(registry.components)) log.info(`  ${installed[name] ? "✓" : " "} ${name}`);
  log.info("\n✓ = already in your project");
}

export async function add(names, flags, cwd) {
  if (!names.length) fail("Say what to add: `npx liftkit add button select`, or `npx liftkit add all`.");
  const projectRoot = findProjectRoot(cwd);
  const registry = loadRegistry(projectRoot);

  let found = findConfig(cwd, flags.config);
  if (!found) {
    if (flags["dry-run"]) fail("LiftKit isn't set up here yet. Run `npx liftkit init` first.");
    log.info("LiftKit isn't set up in this project yet, so setting it up first.\n");
    found = await init({ ...flags, yes: flags.yes }, cwd);
  }

  const requested = names.length === 1 && names[0].toLowerCase() === "all" ? Object.keys(registry.components) : names.map(normalizeName);
  const closure = resolveClosure(registry, requested);
  const pulledIn = closure.filter((n) => !requested.includes(n));

  const ctx = {
    cwd,
    projectRoot,
    dir: found.dir,
    configFile: found.file,
    config: loadConfig(found.file),
    registry,
    flags,
    dry: Boolean(flags["dry-run"]),
  };
  const results = copyComponents(ctx, closure, { overwrite: Boolean(flags.overwrite) });

  const rel = (p) => `${relative(cwd, ctx.dir).replaceAll("\\", "/") || "."}/${p}`;
  const verb = ctx.dry ? "Would add" : "Added";
  log.info(`${verb}: ${requested.length > 12 ? `${requested.length} components` : requested.join(", ")}`);
  if (pulledIn.length) log.info(`Also needed: ${pulledIn.join(", ")}`);
  for (const [status, label] of [
    ["created", ctx.dry ? "would create" : "created"],
    ["overwritten", ctx.dry ? "would overwrite" : "overwritten"],
  ]) {
    for (const p of results[status]) log.step(`${label} ${rel(p)}`);
  }
  if (results.skipped.length) {
    log.warn(`${results.skipped.length} file(s) already exist and differ, so they were left alone (use --overwrite to replace them):`);
    for (const p of results.skipped) log.step(rel(p));
  }
}
