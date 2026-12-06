# LiftKit: guidance for agents

Best practices for AI agents building with LiftKit.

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
