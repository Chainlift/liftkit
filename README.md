# LiftKit

LiftKit is a UI kit for React devs who want to be different. It gives you the only design system crafted specifically for people who crave total creative freedom but still need some guardrails to keep them safe. With its powerful visual custom kit builder, detailed docs, and intuitive utility classes for hooking into the system, LiftKit gets you to the fun part of building without the hard work. The perfect solution for indie devs and personal projects.

- [Docs](https://liftkitui.com/docs)
- [Customizer](https://liftkitui.com/customizer): customize your LiftKit theme

> [!WARNING]
> **LiftKit v2 is in alpha**, so the API may change. The v1 code is preserved at the [`v1-legacy`](https://github.com/Chainlift/liftkit/tree/v1-legacy) tag.

## Install

Verified to work with Next and vanilla React 19+.

1. Install LiftKit's core engine:

```bash
npm i liftkit
```

2. Then, add the components you need:

```bash
npx liftkit add all     # add all components
npx liftkit add button  # add just a button. swap in any other component name
```

## Learn

Visit [liftkitui.com/docs](https://liftkitui.com/docs) for guides, tutorials, component docs, and other references.

## Customize

Your entire LiftKit theme lives in a single CSS file. Generate your own at [liftkitui.com/customizer](https://liftkitui.com/customizer), or upload your existing theme file to tweak it on the site. No account required.

## Report bugs

Just [raise an issue](https://github.com/Chainlift/liftkit/issues) here on the repository.

## Development

This repo is a pnpm workspace: [`packages/liftkit`](packages/liftkit) is the package and [`apps/docs`](apps/docs) is the docs site. Requires Node 22+ and [pnpm](https://pnpm.io) 10.

```bash
pnpm install
pnpm dev        # docs site at http://localhost:3000
pnpm typecheck
pnpm build
```

## License

[Apache 2.0](LICENSE)
