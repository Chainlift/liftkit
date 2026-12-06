import type { ComponentDocMeta } from "@/app/docs/lib/component-doc";

const meta: ComponentDocMeta = {
  title: "StateLayer",
  description:
    "The overlay that shows hover, focus and press feedback on an interactive element. Button, IconButton and Card include one.",
  knobs: {
    bgColor: {
      kind: "select",
      label: "Color",
      default: "currentColor",
      options: [
        { label: "Current Color", value: "currentColor" },
        { label: "Primary", value: "primary" },
        { label: "Secondary", value: "secondary" },
        { label: "Tertiary", value: "tertiary" },
        { label: "Error", value: "error" },
      ],
    },
    forcedState: {
      kind: "select",
      label: "Forced State",
      default: "",
      options: [
        { label: "None", value: "" },
        { label: "Active", value: "active" },
        { label: "Hover", value: "hover" },
        { label: "Focus", value: "focus" },
      ],
    },
  },
  subComponents: {
    Root: {
      description:
        "An overlay that covers its parent and fades in when the parent is hovered, focused or pressed. Place it as the last child of an element with `position: relative`.",
      renders: "<div>",
    },
  },
};

export default meta;
