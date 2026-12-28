---
component: component.meter
package: "@taproot-ds/web-components"
tagName: ds-meter
defineExport: defineMeter
usage: |
  <ds-meter label="Acceptance tests" value-text="23 of 30 passed" value="23" max="30"></ds-meter>
  <ds-meter label="Storage" value-text="4.2 GB of 5 GB" value="4.2" max="5"></ds-meter>
api:
  - { name: label, kind: attribute, parameter: label }
  - { name: value-text, kind: attribute, parameter: valueText }
  - { name: valueText, kind: property, parameter: valueText }
  - { name: value, kind: attribute, parameter: value }
  - { name: min, kind: attribute, parameter: min }
  - { name: max, kind: attribute, parameter: max }
---

## Slots

None. The meter renders its own text from the `label` and `value-text` attributes and ignores
children.

The role (`meter`), accessible name, value text, and range are set through `ElementInternals`, so
the host never gains `role` or `aria-*` attributes (`component.meter#named-by-label`). The `value`
property reads back clamped, the same way the exposed value is (`component.meter#value-clamped`).

## Framework notes

- Update `value` and `value-text` together, so the bar and the text state the same amount
  (`component.meter#text-matches-value`).
- The meter does not write `value-text` for you: format the numbers in the page's language.
