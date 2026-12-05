#!/usr/bin/env node
// liftkit theme <liftkit-theme.json> [--core <liftkit-core.css>] [--dry-run]
//
// Writes a theme exported from the LiftKit Customizer into your own liftkit-core.css. It only swaps the values of the
// custom properties the Customizer controls (the scale, the light and dark palettes, the fonts and the font class
// weights and sizes); the rest of your file is left exactly as it is. A property your file doesn't have is added to the
// first :root block, with a warning. Plain Node, no dependencies.

import fs from "node:fs";
import path from "node:path";

const USAGE = `Usage: liftkit theme <liftkit-theme.json> [--core <path to liftkit-core.css>] [--dry-run]

  <liftkit-theme.json>  The JSON file the Customizer's Export button downloads.
  --core <path>         The liftkit-core.css to update. Without it, the one file named liftkit-core.css under the
                        current folder is used (node_modules and build folders are skipped).
  --dry-run             Show what would change and write nothing.
`;

const FONTS_MARKER = "/* liftkit-theme:fonts */";

function fail(message) {
  console.error(`liftkit: ${message}`);
  process.exit(1);
}

function parseArgs(argv) {
  const args = { file: null, core: null, dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--core") args.core = argv[++i] ?? fail("--core needs a path.");
    else if (arg === "--dry-run") args.dryRun = true;
    else if (arg === "--help" || arg === "-h") {
      console.log(USAGE);
      process.exit(0);
    } else if (arg.startsWith("-")) fail(`unknown option ${arg}.\n\n${USAGE}`);
    else if (!args.file) args.file = arg;
    else fail(`unexpected argument ${arg}.\n\n${USAGE}`);
  }
  return args;
}

/** Finds the one liftkit-core.css under the current folder. */
function findCore() {
  const skip = new Set(["node_modules", ".next", ".git", "dist", "build", ".turbo"]);
  const found = [];
  const walk = (dir, depth) => {
    if (depth > 5) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!skip.has(entry.name)) walk(path.join(dir, entry.name), depth + 1);
      } else if (entry.name === "liftkit-core.css") found.push(path.join(dir, entry.name));
    }
  };
  walk(process.cwd(), 0);
  if (found.length === 0) fail("couldn't find a liftkit-core.css here. Pass its path with --core.");
  if (found.length > 1) fail(`found more than one liftkit-core.css, pass the one to update with --core:\n  ${found.join("\n  ")}`);
  return found[0];
}

/** The file with every comment blanked out (same length, so positions line up), for finding things safely. */
function maskComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "));
}

/** The inside (open and close brace positions) of every top-level `:root { }` rule. */
function topLevelRootBlocks(masked) {
  const blocks = [];
  let depth = 0;
  let preludeStart = 0;
  let open = -1;
  let prelude = "";
  for (let i = 0; i < masked.length; i++) {
    const ch = masked[i];
    if (ch === '"' || ch === "'") {
      for (i++; i < masked.length && masked[i] !== ch; i++) if (masked[i] === "\\") i++;
    } else if (ch === "{") {
      if (depth === 0) {
        prelude = masked.slice(preludeStart, i).trim();
        open = i;
      }
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        if (prelude === ":root") blocks.push({ open, close: i });
        preludeStart = i + 1;
      }
    } else if (ch === ";" && depth === 0) preludeStart = i + 1;
  }
  return blocks;
}

const normalize = (value) => value.replace(/\s+/g, " ").trim();

