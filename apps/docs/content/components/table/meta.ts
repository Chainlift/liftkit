import type { ComponentDocMeta } from "@/app/docs/lib/component-doc";

const meta: ComponentDocMeta = {
  title: "Table",
  description: "A table for rows and columns of data. It scrolls sideways on narrow screens. Plain semantic elements styled with LiftKit tokens.",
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
      description:
        "The table, inside a wrapper that scrolls sideways when the table is wider than its container. This is a LiftKit component; Base UI has no Table.",
      renders: "<table>",
      props: [
        {
          name: "fontClass",
          type: "LkFontClass",
          description: "Sizes the table text and cell padding from this font class. Defaults to the size of the surrounding text.",
        },
      ],
    },
    Header: { description: "The header rows of a table.", renders: "<thead>", props: [] },
    Body: { description: "The body rows of a table.", renders: "<tbody>", props: [] },
    Row: { description: "A row of a table.", renders: "<tr>", props: [] },
    Head: { description: "A header cell, in bold with a heavier bottom border.", renders: "<th>", props: [] },
    Cell: { description: "A body cell.", renders: "<td>", props: [] },
  },
};

export default meta;
