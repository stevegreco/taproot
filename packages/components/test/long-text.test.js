/**
 * Text a person supplies can be one long unbreakable string, such as an email
 * address, a URL, or a file name. It wraps inside the component instead of
 * pushing past its edge.
 */
import { afterEach, beforeAll, describe, expect, test } from "vitest";

import { defineAccordion } from "../src/accordion.js";
import { defineAlert } from "../src/alert.js";
import { defineCard } from "../src/card.js";
import { defineCheckbox } from "../src/checkbox.js";
import { defineLink } from "../src/link.js";
import { defineRadioGroup } from "../src/radio-group.js";
import { defineSelect } from "../src/select.js";
import { defineSlider } from "../src/slider.js";
import { defineMeter } from "../src/meter.js";
import { defineProgressBar } from "../src/progress-bar.js";
import { defineSwitch } from "../src/switch.js";
import { defineTabs } from "../src/tabs.js";
import { defineTextArea } from "../src/text-area.js";
import { defineTextField } from "../src/text-field.js";

const long = "a".repeat(120) + "@example.com";
const messages = `label="${long}" hint="${long}" error="${long}"`;

beforeAll(() => {
  defineAccordion("long-accordion");
  defineAlert("long-alert");
  defineCard("long-card");
  defineCheckbox("long-checkbox");
  defineLink("long-link");
  defineRadioGroup("long-radio-group");
  defineSelect("long-select");
  defineSlider("long-slider");
  defineMeter("long-meter");
  defineProgressBar("long-progress-bar");
  defineSwitch("long-switch");
  defineTabs("long-tabs");
  defineTextArea("long-text-area");
  defineTextField("long-text-field");
});

afterEach(() => {
  document.body.replaceChildren();
});

/** Renders `markup` in a narrow box and returns how far its content reaches past the box. */
function overflow(markup) {
  document.body.innerHTML = `<div id="box" style="inline-size: 12rem">${markup}</div>`;
  const box = document.querySelector("#box");
  const edge = box.getBoundingClientRect().right;
  let farthest = edge;
  const range = document.createRange();
  // Text can reach past the element that holds it, so measure the text itself.
  const visit = (root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      range.selectNodeContents(walker.currentNode);
      for (const rect of range.getClientRects()) farthest = Math.max(farthest, rect.right);
    }
    for (const element of root.querySelectorAll("*")) {
      if (element.shadowRoot) visit(element.shadowRoot);
    }
  };
  visit(box);
  return farthest - edge;
}

describe("long unbreakable text wraps inside", () => {
  test.each([
    ["card title and body", `<long-card label="${long}" href="#">${long}</long-card>`],
    ["alert label and body", `<long-alert label="${long}">${long}</long-alert>`],
    ["link", `<long-link href="#">${long}</long-link>`],
    [
      "accordion trigger",
      `<long-accordion><ds-accordion-section label="${long}">Panel</ds-accordion-section></long-accordion>`,
    ],
    [
      "meter label and value text",
      `<long-meter label="${long}" value-text="${long}" value="40"></long-meter>`,
    ],
    ["progress bar label", `<long-progress-bar label="${long}" value="40"></long-progress-bar>`],
    [
      "tab",
      `<long-tabs label="Account"><ds-tab-panel label="${long}" value="a">Panel</ds-tab-panel></long-tabs>`,
    ],
    ["checkbox", `<long-checkbox ${messages}></long-checkbox>`],
    ["switch", `<long-switch ${messages}></long-switch>`],
    ["text field", `<long-text-field ${messages}></long-text-field>`],
    ["text area", `<long-text-area ${messages}></long-text-area>`],
    ["select", `<long-select ${messages}><option>One</option></long-select>`],
    ["slider", `<long-slider ${messages}></long-slider>`],
    [
      "radio group",
      `<long-radio-group ${messages}><option value="a">${long}</option></long-radio-group>`,
    ],
  ])("%s", (_name, markup) => {
    expect(overflow(markup)).toBeLessThanOrEqual(0.5);
  });
});
