# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Project Is

LiftKit Docs — a documentation site for "LiftKit," a component library built on top of [Base UI](https://base-ui.com) (`@base-ui/react`). The site showcases each component with a live interactive preview, knob-based controls, syntax-highlighted code samples, and auto-generated props/sub-component tables. Eventually, it will also serve as the source code repository for these components which other developers will pull and install from. Finally, the project will incorporate a 'customizer' feature that allows users to customize global style tokens for color, typography, and spacing. It uses a unique design system called LiftKit which centralizes all design tokens in a single file called liftkit-core.css.

## Repo Layout

pnpm workspace with two members:

- `packages/liftkit/`: the component library, published to npm as `liftkit`. In the workspace, the docs consume it as TypeScript source (`exports` points at `src/`, and the docs use `transpilePackages`).
- `apps/docs/`: the Next.js docs site (`@liftkit/docs`). It imports the library only via `liftkit`, never by relative path.

The library must never import from `apps/docs`. Inside the library, use relative imports (no `@/` alias).

## Commands

Run from the repo root (pnpm 10, Node >= 22):

- `pnpm dev`: start the docs dev server (localhost:3000)
- `pnpm build`: build all workspace packages
- `pnpm typecheck`: `tsc --noEmit` in every package
- `pnpm lint`: ESLint

## Tech Stack

- **Next.js 16** (App Router) with React 19, TypeScript
- **MDX** for docs pages — configured via `@next/mdx` with remark-gfm, rehype-slug, rehype-autolink-headings, rehype-pretty-code (Shiki)
- **@base-ui/react** — unstyled primitives that LiftKit wraps
- **CSS custom properties** — LiftKit's design system uses golden-ratio-based spacing/sizing tokens (`--lk-base-*`, `--lk-scalefactor`) defined in `packages/liftkit/src/css/liftkit-core.css`
- **lucide-react** for icons
- Path alias (docs only): `@/*` maps to `apps/docs/`

## Architecture

### `packages/liftkit/src/` — The Component Library

This is the library being documented, not the docs site itself.

- **`index.ts`** — the package entry point. Re-exports `components/index.ts` and references the global type declarations in `types/`.
- **`components/`** — Each component in its own folder (e.g., `button/button.tsx`). Components wrap Base UI primitives, add LiftKit-specific props (variant, color, material, etc.), and import their own stylesheet from their folder (`./lk-button.css`). Barrel-exported via `index.ts`.
- **`components/{name}/lk-{name}.css`** — One CSS file per component, next to its `.tsx` (`components/index.css` only lists them for the bundled `styles.css`). Uses `data-lk-component` and `data-lk-*` attribute selectors, not class-based styling.
- **`types/`** — TypeScript type definitions for the design system (colors, typography, shapes, units, utilities).
- **`css/`** — CSS utility classes (flexbox, spacing, typography, colors, etc.) imported globally.

### `apps/docs/` — The Documentation Site

- **`content/components/{name}/`** — One folder per component docs page: `demo.tsx`, `meta.ts`, optional `notes.mdx` (see below). `registry.ts` lists them all.
- **`app/docs/components/[slug]/page.tsx`** — The shared template that renders every component page from its content folder. Statically generated (`generateStaticParams`).
- **`app/docs/{page}/page.mdx`** — Regular docs pages (e.g. `getting-started`), plain MDX. `mdx-components.tsx` maps Markdown elements to LiftKit typography.
- **`app/docs/lib/`** — Shared docs infrastructure:
  - **`component-preview.tsx`** — Client component: live demo, knob controls, TS/CSS code tabs. Resolves the demo from the registry by slug.
  - **`demo-source.ts`** — Turns a demo file's source into the displayed code sample with the current knob values.
  - **`component-doc.ts`** — Types: `ComponentDocMeta`, `Control` (knob definitions), `SubComponentEntry` (API reference data).
  - **`example.tsx`** — `<Example>` for extra live examples (with source) inside `notes.mdx`.
  - **`subcomponent-section.tsx` / `subcomponent-utils.tsx`** — API reference tables from `meta.subComponents`.
  - **`component-mosaic-v2.tsx`** — The curated showcase: components arranged as a fictional amusement park's operations dashboard (live ride status, crowding, weather, staffing, maintenance, guest requests). Used on the home page and the Customizer's Sample layout tab; cards flow into balanced columns via `component-mosaic-v2.css`.
  - **`system-sheet/`** — The Customizer's Tokens tab: a live cheat sheet of every length token in liftkit-core.css (LaTeX of its calc, a line of its computed width, the value in px). Docs-only custom components, deliberately isolated from the LiftKit library; they read the stylesheet at build time and measure with a ResizeObserver, so they follow the theme panel.
  - **`component-mosaic.tsx`** — The original every-component grid, kept for theme testing (Customizer > List view).
  - **`rich-code-block.tsx` / `simple-code-block.tsx`** — Syntax-highlighted code blocks.
  - **`theme-panel/`** — The Customizer's control panel, a sidebar on /customizer, built from LiftKit components (ToggleGroup, Select, Slider, Input, Collapsible, Button, and the library's ColorInput). Its structural widths are fixed rem values on purpose: length tokens grow with the Scale Factor, so the panel would collapse while you drag its own sliders. The theme is site-wide: the root `app/layout.tsx` provides `ThemeProvider` + `ThemeCSSInjector`, so the theme saved in localStorage is applied on every page (docs included), and the panel on /customizer edits it live. To avoid a flash of the default theme on a full page load, the injector also caches its finished CSS in localStorage (`lk-theme-css-v1`) and a tiny inline script in the root layout's `<head>` (`theme-panel/theme-boot.ts`) replays it before first paint. A visitor with nothing saved just gets the default theme, and nothing is saved or cached until their first edit (any dispatch from the UI, including Reset), so a later change to the site's defaults still reaches them. A "Random theme" button in the nav bar (`components/random-theme-button.tsx`) applies a random preset, never the current one; like any edit, the result is saved. There is no random theme on page load. None of this needs a server at request time, so it works with the static export. The injector applies colors and scale factor, plus the Google Font choices (the `--lk-font-family-1/2/3` slots and the 12 per-group assignments), which come from a small build-time catalog in `content/google-fonts.json` (`pnpm -F @liftkit/docs fonts:fetch`). Presets (`presets.ts`) carry colors, scale, the three font slots, the 12 class-group mappings and optional per-scheme tone overrides, so applying one sets all of them, and the "(modified)" marker compares all of them. The panel header's download button exports one file, `theme-overrides.css` (`theme-export.ts`): it imports `liftkit/styles.css` first, then re-declares the values the panel controls, so a user imports it in place of the stylesheet. The panel's inputs (same field names as a preset) are embedded in a comment at its end, and the upload button reads them back (`theme-import.ts`), so a theme can be reopened and edited.
