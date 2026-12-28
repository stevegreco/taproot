---
component: component.text-field
package: "@taproot-ds/react-components"
export: TextField
usage: |
  <form>
    <TextField label="Email" name="email" type="email" hint="Used for sign-in." required />
    <Button action="submit">Continue</Button>
  </form>
api:
  - { name: label, kind: prop, parameter: label }
  - { name: hint, kind: prop, parameter: hint }
  - { name: error, kind: prop, parameter: error }
  - { name: type, kind: prop, parameter: type }
  - { name: name, kind: prop, parameter: name }
  - { name: value, kind: prop, parameter: value }
  - {
      name: defaultValue,
      kind: prop,
      type: string,
      description: The value at first when the parent does not control value. Form reset restores it. Defaults to empty.,
    }
  - { name: placeholder, kind: prop, parameter: placeholder }
  - { name: autocomplete, kind: prop, parameter: autocomplete }
  - { name: size, kind: prop, parameter: size }
  - { name: disabled, kind: prop, parameter: disabled }
  - { name: required, kind: prop, parameter: required }
  - { name: onInput, kind: callback, event: input }
  - { name: onChange, kind: callback, event: change }
  - {
      name: className,
      kind: prop,
      type: string,
      description: Added to the root element's classes.,
    }
---

## Value

Pass `value` with `onInput` to control the field, or `defaultValue` to let it keep its own value. A
controlled field shows only the `value` it is given, so set `value` in `onInput`, not `onChange`.

## Input and change

`onInput` runs on every edit. `onChange` runs when a person commits an edited value, by leaving the
field or pressing Enter. This differs from React's own `onChange` on an input, which runs on every
edit. Neither runs for a new `value` prop or a form reset.

## Forms

With `name`, the value submits with the form. A disabled field submits nothing. Enter activates the
form's first submit button.

A non-empty `error` blocks the form from submitting, and the browser shows its text. To validate in
your own code, set `noValidate` on the form so the submit reaches your handler. Clear `error` in
`onInput` and when the form resets, because a reset leaves it set.

`required` shows "(required)" after the label and blocks submit while the value is empty.

Form reset restores `defaultValue` in an uncontrolled field. A controlled field keeps showing its
`value` prop, because the parent owns it.

## Small size

`size="small"` is for dense views. Use it with other small fields and small buttons, such as filters
above a table. Its text is 14px, and Safari on iPhone zooms the page in when a control with text
under 16px takes focus. Keep the default size in forms people fill in on a phone.
