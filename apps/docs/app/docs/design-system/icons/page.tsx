import fs from "node:fs";
import path from "node:path";
import { IconIndex } from "./icon-index";

export const metadata = {
  title: "Icon names",
  description: "Every icon name you can pass to LiftKit's Icon, IconButton and Button, with a search.",
};

/**
 * Every icon name lucide-react's Icon accepts, read from the installed package's own list (the keys of
 * dynamicIconImports.mjs, which is what its `iconNames` export is), so it follows the lucide-react version.
 * Read with fs because in a server component `lucide-react/dynamic` is a client module.
 */
function readIconNames(): string[] {
  const file = path.join(process.cwd(), "node_modules/lucide-react/dist/esm/dynamicIconImports.mjs");
  return [...fs.readFileSync(file, "utf8").matchAll(/^\s*"([a-z0-9-]+)":\s*\(\)\s*=>/gm)].map((m) => m[1]);
}

export default function IconNamesPage() {
  const names = readIconNames().sort();
  return (
    <>
      <h1 className="title1-bold mb-sm mt-none">Icon names</h1>
      <p className="body mb-md">
        LiftKit&apos;s <code>name</code>, <code>iconName</code>, <code>startIcon</code> and <code>endIcon</code> props take
        any <a href="https://lucide.dev/icons">Lucide</a> icon name (the <code>LkIconName</code> type), or the name of an
        icon you registered with <code>IconProvider</code>. Click an icon to copy its name. Browse the same set, with
        tags and categories, on <a href="https://lucide.dev/icons">lucide.dev/icons</a>.
      </p>
      <IconIndex names={names} />
    </>
  );
}
