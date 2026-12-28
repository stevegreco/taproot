---
component: component.field-row
package: "@taproot-ds/web-components"
tagName: ds-field-row
defineExport: defineFieldRow
usage: |
  <form aria-label="Filter requirements">
    <ds-field-row>
      <ds-select label="Status" name="status">
        <option value="">All statuses</option>
        <option value="open">Open</option>
      </ds-select>
      <ds-text-field label="Search" name="query" type="search" hint="ID, title, or text"></ds-text-field>
      <ds-button slot="actions" type="submit" variant="secondary">Apply</ds-button>
    </ds-field-row>
  </form>
api: []
---

## Slots

Put each `<ds-text-field>` and `<ds-select>` directly in the default slot, with no wrapper around
it, and each `<ds-button>` in `slot="actions"`. Empty actions take no space. Write the actions after
the fields in the markup, so the reading order matches what is shown
(`component.field-row#order-unchanged`).

## The hidden attribute

The row never sets `hidden` itself. To take a field out of the row, remove it rather than hide it:
a hidden field still counts toward the width at which the row goes onto one line.

## Framework notes

- The row fills the width its container gives it, and wraps by that width, not the viewport's. It
  has no margin.
- The fields stay in the light DOM, so they belong to the form around the row, and `error` and
  `hint` can change at any time without moving a control.

## Small fields

For a dense view, set `size="small"` on every field. The row makes the actions as tall as the
fields, whatever size the buttons are.
