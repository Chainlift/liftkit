# LiftKit

LiftKit is a design system for React apps built on [Base UI](https://base-ui.com) where everything is proportional to everything else. From just a single, global scale factor, LiftKit computes a perfectly-proportional scaling system for typography and spacing.

It's over-the-top, unlike anything you've ever used, and almost certainly a bad idea. Pretty fun, though, if you're up for a challenge.

By abstracting its unique scaling system behind easy-to-use CSS variables and utility classes, LiftKit makes design techniques long considered too irrational for user interfaces possible to implement at scale with little pain involved. These techniques, staples for graphic designers and visual artists for centuries, involve satisfying the human eye's frequent preference for asymmetry over symmetry, entropy over order, and imbalance over balance. For the sake of simplicity, LiftKit refers to all of these thousands of tiny tricks of the trade as **optical corrections.**

Under the hood, LiftKit's system starts with a single global scale factor. The default value is 1.618, phi, also known as the golden ratio. I chose this value because it looks the best to me, and it's what I originally designed it with. But you can set it to whatever you like. 1.25 gives you easier computed values to work with.

| Aspect           | Most design systems                                         | LiftKit                                                                     |
| ---------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------- |
| Layout / Spacing | Global, base-4 pixel grid                                   | No global grid. Everything's `em` based. Layouts scale relative to content. |
| Size & Scaling   | Linear, based on a factor of 1.25                           | Exponential, based on any scale factor                                      |
| Color            | Minimal set of semantic tokens, Tailwind-ish                | Maximalist set of semantic tokens, Material 3-ish                           |
| Symmetry         | Literal symmetry. Numbers add up, but designs can look off. | Optical symmetry. Numbers don't add up, but designs look more balanced.     |
| Ease of use      | Easy to learn, hard to master                               | Hard to learn, AND hard to master!                                          |


---

The future of LiftKit is uncertain. I no longer have the time to maintain it that I once did. However, I promised an update in early 2026, and I wanted to finish what I started. So here it is: LiftKit v2 in all its glory, gracefully flopping over the finish line over six months late.

> **Alpha.** LiftKit v2 is an early release and the API may change.

## Install

Requires React 19. You install the package for the design tokens and utility classes, then copy the components you want into your project, so they're yours to change.

```bash
npm i liftkit
npx liftkit init
npx liftkit add button select
```

`init` creates a `liftkit/` folder (in `src/` if you have one) and imports `liftkit/theme-overrides.css` in your root file. That file loads LiftKit's base styles (tokens, normalize, utility classes) and then your theme. `add` copies each component and the ones it needs, and installs the packages they use.

```tsx
import { Button } from "@/liftkit"; // or the relative path to your liftkit/ folder

export default function Page() {
  return <Button label="Hello" variant="fill" color="primary" />;
}
```

`npx liftkit list` shows every component, `npx liftkit diff` shows how your copies differ from the installed release, and `npx liftkit update` upgrades the package and updates your copies, merging with any edits you made.

## Apply a Customizer theme

Export a theme from the Customizer (the download button in its panel header) to get `theme-overrides.css`, and save it over `liftkit/theme-overrides.css`. The file imports `liftkit/styles.css` first and then re-declares the values the Customizer controls on `:root`, so the theme wins and upgrading `liftkit` never touches it. To change it later, load the file back into the Customizer with the upload button, adjust it and download it again. The full walkthrough is in the docs' Getting Started page.

## Next.js

LiftKit works with the App Router. Interactive components are marked `"use client"`, so you can import them from Server Components.

## Links

- [GitHub repository](https://github.com/Chainlift/liftkit)
- [Base UI](https://base-ui.com), the primitives LiftKit builds on

## License

[Apache 2.0](https://github.com/Chainlift/liftkit/blob/main/LICENSE)
