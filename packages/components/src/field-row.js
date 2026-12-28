/**
 * <ds-field-row> — Use Field row to place a few short fields and their button side by side, with every control lined up.
 *
 * The fields share grid rows with this element by subgrid: see field-row.css, and `.field` in
 * text-field.css and select.css. Behavior is in the spec: `pnpm spec get component.field-row`.
 */

// Generated from src/field-row.css by build-styles.js (run `pnpm run build`).
import { styles } from "../dist/field-row.styles.js";
import { Base, defineElement, lazyStyleSheet } from "./internal/element.js";

const styleSheet = lazyStyleSheet(styles);

export class DsFieldRow extends Base {
  constructor() {
    super();

    const root = this.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [styleSheet()];
    root.innerHTML = `
      <div class="row" part="row">
        <slot></slot>
        <div class="actions" part="actions" hidden><slot name="actions"></slot></div>
      </div>`;

    const row = root.querySelector(".row");
    const actions = root.querySelector(".actions");
    const [fieldSlot, actionSlot] = root.querySelectorAll("slot");

    const fields = () => fieldSlot.assignedElements({ flatten: true });
    // The actions are as tall as the fields, which may be small. CSS cannot ask: Chrome does not
    // match :host(:has()).
    const syncSize = () => {
      const small = fields().some((field) => field.getAttribute("size") === "small");
      row.toggleAttribute("data-small", small);
    };
    new MutationObserver(syncSize).observe(this, { subtree: true, attributeFilter: ["size"] });

    // The width at which everything fits on one line depends on the number of fields.
    fieldSlot.addEventListener("slotchange", () => {
      row.dataset.fields = String(fields().length);
      syncSize();
    });
    // Empty actions take no space.
    actionSlot.addEventListener("slotchange", () => {
      actions.hidden = actionSlot.assignedElements({ flatten: true }).length === 0;
    });
  }
}

/** Register the element. Safe to call more than once. Defaults to "ds-field-row". */
export const defineFieldRow = defineElement("ds-field-row", DsFieldRow);
