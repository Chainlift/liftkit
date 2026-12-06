import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    // A demo file is also the code sample shown on the page, so it should read like code someone would write.
    // Entities like &apos; in the sample would look wrong.
    files: ["content/components/**/demo.tsx"],
    rules: { "react/no-unescaped-entities": "off" },
  },
]);

export default eslintConfig;
