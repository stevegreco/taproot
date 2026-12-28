import { afterEach, beforeAll, describe, expect, test } from "vitest";
import { userEvent } from "vitest/browser";

import { defineButton } from "../src/button.js";
import { defineFieldRow } from "../src/field-row.js";
import { defineSelect } from "../src/select.js";
import { defineTextField } from "../src/text-field.js";
import { expectRendered } from "./helpers/rendered.js";

beforeAll(() => {
  defineFieldRow();
  defineButton();
  defineSelect();
  defineTextField();
});

afterEach(() => {
  document.body.replaceChildren();
});

const LONG_LABEL = "Status of the linked tests and the defects they found in this release";
const select = (label, attributes = "") =>
  `<ds-select label="${label}" ${attributes}><option value="all">All</option></ds-select>`;
const field = (label, attributes = "") =>
  `<ds-text-field label="${label}" ${attributes}></ds-text-field>`;
const apply = `<ds-button slot="actions" type="submit">Apply</ds-button>`;

/** Render a row in a container `width` pixels wide, once its slots have been assigned. */
async function render(content, width = 900) {
  document.body.innerHTML = `<form style="width: ${width}px"><ds-field-row>${content}</ds-field-row></form>`;
  await new Promise(requestAnimationFrame);
  return document.querySelector("ds-field-row");
}

const part = (element, name) =>
  element.shadowRoot.querySelector(`[part="${name}"]`).getBoundingClientRect();
const controls = (row) =>
  [...row.querySelectorAll("ds-select, ds-text-field")].map((element) => part(element, "control"));
const button = (row) =>
  row.querySelector("ds-button").shadowRoot.querySelector("button").getBoundingClientRect();

/** Whether every box starts at the same height, to a tenth of a pixel. */
const isLevel = (boxes) => boxes.every((box) => Math.abs(box.top - boxes[0].top) < 0.1);

