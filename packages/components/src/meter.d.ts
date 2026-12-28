/** The attributes `<ds-meter>` accepts, for typing framework templates. */
export interface DsMeterAttributes {
  /** Visible text that names what is measured. Also the accessible name. Required. */
  label: string;
  /** Visible text that states the amount, such as "23 of 30 passed". Also read as the value. Required. */
  "value-text": string;
  /** The amount. Defaults to `min`; out-of-range values are clamped. */
  value?: number;
  /** The smallest amount. Defaults to `0`. */
  min?: number;
  /** The largest amount. Defaults to `100`. Greater than `min`; otherwise the bar is empty. */
  max?: number;
}

/** `<ds-meter>`: Use Meter to show an amount within a known range, such as 23 of 30 tests passed or storage used. */
export declare class DsMeter extends HTMLElement {
  /** Visible text that names what is measured. Also the accessible name. */
  label: string;
  /** Visible text that states the amount. Also read as the value. */
  valueText: string;
  /** The amount. Reads back clamped to `min` through `max`. Defaults to `min`. */
  value: number;
  /** The smallest amount. Defaults to `0`. */
  min: number;
  /** The largest amount. Defaults to `100`. */
  max: number;
}

/** Registers `<ds-meter>`, or an alias when given a tag name. Safe to call more than once. */
export declare function defineMeter(tagName?: string): void;

declare global {
  interface HTMLElementTagNameMap {
    "ds-meter": DsMeter;
  }
}
