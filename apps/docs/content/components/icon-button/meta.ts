import type { ComponentDocMeta } from "@/app/docs/lib/component-doc";

const meta: ComponentDocMeta = {
  title: "Icon Button",
  description: "A button that contains only an icon, with LiftKit's sizing, color roles, and state layer.",
  baseUiUrl: "https://base-ui.com/react/components/button",
  subComponents: {
    Root: {
      description: "An icon-only button with support for variants, colors, and a state layer.",
      renders: "<button>",
      props: [
        // The type requires one of the two (a union), which the generator can't mark as required
        {
          name: "aria-label",
          required: true,
          description:
            "The button's accessible name, e.g. \"Close\". An icon has no text, so the button needs this or `aria-labelledby`.",
        },
        {
          name: "aria-labelledby",
          description: "The id of an element that names the button. Use it instead of `aria-label` when one exists.",
        },
        {
          name: "iconSizeModifier",
          description:
            "Multiplies the size of the icon by a step of the scale factor, without changing the size of the button.",
        },
      ],
    },
  },
};

export default meta;
