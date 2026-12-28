---
component: component.meter
package: "@taproot-ds/react-components"
export: Meter
usage: |
  <Meter label="Acceptance tests" valueText="23 of 30 passed" value={23} max={30} />
api:
  - { name: label, kind: prop, parameter: label }
  - { name: valueText, kind: prop, parameter: valueText }
  - { name: value, kind: prop, parameter: value }
  - { name: min, kind: prop, parameter: min }
  - { name: max, kind: prop, parameter: max }
  - {
      name: className,
      kind: prop,
      type: string,
      description: Added to the root element's classes.,
    }
---

## Value text

Meter does not write `valueText` for you: format the numbers in the page's language, and keep them
in step with `value` (`component.meter#text-matches-value`). An empty `label` or `valueText` logs a
console warning.
