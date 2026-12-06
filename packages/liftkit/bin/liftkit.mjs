#!/usr/bin/env node
// The LiftKit CLI: copies components into your project and keeps them up to date.
import { add, list } from "./cli/add.mjs";
import { init } from "./cli/init.mjs";
import { diff, update } from "./cli/update.mjs";
import { CliError, log } from "./cli/util.mjs";

const HELP = `liftkit: copy LiftKit components into your project and keep them up to date

Usage
  npx liftkit init                    Set up the liftkit/ folder (config, shared helpers, types, a starter theme)
  npx liftkit add <name...>           Copy components and what they need (npx liftkit add button select)
  npx liftkit add all                 Copy every component
  npx liftkit list                    List the components
  npx liftkit diff [name...]          Show how your copies differ from the installed LiftKit
  npx liftkit update [name...]        Upgrade the liftkit package, then update your copies

Options
  --dry-run        Show what would happen without changing anything (add, update, init)
  --overwrite      Replace files you've edited (add), or take the new version of them (update)
  --yes, -y        Don't ask questions; accept the defaults
  --no-install     Don't install npm packages; print what to install
  --no-upgrade     update: skip upgrading the liftkit package, use the one installed
  --tag <tag>      update: the npm tag to upgrade to (default: latest)
  --dir <path>     init: where to put the liftkit/ folder (default: src/liftkit if you have a src/, else liftkit)
  --config <path>  Use this config.json (or the folder holding it)
  --help, -h       This message
`;

const VALUE_FLAGS = new Set(["config", "dir", "tag"]);

function parse(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "-y") flags.yes = true;
    else if (arg === "-h") flags.help = true;
    else if (arg.startsWith("--")) {
      const [name, inline] = arg.slice(2).split("=");
      if (VALUE_FLAGS.has(name)) flags[name] = inline ?? argv[++i];
      else flags[name] = true;
    } else positional.push(arg);
  }
  return { positional, flags };
}

async function main() {
  const { positional, flags } = parse(process.argv.slice(2));
  const [command, ...rest] = positional;
  const cwd = process.cwd();
  if (!command || flags.help || command === "help") return log.info(HELP);
  switch (command) {
    case "init":
      return void (await init(flags, cwd));
    case "add":
      return add(rest, flags, cwd);
    case "list":
      return list(cwd);
    case "diff":
      return diff(rest, flags, cwd);
    case "update":
      return update(rest, flags, cwd);
    default:
      log.info(`Unknown command "${command}".\n`);
      log.info(HELP);
      process.exitCode = 1;
  }
}

main().catch((error) => {
  if (error instanceof CliError) console.error(`Error: ${error.message}`);
  else console.error(error);
  process.exit(1);
});
