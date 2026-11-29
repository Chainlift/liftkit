import type { ComponentDocMeta } from "@/app/docs/lib/component-doc";

const meta: ComponentDocMeta = {
  title: "Number Field",
  description: "A numeric input with increment and decrement buttons.",
  baseUiUrl: "https://base-ui.com/react/components/number-field",
  knobs: {
    fontClass: {
      kind: "select",
      label: "Font Class",
      default: "",
      options: [
        { label: "None", value: "" },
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
  },
  subComponents: {
    Root: {
      description: "The root provider component for the number field. Manages value and step state.",
      renders: "<div>",
      props: [
        {
          name: "fontClass",
          type: "LkFontClass",
          description:
            "Sizes the field proportionally: text, padding, and corners all scale from this font class. Defaults to the size of the surrounding text.",
        },
      ],
    },
    ScrubArea: {
      description: "An area that allows changing the value by clicking and dragging.",
      renders: "<div>",
      props: [],
    },
    ScrubAreaCursor: {
      description: "A custom cursor displayed within the scrub area while dragging.",
      renders: "<span>",
      props: [],
    },
    Group: {
      description: "Groups the input and increment/decrement buttons together.",
      renders: "<div>",
      props: [],
    },
    Input: {
      description: "The text input for entering a numeric value.",
      renders: "<input>",
      props: [],
    },
    Increment: {
      description: "A button that increments the value by one step.",
      renders: "<button>",
      props: [],
    },
    Decrement: {
      description: "A button that decrements the value by one step.",
      renders: "<button>",
      props: [],
    },
  },
};

export default meta;
