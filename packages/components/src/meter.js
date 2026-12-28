/**
 * <ds-meter> — Use Meter to show an amount within a known range, such as 23 of 30 tests passed or storage used.
 *
 * Its role, name, and range are set through ElementInternals, so the host never sprouts role or
 * aria-* attributes of its own. Behavior is in the spec: `pnpm spec get component.meter`.
 */

// Generated from src/meter.css by build-styles.js (run `pnpm run build`).
import { styles } from "../dist/meter.styles.js";
import { Base, defineElement, lazyStyleSheet } from "./internal/element.js";

const styleSheet = lazyStyleSheet(styles);

export class DsMeter extends Base {
  static observedAttributes = ["label", "value-text", "value", "min", "max"];

  #internals;
  #label;
  #value;
  #fill;

  constructor() {
    super();

    const root = this.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [styleSheet()];
    root.innerHTML = `
      <span class="header" part="header"><span class="label" part="label"></span><span class="value" part="value"></span></span>
      <span class="track" part="track"><span class="fill" part="fill"></span></span>
    `;
    this.#label = root.querySelector(".label");
    this.#value = root.querySelector(".value");
    this.#fill = root.querySelector(".fill");

    this.#internals = this.attachInternals();
    this.#internals.role = "meter";
    this.#sync();
  }

  attributeChangedCallback() {
    this.#sync();
  }

  #sync() {
    const { label, valueText, value, min, max } = this;
    this.#label.textContent = label;
    this.#value.textContent = valueText;
    this.#internals.ariaLabel = label;
    this.#internals.ariaValueText = valueText || null;
    this.#internals.ariaValueNow = String(value);
    this.#internals.ariaValueMin = String(min);
    this.#internals.ariaValueMax = String(max);
    this.#fill.style.setProperty("--_fraction", max > min ? (value - min) / (max - min) : 0);
  }

  /** The number in an attribute, or `fallback` when it is missing or not a number. */
  #number(name, fallback) {
    const value = parseFloat(this.getAttribute(name));
    return Number.isFinite(value) ? value : fallback;
  }

  get label() {
    return this.getAttribute("label") ?? "";
  }

  set label(value) {
    this.setAttribute("label", value);
  }

  get valueText() {
    return this.getAttribute("value-text") ?? "";
  }

  set valueText(value) {
    this.setAttribute("value-text", value);
  }

  /** The amount, clamped to min through max. */
  get value() {
    return Math.max(this.min, Math.min(this.#number("value", this.min), this.max));
  }

  set value(value) {
    this.setAttribute("value", value);
  }

  get min() {
    return this.#number("min", 0);
  }

  set min(value) {
    this.setAttribute("min", value);
  }

  get max() {
    return this.#number("max", 100);
  }

  set max(value) {
    this.setAttribute("max", value);
  }
}

/** Register the element. Safe to call more than once. Defaults to "ds-meter". */
export const defineMeter = defineElement("ds-meter", DsMeter);