function patchProperties(css, properties) {
  const masked = maskComments(css);
  const blocks = topLevelRootBlocks(masked);
  if (blocks.length === 0) fail("no :root block found in the file. Is it a liftkit-core.css?");

  const edits = [];
  const changed = [];
  const missing = [];
  let unchanged = 0;

  for (const [name, value] of Object.entries(properties)) {
    const pattern = new RegExp(`(^|[\\s;{])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\s*:\\s*)([^;]+);`, "g");
    let foundAny = false;
    for (const block of blocks) {
      const inside = masked.slice(block.open + 1, block.close);
      for (const match of inside.matchAll(pattern)) {
        foundAny = true;
        const start = block.open + 1 + match.index + match[1].length + name.length + match[2].length;
        const old = css.slice(start, start + match[3].length);
        if (normalize(old) === normalize(value)) unchanged++;
        else {
          edits.push({ start, end: start + match[3].length, value });
          changed.push({ name, old: normalize(old), value });
        }
      }
    }
    if (!foundAny) missing.push([name, value]);
  }

  let patched = css;
  for (const edit of edits.sort((a, b) => b.start - a.start)) {
    patched = patched.slice(0, edit.start) + edit.value + patched.slice(edit.end);
  }

  if (missing.length > 0) {
    const first = blocks[0];
    // Edits inside that block moved its closing brace
    const shift = edits
      .filter((edit) => edit.start < first.close)
      .reduce((sum, edit) => sum + edit.value.length - (edit.end - edit.start), 0);
    const at = first.close + shift;
    const lines = missing.map(([name, value]) => `  ${name}: ${value};`).join("\n");
    patched = `${patched.slice(0, at)}\n  /* added by liftkit theme */\n${lines}\n${patched.slice(at)}`;
  }

  return { patched, changed, missing, unchanged };
}

/** Adds, replaces or removes the Google Fonts @import line, which carries a marker comment. */
function patchFontsImport(css, fontsImport) {
  const lines = css.split("\n");
  const index = lines.findIndex((line) => line.includes(FONTS_MARKER));
  if (fontsImport) {
    const line = `${fontsImport} ${FONTS_MARKER}`;
    if (index >= 0) lines[index] = line;
    else lines.unshift(line, "");
  } else if (index >= 0) {
    lines.splice(index, lines[index + 1] === "" ? 2 : 1);
  }
  return lines.join("\n");
}

function main() {
  const [, , command, ...rest] = process.argv;
  if (command !== "theme") {
    console.log(USAGE);
    process.exit(command === undefined || command === "--help" || command === "-h" ? 0 : 1);
  }
  const args = parseArgs(rest);
  if (!args.file) fail(`give the path to the exported liftkit-theme.json.\n\n${USAGE}`);

  let theme;
  try {
    theme = JSON.parse(fs.readFileSync(args.file, "utf8"));
  } catch (error) {
    fail(`couldn't read ${args.file}: ${error.message}`);
  }
  if (theme.format !== "liftkit-theme") fail(`${args.file} isn't a liftkit-theme export.`);
  if (theme.version !== 2 || !theme.tokens) {
    fail("this export is from an older Customizer. Open the Customizer and export the theme again.");
  }

  const corePath = path.resolve(args.core ?? findCore());
  if (!fs.existsSync(corePath)) fail(`${corePath} doesn't exist.`);
  const original = fs.readFileSync(corePath, "utf8");

  const { root, light, dark, fontsImport } = theme.tokens;
  const result = patchProperties(original, { ...root, ...light, ...dark });
  const output = patchFontsImport(result.patched, fontsImport);

  const relative = path.relative(process.cwd(), corePath) || corePath;
  for (const [name] of result.missing) {
    console.warn(`Warning: ${name} wasn't in ${relative}, so it was added to the first :root block.`);
  }

  if (args.dryRun) {
    for (const { name, old, value } of result.changed) console.log(`  ${name}: ${old}  ->  ${value}`);
    console.log(
      `\nDry run: would update ${result.changed.length}, add ${result.missing.length}, leave ${result.unchanged} unchanged in ${relative}.`,
    );
    return;
  }

  if (output === original) {
    console.log(`${relative} already matches this theme. Nothing to change.`);
    return;
  }
  fs.writeFileSync(`${corePath}.bak`, original);
  fs.writeFileSync(corePath, output);
  console.log(
    `Updated ${result.changed.length}, added ${result.missing.length}, left ${result.unchanged} unchanged in ${relative}. The previous file is saved as ${path.basename(corePath)}.bak.`,
  );
}

main();
