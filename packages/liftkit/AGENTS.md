# LiftKit: guidance for agents

Best practices for AI agents building with LiftKit. Read this before writing markup, styles or components.

## What LiftKit is

LiftKit is a design system for React 19, built on [Base UI](https://base-ui.com). Everything in it derives from one file of CSS tokens, `liftkit-core.css`, which starts from a single scale factor (`--lk-scalefactor`, default 1.618). Sizes, spacing and type are all powers of that factor, written in `em`, so things scale with the font size of the element they sit in.

You install the `liftkit` package for its tokens and utility classes (`liftkit/styles.css`), and copy the components you want into the project. There is no `import { Button } from "liftkit"`. The components are the project's own source.

## Setup and commands

```bash
npm i liftkit
npx liftkit init            # creates the liftkit/ folder and imports the theme
npx liftkit add button select   # or: add all
npx liftkit list            # every available component
npx liftkit diff            # what differs from the installed release
npx liftkit update          # upgrade the package and merge new releases into your copies
```

`init` creates a `liftkit/` folder (inside `src/` if there is one) with `components/`, `lib/`, `types/`, an `index.ts` barrel, `custom-theme.css` and `config.json`. Add `--dry-run` to any command to see what it would do first. Import components from that folder, through whatever alias or relative path the project uses:

```tsx
import { Button } from "@/liftkit";
```

`custom-theme.css` is imported once, in the app's root file. It loads `liftkit/styles.css` first and then the theme, so the order is already right.

## How to style things

Use the system's tokens instead of raw values. There are three layers, and each one is a good default before reaching for the next:

1. **Component props.** Many components take styling props such as `color`, `variant` and `fontClass`. Prefer these.
2. **Utility classes.** Small classes that come with `liftkit/styles.css`: `p-md`, `mb-sm`, `gap-xs`, `rounded-sm`, `shadow-lg`, `bg-surfacecontainer`, `color-onsurfacevariant`, `title2-bold` and so on. Their names resemble Tailwind's, but they are not Tailwind classes. Don't assume a Tailwind class exists. Check the Utilities pages on the docs site, or search `node_modules/liftkit/dist/styles.css`, before using a class you haven't seen listed.
3. **Your own CSS**, using the tokens: `var(--lk-base-md)`, `var(--lk-primary)`, and so on.

Component styles have zero specificity (`:where()`), so a utility class always wins without `!important`.

### Size and spacing

- Sizes come from a ladder, `5xs` up to `5xl`, with `md` equal to `1em`. Tokens are `--lk-base-{size}` and utilities are `p-sm`, `mt-lg`, `gap-md`, `w-3xl`, `rounded-xs`.
- Everything is `em`-based, so a size resolves against the element it is on. To make something bigger or smaller, change its font size (usually through its font class), not a pixel value.
- Don't use `px` or `rem` for spacing and sizing. The one exception is borders, which are fixed at 1px (`--lk-border-width`).

### Typography

- Every piece of text uses one of twelve font classes: `display1`, `display2`, `title1`, `title2`, `title3`, `heading`, `body`, `callout`, `subheading`, `label`, `caption` and `capline`. Each also comes in `-bold` and `-mono` forms (`heading-bold`, `body-mono`).
- Use a font class instead of setting font size, line height or letter spacing by hand. The `fontClass` prop on components accepts the regular names only (`"heading"`, not `"heading-bold"`).
- Plain `<p>` text already gets the body style. The heading level (`h2`, `h3`) doesn't style anything: pick the level for document structure and the class for appearance.

### Color

- Colors follow Material 3's roles: `primary`, `secondary`, `tertiary`, their `container` forms, `error`, `success`, `warning`, `info`, `surface` and its container steps, `outline`, and so on. Most have an `on` partner for what sits on top (`primary` and `onprimary`).
- Use tokens (`var(--lk-primary)`) or utilities (`bg-primary`, `color-onsurfacelow`, `border-color-outline`), never hex values. `.bg-*` sets the matching `on` color for text too.
- Don't write dark mode styles. The tokens switch with `prefers-color-scheme` on their own.
- The `color` prop of Button, Badge and Card takes the paired roles.

### Theme

The theme is one generated file, `liftkit/custom-theme.css`, exported from the Customize app on the LiftKit docs site. Don't hand-edit the generated values (the next export replaces the file) and don't change `--lk-scalefactor` or the palette in other places. Put your own tokens and classes in a separate CSS file imported after the theme.

### Layout

`GoldenBox` and `Card` derive padding and border radius from a font class. Set `scaleFactor` to the largest font class inside the card (a plain regular name such as `"title3"`, not `"title3-bold"`), and update it by hand if you add a larger one later. Use `opticalCorrection` (`top`, `bottom`, `x`, `y`, `all`, `none`) to offset the extra space a line height adds.

There is no flex or grid component: lay things out with a plain `<div>` and utility classes (`flex`, `justify-end`, `gap-sm`).

### Icons

Icons are [Lucide](https://lucide.dev) icons by lowercase name: `<Icon name="arrow-up-right" />`, or `startIcon="plus"` on a Button.

## Rules

- Don't assign raw values for font weight. Use a token from `liftkit-core.css` instead (for example `var(--lk-body-bold-font-weight)`).
- Don't pass utility classes (`flex`, `p-md`, `rounded-xs`, and so on) to a component's own markup inside its definition. Expose a prop instead. A new prop with a default value is fine, but never default it to a font class: a `fontClass` prop has no default, and the component inherits the surrounding size.
- A component with no Base UI equivalent starts with a comment at the top of its `.tsx` file saying it is a LiftKit component, not a Base UI one. Keep it in the same folder layout as every other component (no special directory). The exception is a component Base UI does offer that LiftKit adapts: that one is a Base UI component.
- Don't pass a LiftKit component that is styled through `data-slot` (Switch, Toggle, Input, and most others) as the `render` prop of another part, for example `<TooltipTrigger render={<Switch />}>`. The outer part's `data-slot` overwrites the inner one and the inner component loses its styles. Wrap it in a plain element and make that the trigger (`render={<span />}`). Button is safe because it is styled with classes, not `data-slot`.
- Never use `gap` to space two elements when one of them is a text element. A gap is not relative to the text's size. Put an em-based margin token on the text element instead.
- Label a control with `Field` and `FieldLabel`, not a wrapping `<label>` or a hand-set margin. `Field` owns the label's style and its spacing to the control.
- `.scrim` sits behind its parent's content (`z-index: -1`), so put it inside a parent with `relative isolate`. Without `isolate` it can slip behind the parent's own background.
- Components are copied into the project's `liftkit/` folder by `npx liftkit add <name>` and can be edited there; `npx liftkit update` merges new releases into them. Never edit anything inside `node_modules/liftkit` (an update overwrites it), and never hand-edit `liftkit/config.json`. Import components from the `liftkit/` folder's `index.ts`, not from the `liftkit` package.
- To use an icon lucide doesn't have, don't edit anything inside `node_modules/liftkit`. Paste the svg as a React component that paints with `currentColor` in your own project, register it with `<IconProvider icons={{ name: Component }}>` around your app (in a client component, since the icons are functions), and add its name with a global declaration: `interface LkCustomIcons { name: true }`. Then use it like any icon: `<Icon name="name" />`, `<IconButton iconName="name" />`.

## Where to look

- The docs site, liftkitui.com: every component has live demos, its props and its `npx liftkit add` command. The Design system section explains the tokens.
- `liftkit/components/<name>/` in the project: the real source of every component you added.
- `node_modules/liftkit/dist/liftkit-core.css`: every token, with its calc.
