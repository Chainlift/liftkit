import type { ComponentDocMeta } from "@/app/docs/lib/component-doc";

const meta: ComponentDocMeta = {
  title: "GoldenBox",
  description:
    "A box padded in proportion to the text inside it, with optional optical correction. Card is built on it.",
  knobs: {
    scaleFactor: {
      kind: "select",
      label: "Scale Factor",
      description: "Match the largest font class inside the box.",
      default: "heading",
      options: [
        { label: "Display 1", value: "display1" },
        { label: "Display 2", value: "display2" },
        { label: "Title 1", value: "title1" },
        { label: "Title 2", value: "title2" },
        { label: "Title 3", value: "title3" },
        { label: "Heading", value: "heading" },
        { label: "Body", value: "body" },
        { label: "Callout", value: "callout" },
        { label: "Subheading", value: "subheading" },
        { label: "Label", value: "label" },
        { label: "Caption", value: "caption" },
        { label: "Capline", value: "capline" },
      ],
    },
    opticalCorrection: {
      kind: "select",
      label: "Optical Correction",
      default: "none",
      options: [
        { label: "None", value: "none" },
        { label: "Top", value: "top" },
        { label: "Bottom", value: "bottom" },
        { label: "Left", value: "left" },
        { label: "Right", value: "right" },
        { label: "X (left and right)", value: "x" },
        { label: "Y (top and bottom)", value: "y" },
        { label: "All", value: "all" },
      ],
    },
    noPadding: {
      kind: "select",
      label: "No Padding",
      default: "none",
      options: [
        { label: "None", value: "none" },
        { label: "Top", value: "top" },
        { label: "Bottom", value: "bottom" },
        { label: "Left", value: "left" },
        { label: "Right", value: "right" },
        { label: "X (left and right)", value: "x" },
        { label: "Y (top and bottom)", value: "y" },
        { label: "All", value: "all" },
      ],
    },
  },
  subComponents: {
    Root: {
      description: "A padded box.",
      renders: "<div>",
    },
  },
};

export default meta;
