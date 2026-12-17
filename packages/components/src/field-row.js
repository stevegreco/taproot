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

    // The width at which everything fits on one line depends on the number of fields.
    fieldSlot.addEventListener("slotchange", () => {
      row.dataset.fields = String(fieldSlot.assignedElements({ flatten: true }).length);
    });
    // Empty actions take no space.
    actionSlot.addEventListener("slotchange", () => {
      actions.hidden = actionSlot.assignedElements({ flatten: true }).length === 0;
    });
  }
}

/** Register the element. Safe to call more than once. Defaults to "ds-field-row". */
export const defineFieldRow = defineElement("ds-field-row", DsFieldRow);
