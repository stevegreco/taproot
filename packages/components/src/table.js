/**
 * <ds-table> — Use Table to show records in rows and columns, so people can scan, compare, and find values across many items.
 *
 * The author supplies a native <table>, so its semantics, markup, and cell content are the
 * platform's. This element adds the styles, the scrolling container, and the stacked layout.
 * Behavior is in the spec: `pnpm spec get component.table`.
 */

// Generated from src/table.css by build-styles.js (run `pnpm run build`).
import { styles } from "../dist/table.styles.js";
import { Base, defineElement, lazyStyleSheet } from "./internal/element.js";

const [containerStyles, tableStyles] = styles.split("/* === The supplied table === */");
const containerSheet = lazyStyleSheet(containerStyles);
const tableSheet = lazyStyleSheet(tableStyles);

/** Sets or removes an attribute, and touches the page only when it changes. */
function setAttribute(element, name, value) {
  if (value == null) element.removeAttribute(name);
  else if (element.getAttribute(name) !== value) element.setAttribute(name, value);
}

const textOf = (element) => element?.textContent.trim().replace(/\s+/g, " ") ?? "";

export class DsTable extends Base {
  static observedAttributes = ["narrow-layout"];
  #container;
  #mutations;
  #sizes;

  constructor() {
    super();

    const root = this.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [containerSheet()];
    root.innerHTML = `<div class="container" part="container"><slot></slot></div>`;
    this.#container = root.querySelector(".container");
    this.#mutations = new MutationObserver(() => this.#sync());
    this.#sizes = new ResizeObserver(() => this.#syncRegion());
  }

  connectedCallback() {
    // The page or shadow root that holds the table needs the styles for its rows and cells.
    const root = this.getRootNode();
    if (root.adoptedStyleSheets && !root.adoptedStyleSheets.includes(tableSheet())) {
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, tableSheet()];
    }
    this.#mutations.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["data-numeric", "scope"],
    });
    this.#sync();
  }

  disconnectedCallback() {
    this.#mutations.disconnect();
    this.#sizes.disconnect();
  }

  attributeChangedCallback() {
    if (this.isConnected) this.#sync();
  }

  /** What happens when the space is narrow. Unknown values fall back to scroll. */
  get narrowLayout() {
    return this.getAttribute("narrow-layout") === "stack" ? "stack" : "scroll";
  }
  set narrowLayout(value) {
    this.setAttribute("narrow-layout", value ?? "");
  }

  get #table() {
    return this.querySelector(":scope > table");
  }

  /** Marks the supplied table for the styles, and gives each cell what its column says about it. */
  #sync() {
    const table = this.#table;
    if (!table) return;
    const stack = this.narrowLayout === "stack";
    setAttribute(table, "data-ds-table", this.narrowLayout);

    // Changing the display of table elements can drop their meaning, so a table that can stack
    // also states it.
    const role = (element, name) => setAttribute(element, "role", stack ? name : null);
    role(table, "table");
    for (const group of [table.tHead, ...table.tBodies]) if (group) role(group, "rowgroup");

    const headers = [...(table.tHead?.rows[0]?.cells ?? [])];
    for (const row of table.tHead?.rows ?? []) role(row, "row");
    for (const header of headers) role(header, "columnheader");
    for (const body of table.tBodies) {
      for (const row of body.rows) {
        role(row, "row");
        for (const [index, cell] of [...row.cells].entries()) {
          const header = headers[index];
          role(cell, cell.localName === "th" ? "rowheader" : "cell");
          setAttribute(cell, "data-ds-label", textOf(header));
          setAttribute(cell, "data-ds-numeric", header?.hasAttribute("data-numeric") ? "" : null);
        }
      }
    }

    // The table grows and shrinks with its content, and the container with the space it has.
    this.#sizes.disconnect();
    this.#sizes.observe(this.#container);
    this.#sizes.observe(table);
    this.#syncRegion();
  }

  /** The container is a named keyboard stop only while there is something to scroll to. */
  #syncRegion() {
    const container = this.#container;
    const scrolls = container.scrollWidth > container.clientWidth;
    setAttribute(container, "tabindex", scrolls ? "0" : null);
    setAttribute(container, "role", scrolls ? "region" : null);
    setAttribute(container, "aria-label", scrolls ? textOf(this.#table?.caption) : null);
  }
}

/** Register the element. Safe to call more than once. Defaults to "ds-table". */
export const defineTable = defineElement("ds-table", DsTable);
