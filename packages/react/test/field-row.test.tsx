import { afterEach, describe, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Button } from "../src/button/Button";
import { FieldRow } from "../src/field-row/FieldRow";
import { Select, type SelectProps } from "../src/select/Select";
import { TextField } from "../src/text-field/TextField";

const LONG_LABEL = "Status of the linked tests and the defects they found in this release";
const options = [{ value: "all", label: "All" }];
const Field = (props: Partial<SelectProps> & { label: string }) => (
  <Select options={options} {...props} />
);
const apply = <Button action="submit">Apply</Button>;

const root = () => document.querySelector<HTMLElement>(".ds-field-row")!;
const boxes = (selector: string) =>
  [...document.querySelectorAll(selector)].map((element) => element.getBoundingClientRect());
const controls = () => boxes(".ds-select__control");
const button = () => boxes(".ds-button")[0]!;

/** Whether every box starts at the same height, to a tenth of a pixel. */
const isLevel = (list: DOMRect[]) => list.every((box) => Math.abs(box.top - list[0]!.top) < 0.1);

afterEach(() => {
  vi.restoreAllMocks();
});

describe("alignment", () => {
  test("component.field-row#controls-line-up and component.field-row#actions-line-up", async () => {
    await render(
      <div style={{ width: 900 }}>
        <FieldRow actions={apply}>
          <Field label="Release" hint="Pick a release" />
          <Field label={LONG_LABEL} />
          <Field label="Owner" hint="Team" error="Choose an owner" />
        </FieldRow>
      </div>,
    );
    expect(isLevel([...controls(), button()])).toBe(true);
  });

  test("component.field-row#label-next-to-control", async () => {
    await render(
      <div style={{ width: 600 }}>
        <FieldRow actions={apply}>
          <Field label="Release" />
          <Field label={LONG_LABEL} />
        </FieldRow>
      </div>,
    );
    const labels = boxes(".ds-select__label");
    expect(labels[1]!.height).toBeGreaterThan(labels[0]!.height);
    controls().forEach((box, index) => expect(box.top - labels[index]!.bottom).toBeCloseTo(4, 1));
  });

  test("component.field-row#keeps-control-height", async () => {
    await render(
      <>
        <Field label="Alone" />
        <FieldRow actions={apply}>
          <Field label="In a row" />
        </FieldRow>
      </>,
    );
    const heights = controls().map((box) => box.height);
    expect(heights[1]).toBe(heights[0]);
  });

  test.each(["medium", "small"] as const)(
    "component.field-row#actions-match-height with a %s button",
    async (size) => {
      await render(
        <FieldRow actions={<Button size={size}>Apply</Button>}>
          <Field label="Release" />
        </FieldRow>,
      );
      expect(button().height).toBeCloseTo(controls()[0]!.height, 1);
    },
  );
});

test.each(["medium", "small"] as const)(
  "component.field-row#actions-match-height: small fields with a %s button",
  async (size) => {
    await render(
      <div style={{ width: 900 }}>
        <Button size="small">Alone</Button>
        <FieldRow actions={<Button size={size}>Apply</Button>}>
          <Field size="small" label="Release" error="Choose one" />
          <TextField size="small" label={LONG_LABEL} hint="ID or title" />
        </FieldRow>
      </div>,
    );
    const [alone, action] = boxes(".ds-button");
    const list = [...boxes(".ds-field-row :is(select, input)"), action!];
    expect(list).toHaveLength(3);
    expect(isLevel(list)).toBe(true);
    for (const box of list) expect(box.height).toBeCloseTo(alone!.height, 1);
  },
);

