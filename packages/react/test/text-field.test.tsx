import { useState, type FormEvent } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { cdp, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Button } from "../src/button/Button";
import { TextField, type TextFieldProps } from "../src/text-field/TextField";

const LABEL = "Email address";

function Example(props: Partial<TextFieldProps>) {
  return (
    <>
      <button type="button">Before</button>
      <TextField label={LABEL} {...props} />
      <button type="button">After</button>
    </>
  );
}

const input = () => document.querySelector<HTMLInputElement>("input")!;
const form = () => document.querySelector("form")!;
const root = () => document.querySelector<HTMLElement>(".ds-text-field")!;
const part = (name: string) => document.querySelector<HTMLElement>(`.ds-text-field__${name}`)!;
const entries = () => [...new FormData(form()).entries()];

/** Record the order of input and change calls. */
function recorder() {
  const calls: string[] = [];
  return {
    calls,
    onInput: (value: string) => void calls.push(`input:${value}`),
    onChange: (value: string) => void calls.push(`change:${value}`),
  };
}

function submitSpy() {
  return vi.fn((event: FormEvent) => event.preventDefault());
}

async function tabToInput() {
  page.getByRole("button", { name: "Before" }).element().focus();
  await userEvent.tab();
  expect(document.activeElement).toBe(input());
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("component.text-field#enter-submits (MUST)", () => {
  test("Enter activates the first submit button", async () => {
    const onSubmit = submitSpy();
    const first = vi.fn();
    const second = vi.fn();
    await render(
      <form onSubmit={onSubmit}>
        <TextField label={LABEL} />
        <TextField label="Name" />
        <button type="button">Not submit</button>
        <button type="submit" onClick={first}>
          First
        </button>
        <button type="submit" onClick={second}>
          Second
        </button>
      </form>,
    );
    input().focus();
    await userEvent.keyboard("{Enter}");
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).not.toHaveBeenCalled();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  test("a disabled submit button submits nothing", async () => {
    const onSubmit = submitSpy();
    await render(
      <form onSubmit={onSubmit}>
        <TextField label={LABEL} />
        <button type="submit" disabled>
          Save
        </button>
      </form>,
    );
    input().focus();
    await userEvent.keyboard("{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test.each([
    ["the only single-line field submits", 1, 1],
    ["one of two single-line fields does not", 2, 0],
  ])("with no submit button, %s", async (_name, fields, submits) => {
    const onSubmit = submitSpy();
    await render(
      <form onSubmit={onSubmit}>
        {Array.from({ length: fields }, (_, index) => (
          <TextField key={index} label={`Field ${index}`} />
        ))}
      </form>,
    );
    input().focus();
    await userEvent.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(submits);
  });

  test("Enter during text composition does not submit", async () => {
    const onSubmit = submitSpy();
    await render(
      <form onSubmit={onSubmit}>
        <TextField label={LABEL} />
      </form>,
    );
    input().focus();
    await cdp().send("Input.imeSetComposition", {
      text: "に",
      selectionStart: 1,
      selectionEnd: 1,
    });
    // 229 is the key code browsers report while an input method handles the key.
    await cdp().send("Input.dispatchKeyEvent", {
      type: "rawKeyDown",
      key: "Enter",
      code: "Enter",
      windowsVirtualKeyCode: 229,
    });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(input().value).toBe("に");
  });
});

describe("pattern.form-field, content and accessibility", () => {
  test("pattern.form-field#visible-label and pattern.form-field#label-is-name (MUST)", async () => {
    await render(<Example placeholder="ana@example.com" />);
    expect(part("label").textContent).toBe(LABEL);
    expect(part("label").getBoundingClientRect().height).toBeGreaterThan(0);
    await expect
      .element(page.getByRole("textbox", { name: LABEL, exact: true }))
      .toBeInTheDocument();
    await userEvent.click(part("label"));
    expect(document.activeElement).toBe(input());
  });

  test("pattern.form-field#visible-label: an empty label logs a warning", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await render(<TextField label=" " />);
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/^TextField: label is empty/));
  });

  test("pattern.form-field#described-by-hint-and-error (MUST)", async () => {
    const screen = await render(<Example hint="Used for sign-in." />);
    const field = page.getByRole("textbox", { name: LABEL });
    await expect.element(field).toHaveAccessibleDescription("Used for sign-in.");
    await screen.rerender(<Example hint="Used for sign-in." error="Enter an email address." />);
    await expect
      .element(field)
      .toHaveAccessibleDescription("Used for sign-in. Enter an email address.");
    await screen.rerender(<Example />);
    await expect.element(field).toHaveAccessibleDescription("");
  });

  test("pattern.form-field#required-announced (MUST)", async () => {
    await render(<Example required />);
    expect(input().required).toBe(true);
    expect(part("required").textContent).toContain("(required)");
    await expect
      .element(page.getByRole("textbox", { name: LABEL, exact: true }))
      .toBeInTheDocument();
  });

  test("pattern.form-field#error-marks-invalid, pattern.form-field#error-says-what-to-fix, pattern.form-field#invalid-not-color-alone, and guideline.accessibility#not-color-alone (MUST)", async () => {
    const screen = await render(<Example error="Enter an email address." />);
    expect(input().getAttribute("aria-invalid")).toBe("true");
    expect(root().hasAttribute("data-invalid")).toBe(true);
    expect(part("error").textContent).toBe("Enter an email address.");
    await screen.rerender(<Example error="" />);
    expect(input().hasAttribute("aria-invalid")).toBe(false);
    expect(root().hasAttribute("data-invalid")).toBe(false);
    expect(part("error")).toBeNull();
  });
});

