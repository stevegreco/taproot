/** The attributes `<ds-table>` accepts, for typing framework templates. */
export interface DsTableAttributes {
  /** What happens when the space is narrow. Defaults to `scroll`. */
  "narrow-layout"?: "scroll" | "stack";
}

/** `<ds-table>`: Use Table to show records in rows and columns, so people can scan, compare, and find values across many items. */
export declare class DsTable extends HTMLElement {
  /** What happens when the space is narrow. Unknown values fall back to `scroll`. */
  narrowLayout: "scroll" | "stack";
}

/** Registers `<ds-table>`, or an alias when given a tag name. Safe to call more than once. */
export declare function defineTable(tagName?: string): void;

declare global {
  interface HTMLElementTagNameMap {
    "ds-table": DsTable;
  }
}