describe("DsFieldRow", () => {
  test.each([
    ["a hint", select("Release") + field("Search", `hint="ID or title"`)],
    ["an error", select("Release", `error="Choose one"`) + field("Search")],
    ["a hint and an error", select("Release") + field("Search", `hint="ID" error="Enter an ID"`)],
    ["a wrapped label", select("Release") + select(LONG_LABEL) + field("Search", `hint="ID"`)],
  ])("[controls-line-up] [actions-line-up] with %s", async (_name, fields) => {
    const row = await render(fields + apply, 760);
    expect(isLevel([...controls(row), button(row)])).toBe(true);
  });

  test("[controls-line-up] an error that appears later moves no control", async () => {
    const row = await render(select("Release") + field("Search") + apply);
    const before = controls(row).map((box) => box.top);
    row.querySelector("ds-text-field").error = "Enter at least 3 characters";
    expect(controls(row).map((box) => box.top)).toEqual(before);
  });

  test("[label-next-to-control] a short label stays by its control when another wraps", async () => {
    const row = await render(select("Release") + select(LONG_LABEL) + apply, 600);
    const [short, long] = row.querySelectorAll("ds-select");
    expect(part(long, "label").height).toBeGreaterThan(part(short, "label").height);
    for (const element of [short, long]) {
      expect(part(element, "control").top - part(element, "label").bottom).toBeCloseTo(4, 1);
    }
  });

  test("[keeps-control-height] controls are as tall as outside a row", async () => {
    document.body.innerHTML = field("Search") + select("Release");
    const alone = controls(document.body).map((box) => box.height);
    const row = await render(field("Search") + select("Release") + apply);
    expect(controls(row).map((box) => box.height)).toEqual(alone);
  });

  test.each([
    ["medium", apply],
    ["small", `<ds-button slot="actions" size="small">Apply</ds-button>`],
    ["icon-only", `<ds-button slot="actions" aria-label="Apply"><svg></svg></ds-button>`],
  ])("[actions-match-height] a %s button is as tall as the controls", async (_name, action) => {
    const row = await render(field("Search") + select("Release") + action);
    for (const control of controls(row)) {
      expect(button(row).height).toBeCloseTo(control.height, 1);
    }
  });

  test.each(["small", "medium"])(
    "[actions-match-height] [controls-line-up] [actions-line-up] a %s button is as tall as small controls",
    async (size) => {
      const row = await render(
        field("Search", `size="small" hint="ID"`) +
          select(LONG_LABEL, `size="small"`) +
          `<ds-button slot="actions" size="${size}">Apply</ds-button>`,
      );
      expect(isLevel([...controls(row), button(row)])).toBe(true);
      for (const control of controls(row)) expect(control.height).toBe(button(row).height);
      expect(button(row).height).toBeCloseTo(35.5, 1);

      for (const element of row.querySelectorAll("ds-select, ds-text-field")) {
        element.size = "medium";
      }
      await new Promise(requestAnimationFrame);
      expect(button(row).height).toBeCloseTo(controls(row)[0].height, 1);
    },
  );

  test("[wraps-to-fit] fields have equal widths on one line, and the actions fit their button", async () => {
    const row = await render(select("Release") + select("Status") + field("Search") + apply);
    const boxes = controls(row);
    expect(isLevel(boxes)).toBe(true);
    for (const box of boxes) expect(box.width).toBeCloseTo(boxes[0].width, 1);
    expect(button(row).right).toBeCloseTo(row.getBoundingClientRect().right, 1);
  });

  test("[wraps-to-fit] the last fields wrap, down to one per line, without overflow", async () => {
    const content = select("Release") + select("Status") + field("Search", `hint="ID"`) + apply;
    let row = await render(content, 450);
    let [first, second, third] = controls(row);
    expect(isLevel([first, second])).toBe(true);
    expect(third.top).toBeGreaterThan(second.bottom);
    expect(isLevel([third, button(row)])).toBe(true);

    for (const width of [300, 120]) {
      row = await render(content, width);
      [first, second, third] = controls(row);
      expect(second.top).toBeGreaterThan(first.bottom);
      expect(third.top).toBeGreaterThan(second.bottom);
      expect(first.width).toBeCloseTo(width, 1);
      expect(row.scrollWidth).toBeLessThanOrEqual(width);
    }
  });

  test("[wraps-to-fit] more than four fields still wrap and line up", async () => {
    const row = await render(["A", "B", "C", "D", "E"].map((l) => field(l)).join("") + apply, 700);
    const boxes = controls(row);
    expect(isLevel(boxes.slice(0, 3))).toBe(true);
    expect(isLevel([...boxes.slice(3), button(row)])).toBe(true);
  });

  test("wrapped lines are further apart than a label and its control", async () => {
    const row = await render(field("A", `hint="ID"`) + field("B"), 300);
    const [first, second] = row.querySelectorAll("ds-text-field");
    expect(part(second, "label").top - part(first, "hint").bottom).toBeGreaterThanOrEqual(16);
  });

  test("wrapping follows fields added and removed", async () => {
    const row = await render(field("A") + field("B") + apply, 520);
    expect(isLevel([...controls(row), button(row)])).toBe(true);
    row.querySelector("ds-text-field").insertAdjacentHTML("afterend", field("C"));
    await new Promise(requestAnimationFrame);
    expect(button(row).top).toBeGreaterThan(controls(row)[0].bottom);
  });

  test("empty actions take no space, and the row adds no space below", async () => {
    const row = await render(field("A") + field("B"), 600);
    const boxes = controls(row);
    expect(boxes[1].right).toBeCloseTo(row.getBoundingClientRect().right, 1);
    expect(row.getBoundingClientRect().bottom - boxes[1].bottom).toBeLessThanOrEqual(4);
  });

  test("a hidden field is not shown", async () => {
    const row = await render(field("A") + field("B", "hidden") + apply);
    expect(getComputedStyle(row.querySelector("[hidden]")).display).toBe("none");
  });

  test.each([900, 300])(
    "[order-unchanged] focus follows the supplied order at %ipx",
    async (width) => {
      const row = await render(select("Release") + field("Search") + apply, width);
      const visited = [];
      for (let index = 0; index < 3; index++) {
        await userEvent.tab();
        visited.push(document.activeElement);
      }
      expect(visited).toEqual([...row.children]);
    },
  );

  test("[fields-keep-behavior] fields validate and submit with the form around the row", async () => {
    const row = await render(
      select("Release", `name="release"`) + field("Search", `name="query" required`) + apply,
    );
    const form = row.closest("form");
    const submitted = [];
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submitted.push(Object.fromEntries(new FormData(form)));
    });

    await userEvent.click(row.querySelector("ds-button"));
    expect(submitted).toEqual([]);

    row.querySelector("ds-text-field").value = "R-12";
    await userEvent.click(row.querySelector("ds-button"));
    expect(submitted).toEqual([{ release: "all", query: "R-12" }]);
  });

  test("[not-a-control] the row takes no focus and has no role", async () => {
    const row = await render(field("Search"));
    expectRendered(row, "row", "actions");
    row.focus();
    expect(document.activeElement).toBe(document.body);
    expect(row.hasAttribute("role")).toBe(false);
    expect(row.shadowRoot.querySelector("[role], [tabindex]")).toBeNull();
  });
});