describe("pattern.form-field, forms", () => {
  test("pattern.form-field#error-blocks-submit (MUST)", async () => {
    const onSubmit = submitSpy();
    const example = (error?: string) => (
      <form onSubmit={onSubmit}>
        <TextField label={LABEL} error={error} />
      </form>
    );
    const screen = await render(example("Enter an email address."));
    form().requestSubmit();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(input().validationMessage).toBe("Enter an email address.");
    await screen.rerender(example());
    form().requestSubmit();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  test("pattern.form-field#required-blocks-submit (MUST)", async () => {
    const onSubmit = submitSpy();
    await render(
      <form onSubmit={onSubmit}>
        <TextField label={LABEL} required />
      </form>,
    );
    form().requestSubmit();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(root().hasAttribute("data-invalid")).toBe(false);
    await userEvent.fill(input(), "ana@example.com");
    form().requestSubmit();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  test("pattern.form-field#disabled-prevents-interaction (MUST)", async () => {
    const r = recorder();
    await render(<Example disabled defaultValue="Ana" {...r} />);
    await userEvent.click(input(), { force: true });
    await userEvent.keyboard("x");
    expect(document.activeElement).not.toBe(input());
    page.getByRole("button", { name: "Before" }).element().focus();
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("After");
    expect(input().value).toBe("Ana");
    expect(r.calls).toEqual([]);
  });

  test("pattern.form-field#disabled-submits-nothing (MUST)", async () => {
    await render(
      <form>
        <TextField label={LABEL} name="email" defaultValue="ana@example.com" disabled />
      </form>,
    );
    expect(entries()).toEqual([]);
  });

  test("pattern.form-field#form-value: submits under its name, and reset restores it silently", async () => {
    const r = recorder();
    await render(
      <form>
        <TextField label={LABEL} name="email" defaultValue="first" {...r} />
      </form>,
    );
    expect(entries()).toEqual([["email", "first"]]);
    await userEvent.fill(input(), "second");
    await userEvent.tab();
    expect(entries()).toEqual([["email", "second"]]);
    r.calls.length = 0;
    form().reset();
    await expect.poll(() => input().value).toBe("first");
    // Still there once the reset has settled and the field rendered again.
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(entries()).toEqual([["email", "first"]]);
    expect(r.calls).toEqual([]);
  });

  test("a reset leaves a controlled field on its value without events", async () => {
    const r = recorder();
    const screen = await render(
      <form>
        <TextField label={LABEL} value="first" {...r} />
      </form>,
    );
    await screen.rerender(
      <form>
        <TextField label={LABEL} value="second" {...r} />
      </form>,
    );
    form().reset();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(input().value).toBe("second");
    expect(r.calls).toEqual([]);
  });
});

describe("events", () => {
  test("input runs on every edit, and change once when the person leaves the field", async () => {
    const r = recorder();
    await render(<Example {...r} />);
    await tabToInput();
    await userEvent.keyboard("ab");
    expect(r.calls).toEqual(["input:a", "input:ab"]);
    await userEvent.tab();
    expect(r.calls).toEqual(["input:a", "input:ab", "change:ab"]);
  });

  test("Enter commits the value before the form submits", async () => {
    const r = recorder();
    await render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          r.calls.push("submit");
        }}
      >
        <TextField label={LABEL} {...r} />
      </form>,
    );
    input().focus();
    await userEvent.keyboard("a{Enter}");
    expect(r.calls).toEqual(["input:a", "change:a", "submit"]);
  });

  test("leaving without an edit fires nothing", async () => {
    const r = recorder();
    await render(<Example defaultValue="Ana" {...r} />);
    await tabToInput();
    await userEvent.tab();
    expect(r.calls).toEqual([]);
  });

  test("a controlled field follows its parent and still reports change", async () => {
    const onChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState("");
      return <Example value={value} onInput={setValue} onChange={onChange} />;
    }
    await render(<Controlled />);
    await tabToInput();
    await userEvent.keyboard("ab");
    expect(input().value).toBe("ab");
    await userEvent.tab();
    expect(onChange.mock.calls).toEqual([["ab"]]);
  });

  test("a controlled field reports change when its parent rewrites the value", async () => {
    const onChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState("");
      return (
        <Example
          value={value}
          onInput={(next) => setValue(next.toUpperCase())}
          onChange={onChange}
        />
      );
    }
    await render(<Controlled />);
    await tabToInput();
    await userEvent.keyboard("ab");
    expect(input().value).toBe("AB");
    await userEvent.tab();
    expect(onChange.mock.calls).toEqual([["AB"]]);
  });

  test("a controlled field that ignores input keeps its value", async () => {
    const onInput = vi.fn();
    await render(<Example value="a" onInput={onInput} />);
    await tabToInput();
    await userEvent.keyboard("{End}b");
    expect(onInput).toHaveBeenCalledWith("ab");
    expect(input().value).toBe("a");
  });

  test("a value set by the parent fires nothing", async () => {
    const r = recorder();
    const screen = await render(<Example value="a" {...r} />);
    await screen.rerender(<Example value="b" {...r} />);
    expect(input().value).toBe("b");
    expect(r.calls).toEqual([]);
  });
});