- **`components/site-header.tsx`** — Top navigation. **`lib/docs-nav.ts`** — Sidebar sections.

### Key Pattern: Component Docs Pages (shared template)

Every component page is rendered by one shared template, `apps/docs/app/docs/components/[slug]/page.tsx`. To add a component page:

1. Library: the component in `packages/liftkit/src/components/{name}/` (exported from `components/index.ts`), its CSS in `packages/liftkit/src/components/{name}/lk-{name}.css` (add it to `components/index.css` too). Interactive components need `"use client"`.
2. Docs content in `apps/docs/content/components/{name}/`:
   - `demo.tsx`: a default-exported component (add `"use client"` only if it uses hooks; it's shown in the sample) taking `knobs` as its only parameter and spreading `{...knobs}` onto the controlled element, after any plain props (on its own line, inside `return (...)`). Components without knobs take no parameter. This file IS the TS code sample: `app/docs/lib/demo-source.ts` strips the parameter and fills in the current knob values.
   - `meta.ts`: default-exported `ComponentDocMeta` (title, description, `baseUiUrl`, `knobs`, `subComponents`, optional `cssFile`).
   - `props.generated.json`: the API reference tables, generated from the real types (props with types, defaults and descriptions; data attributes; CSS variables; what each part renders) by `pnpm -F @liftkit/docs docs:props <slug>...`. Committed; re-run it after changing a component's props or upgrading Base UI (Base UI's own docs, shipped as Markdown in `@base-ui/react/docs/`, are a way to check the result). The page merges it with `meta.subComponents`, where a hand-written field wins (use it for a type the generator can't spell out, like Select's `value`). Descriptions are Markdown.
   - `notes.mdx` (optional): page-specific content, shown after Installation. Use `<Example file="{name}/foo.tsx"><Foo /></Example>` for extra live examples whose source is shown.
3. Register it in `apps/docs/content/components/registry.ts` (meta + Demo). The registry is imported by the client-side preview, so it must stay browser-safe. Notes are loaded by the page, not the registry.

The CSS tab shows the component's real stylesheet, read from the library at build time. The sidebar's Components section is built from the registry.

### Design System Conventions

- Components use `data-slot` attributes for CSS targeting (not className-based)
- **GoldenBox** is a layout primitive used extensively — it applies golden-ratio-based padding with optical correction. Props: `scaleFactor` (font class name), `opticalCorrection` (top/bottom/x/y/all/none).
- Color tokens follow pattern: `--lk-color-{name}` with `on` variants (e.g., `primary` / `onprimary`)
- Size tokens: `--lk-base-{5xs..5xl}` based on powers of the golden ratio scale factor
- The docs sidebar is grouped into sections defined in `apps/docs/lib/docs-nav.ts` (`SECTIONS`: Overview, Components). Overview lists the folders with a `page.mdx`/`page.tsx` (pages directly under `app/docs/` go in it); Components comes from the registry.

### Key pattern: updating CSS rules

1.
