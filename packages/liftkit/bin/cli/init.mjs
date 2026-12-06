// `liftkit init`: creates the liftkit/ folder with config.json, the shared lib/ and types/, a starter theme file and
// the barrel, makes sure tsconfig sees the global types, and offers to add the theme import to the app's root file.
import { existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { dirname, join, relative } from "node:path";
import { loadRegistry } from "./registry.mjs";
import { saveConfig, installFile, ensureDependencies } from "./files.mjs";
import { findConfig, findProjectRoot, log, readJson, readText, writeText } from "./util.mjs";

const STARTER_THEME = `/* The LiftKit theme: the base styles and the default theme. To customize it, open the Customizer at
   https://liftkitui.com/customizer, export, and save the file over this one. */
@import "liftkit/styles.css";
`;

const BARREL_HEADER = `// Everything you add with \`npx liftkit add\` is exported from here: import { Button } from "<path to>/liftkit".\n`;

async function confirm(question, flags) {
  if (flags.yes) return true;
  if (!process.stdin.isTTY) return false;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = (await rl.question(`${question} [Y/n] `)).trim().toLowerCase();
  rl.close();
  return answer === "" || answer === "y" || answer === "yes";
}

/** The tsconfig's `include` needs to reach liftkit/types, or the global types (LkFontClass and so on) won't resolve. */
function ensureTsconfigCoversTypes(ctx) {
  const file = join(ctx.projectRoot, "tsconfig.json");
  if (!existsSync(file)) return;
  const text = readText(file);
  let tsconfig;
  try {
    tsconfig = JSON.parse(text);
  } catch {
    log.warn(`tsconfig.json has comments, so it can't be edited safely. Make sure its "include" covers ${relative(ctx.projectRoot, join(ctx.dir, "types")).replaceAll("\\", "/")}/*.d.ts`);
    return;
  }
  if (!Array.isArray(tsconfig.include)) return; // no include: everything under the folder is already included
  const typesRel = relative(ctx.projectRoot, join(ctx.dir, "types")).replaceAll("\\", "/");
  const covered = tsconfig.include.some(
    (p) => ["**/*", "**/*.ts", "**/*.d.ts", ".", "./", "**/*.tsx"].includes(p) || p.startsWith(typesRel) || p.startsWith(`./${typesRel}`),
  );
  if (covered) return;
  tsconfig.include.push(`${typesRel}/*.d.ts`);
  if (!ctx.dry) writeText(file, JSON.stringify(tsconfig, null, 2) + "\n");
  log.step(`tsconfig.json: added "${typesRel}/*.d.ts" to include`);
}

/** The app's root file, if it's a Next (app or pages router) or Vite project. */
function findRootFile(projectRoot) {
  const candidates = [
    "app/layout.tsx",
    "src/app/layout.tsx",
    "app/layout.jsx",
    "src/app/layout.jsx",
    "pages/_app.tsx",
    "src/pages/_app.tsx",
    "src/main.tsx",
    "main.tsx",
    "src/main.jsx",
  ];
  return candidates.map((c) => join(projectRoot, c)).find((p) => existsSync(p)) ?? null;
}

function importLine(rootFile, themeFile) {
  let rel = relative(dirname(rootFile), themeFile).replaceAll("\\", "/");
  if (!rel.startsWith(".")) rel = `./${rel}`;
  return `import "${rel}";`;
}

async function addThemeImport(ctx) {
  const themeFile = join(ctx.dir, "theme-overrides.css");
  const rootFile = findRootFile(ctx.projectRoot);
  if (!rootFile) {
    log.info(`\nImport the theme once, in your app's root file:\n\n  import "<path to>/${relative(ctx.projectRoot, themeFile).replaceAll("\\", "/")}";\n`);
    return;
  }
  const line = importLine(rootFile, themeFile);
  const code = readText(rootFile);
  if (code.includes("theme-overrides.css")) {
    log.step(`${relative(ctx.projectRoot, rootFile)} already imports the theme`);
    return;
  }
  if (!(await confirm(`Add ${line} to ${relative(ctx.projectRoot, rootFile)}?`, ctx.flags))) {
    log.info(`\nImport the theme once, in your app's root file (${relative(ctx.projectRoot, rootFile)}):\n\n  ${line}\n`);
    return;
  }
  // After the last import, or at the top (below a leading "use client") if there are none
  const imports = [...code.matchAll(/^import\s[^;]*?["'][^"']+["'];?[ \t]*$/gms)];
  let updated;
  if (imports.length) {
    const last = imports[imports.length - 1];
    const end = last.index + last[0].length;
    updated = code.slice(0, end) + "\n" + line + code.slice(end);
  } else {
    const directive = code.match(/^\s*["']use (?:client|server)["'];?\s*\n/);
    const at = directive ? directive[0].length : 0;
    updated = code.slice(0, at) + line + "\n" + code.slice(at);
  }
  if (!ctx.dry) writeText(rootFile, updated);
  log.step(`${relative(ctx.projectRoot, rootFile)}: added ${line}`);
}

/** Where a new liftkit/ folder goes: --dir, then package.json's "liftkit.dir", then src/liftkit if src/ exists. */
function chooseDir(projectRoot, flags) {
  const fromPkg = readJson(join(projectRoot, "package.json")).liftkit?.dir;
  const rel = flags.dir ?? fromPkg ?? (existsSync(join(projectRoot, "src")) ? "src/liftkit" : "liftkit");
  return { rel: rel.replace(/\\/g, "/").replace(/\/$/, ""), custom: rel !== "liftkit" && rel !== "src/liftkit" };
}

export async function init(flags, cwd) {
  const projectRoot = findProjectRoot(cwd);
  const existing = findConfig(cwd, flags.config);
  if (existing) {
    log.info(`LiftKit is already set up in ${relative(cwd, existing.dir) || "."}. Use \`npx liftkit add\` to add components.`);
    return existing;
  }
  const { rel, custom } = chooseDir(projectRoot, flags);
  const dir = join(projectRoot, rel);
  const registry = loadRegistry(projectRoot);
  const ctx = {
    cwd,
    projectRoot,
    dir,
    configFile: join(dir, "config.json"),
    config: { version: registry.version, components: {}, files: {} },
    registry,
    flags,
    dry: Boolean(flags["dry-run"]),
  };
  log.info(`${ctx.dry ? "Would set up" : "Setting up"} LiftKit in ${rel}/`);

  for (const file of [...registry.lib, ...registry.types]) installFile(ctx, file);
  if (!existsSync(join(dir, "theme-overrides.css")) && !ctx.dry) writeText(join(dir, "theme-overrides.css"), STARTER_THEME);
  if (!existsSync(join(dir, "index.ts")) && !ctx.dry) writeText(join(dir, "index.ts"), BARREL_HEADER);
  saveConfig(ctx);

  // A non-default location is recorded in package.json, so the CLI finds it from anywhere in the project
  if (custom && !ctx.dry) {
    const pkgFile = join(projectRoot, "package.json");
    const pkg = readJson(pkgFile);
    pkg.liftkit = { ...pkg.liftkit, dir: rel };
    writeText(pkgFile, JSON.stringify(pkg, null, 2) + "\n");
    log.step(`package.json: "liftkit": { "dir": "${rel}" }`);
  }

  ensureTsconfigCoversTypes(ctx);
  // The theme file imports liftkit/styles.css, so the package itself has to be a dependency
  ensureDependencies(ctx, { liftkit: `^${registry.version}` });
  await addThemeImport(ctx);
  log.info(`\nNext: \`npx liftkit add button\` (or \`npx liftkit add all\`).`);
  return { dir, file: ctx.configFile };
}
