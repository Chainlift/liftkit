/**
 * LIFTKIT COMPONENT. Not a Base UI component: Base UI has no Table. These are plain semantic table elements
 * (<table>, <thead>, <tbody>, <tr>, <th>, <td>) styled with LiftKit tokens.
 */
import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";
import type { InputProps } from "../input/input";
import "./lk-table.css";

export type LkTableProps = ComponentProps<"table"> & {
  /**
   * Sizes the table text and cell padding from this font class.
   * Defaults to the size of the surrounding text.
   */
  fontClass?: InputProps["fontClass"];
};

/**
 * A table that scrolls sideways on narrow screens instead of squeezing its columns. Build it from TableHeader,
 * TableBody, TableRow, TableHead and TableCell.
 *
 * @param fontClass - Sizes the table from a font class. Defaults to the surrounding text size
 * @param props - Additional props passed through to the table element
 */
export function Table({ fontClass, className, ...props }: LkTableProps) {
  return (
    <div data-lk-component="table-scroll">
      <table data-lk-component="table" className={cn(fontClass, className)} {...props} />
    </div>
  );
}

/** The header rows of a Table. Renders a thead. */
export function TableHeader(props: ComponentProps<"thead">) {
  return <thead data-lk-component="table-header" {...props} />;
}

/** The body rows of a Table. Renders a tbody. */
export function TableBody(props: ComponentProps<"tbody">) {
  return <tbody data-lk-component="table-body" {...props} />;
}

/** A row of a Table. Renders a tr. */
export function TableRow(props: ComponentProps<"tr">) {
  return <tr data-lk-component="table-row" {...props} />;
}

/** A header cell. Renders a th. */
export function TableHead(props: ComponentProps<"th">) {
  return <th data-lk-component="table-head" {...props} />;
}

/** A body cell. Renders a td. */
export function TableCell(props: ComponentProps<"td">) {
  return <td data-lk-component="table-cell" {...props} />;
}
