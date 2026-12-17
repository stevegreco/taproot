/** The attributes `<ds-field-row>` accepts, for typing framework templates. */
export interface DsFieldRowAttributes {}

/** `<ds-field-row>`: Use Field row to place a few short fields and their button side by side, with every control lined up. */
export declare class DsFieldRow extends HTMLElement {}

/** Registers `<ds-field-row>`, or an alias when given a tag name. Safe to call more than once. */
export declare function defineFieldRow(tagName?: string): void;

declare global {
  interface HTMLElementTagNameMap {
    "ds-field-row": DsFieldRow;
  }
}
