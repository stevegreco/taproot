import { afterEach, beforeAll, describe, expect, test, vi } from "vitest";
import { cdp, userEvent } from "vitest/browser";

import { defineButton } from "../src/button.js";
import { defineTextField } from "../src/text-field.js";
import { resolvedValue } from "./helpers/tokens.js";

const tagName = "test-ds-text-field";
const buttonTag = "test-ds-text-field-button";

beforeAll(() => {
  defineTextField(tagName);
  defineButton(buttonTag);
});

afterEach(() => {
  document.body.replaceChildren();
});

function render(markup) {
  document.body.innerHTML = markup;
  return document.body.firstElementChild;
}

function controlOf(field) {
  return field.shadowRoot.querySelector("input");
}

describe("DsTextField", () => {
  test("[small-matches-button] a small control is as tall as a small button", () => {
    document.body.innerHTML = `
      <${tagName} size="small" label="Search" hint="Hint" error="Error"></${tagName}>
      <${buttonTag} size="small">Apply</${buttonTag}>`;
    const control = document.querySelector(tagName).shadowRoot.querySelector("input");
    const button = document.querySelector(buttonTag).shadowRoot.querySelector("button");
    expect(button.getBoundingClientRect().height).toBeGreaterThan(24);
    expect(control.getBoundingClientRect().height).toBe(button.getBoundingClientRect().height);
    expect(getComputedStyle(control).fontSize).toBe(getComputedStyle(button).fontSize);
  });

  test("[label-is-name] [described-by-hint-and-error] [required-announced] associates the label, hint, error, and required state", () => {
    const field = render(`
      <${tagName}
        label="Email"
        hint="Work email"
        error="Enter a valid email address."
        required
      ></${tagName}>
    `);
    const input = controlOf(field);
    const label = field.shadowRoot.querySelector("label");
    const mark = field.shadowRoot.querySelector(".required");

    expect(input.labels).toContain(label);
    expect(label.textContent).toContain("Email");
    expect(mark.hidden).toBe(false);
    expect(mark.getAttribute("aria-hidden")).toBe("true");
    expect(input.required).toBe(true);
    expect(input.getAttribute("aria-describedby")).toBe("hint error");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(field.shadowRoot.querySelector("#error").textContent).toBe(
      "Enter a valid email address.",
    );
  });

  test("[described-by-hint-and-error] [error-marks-invalid] describes only the messages that have text", () => {
    const field = render(`<${tagName} label="Email" hint="Work email"></${tagName}>`);
    const input = controlOf(field);

    expect(input.getAttribute("aria-describedby")).toBe("hint");
    expect(input.hasAttribute("aria-invalid")).toBe(false);

    field.hint = "";
    expect(input.hasAttribute("aria-describedby")).toBe(false);

    field.error = "Enter an email address.";
    expect(input.getAttribute("aria-describedby")).toBe("error");
    expect(input.getAttribute("aria-invalid")).toBe("true");

    field.error = "";
    expect(input.hasAttribute("aria-invalid")).toBe(false);
    expect(input.hasAttribute("aria-describedby")).toBe(false);
  });

  test("[disabled-prevents-interaction] ignores pointer and keyboard while disabled, including from a fieldset", async () => {
    const fieldset = render(`
      <fieldset disabled>
        <${tagName} label="Email" value="a@example.com"></${tagName}>
      </fieldset>
    `);
    const field = fieldset.querySelector(tagName);
    const input = controlOf(field);
    const events = [];
    for (const type of ["input", "change"]) field.addEventListener(type, () => events.push(type));

    await userEvent.click(input, { force: true });
    await userEvent.keyboard("xyz");
    expect(field.shadowRoot.activeElement).not.toBe(input);
    expect(input.value).toBe("a@example.com");
    expect(events).toEqual([]);

    fieldset.disabled = false;
    field.disabled = true;
    await userEvent.click(input, { force: true });
    await userEvent.keyboard("xyz");
    expect(input.value).toBe("a@example.com");
    expect(events).toEqual([]);
  });

  test("follows disabled fieldset state and keeps an explicit disabled field disabled", () => {
    const fieldset = render(`
      <fieldset>
        <${tagName} label="Email"></${tagName}>
      </fieldset>
    `);
    const field = fieldset.querySelector(tagName);
    const input = controlOf(field);

    expect(input.disabled).toBe(false);
    expect(field.matches(":disabled")).toBe(false);
    fieldset.disabled = true;
    expect(input.disabled).toBe(true);
    expect(field.shadowRoot.querySelector(".field").classList.contains("is-disabled")).toBe(true);
    fieldset.disabled = false;
    expect(input.disabled).toBe(false);

    field.disabled = true;
    fieldset.disabled = true;
    fieldset.disabled = false;
    expect(input.disabled).toBe(true);
  });

  test("mirrors input attributes and falls back to text for an unknown type", () => {
    const field = render(
      `<${tagName} label="Query" type="search" placeholder="Search" autocomplete="off"></${tagName}>`,
    );
    const input = controlOf(field);

    expect(input.type).toBe("search");
    expect(input.placeholder).toBe("Search");
    expect(input.autocomplete).toBe("off");

    field.type = "file";
    expect(field.type).toBe("text");
    expect(input.type).toBe("text");
  });

  test("[form-value] [error-blocks-submit] submits its value with a button and blocks submit while an error is set", () => {
    const form = render(`
      <form>
        <${tagName} label="Email" name="email" type="email"></${tagName}>
        <${buttonTag} type="submit">Continue</${buttonTag}>
      </form>
    `);
    const field = form.querySelector(tagName);
    const submit = vi.fn((event) => event.preventDefault());
    form.addEventListener("submit", submit);

    field.value = "person@example.com";
    form.querySelector(buttonTag).click();
    expect(submit).toHaveBeenCalledOnce();
    expect(new FormData(form).get("email")).toBe("person@example.com");

    submit.mockClear();
    field.error = "Enter a valid email address.";
    form.querySelector(buttonTag).click();
    expect(submit).not.toHaveBeenCalled();
  });

  describe("[enter-submits]", () => {
    const field = `<${tagName} label="Name" name="name"></${tagName}>`;

    /** Type in the first field, press Enter, and return what the form and field reported. */
    async function pressEnter(markup, prepare = () => {}) {
      const form = render(`<form>${markup}</form>`);
      const log = [];
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        log.push(`submit ${new FormData(form).get("name")}`);
      });
      form.addEventListener("change", () => log.push("change"));
      prepare(form);
      form.querySelector(tagName).focus();
      await userEvent.keyboard("Ada{Enter}");
      await new Promise((resolve) => setTimeout(resolve, 20));
      return log;
    }

    test.each([
      ["a ds-button", `${field}${field}<${buttonTag} type="submit">Go</${buttonTag}>`],
      ["a native button", `${field}${field}<button>Go</button>`],
      ["no button and one field", field],
    ])("[enter-submits] submits once, after change, with %s", async (_name, markup) => {
      expect(await pressEnter(markup)).toEqual(["change", "submit Ada"]);
    });

    test("[enter-submits] submits the name and value of the form's first submit button", async () => {
      let decision;
      const buttons = ["approve", "reject"].map(
        (value) => `<${buttonTag} type="submit" name="decision" value="${value}">Go</${buttonTag}>`,
      );
      await pressEnter(field + buttons.join(""), (form) =>
        form.addEventListener("submit", () => {
          decision = new FormData(form).getAll("decision");
        }),
      );
      expect(decision).toEqual(["approve"]);
    });

    test.each([
      [
        "the first submit button is disabled",
        `${field}<${buttonTag} type="submit" disabled>Go</${buttonTag}><button>Other</button>`,
      ],
      ["there is no submit button and a second field", `${field}<input type="email">`],
      ["a required field is empty", `${field}<input required><button>Go</button>`],
    ])("[enter-submits] does not submit when %s", async (_name, markup) => {
      expect(await pressEnter(markup)).toEqual(["change"]);
    });

    test("[enter-submits] activates the first submit button", async () => {
      let clicks = 0;
      await pressEnter(`${field}<button type="button">No</button><button>Go</button>`, (form) =>
        form.lastElementChild.addEventListener("click", () => (clicks += 1)),
      );
      expect(clicks).toBe(1);
    });

    test.each(["keydown", "keypress"])(
      "[enter-submits] a listener on the form can prevent it on %s",
      async (type) => {
        const log = await pressEnter(`${field}<button>Go</button>`, (form) =>
          form.addEventListener(type, (event) => {
            if (event.key === "Enter") event.preventDefault();
          }),
        );
        expect(log.filter((entry) => entry.startsWith("submit"))).toEqual([]);
      },
    );
  });

  test("[form-value] resets to the initial value", () => {
    const form = render(`
      <form>
        <${tagName} label="Email" name="email" value="first@example.com"></${tagName}>
      </form>
    `);
    const field = form.querySelector(tagName);
    const input = controlOf(field);

    input.value = "changed@example.com";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(field.value).toBe("changed@example.com");

    form.reset();
    expect(field.value).toBe("first@example.com");
    expect(new FormData(form).get("email")).toBe("first@example.com");
  });
});

test("[forced-colors] keeps the boundary, focus, and disabled state visible under forced colors", async () => {
  await cdp().send("Emulation.setEmulatedMedia", {
    features: [{ name: "forced-colors", value: "active" }],
  });
  try {
    expect(matchMedia("(forced-colors: active)").matches).toBe(true);
    const field = render(`<${tagName} label="Email"></${tagName}>`);
    const control = controlOf(field);
    expect(getComputedStyle(control).borderTopColor).toBe(resolvedValue("color", "ButtonText"));

    await userEvent.tab();
    expect(control.matches(":focus-visible")).toBe(true);
    expect(getComputedStyle(control).outlineColor).toBe(resolvedValue("color", "Highlight"));

    field.disabled = true;
    expect(getComputedStyle(control).borderTopColor).toBe(resolvedValue("color", "GrayText"));
  } finally {
    await cdp().send("Emulation.setEmulatedMedia", { features: [] });
  }
});
