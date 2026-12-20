import type { ComponentProps } from "react";
import { Table, TableCell, TableHead } from "liftkit";
import "./mdx-table.css";

/**
 * Docs-only mappings of Markdown table elements (see mdx-components.tsx) onto LiftKit's Table parts. They only add
 * the docs' spacing and type classes.
 */
export function MdxTable(props: ComponentProps<"table">) {
  return (
    <div className="mdx-table my-md">
      <Table {...props} />
    </div>
  );
}

export function MdxTh(props: ComponentProps<"th">) {
  return <TableHead className="subheading-bold" {...props} />;
}

export function MdxTd(props: ComponentProps<"td">) {
  return <TableCell className="body" {...props} />;
}
