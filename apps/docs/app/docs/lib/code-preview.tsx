import fs from "node:fs";
import path from "node:path";
import { SimpleCodeBlock } from "./simple-code-block";
import { toProjectImports } from "./demo-source";

const TUTORIALS_DIR = path.join(process.cwd(), "app", "docs", "tutorials");

/**
 * A live preview with its source underneath, for tutorials. Nothing else: no
 * header, no props panel, no tabs.
 *
 * `file` is the source to show, relative to app/docs/tutorials (for example
 * "build-a-card/steps/step-2.tsx"). `children` is the live element, normally
 * the component exported from that same file, so the preview and the code can't
 * drift apart.
 */
export function CodePreview({ file, children }: { file: string; children: React.ReactNode }) {
  const source = toProjectImports(fs.readFileSync(path.join(TUTORIALS_DIR, file), "utf8").trimEnd());

  return (
    <div className="w-full rounded-xs shadow-2xs overflow-hidden mb-lg">
      <div className="flex p-2xl items-center justify-center border-b border-color-outlinevariant bg-surfacecontainerlow">
        {children}
      </div>
      <SimpleCodeBlock codeString={source} lang="tsx" vertCenterButton={false} />
    </div>
  );
}
