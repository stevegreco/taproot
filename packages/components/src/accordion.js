/**
 * <ds-accordion> — Use Accordion to let people expand only the sections of a long page they need, one heading at a time.
 *
 * Behavior is in the spec: `pnpm spec get component.accordion`.
 */

// Generated from src/accordion.css by build-styles.js (run `pnpm run build`).
import { styles } from "../dist/accordion.styles.js";
import {
  Base,
  ForwardsFocus,
  defineElement,
  focusTarget,
  lazyStyleSheet,
} from "./internal/element.js";

const styleSheet = lazyStyleSheet(styles);

/** Called by a section when it connects, since sections parsed with the accordion upgrade after it. */
const sectionsChanged = Symbol("sectionsChanged");

/**
 * When the page's address may name content in a section. popstate also fires when a link to the
 * current address is followed again, which hashchange does not. DOMContentLoaded covers sections
 * that connect before their content is parsed.
 */
const ADDRESS_EVENTS = ["DOMContentLoaded", "hashchange", "popstate"];

/** The element the address names. Not `:target`, which still has the old element at popstate. */
function addressedElement() {
  const id = location.hash.slice(1);
  if (!id) return null;
  try {
    return document.getElementById(id) ?? document.getElementById(decodeURIComponent(id));
  } catch {
    return null; // The address is not valid percent-encoding, so it names nothing.
  }
}

/** One section of an accordion. It supplies its trigger's label and its expanded state. */
export class DsAccordionSection extends Base {
  connectedCallback() {
    this.parentElement?.[sectionsChanged]?.(this);
  }
  get label() {
    return this.getAttribute("label") ?? "";
  }
  set label(value) {
    this.setAttribute("label", value ?? "");
  }
  get expanded() {
    return this.hasAttribute("expanded");
  }
  set expanded(value) {
    this.toggleAttribute("expanded", Boolean(value));
  }
}

/** A stack of sections, each with a heading that expands or collapses it in place. */
export class DsAccordion extends ForwardsFocus(Base) {
  static observedAttributes = ["exclusive", "heading-level"];
  #root;
  #observer;
  #warned = false;
  #onAddress = () => this.#expandAddressed(this.#sections());

