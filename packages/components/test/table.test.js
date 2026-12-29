import { afterEach, beforeAll, describe, expect, test } from "vitest";
import { cdp, userEvent } from "vitest/browser";

import { defineBadge } from "../src/badge.js";
import { defineLink } from "../src/link.js";
import { defineTable } from "../src/table.js";
import { exposedNodes } from "./helpers/accessibility.js";
import { expectRendered } from "./helpers/rendered.js";
import { resolvedValue } from "./helpers/tokens.js";

beforeAll(() => {
  defineTable();
  defineBadge();
  defineLink();
});

afterEach(async () => {
  document.body.replaceChildren();
  await cdp().send("Emulation.setEmulatedMedia", { features: [] });
});

const CAPTION = "Requirements in R26.10";
const TABLE = `
  <table>
    <caption>${CAPTION}</caption>
    <thead>
      <tr><th>Requirement</th><th>Title</th><th>Status</th><th>Owner</th><th data-numeric>Tests</th></tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row"><ds-link href="#101">REQ-101</ds-link></th>
        <td>Password reset email arrives within a minute</td>
        <td><ds-badge variant="success">Verified</ds-badge></td>
        <td>Ada Lovelace</td>
        <td>1,118</td>
      </tr>
      <tr>
        <th scope="row"><ds-link href="#102">REQ-102</ds-link></th>
        <td>Export keeps the current filters</td>
        <td><ds-badge variant="danger">Failed</ds-badge></td>
        <td>Grace Hopper</td>
        <td>3,964</td>
      </tr>
    </tbody>
  </table>`;

/** Two frames: one for the mutation observer, one for the resize observer. */
const settle = async () => {
  await new Promise(requestAnimationFrame);
  await new Promise(requestAnimationFrame);
};

async function render({ width = 900, attributes = "", table = TABLE } = {}) {
  document.body.innerHTML = `<div style="width: ${width}px"><ds-table ${attributes}>${table}</ds-table></div>`;
  await settle();
  return document.querySelector("ds-table");
}

const stacked = (options) =>
  render({ width: 343, attributes: `narrow-layout="stack"`, ...options });
const container = (host) => host.shadowRoot.querySelector('[part="container"]');
const cells = (host, row = 0) => [...host.querySelector("tbody").rows[row].cells];
const box = (element) => element.getBoundingClientRect();
/** Where the text of a cell starts and ends, without its padding or label. */
function textBox(cell) {
  const range = document.createRange();
  range.selectNodeContents(cell);
  return range.getBoundingClientRect();
}
const forceColors = () =>
  cdp().send("Emulation.setEmulatedMedia", {
    features: [{ name: "forced-colors", value: "active" }],
  });

/** The roles and names a reader of the table meets, in the browser's tree. */
async function semantics() {
  const roles = ["table", "row", "columnheader", "rowheader", "cell"];
  const nodes = (await exposedNodes()).filter(({ role }) => roles.includes(role));
  return Object.fromEntries(
    roles.map((role) => [
      role,
      nodes.filter((node) => node.role === role).map(({ name }) => name.trim()),
    ]),
  );
}

