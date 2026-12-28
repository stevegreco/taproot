import { afterEach, describe, expect, test, vi } from "vitest";
import { cdp } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Meter, type MeterProps } from "../src/meter/Meter";

const meter = () => document.querySelector<HTMLElement>(".ds-meter")!;
const part = (name: string) => document.querySelector<HTMLElement>(`.ds-meter__${name}`)!;
const box = (name: string) => part(name).getBoundingClientRect();
const filled = () => box("fill").width / box("track").width;

const Tests = (props: Partial<MeterProps>) => (
  <Meter label="Acceptance tests" valueText="23 of 30 passed" value={23} max={30} {...props} />
);

afterEach(async () => {
  vi.restoreAllMocks();
  await cdp().send("Emulation.setEmulatedMedia", { features: [] });
});

describe("component.meter", () => {
  test("component.meter#named-by-label", async () => {
    const screen = await render(<Tests min={10} />);
    const element = screen.getByRole("meter", { name: "Acceptance tests" }).element();
    expect(element.getAttribute("aria-valuenow")).toBe("23");
    expect(element.getAttribute("aria-valuemin")).toBe("10");
    expect(element.getAttribute("aria-valuemax")).toBe("30");
  });

  test("component.meter#value-shown and guideline.accessibility#not-color-alone", async () => {
    await render(<Tests />);
    expect(part("value").textContent).toBe("23 of 30 passed");
    expect(meter().getAttribute("aria-valuetext")).toBe("23 of 30 passed");
  });

  test.each([
    [{ value: 23, max: 30 }, 23 / 30, 23],
    [{ value: 15, min: 10, max: 30 }, 0.25, 15],
    [{ value: undefined, min: 10, max: 30 }, 0, 10],
    [{ value: 5, min: 10, max: 30 }, 0, 10],
    [{ value: 40, min: 10, max: 30 }, 1, 30],
    [{ value: 15, min: 10, max: 10 }, 0, 10],
  ])("component.meter#value-clamped: %o", async (props, fraction, value) => {
    await render(<Tests {...props} />);
    expect(filled()).toBeCloseTo(fraction);
    expect(meter().getAttribute("aria-valuenow")).toBe(String(value));
  });

  test("component.meter#fills-from-start", async () => {
    await render(
      <div dir="rtl">
        <Tests value={15} />
      </div>,
    );
    expect(filled()).toBeCloseTo(0.5);
    expect(box("fill").right).toBe(box("track").right);
  });

  test("component.meter#not-announced and guideline.accessibility#not-a-control", async () => {
    await render(<Tests />);
    expect(meter().closest("[aria-live]")).toBeNull();
    expect(meter().querySelector("[aria-live], [role], [tabindex], button, input")).toBeNull();
    expect(meter().tabIndex).toBe(-1);
  });

  test("component.meter#forced-colors", async () => {
    await render(<Tests />);
    await cdp().send("Emulation.setEmulatedMedia", {
      features: [{ name: "forced-colors", value: "active" }],
    });
    const track = getComputedStyle(part("track"));
    expect(track.borderTopStyle).toBe("solid");
    expect(getComputedStyle(part("fill")).backgroundColor).not.toBe(track.backgroundColor);
  });

  test("warns when the label or the value text is empty", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await render(<Tests label="" valueText=" " />);
    expect(warn).toHaveBeenCalledTimes(2);
  });
});