describe("parameters", () => {
  test.each(["text", "email", "password", "search", "url", "tel"] as const)(
    "type %s reaches the control",
    async (type) => {
      await render(<Example type={type} />);
      expect(input().type).toBe(type);
    },
  );

  test("type defaults to text; placeholder, autocomplete, and className pass through", async () => {
    await render(<Example placeholder="ana@example.com" autocomplete="email" className="extra" />);
    expect(input().type).toBe("text");
    expect(input().placeholder).toBe("ana@example.com");
    expect(input().autocomplete).toBe("email");
    expect(root().classList.contains("extra")).toBe(true);
  });
});

const asColor = (value: string) => {
  const probe = document.createElement("span");
  probe.style.color = value;
  document.body.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
};

describe("component.text-field#forced-colors (MUST)", () => {
  const forceColors = () =>
    cdp().send("Emulation.setEmulatedMedia", {
      features: [{ name: "forced-colors", value: "active" }],
    });

  afterEach(async () => {
    await cdp().send("Emulation.setEmulatedMedia", { features: [] });
  });

  test("the boundary stays visible, and disabled differs from enabled", async () => {
    await forceColors();
    const screen = await render(<Example />);
    const border = () => getComputedStyle(input()).borderTopColor;
    expect(getComputedStyle(input()).borderTopStyle).toBe("solid");
    expect(border()).toBe(asColor("CanvasText"));
    await screen.rerender(<Example error="Enter an email address." />);
    expect(border()).toBe(asColor("CanvasText"));
    await screen.rerender(<Example disabled />);
    expect(border()).toBe(asColor("GrayText"));
    expect(getComputedStyle(input()).color).toBe(asColor("GrayText"));
  });

  test("focus keeps a solid Highlight outline", async () => {
    await forceColors();
    await render(<Example />);
    await tabToInput();
    const style = getComputedStyle(input());
    expect(style.outlineStyle).toBe("solid");
    expect(parseFloat(style.outlineWidth)).toBeGreaterThan(0);
    expect(style.outlineColor).toBe(asColor("Highlight"));
  });
});