describe("DsTable", () => {
  test.each([
    ["visible", ""],
    ["visually hidden", " data-visually-hidden"],
  ])("[named-by-caption] with a %s caption", async (_name, attribute) => {
    for (const mount of [render, stacked]) {
      const host = await mount({ table: TABLE.replace("<caption", `<caption${attribute}`) });
      expect((await semantics()).table).toEqual([CAPTION]);
      const { width, height } = box(host.querySelector("caption"));
      expect(width * height > 100).toBe(attribute === "");
    }
  });

  test.each([
    ["in columns", render],
    ["stacked", stacked],
  ])("[cells-keep-headers] %s", async (_name, mount) => {
    await mount();
    const { row, columnheader, rowheader, cell } = await semantics();
    expect(row).toHaveLength(3);
    expect(columnheader).toEqual(["Requirement", "Title", "Status", "Owner", "Tests"]);
    expect(rowheader).toEqual(["REQ-101", "REQ-102"]);
    expect(cell).toHaveLength(8);
    expect(cell).toEqual(expect.arrayContaining(["Verified", "Ada Lovelace", "1,118"]));
    // The visible label of a stacked cell is not read as part of it.
    const text = (await exposedNodes()).filter(({ role }) => role === "StaticText");
    expect(text.filter(({ name }) => name === "Owner")).toHaveLength(1);
  });

  test("[scrolls-in-place] a narrow space scrolls the container and not the page", async () => {
    const host = await render({ width: 343 });
    expect(container(host).scrollWidth).toBeGreaterThan(343);
    expect(box(host).width).toBe(343);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    for (const cell of cells(host).slice(0, 4)) {
      expect(box(cell).width).toBeGreaterThanOrEqual(128);
    }
  });

  test("[scroll-region-reachable] the container is a named keyboard stop only while it scrolls", async () => {
    const region = { role: "region", name: CAPTION };
    const host = await render({ width: 343 });
    expect(await exposedNodes()).toContainEqual(region);

    await userEvent.tab();
    expect(host.shadowRoot.activeElement).toBe(container(host));
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(() => container(host).scrollLeft).toBeGreaterThan(0);

    host.parentElement.style.width = "900px";
    await settle();
    expect(await exposedNodes()).not.toContainEqual(region);
    expect(container(host).hasAttribute("tabindex")).toBe(false);
  });

  test("[scroll-region-reachable] content that grows later makes it scroll", async () => {
    const host = await render({ width: 700 });
    expect(container(host).hasAttribute("tabindex")).toBe(false);
    cells(host)[4].textContent = "1".repeat(80);
    await settle();
    expect(container(host).tabIndex).toBe(0);
  });

  test("[numbers-line-up] numbers and their header share the end edge", async () => {
    const host = await render();
    const header = host.querySelector("[data-numeric]");
    const numbers = [cells(host, 0)[4], cells(host, 1)[4]];
    for (const cell of [header, ...numbers]) {
      expect(getComputedStyle(cell).textAlign).toBe("end");
      expect(textBox(cell).right).toBeCloseTo(box(host).right, 0);
    }
    expect(textBox(numbers[0]).width).toBeCloseTo(textBox(numbers[1]).width, 1);
    expect(getComputedStyle(numbers[0]).fontVariantNumeric).toBe("tabular-nums");
    expect(getComputedStyle(cells(host)[1]).textAlign).toBe("start");
  });

  test("[numbers-line-up] stacked numbers start with the other values", async () => {
    const [, title, , , tests] = cells(await stacked());
    expect(textBox(tests).left).toBeCloseTo(textBox(title).left, 0);
  });

  test("[stacks-when-narrow] each cell is a line with its column's label", async () => {
    const host = await stacked();
    const labels = cells(host).map((cell) => getComputedStyle(cell, "::before").content);
    expect(labels).toEqual(
      ["Requirement", "Title", "Status", "Owner", "Tests"].map((label) => `"${label}" / ""`),
    );
    for (const [index, cell] of cells(host).entries()) {
      if (index > 0)
        expect(box(cell).top).toBeGreaterThanOrEqual(box(cells(host)[index - 1]).bottom);
      expect(textBox(cell).left).toBeGreaterThan(box(host).left + 100);
    }
    expect(container(host).scrollWidth).toBeLessThanOrEqual(343);
    expect(container(host).hasAttribute("tabindex")).toBe(false);
  });

  test("[stacks-when-narrow] a wide space, or the default layout, keeps the columns", async () => {
    for (const mount of [() => stacked({ width: 700 }), () => render({ width: 343 })]) {
      const host = await mount();
      const [first, second] = cells(host);
      expect(box(second).top).toBeCloseTo(box(first).top, 0);
      expect(getComputedStyle(first, "::before").content).toBe("none");
    }
  });

  test("[stacks-when-narrow] stack-width sets where it stacks, and changes apply at once", async () => {
    const isStacked = (host) => box(cells(host)[1]).top >= box(cells(host)[0]).bottom;
    const host = await stacked({
      width: 787,
      attributes: `narrow-layout="stack" stack-width="56"`,
    });
    expect(isStacked(host)).toBe(true);

    host.stackWidth = 48;
    expect(isStacked(host)).toBe(false);
    host.parentElement.style.width = "768px";
    await settle();
    expect(isStacked(host)).toBe(true);
    host.parentElement.style.width = "769px";
    await settle();
    expect(isStacked(host)).toBe(false);

    for (const value of ["0", "-5", "wide"]) {
      host.setAttribute("stack-width", value);
      expect(host.stackWidth).toBe(40);
    }
    host.stackWidth = 56;
    host.narrowLayout = "scroll";
    expect(isStacked(host)).toBe(false);
  });

  test("[stacks-when-narrow] crossing the stacking width reports no resize loop", async () => {
    const errors = [];
    const listen = (event) => errors.push(event.message);
    window.addEventListener("error", listen);
    const host = await stacked({ width: 700 });
    for (const width of [343, 700, 343]) {
      host.parentElement.style.width = `${width}px`;
      await settle();
    }
    window.removeEventListener("error", listen);
    expect(errors).toEqual([]);
  });

  test("[short-columns-narrow] seven short columns fit where text columns scroll", async () => {
    const row = (tag, cell) => `<tr>${cell.map((text) => `<${tag}>${text}</td>`).join("")}</tr>`;
    const labels = ["Need", "Requirement", "Risk", "Design", "Build", "Test", "Defect"];
    const ids = labels.map((_, index) => `REQ-10${index}`);
    const table = (tag) => `
      <table><caption>Links</caption><thead>${row(tag, labels).replaceAll("</td>", "</th>")}</thead>
      <tbody>${row("td", ids)}</tbody></table>`;

    const text = await render({ width: 787, table: table("th") });
    expect(container(text).scrollWidth).toBeGreaterThan(787);

    const host = await render({ width: 787, table: table("th data-short") });
    expect(container(host).scrollWidth).toBe(787);

    // Squeezed further, it scrolls before any value breaks.
    host.parentElement.style.width = "200px";
    await settle();
    expect(container(host).scrollWidth).toBeGreaterThan(200);
    for (const cell of [...host.querySelectorAll("th"), ...cells(host)]) {
      const range = document.createRange();
      range.selectNodeContents(cell);
      expect(range.getClientRects()).toHaveLength(1);
    }

    host.querySelector("th").removeAttribute("data-short");
    await settle();
    expect(box(cells(host)[0]).width).toBeGreaterThanOrEqual(128);
  });

  test("long text wraps inside a stacked table", async () => {
    const long = "a".repeat(120);
    const host = await stacked({
      table: TABLE.replace("Ada Lovelace", long)
        .replace(CAPTION, long)
        .replace("<th>Owner", `<th>${long}`),
    });
    expect(container(host).scrollWidth).toBeLessThanOrEqual(343);
  });

  test("rows and headers changed later follow the same rules", async () => {
    const host = await stacked();
    host.querySelectorAll("thead th")[3].textContent = "Assignee";
    host
      .querySelector("tbody")
      .insertAdjacentHTML(
        "beforeend",
        "<tr><td>REQ-103</td><td>T</td><td>S</td><td>O</td><td>7</td></tr>",
      );
    await settle();
    expect(cells(host, 2).map((cell) => cell.dataset.dsLabel)).toEqual([
      "Requirement",
      "Title",
      "Status",
      "Assignee",
      "Tests",
    ]);
    expect(cells(host, 2)[4].hasAttribute("data-ds-numeric")).toBe(true);

    host.narrowLayout = "scroll";
    expect(host.querySelector("table [role]")).toBeNull();
  });

  test("styles only its own table, in the document and in a shadow root", async () => {
    await render();
    document.body.insertAdjacentHTML("beforeend", `<table><tr><td id="other">1</td></tr></table>`);
    expect(getComputedStyle(document.querySelector("#other")).minInlineSize).not.toBe("128px");

    const outer = document.createElement("div");
    document.body.append(outer);
    outer.attachShadow({ mode: "open" }).innerHTML = `<ds-table>${TABLE}</ds-table>`;
    await settle();
    expect(getComputedStyle(outer.shadowRoot.querySelector("td")).minInlineSize).toBe("128px");
    // The rules for the element's own host stay out of the root that holds it.
    expect(getComputedStyle(outer).containerType).toBe("normal");
  });

  test("[visible-focus] the scrolling container shows the focus ring", async () => {
    const host = await render({ width: 343 });
    await userEvent.tab();
    const style = getComputedStyle(container(host));
    expect(style.outlineStyle).toBe("solid");
    expect(style.outlineColor).toBe(
      resolvedValue("outline-color", "var(--ds-semantic-color-border-focus)"),
    );
  });

  test("[forced-colors] dividers and the focus ring stay visible", async () => {
    await forceColors();
    const host = await render({ width: 343 });
    await userEvent.tab();
    expect(getComputedStyle(container(host)).outlineColor).toBe(
      resolvedValue("outline-color", "Highlight"),
    );
    for (const mount of [render, stacked]) {
      const row = getComputedStyle((await mount()).querySelector("tbody tr"));
      expect(row.borderBlockEndStyle).toBe("solid");
      expect(row.borderBlockEndColor).not.toBe(resolvedValue("color", "Canvas"));
    }
  });

  test("[not-color-alone] headers differ by weight and numbers by alignment", async () => {
    const host = await render();
    const weight = (element) => Number(getComputedStyle(element).fontWeight);
    const [rowHeader, title] = cells(host);
    expect(weight(rowHeader)).toBeGreaterThan(weight(title));
    expect(weight(host.querySelector("thead th"))).toBeGreaterThan(weight(title));
  });

  test("[not-a-control] only supplied links take focus, in order", async () => {
    const host = await render();
    expectRendered(host, "container");
    const visited = [];
    for (let index = 0; index < 2; index++) {
      await userEvent.tab();
      visited.push(document.activeElement);
    }
    expect(visited).toEqual([...host.querySelectorAll("ds-link")]);
    expect(host.querySelector("table [tabindex]")).toBeNull();
  });
});
