import type { ComponentDocMeta } from "@/app/docs/lib/component-doc";

const meta: ComponentDocMeta = {
  title: "Placeholder",
  description: "A labeled box that fills its parent, marking where content will go in a wireframe or layout.",
  knobs: {
    label: { kind: "text", label: "Label", default: "Sidebar" },
  },
  subComponents: {
    Root: {
      description: "A labeled box that grows to fill its parent. Section and Container show one when they're empty.",
      renders: "<div>",
    },
  },
};

export default meta;