describe("token bindings", () => {
  const resolve = (name: string) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const color = (token: string) => asColor(resolve(`--ds-semantic-color-${token}`));
  const control = () => getComputedStyle(input());

  test("base: gap, label, control, and hint", async () => {
    await render(<Example hint="Hint" />);
    expect(getComputedStyle(root()).rowGap).toBe(resolve("--ds-primitives-space-1"));
    const label = getComputedStyle(part("label"));
    expect(label.color).toBe(color("foreground-default"));
    expect(label.fontSize).toBe(resolve("--ds-semantic-typography-label-md-font-size"));
    expect(control().backgroundColor).toBe(color("background-surface"));
    expect(control().color).toBe(color("foreground-default"));
    expect(control().borderTopColor).toBe(color("border-default"));
    expect(control().borderTopLeftRadius).toBe(resolve("--ds-semantic-radius-control"));
    expect(control().paddingInlineStart).toBe(resolve("--ds-primitives-space-3"));
    expect(control().paddingTop).toBe(resolve("--ds-primitives-space-2"));
    expect(control().fontSize).toBe(resolve("--ds-semantic-typography-body-md-font-size"));
    const hint = getComputedStyle(part("hint"));
    expect(hint.color).toBe(color("foreground-muted"));
    expect(hint.fontSize).toBe(resolve("--ds-semantic-typography-body-sm-font-size"));
  });

  test("hover: strong border", async () => {
    await render(<Example />);
    await userEvent.hover(input());
    expect(control().borderTopColor).toBe(color("border-strong"));
  });

  test("guideline.accessibility#visible-focus (MUST)", async () => {
    const screen = await render(<Example />);
    for (const props of [{}, { error: "Enter an email address." }]) {
      await screen.rerender(<Example {...props} />);
      await tabToInput();
      expect(control().outlineStyle).toBe("solid");
      expect(control().outlineWidth).toBe(resolve("--ds-semantic-focus-width"));
      expect(control().outlineColor).toBe(color("border-focus"));
    }
  });

  test("invalid, and invalid + hover: danger border and error text", async () => {
    await render(<Example error="Enter an email address." />);
    const danger = color("border-status-danger-default");
    expect(control().borderTopColor).toBe(danger);
    await userEvent.hover(input());
    expect(control().borderTopColor).toBe(danger);
    expect(getComputedStyle(part("error")).color).toBe(color("foreground-status-danger-default"));
  });

  test("disabled, with an error: control, label, and hint use the disabled roles", async () => {
    await render(<Example disabled hint="Hint" error="Enter an email address." />);
    const foreground = color("foreground-disabled");
    expect(control().backgroundColor).toBe(color("background-disabled"));
    expect(control().borderTopColor).toBe(color("border-disabled"));
    expect(control().color).toBe(foreground);
    expect(getComputedStyle(part("label")).color).toBe(foreground);
    expect(getComputedStyle(part("hint")).color).toBe(foreground);
  });
});

test("component.text-field#small-matches-button", async () => {
  await render(
    <>
      <TextField size="small" label="Status" hint="Hint" error="Error" />
      <Button size="small">Apply</Button>
    </>,
  );
  const control = document.querySelector(".ds-text-field__control")!;
  const button = document.querySelector(".ds-button")!;
  expect(control.getBoundingClientRect().height).toBe(button.getBoundingClientRect().height);
  expect(getComputedStyle(control).fontSize).toBe(getComputedStyle(button).fontSize);
});
