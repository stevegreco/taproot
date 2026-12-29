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
  static observedAttributes = ["narrow-layout", "stack-width"];
  #container;
  #sizer;
  #mutations;
  #sizes;

  constructor() {
    super();

    const root = this.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [containerSheet()];
    root.innerHTML = `<div class="sizer"></div><div class="container" part="container"><slot></slot></div>`;
    this.#container = root.querySelector(".container");
    this.#sizer = root.querySelector(".sizer");
    this.#mutations = new MutationObserver(() => this.#sync());
    this.#sizes = new ResizeObserver(() => this.#syncLayout());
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
      attributeFilter: ["data-numeric", "data-short", "scope"],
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

  /** The width up to which a `stack` table stacks, in rem. Values that are not above 0 fall back to 40. */
  get stackWidth() {
    const value = parseFloat(this.getAttribute("stack-width"));
    return value > 0 && Number.isFinite(value) ? value : 40;
  }
  set stackWidth(value) {
    this.setAttribute("stack-width", value);
  }

  get #table() {
    return this.querySelector(":scope > table");
  }

  /** Marks the supplied table for the styles, and gives each cell what its column says about it. */
  #sync() {
    const table = this.#table;
    if (!table) return;
    const stack = this.narrowLayout === "stack";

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
          setAttribute(cell, "data-ds-short", header?.hasAttribute("data-short") ? "" : null);
        }
      }
    }

    // The table grows and shrinks with its content, and the sizer with the space it has.
    this.#sizes.disconnect();
    this.#sizes.observe(this.#sizer);
    this.#sizes.observe(table);
    this.#syncLayout();
  }

  /** Stacks the table while its space is narrow. A container query cannot take the author's width. */
  #syncLayout() {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const stacked =
      this.narrowLayout === "stack" && this.#sizer.clientWidth <= this.stackWidth * rem;
    if (this.#table) setAttribute(this.#table, "data-ds-table", stacked ? "stack" : "scroll");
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