  constructor() {
    super();
    // Manual assignment puts each section in its own panel.
    this.#root = this.attachShadow({ mode: "open", slotAssignment: "manual" });
    this.#root.adoptedStyleSheets = [styleSheet()];
    this.#root.addEventListener("click", (event) => {
      const trigger = event.target.closest('[part="trigger"]');
      if (trigger) this.#toggle(this.#triggers().indexOf(trigger));
    });
    this.#observer = new MutationObserver((records) => {
      // Sections added, removed, relabeled, or expanded; changes inside a section are not ours.
      const ours = records.filter((record) =>
        record.type === "childList" ? record.target === this : record.target.parentElement === this,
      );
      if (ours.some((record) => record.type === "childList" || record.attributeName === "label")) {
        this.#render();
        return;
      }
      const opened = ours.findLast((record) => record.target.expanded)?.target;
      if (ours.length > 0) this.#sync(opened);
    });
  }

  connectedCallback() {
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["label", "expanded"],
    });
    this.#render();
    for (const type of ADDRESS_EVENTS) window.addEventListener(type, this.#onAddress);
    this.#onAddress();
  }
  disconnectedCallback() {
    this.#observer.disconnect();
    for (const type of ADDRESS_EVENTS) window.removeEventListener(type, this.#onAddress);
  }
  attributeChangedCallback() {
    if (this.isConnected) this.#sync();
  }
  [sectionsChanged](section) {
    this.#render();
    this.#expandAddressed([section]);
  }
  get [focusTarget]() {
    return this.#triggers()[0];
  }
  focus(options) {
    this[focusTarget]?.focus(options);
  }
  blur() {
    this.#root.activeElement?.blur();
  }
  get exclusive() {
    return this.hasAttribute("exclusive");
  }
  set exclusive(value) {
    this.toggleAttribute("exclusive", Boolean(value));
  }
  /** From 2 to 6. Any other value reads as 3. */
  get headingLevel() {
    const level = Number(this.getAttribute("heading-level"));
    return Number.isInteger(level) && level >= 2 && level <= 6 ? level : 3;
  }
  set headingLevel(value) {
    this.setAttribute("heading-level", value);
  }

  #sections() {
    return [...this.children].filter((child) => child instanceof DsAccordionSection);
  }
  #triggers() {
    return [...this.#root.querySelectorAll('[part="trigger"]')];
  }
  #render() {
    const focused = this.#triggers().indexOf(this.#root.activeElement);
    this.#root.replaceChildren(
      ...this.#sections().map((section, index) => {
        const item = document.createElement("div");
        item.className = "section";
        item.setAttribute("part", "section");
        item.innerHTML = `<div role="heading"><button type="button" part="trigger"
            id="trigger-${index}" aria-controls="panel-${index}"><span class="label"></span><span
            part="indicator" aria-hidden="true"></span></button></div>
          <div part="panel" role="region" id="panel-${index}"
            aria-labelledby="trigger-${index}"><slot></slot></div>`;
        item.querySelector(".label").textContent = section.label;
        return item;
      }),
    );
    // Assign once the slots are in the shadow root; Chromium can drop an earlier assignment.
    const slots = this.#root.querySelectorAll("slot");
    for (const [index, section] of this.#sections().entries()) slots[index].assign(section);
    this.#sync();
    if (focused !== -1) (this.#triggers()[focused] ?? this[focusTarget])?.focus();
    // In a later task, so code that is still adding the children finishes first.
    if (this.#hasOnlyOtherChildren()) setTimeout(this.#warnNoSections);
  }
  /** Children, but no section among them, nor an element that could still upgrade to one. */
  #hasOnlyOtherChildren() {
    return (
      this.childElementCount > 0 &&
      this.#sections().length === 0 &&
      !this.querySelector(":scope > :not(:defined)")
    );
  }
  #warnNoSections = () => {
    if (document.readyState === "loading") {
      // Sections may still be on their way from the parser.
      document.addEventListener("DOMContentLoaded", this.#warnNoSections, { once: true });
      return;
    }
    if (this.#warned || !this.isConnected || !this.#hasOnlyOtherChildren()) return;
    this.#warned = true;
    console.warn(
      `${this.localName}: no direct child is an accordion section, so nothing is shown. Remove any element between the accordion and its sections.`,
      this,
    );
  };
  /** Apply each section's state. In exclusive mode `opened`, or else the first, stays expanded. */
  #sync(opened) {
    const sections = this.#sections();
    if (this.exclusive) {
      const keep = opened ?? sections.find((section) => section.expanded);
      for (const section of sections) if (section !== keep) section.expanded = false;
    }
    for (const [index, item] of [...this.#root.children].entries()) {
      const expanded = sections[index]?.expanded ?? false;
      item.querySelector('[role="heading"]').setAttribute("aria-level", this.headingLevel);
      item.querySelector('[part="trigger"]').setAttribute("aria-expanded", String(expanded));
      item.querySelector('[part="panel"]').hidden = !expanded;
    }
  }
  /** Expand whichever of `sections` holds the addressed element (address-expands-section). */
  #expandAddressed(sections) {
    const element = addressedElement();
    const section = element && sections.find((candidate) => candidate.contains(element));
    if (!section || section.expanded) return;
    this.#toggle(this.#sections().indexOf(section));
    element.scrollIntoView();
  }
  #toggle(index) {
    const section = this.#sections()[index];
    if (!section) return;
    const changed = [section];
    if (!section.expanded && this.exclusive) {
      changed.unshift(...this.#sections().filter((other) => other.expanded));
    }
    section.expanded = !section.expanded;
    this.#sync(section.expanded ? section : undefined);
    // Drop the mutation records this change made, so the observer does not sync again.
    this.#observer.takeRecords();
    for (const changedSection of changed) {
      this.dispatchEvent(
        new CustomEvent("toggle", { bubbles: true, detail: { section: changedSection } }),
      );
    }
  }
}

/**
 * Registers the accordion under `tagName` and its sections under `sectionTagName`. The accordion
 * finds its sections by class, so either can be an alias.
 */
export function defineAccordion(tagName = "ds-accordion", sectionTagName = "ds-accordion-section") {
  defineSection(sectionTagName);
  defineAccordionElement(tagName);
}
const defineSection = defineElement("ds-accordion-section", DsAccordionSection);
const defineAccordionElement = defineElement("ds-accordion", DsAccordion);
