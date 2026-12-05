import type { ComponentDocMeta } from "@/app/docs/lib/component-doc";

const meta: ComponentDocMeta = {
  title: "Textarea",
  description: "A multi-line text field with the same look as Input. Built on Base UI's Input, so it works with Field.",
  knobs: {
    rows: { kind: "number", label: "Rows", default: 3, min: 1, max: 12, step: 1 },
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
      description:
        "A styled multi-line text field. This is a LiftKit component; Base UI has no Textarea, so it renders Base UI's Input as a <textarea>.",
      renders: "<textarea>",
      props: [
        { name: "rows", type: "number", defaultValue: "3", description: "Visible lines of text." },
        { name: "onValueChange", type: "(value: string, details) => void", description: "Called with the new value whenever it changes." },
        {
          name: "fontClass",
          type: "LkFontClass",
          description: "Sizes the textarea proportionally: text, padding, and corners all scale from this font class. Defaults to the size of the surrounding text.",
        },
      ],
    },
  },
};

export default meta;
