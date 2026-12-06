import { readUnion } from "../read-types";

export const metadata = {
  title: "Font classes",
  description: "Every font class name LiftKit's fontClass props and utility classes accept.",
};

export default function FontClassesPage() {
  const all = readUnion("lk-typography.d.ts", "LkFontClass");
  const groups = all.filter((name) => !name.includes("-"));
  const suffixes = ["", "-bold", "-mono"];
  return (
    <>
      <h1 className="title1-bold mb-sm mt-none">Font classes</h1>
      <p className="body mb-md">
        {groups.length} sizes, each in a regular, <code>-bold</code> and <code>-mono</code> form: {all.length} classes in
        the <code>LkFontClass</code> type. Use them as utility classes (<code>className=&quot;heading-bold&quot;</code>)
        or as the <code>fontClass</code> prop on components, which accepts the regular sizes. Sizes follow the
        current theme.
      </p>
      <div className="flex-v gap-md">
        {groups.map((group) => (
          <div key={group} className="p-md rounded-md bg-surfacecontainerlow border border-color-outlinevariant">
            {suffixes.map((suffix) => (
              <div key={suffix} className="flex items-baseline gap-md">
                <code className="caption color-onsurfacelow" style={{ minWidth: "11rem" }}>{group + suffix}</code>
                <span className={group + suffix}>Thunder Ridge opens at nine</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
