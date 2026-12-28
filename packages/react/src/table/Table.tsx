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
  className,
}: TableProps) {
  const captionId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const [scrolls, setScrolls] = useState(false);
  const stack = narrowLayout === "stack";

  const contentKey = JSON.stringify([caption, columns.map(({ key, label }) => [key, label])]);
  useEffect(() => warnOnContent(caption, columns), [contentKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // The table grows and shrinks with its content, and the container with the space it has.
  useLayoutEffect(() => {
    const container = containerRef.current!;
    const measure = () => setScrolls(container.scrollWidth > container.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(tableRef.current!);
    return () => observer.disconnect();
  }, []);

  // Changing the display of table elements can drop their meaning, so a table that can stack also
  // states it.
  const role = (name: string) => (stack ? { role: name } : undefined);

  return (
    <div className={className ? `ds-table ${className}` : "ds-table"}>
      <div
        ref={containerRef}
        className="ds-table__container"
        {...(scrolls ? { role: "region", tabIndex: 0, "aria-labelledby": captionId } : undefined)}
      >
        <table
          ref={tableRef}
          className="ds-table__table"
          data-narrow-layout={stack ? "stack" : "scroll"}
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
              {columns.map(({ key, label, numeric }) => (
                <th
                  key={key}
                  scope="col"
                  className="ds-table__column-header"
                  data-numeric={numeric || undefined}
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
                {columns.map(({ key, label, numeric, rowHeader }) => {
                  const shared = { "data-label": label, "data-numeric": numeric || undefined };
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
