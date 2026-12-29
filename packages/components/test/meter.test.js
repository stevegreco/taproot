import { cdp } from "vitest/browser";
import { afterEach, beforeAll, describe, expect, test, vi } from "vitest";

import { defineMeter } from "../src/meter.js";
import { defineProgressBar } from "../src/progress-bar.js";
import { exposedNodes } from "./helpers/accessibility.js";
import { expectRendered } from "./helpers/rendered.js";
import { resolvedValue } from "./helpers/tokens.js";

const tagName = "test-ds-meter";

beforeAll(() => {
  defineMeter(tagName);
  defineProgressBar();
});

afterEach(async () => {
  document.body.replaceChildren();
  await cdp().send("Emulation.setEmulatedMedia", { features: [] });
});

function render(attributes) {
  document.body.innerHTML = `<${tagName} label="Acceptance tests" value-text="23 of 30 passed" ${attributes}></${tagName}>`;
  return document.querySelector(tagName);
}

const part = (element, name) => element.shadowRoot.querySelector(`[part="${name}"]`);
const box = (element, name) => part(element, name).getBoundingClientRect();

/** The fill's length as a fraction of the track's. */
const filled = (meter) => box(meter, "fill").width / box(meter, "track").width;

const exposedMeter = async () =>
  (await exposedNodes({ properties: true })).find((node) => node.role === "meter");

describe("DsMeter", () => {
  test("[named-by-label] is a meter named by its label, with its range", async () => {
    const meter = render(`value="23" min="10" max="30"`);

    expect(part(meter, "label").textContent).toBe("Acceptance tests");
    expect(await exposedMeter()).toMatchObject({
      name: "Acceptance tests",
      properties: { valuemin: 10, valuemax: 30 },
    });

    meter.label = "Unit tests";
    expect((await exposedMeter()).name).toBe("Unit tests");
  });

  test("[value-shown] [not-color-alone] shows the value text and exposes the same text", () => {
    // Chrome's accessibility tree reports an empty valuetext for every role, so read the internals.
    const attachInternals = vi.spyOn(HTMLElement.prototype, "attachInternals");
    const meter = render(`value="23" max="30"`);
    const internals = attachInternals.mock.results[0].value;
    attachInternals.mockRestore();
    expectRendered(meter, "header", "value");

    expect(part(meter, "value").textContent).toBe("23 of 30 passed");
    expect(internals.ariaValueText).toBe("23 of 30 passed");

    meter.valueText = "24 of 30 passed";
    expect(part(meter, "value").textContent).toBe("24 of 30 passed");
    expect(internals.ariaValueText).toBe("24 of 30 passed");
  });

  test.each([
    [`value="23" max="30"`, 23 / 30, 23],
    [`value="15" min="10" max="30"`, 0.25, 15],
    [`value="0" min="-10" max="10"`, 0.5, 0],
    [`min="10" max="30"`, 0, 10],
    [`value="50"`, 0.5, 50],
    [`value="abc"`, 0, 0],
    [`value="5" min="10" max="30"`, 0, 10],
    [`value="40" min="10" max="30"`, 1, 30],
    [`value="15" min="10" max="10"`, 0, 10],
  ])("[value-clamped] %s fills %f and reads %f", (attributes, fraction, value) => {
    const meter = render(attributes);

    expect(filled(meter)).toBeCloseTo(fraction);
    expect(meter.value).toBe(value);
  });

  test("[fills-from-start] follows the reading direction", () => {
    const meter = render(`value="25"`);
    expect(box(meter, "fill").left).toBe(box(meter, "track").left);

    document.body.firstElementChild.dir = "rtl";
    expect(filled(meter)).toBeCloseTo(0.25);
    expect(box(meter, "fill").right).toBe(box(meter, "track").right);
  });

  test("[not-announced] is not a live region, and a new amount shows at once", async () => {
    const meter = render(`value="10"`);
    meter.value = 60;

    expect(filled(meter)).toBeCloseTo(0.6);
    expect(meter.shadowRoot.querySelector("[aria-live], [role]")).toBe(null);
    const roles = (await exposedNodes()).map((node) => node.role);
    expect(roles).not.toContain("status");
    expect(roles).not.toContain("alert");
  });

  test("[not-a-control] takes no focus and exposes no control", () => {
    const meter = render(`value="10"`);
    expectRendered(meter, "label", "track", "fill");
    meter.focus();

    expect(document.activeElement).not.toBe(meter);
    expect(meter.shadowRoot.querySelector("a[href], button, input, [tabindex]")).toBe(null);
  });

  test("[forced-colors] outlines the track and paints the fill in a system color", async () => {
    const meter = render(`value="50"`);
    expectRendered(meter, "track", "fill");
    await cdp().send("Emulation.setEmulatedMedia", {
      features: [{ name: "forced-colors", value: "active" }],
    });

    const track = getComputedStyle(part(meter, "track"));
    const fill = getComputedStyle(part(meter, "fill"));
    expect(track.borderTopStyle).toBe("solid");
    expect(parseFloat(track.borderTopWidth)).toBeGreaterThan(0);
    expect(fill.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(fill.backgroundColor).not.toBe(track.backgroundColor);
  });

  test("[named-by-label] text inside it shows only until the element is registered", async () => {
    const fallback = "Acceptance tests: 23 of 30 passed";
    const markup = (tag) =>
      `<${tag} label="Acceptance tests" value-text="23 of 30 passed">${fallback}</${tag}>`;
    document.body.innerHTML = markup("unregistered-meter");
    expect(document.body.innerText).toBe(fallback);

    document.body.innerHTML = markup(tagName);
    expect(document.querySelector(tagName).firstChild.assignedSlot).toBe(null);
    expect((await exposedNodes()).filter(({ name }) => name === fallback)).toEqual([]);
    expect((await exposedMeter()).name).toBe("Acceptance tests");
  });

  test("matches Progress bar's type, spacing, bar, and colors", () => {
    const meter = render(`value="40"`);
    document.body.insertAdjacentHTML(
      "beforeend",
      `<ds-progress-bar label="Uploading" value="40"></ds-progress-bar>`,
    );
    const progressBar = document.querySelector("ds-progress-bar");

    expect(meter.getBoundingClientRect().height).toBe(progressBar.getBoundingClientRect().height);
    for (const [name, properties] of [
      ["label", ["color", "fontSize", "fontWeight", "lineHeight"]],
      ["track", ["height", "borderRadius", "backgroundColor"]],
      ["fill", ["borderRadius", "backgroundColor"]],
    ]) {
      for (const property of properties) {
        expect(getComputedStyle(part(meter, name))[property]).toBe(
          getComputedStyle(part(progressBar, name))[property],
        );
      }
    }
    expect(getComputedStyle(part(meter, "value")).color).toBe(
      resolvedValue("color", "var(--ds-semantic-color-foreground-muted)"),
    );
  });

  test("puts the value at the end of the label's line, or below when it does not fit", () => {
    const meter = render(`value="23" max="30" style="width: 400px"`);
    expect(box(meter, "value").top).toBe(box(meter, "label").top);
    expect(box(meter, "value").right).toBeCloseTo(box(meter, "track").right, 1);

    meter.style.width = "160px";
    expect(box(meter, "value").top).toBeGreaterThanOrEqual(box(meter, "label").bottom);
  });
});
