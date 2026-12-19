import type { ComponentDocMeta } from "@/app/docs/lib/component-doc";

const meta: ComponentDocMeta = {
  title: "Card",
  description: "A padded surface for grouping content, with padding and corners sized from the text inside it.",
  knobs: {
    scaleFactor: {
      kind: "select",
      label: "Scale Factor",
      description: "Match the largest font class inside the card.",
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
    variant: {
      kind: "select",
      label: "Variant",
      default: "fill",
      options: [
        { label: "Fill", value: "fill" },
        { label: "Outline", value: "outline" },
        { label: "Transparent", value: "transparent" },
      ],
    },
    color: {
      kind: "select",
      label: "Color",
      default: "surfacecontainerlowest",
      options: [
        { label: "Surface Container Lowest", value: "surfacecontainerlowest" },
        { label: "Surface Container Low", value: "surfacecontainerlow" },
        { label: "Surface Container", value: "surfacecontainer" },
        { label: "Surface Container High", value: "surfacecontainerhigh" },
        { label: "Surface Container Highest", value: "surfacecontainerhighest" },
        { label: "Primary", value: "primary" },
        { label: "Primary Container", value: "primarycontainer" },
        { label: "Secondary Container", value: "secondarycontainer" },
        { label: "Tertiary Container", value: "tertiarycontainer" },
        { label: "Inverse Surface", value: "inversesurface" },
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
    showStateLayer: { kind: "boolean", label: "State Layer", default: false },
    fullHeight: { kind: "boolean", label: "Full Height", default: false },
  },
  subComponents: {
    Root: {
      description: "The card's surface. Pads its content with a GoldenBox.",
      renders: "<div>",
    },
  },
};

export default meta;
