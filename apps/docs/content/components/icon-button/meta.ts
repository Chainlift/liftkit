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
        {
          name: "iconSizeModifier",
          type: '"wholestep" | "halfstep" | "quarterstep" | "eighthstep"',
          description:
            "Multiplies the size of the icon by a step of the scale factor, without changing the size of the button.",
        },
      ],
    },
  },
};

export default meta;
