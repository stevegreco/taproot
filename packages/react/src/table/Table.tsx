/**
 * Table renders a native table. React Aria's Table is built for sorting, selection, and moving focus
 * between cells, which the spec leaves out, so this is plain React.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import "./table.css";

export type TableNarrowLayout = "scroll" | "stack";

export interface TableColumn {
  /** Identifies the column. Each row's `cells` uses it as the key of its value. */
  key: string;
  /** Text of the column header. Must differ from the other labels. */
  label: string;
  /** The column holds numbers to compare. Aligns them to the end edge. */
  numeric?: boolean;
  /** Every value is short, such as an ID or a date. The column is only as wide as its values. */
  short?: boolean;
  /** This column's cells name their rows. At most one column, usually the first. */
  rowHeader?: boolean;
}

export interface TableRow {
  /** Identifies the record. Unique within the table. */
  id: string;
  /** The value for each column, by the column's `key`: text, or a component such as a Badge. */
  cells: Record<string, ReactNode>;
}

export interface TableProps {
  /** Names the table, and says which records it lists. */
  caption: string;
  /** Keeps the caption for assistive technology only, when a visible heading says the same. */
  hideCaption?: boolean;
  /** The columns, in order. */
  columns: readonly TableColumn[];
  /** The records, in order. */
  rows: readonly TableRow[];
  /**
   * What happens when the space is narrow: `scroll` keeps the columns and scrolls sideways, and
   * `stack` shows each record as a block with a line for each cell. Defaults to `scroll`.
   */
  narrowLayout?: TableNarrowLayout;
  /**
   * The width at which a `stack` table stacks, as a multiple of the base text size. Defaults to 40.
   * A value that is not above 0 counts as 40.
   */
  stackWidth?: number;
  className?: string;
}

function warnOnContent(caption: string, columns: readonly TableColumn[]) {
  if (!caption.trim()) console.warn("Table: caption is empty. The table needs an accessible name.");
  const labels = new Set<string>();
  for (const { key, label } of columns) {
    if (!label.trim()) console.warn(`Table: column "${key}" has an empty label.`);
    else if (labels.has(label))
      console.warn(`Table: column label "${label}" is used more than once.`);
    labels.add(label);
  }
}

export function Table({
  caption,
  hideCaption = false,
  columns,
  rows,
  narrowLayout = "scroll",
  stackWidth = 40,
  className,
}: TableProps) {
  const captionId = useId();
  const sizerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const [scrolls, setScrolls] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const stack = narrowLayout === "stack";
  const stacked = stack && narrow;
  const threshold = stackWidth > 0 && Number.isFinite(stackWidth) ? stackWidth : 40;

  const contentKey = JSON.stringify([caption, columns.map(({ key, label }) => [key, label])]);
  useEffect(() => warnOnContent(caption, columns), [contentKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // The table grows and shrinks with its content, and the sizer with the space it has. A container
  // query cannot take the author's width, so this compares it.
  useLayoutEffect(() => {
    const sizer = sizerRef.current!;
    const container = containerRef.current!;
    const measure = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      setNarrow(sizer.clientWidth <= threshold * rem);
      setScrolls(container.scrollWidth > container.clientWidth);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(sizer);
    observer.observe(tableRef.current!);
    return () => observer.disconnect();
  }, [threshold, stacked]);

  // Changing the display of table elements can drop their meaning, so a table that can stack also
  // states it.
  const role = (name: string) => (stack ? { role: name } : undefined);

  return (
    <div className={className ? `ds-table ${className}` : "ds-table"}>
      <div ref={sizerRef} className="ds-table__sizer" />
      <div
        ref={containerRef}
        className="ds-table__container"
        {...(scrolls ? { role: "region", tabIndex: 0, "aria-labelledby": captionId } : undefined)}
      >
        <table
          ref={tableRef}
          className="ds-table__table"
          data-narrow-layout={stacked ? "stack" : "scroll"}
          {...role("table")}
        >
          <caption
            id={captionId}
            className="ds-table__caption"
            data-visually-hidden={hideCaption || undefined}
          >
            {caption}
          </caption>
          <thead className="ds-table__head" {...role("rowgroup")}>
            <tr className="ds-table__row" {...role("row")}>
              {columns.map(({ key, label, numeric, short }) => (
                <th
                  key={key}
                  scope="col"
                  className="ds-table__column-header"
                  data-numeric={numeric || undefined}
                  data-short={short || undefined}
                  {...role("columnheader")}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="ds-table__body" {...role("rowgroup")}>
            {rows.map(({ id, cells }) => (
              <tr key={id} className="ds-table__row" {...role("row")}>
                {columns.map(({ key, label, numeric, short, rowHeader }) => {
                  const shared = {
                    "data-label": label,
                    "data-numeric": numeric || undefined,
                    "data-short": short || undefined,
                  };
                  return rowHeader ? (
                    <th
                      key={key}
                      scope="row"
                      className="ds-table__cell ds-table__row-header"
                      {...shared}
                      {...role("rowheader")}
                    >
                      {cells[key]}
                    </th>
                  ) : (
                    <td key={key} className="ds-table__cell" {...shared} {...role("cell")}>
                      {cells[key]}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
