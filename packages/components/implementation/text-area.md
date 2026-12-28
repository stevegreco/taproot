---
component: component.text-area
package: "@taproot-ds/web-components"
tagName: ds-text-area
defineExport: defineTextArea
usage: |
  <ds-text-area label="Project description" name="description" rows="4" required></ds-text-area>
api:
  - { name: label, kind: attribute, parameter: label }
  - { name: hint, kind: attribute, parameter: hint }
  - { name: error, kind: attribute, parameter: error }
  - { name: name, kind: attribute, parameter: name }
  - { name: value, kind: attribute, parameter: value }
  - { name: size, kind: attribute, parameter: size }
  - { name: disabled, kind: attribute, parameter: disabled }
  - { name: required, kind: attribute, parameter: required }
  - { name: placeholder, kind: attribute, parameter: placeholder }
  - { name: autocomplete, kind: attribute, parameter: autocomplete }
  - { name: rows, kind: attribute, parameter: rows }
  - { name: readonly, kind: attribute, parameter: readonly }
  - { name: value, kind: property, parameter: value }
  - name: form
    kind: property
    type: "HTMLFormElement | null"
    description: The associated form, including association across the shadow boundary.
  - { name: input, kind: event, event: input }
  - { name: change, kind: event, event: change }
---

## Forms

Set `name` to include the current value in form submission. The `value` attribute supplies the
initial value; the `value` property changes the current value without changing the reset value.
A non-empty `error` blocks submission.

To validate in your own code, set `novalidate` on the form so the submit reaches your listener.
Read the values there, and set `error` on each field that needs a correction. Clear `error` on the
field's `input` event and when the form resets, because a reset leaves it set.

`rows` accepts positive whole numbers and defaults to four. `readonly` preserves focus and submission while preventing edits. Users can resize the control vertically.

## Small size

`size="small"` is for dense views. Use it beside other small fields. Its text is 14px, and Safari on
iPhone zooms the page in when a control with text under 16px takes focus. Keep the default size in
forms people fill in on a phone.