describe("Select and Text field in one row", () => {
  const FIELDS = ".ds-field-row :is(.ds-select, .ds-text-field)";
  const mixedControls = () => boxes(`${FIELDS} :is(select, input)`);
  const mixed = (
    <div style={{ width: 900 }}>
      <FieldRow actions={apply}>
        <Field label="Status" hint="Open includes blocked" />
        <TextField label={LONG_LABEL} type="search" error="Enter at least three characters" />
        <TextField label="Owner" hint="Team" error="Enter an owner" />
      </FieldRow>
    </div>
  );

  test("component.field-row#controls-line-up, component.field-row#actions-line-up, and component.field-row#actions-match-height", async () => {
    await render(mixed);
    const list = [...mixedControls(), button()];
    expect(list).toHaveLength(4);
    expect(isLevel(list)).toBe(true);
    for (const box of list) expect(box.height).toBeCloseTo(42, 1);
  });

  test("component.field-row#label-next-to-control", async () => {
    await render(mixed);
    const labels = boxes(`${FIELDS} > label`);
    expect(labels[1]!.height).toBeGreaterThan(labels[0]!.height);
    mixedControls().forEach((box, index) =>
      expect(box.top - labels[index]!.bottom).toBeCloseTo(4, 1),
    );
  });

  test("a hint and an error take the shared rows below the controls", async () => {
    await render(mixed);
    const [status, owner] = boxes(`${FIELDS} > [class$="__hint"]`);
    const [search, ownerError] = boxes(`${FIELDS} > [class$="__error"]`);
    // With no hint, an error sits directly under its control.
    expect(isLevel([status!, owner!, search!])).toBe(true);
    expect(ownerError!.top).toBeGreaterThan(owner!.bottom);
  });

  test("component.field-row#keeps-control-height", async () => {
    await render(
      <>
        <TextField label="Alone" />
        <FieldRow>
          <TextField label="In a row" />
        </FieldRow>
      </>,
    );
    const heights = boxes("input").map((box) => box.height);
    expect(heights[1]).toBe(heights[0]);
  });
});

describe("component.field-row#wraps-to-fit", () => {
  const row = (width: number) => (
    <div style={{ width }}>
      <FieldRow actions={apply}>
        <Field label="Release" />
        <Field label="Status" />
        {null}
        <Field label="Owner" hint="Team" />
      </FieldRow>
    </div>
  );

  test("one line with equal fields, and actions that fit their button", async () => {
    await render(row(900));
    const list = controls();
    expect(isLevel([...list, button()])).toBe(true);
    for (const box of list) expect(box.width).toBeCloseTo(list[0]!.width, 1);
    expect(button().right).toBeCloseTo(root().getBoundingClientRect().right, 1);
  });

  test("the last fields wrap, down to one per line, without overflow", async () => {
    const screen = await render(row(450));
    let list = controls();
    expect(isLevel(list.slice(0, 2))).toBe(true);
    expect(list[2]!.top).toBeGreaterThan(list[1]!.bottom);
    expect(isLevel([list[2]!, button()])).toBe(true);

    await screen.rerender(row(280));
    list = controls();
    expect(list[1]!.top).toBeGreaterThan(list[0]!.bottom);
    expect(list[2]!.top).toBeGreaterThan(list[1]!.bottom);
    expect(root().scrollWidth).toBeLessThanOrEqual(280);
  });
});

test("component.field-row#order-unchanged and component.field-row#not-a-control", async () => {
  await render(
    <FieldRow actions={apply} className="filters">
      <Field label="Release" />
      <Field label="Status" />
    </FieldRow>,
  );
  expect(root().classList.contains("filters")).toBe(true);
  expect(root().hasAttribute("role")).toBe(false);
  expect(root().hasAttribute("tabindex")).toBe(false);
  const expected = [...document.querySelectorAll("select, button")];
  const visited: (Element | null)[] = [];
  for (const _ of expected) {
    await userEvent.tab();
    visited.push(document.activeElement);
  }
  expect(visited).toEqual(expected);
});

test("component.field-row#fields-keep-behavior", async () => {
  const onSubmit = vi.fn();
  await render(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(Object.fromEntries(new FormData(event.currentTarget)));
      }}
    >
      <FieldRow actions={apply}>
        <Field label="Release" name="release" />
      </FieldRow>
    </form>,
  );
  await userEvent.click(document.querySelector(".ds-button")!);
  expect(onSubmit).toHaveBeenCalledWith({ release: "all" });
});
