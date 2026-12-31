/** Plain module (no "use client"): the shadcn output of the exported theme file (see exportThemeCSS in theme-export.ts). */

/**
 * shadcn's semantic color tokens and the LiftKit token each one points at, in the order they're written. Both the
 * `:root, .dark` block (name -> LiftKit token) and the `@theme inline` bridge (`--color-name` -> name) come from this.
 */
const SHADCN_SEMANTIC_TOKENS: readonly (readonly [string, string])[] = [
  ["background", "surface"],
  ["foreground", "onsurface"],
  ["card", "surface"],
  ["card-foreground", "onsurface"],
  ["popover", "surface"],
  ["popover-foreground", "onsurface"],
  ["primary", "primary"],
  ["primary-foreground", "onprimary"],
  ["secondary", "surfacecontainerlow"],
  ["secondary-foreground", "onsurfacelow"],
  ["muted", "surfacevariant"],
  ["muted-foreground", "onsurfacevariant"],
  ["accent", "tertiarycontainer"],
  ["accent-foreground", "ontertiarycontainer"],
  ["destructive", "error"],
  ["border", "outlinevariant"],
  ["input", "surfacecontainerlow"],
  ["ring", "primary"],
  ["chart-1", "primary"],
  ["chart-2", "primarycontainer"],
  ["chart-3", "tertiary"],
  ["chart-4", "tertiarycontainer"],
  ["chart-5", "inversesurface"],
  ["sidebar", "surface"],
  ["sidebar-foreground", "onsurface"],
  ["sidebar-primary", "primary"],
  ["sidebar-primary-foreground", "onprimary"],
  ["sidebar-accent", "surfacevariant"],
  ["sidebar-accent-foreground", "onsurfacevariant"],
  ["sidebar-border", "outlinevariant"],
  ["sidebar-ring", "primary"],
];

/** shadcn's radius scale, as multiples of --radius. `lg` is --radius itself. */
const SHADCN_RADII: readonly (readonly [string, string])[] = [
  ["sm", "calc(var(--radius) * 0.6)"],
  ["md", "calc(var(--radius) * 0.8)"],
  ["lg", "var(--radius)"],
  ["xl", "calc(var(--radius) * 1.4)"],
  ["2xl", "calc(var(--radius) * 1.8)"],
  ["3xl", "calc(var(--radius) * 2.2)"],
  ["4xl", "calc(var(--radius) * 2.6)"],
];

/** The two `@import`s that open a shadcn theme file. */
export const SHADCN_IMPORTS = `@import "tailwindcss";\n@import "shadcn/tailwind.css";\n`;

/** The dark variant shadcn uses: the `.dark` class on any ancestor, rather than the OS preference. */
export const SHADCN_DARK_VARIANT = `@custom-variant dark (&:is(.dark *));`;

/** Comment above the LiftKit tokens (section 1). */
export const SHADCN_TOKENS_COMMENT = `/* ---------------------------------------------------------------------------
   1. LiftKit tokens
   Light values live on :root; dark values override them under .dark.
   (.dark must stay below :root: equal specificity, so source order wins.)
   ------------------------------------------------------------------------ */`;

/** Section 2: shadcn's semantic tokens, pointed at LiftKit's. */
export function buildShadcnSemanticSection(): string {
  const tokens = SHADCN_SEMANTIC_TOKENS.map(([name, lk]) => `  --${name}: var(--lk-${lk});`).join("\n");
  return `/* ---------------------------------------------------------------------------
   2. shadcn semantic tokens -> LiftKit tokens
   Declared on both :root and .dark so the var() references re-resolve
   wherever .dark is applied, not just on <html>.
   ------------------------------------------------------------------------ */

:root,
.dark {
  --radius: 0.625rem;
${tokens}
}`;
}

/** Section 3: the Tailwind theme bridge (shadcn names to Tailwind's color and radius namespaces) and its base layer. */
export function buildShadcnThemeBridge(): string {
  const colors = SHADCN_SEMANTIC_TOKENS.map(([name]) => `  --color-${name}: var(--${name});`).join("\n");
  const radii = SHADCN_RADII.map(([size, value]) => `  --radius-${size}: ${value};`).join("\n");
  return `/* ---------------------------------------------------------------------------
   3. Tailwind theme bridge
   ------------------------------------------------------------------------ */

@theme inline {
${colors}
${radii}
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }

  body {
    @apply bg-background text-foreground;
  }
}`;
}
