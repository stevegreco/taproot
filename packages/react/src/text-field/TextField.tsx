/**
 * Text field wraps React Aria's TextField. React Aria's `onChange` runs for every edit, so it maps
 * to the spec's input event. The spec's change event, a committed value, is the browser's own
 * change event, which React does not expose: its `onChange` prop listens for input.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Input as AriaInput,
  Label as AriaLabel,
  Text as AriaText,
  TextField as AriaTextField,
} from "react-aria-components";
import {
  useControllableState,
  useFormReset,
  useNativeInput,
  validationBehavior,
} from "../internal/form-field";
import "./text-field.css";

export type TextFieldType = "text" | "email" | "password" | "search" | "url" | "tel";

export type TextFieldSize = "small" | "medium";

export interface TextFieldProps {
  /** Visible label. It is the accessible name. */
  label: string;
  /** Supporting guidance, read as part of the accessible description. */
  hint?: string;
  /**
   * What to fix. A non-empty value marks the field invalid, shows the message, adds it to the
   * accessible description, and blocks the form from submitting.
   */
  error?: string;
  /** The kind of text to collect. Defaults to "text". */
  type?: TextFieldType;
  /** Form field name. The value submits under this name. */
  name?: string;
  /** Current value (controlled). Pair with `onInput`. */
  value?: string;
  /** Value at first (uncontrolled). Form reset restores it. Defaults to empty. */
  defaultValue?: string;
  /** Example text shown while the value is empty. Not a replacement for the label. */
  placeholder?: string;
  /** HTML autofill token, such as "email", so the browser can offer saved values. */
  autocomplete?: string;
  /** Defaults to `medium`. `small` is for dense views, such as filters above a table. */
  size?: TextFieldSize;
  /** Prevents editing. A disabled field submits nothing. */
  disabled?: boolean;
  /** A value must be given before the form submits. Shown as "(required)" after the label. */
  required?: boolean;
  /** Called with the new value on every edit. */
  onInput?: (value: string) => void;
  /** Called with the value when a person commits it, by leaving the field or pressing Enter. */
  onChange?: (value: string) => void;
  className?: string;
}

export function TextField({
  label,
  hint,
  error,
  type = "text",
  name,
  value,
  defaultValue,
  placeholder,
  autocomplete,
  size = "medium",
  disabled = false,
  required = false,
  onInput,
  onChange,
  className,
}: TextFieldProps) {
  useEffect(() => {
    if (!label.trim()) {
      console.warn(
        "TextField: label is empty. A text field needs a visible label that names the value.",
      );
    }
  }, [label]);

  const [initialValue] = useState(() => value ?? defaultValue ?? "");
  const [current, setInternal, isControlled] = useControllableState(value, initialValue);

  const inputRef = useRef<HTMLInputElement>(null);
  const resetting = useFormReset(inputRef, () => {
    if (!isControlled) setInternal(initialValue);
  });
  useNativeInput(inputRef, { error, required });

  const handleInput = (next: string) => {
    if (resetting.current) return;
    if (!isControlled) setInternal(next);
    onInput?.(next);
  };

  const latestOnChange = useRef(onChange);
  useLayoutEffect(() => {
    latestOnChange.current = onChange;
  });
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const handleChange = () => latestOnChange.current?.(input.value);
    input.addEventListener("change", handleChange);
    return () => input.removeEventListener("change", handleChange);
  }, []);

  const invalid = Boolean(error);
  const classes = ["ds-text-field", className].filter(Boolean).join(" ");

  return (
    <AriaTextField
      className={classes}
      data-size={size}
      value={current}
      onChange={handleInput}
      type={type}
      name={name}
      autoComplete={autocomplete}
      isDisabled={disabled}
      isRequired={required}
      isInvalid={invalid}
      validationBehavior={validationBehavior}
    >
      <AriaLabel className="ds-text-field__label">
        {label}
        {required ? (
          <span className="ds-text-field__required" aria-hidden="true">
            {" "}
            (required)
          </span>
        ) : null}
      </AriaLabel>
      <AriaInput ref={inputRef} className="ds-text-field__control" placeholder={placeholder} />
      {hint ? (
        <AriaText slot="description" elementType="div" className="ds-text-field__hint">
          {hint}
        </AriaText>
      ) : null}
      {invalid ? (
        <AriaText slot="errorMessage" elementType="div" className="ds-text-field__error">
          {error}
        </AriaText>
      ) : null}
    </AriaTextField>
  );
}
