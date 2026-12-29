import { afterEach, describe, expect, test, vi } from "vitest";
import { cdp, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { exposedNodes } from "../../components/test/helpers/accessibility.js";
import { Badge } from "../src/badge/Badge";
import { Table, type TableProps } from "../src/table/Table";

const CAPTION = "Requirements in R26.10";
const columns = [
  { key: "id", label: "Requirement", rowHeader: true },
  { key: "title", label: "Title" },
  { key: "status", label: "Status" },
  { key: "owner", label: "Owner" },
  { key: "tests", label: "Tests", numeric: true },
];
const rows = [
  {
    id: "REQ-101",
    cells: {
      id: <a href="#101">REQ-101</a>,
      title: "Password reset email arrives within a minute",
      status: <Badge variant="success">Verified</Badge>,
      owner: "Ada Lovelace",
      tests: "1,118",
    },
  },
  {
    id: "REQ-102",
    cells: {
      id: <a href="#102">REQ-102</a>,
      title: "Export keeps the current filters",
      status: <Badge variant="danger">Failed</Badge>,
      owner: "Grace Hopper",
      tests: "3,964",
    },
  },
];

const sample = ({ width = 900, ...props }: Partial<TableProps> & { width?: number } = {}) => (
  <div style={{ width }}>
    <Table caption={CAPTION} columns={columns} rows={rows} {...props} />
  </div>
);
const settle = async () => {
  await new Promise(requestAnimationFrame);
  await new Promise(requestAnimationFrame);
};
async function show(props?: Parameters<typeof sample>[0]) {
  const screen = await render(sample(props));
  await settle();
  return screen;
}
const NARROW = { width: 343 };
const STACKED = { width: 343, narrowLayout: "stack" } as const;

const container = () => document.querySelector<HTMLElement>(".ds-table__container")!;
const cells = (row = 0) => [...document.querySelector("tbody")!.rows[row]!.cells];
const box = (element: Element) => element.getBoundingClientRect();
/** Where the text of a cell starts and ends, without its padding or label. */
function textBox(cell: Element) {
  const range = document.createRange();
  range.selectNodeContents(cell);
  return range.getBoundingClientRect();
}

/** The computed value `property` takes when set to `value`, to compare with a part's. */
function resolvedValue(property: string, value: string) {
  const probe = document.createElement("div");
  probe.style.setProperty(property, value);
  document.body.append(probe);
  const resolved = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return resolved;
}

/** The roles and names a reader of the table meets, in the browser's tree. */
async function semantics() {
  const nodes = (await exposedNodes()) as { role: string; name: string }[];
  return (role: string) =>
    nodes.filter((node) => node.role === role).map(({ name }) => name.trim());
}

afterEach(async () => {
  vi.restoreAllMocks();
  await cdp().send("Emulation.setEmulatedMedia", { features: [] });
});

test.each([
  ["visible", false],
  ["visually hidden", true],
])("component.table#named-by-caption with a %s caption", async (_name, hideCaption) => {
  for (const layout of [{}, STACKED]) {
    const screen = await show({ hideCaption, ...layout });
    expect((await semantics())("table")).toEqual([CAPTION]);
    const { width, height } = box(document.querySelector("caption")!);
    expect(width * height > 100).toBe(!hideCaption);
    await screen.unmount();
  }
});

test.each([
  ["in columns", {}],
  ["stacked", STACKED],
])("component.table#cells-keep-headers %s", async (_name, layout) => {
  await show(layout);
  const named = await semantics();
  expect(named("row")).toHaveLength(3);
  expect(named("columnheader")).toEqual(columns.map(({ label }) => label));
  expect(named("rowheader")).toEqual(["REQ-101", "REQ-102"]);
  expect(named("cell")).toHaveLength(8);
  expect(named("cell")).toEqual(expect.arrayContaining(["Verified", "Ada Lovelace", "1,118"]));
  // The visible label of a stacked cell is not read as part of it.
  expect(named("StaticText").filter((name) => name === "Owner")).toHaveLength(1);
});

test("component.table#scrolls-in-place", async () => {
  await show(NARROW);
  expect(container().scrollWidth).toBeGreaterThan(343);
  expect(box(document.querySelector(".ds-table")!).width).toBe(343);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  for (const cell of cells().slice(0, 4)) expect(box(cell).width).toBeGreaterThanOrEqual(128);
});

test("component.table#scroll-region-reachable", async () => {
  const screen = await show(NARROW);
  expect((await semantics())("region")).toEqual([CAPTION]);
  await userEvent.tab();
  expect(document.activeElement).toBe(container());
  await userEvent.keyboard("{ArrowRight}");
  await expect.poll(() => container().scrollLeft).toBeGreaterThan(0);

  await screen.rerender(sample());
  await settle();
  expect((await semantics())("region")).toEqual([]);
  expect(container().hasAttribute("tabindex")).toBe(false);
});

describe("component.table#numbers-line-up", () => {
  test("numbers and their header share the end edge", async () => {
    await show();
    const numbers = [cells(0)[4]!, cells(1)[4]!];
    for (const cell of [document.querySelectorAll("thead th")[4]!, ...numbers]) {
      expect(getComputedStyle(cell).textAlign).toBe("end");
      expect(textBox(cell).right).toBeCloseTo(box(container()).right, 0);
    }
    expect(textBox(numbers[0]!).width).toBeCloseTo(textBox(numbers[1]!).width, 1);
    expect(getComputedStyle(numbers[0]!).fontVariantNumeric).toBe("tabular-nums");
  });

  test("stacked numbers start with the other values", async () => {
    await show(STACKED);
    expect(textBox(cells()[4]!).left).toBeCloseTo(textBox(cells()[1]!).left, 0);
  });
});

describe("component.table#stacks-when-narrow", () => {
  test("each cell is a line with its column's label", async () => {
    await show(STACKED);
    expect(cells().map((cell) => getComputedStyle(cell, "::before").content)).toEqual(
      columns.map(({ label }) => `"${label}" / ""`),
    );
    cells().forEach((cell, index) => {
      if (index > 0) {
        expect(box(cell).top).toBeGreaterThanOrEqual(box(cells()[index - 1]!).bottom);
      }
    });
    expect(container().scrollWidth).toBeLessThanOrEqual(343);
    expect(container().hasAttribute("tabindex")).toBe(false);
  });

  test.each([
    ["a wide space", { ...STACKED, width: 700 }],
    ["the default layout", NARROW],
  ])("%s keeps the columns", async (_name, props) => {
    await show(props);
    expect(box(cells()[1]!).top).toBeCloseTo(box(cells()[0]!).top, 0);
    expect(getComputedStyle(cells()[0]!, "::before").content).toBe("none");
  });

  test("stackWidth sets where it stacks", async () => {
    const isStacked = () => box(cells()[1]!).top >= box(cells()[0]!).bottom;
    const props = { width: 787, narrowLayout: "stack" } as const;
    const screen = await show({ ...props, stackWidth: 56 });
    expect(isStacked()).toBe(true);
    for (const stackWidth of [48, 0, undefined]) {
      await screen.rerender(sample({ ...props, stackWidth }));
      await settle();
      expect(isStacked()).toBe(false);
    }
    await screen.rerender(sample({ ...props, stackWidth: 48, width: 768 }));
    await settle();
    expect(isStacked()).toBe(true);
  });

  test("long text wraps", async () => {
    const long = "a".repeat(120);
    await show({
      ...STACKED,
      caption: long,
      columns: [{ key: "a", label: long }],
      rows: [{ id: "1", cells: { a: long } }],
    });
    expect(container().scrollWidth).toBeLessThanOrEqual(343);
  });
});

test("component.table#short-columns-narrow", async () => {
  const labels = ["Need", "Requirement", "Risk", "Design", "Build", "Test", "Defect"];
  const props = (short: boolean) => ({
    width: 787,
    columns: labels.map((label) => ({ key: label, label, short })),
    rows: [{ id: "1", cells: Object.fromEntries(labels.map((label, i) => [label, `REQ-10${i}`])) }],
  });
  const screen = await show(props(false));
  expect(container().scrollWidth).toBeGreaterThan(787);
  for (const cell of cells()) expect(box(cell).width).toBeGreaterThanOrEqual(128);

  await screen.rerender(sample(props(true)));
  await settle();
  expect(container().scrollWidth).toBe(787);

  // Squeezed further, it scrolls before any value breaks.
  await screen.rerender(sample({ ...props(true), width: 200 }));
  await settle();
  expect(container().scrollWidth).toBeGreaterThan(200);
  for (const cell of [...document.querySelectorAll("th"), ...cells()]) {
    const range = document.createRange();
    range.selectNodeContents(cell);
    expect(range.getClientRects()).toHaveLength(1);
  }
});

test("component.table#visible-focus and component.table#forced-colors", async () => {
  await show(NARROW);
  await userEvent.tab();
  const outline = () => getComputedStyle(container()).outlineColor;
  expect(getComputedStyle(container()).outlineStyle).toBe("solid");
  expect(outline()).toBe(resolvedValue("outline-color", "var(--ds-semantic-color-border-focus)"));

  await cdp().send("Emulation.setEmulatedMedia", {
    features: [{ name: "forced-colors", value: "active" }],
  });
  expect(outline()).toBe(resolvedValue("outline-color", "Highlight"));
  const row = getComputedStyle(document.querySelector("tbody tr")!);
  expect(row.borderBlockEndStyle).toBe("solid");
  expect(row.borderBlockEndColor).not.toBe(resolvedValue("color", "Canvas"));
});

test("component.table#not-color-alone", async () => {
  await show();
  const weight = (element: Element) => Number(getComputedStyle(element).fontWeight);
  expect(weight(cells()[0]!)).toBeGreaterThan(weight(cells()[1]!));
  expect(weight(document.querySelector("thead th")!)).toBeGreaterThan(weight(cells()[1]!));
});

test("component.table#not-a-control only supplied links take focus, in order", async () => {
  await show({ className: "wide" });
  expect(document.querySelector(".ds-table.wide")).not.toBeNull();
  const visited: (Element | null)[] = [];
  for (const _ of rows) {
    await userEvent.tab();
    visited.push(document.activeElement);
  }
  expect(visited).toEqual([...document.querySelectorAll("a")]);
});

test("warns about an empty caption and repeated or empty column labels", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  await show({
    caption: "",
    columns: [
      { key: "a", label: "Same" },
      { key: "b", label: "Same" },
      { key: "c", label: "" },
    ],
    rows: [],
  });
  expect(warn).toHaveBeenCalledTimes(3);
});
