---
component: component.field-row
package: "@taproot-ds/react-components"
export: FieldRow
usage: |
  <form aria-label="Filter requirements">
    <FieldRow actions={<Button action="submit" variant="secondary">Apply</Button>}>
      <Select label="Release" name="release" options={releases} />
      <Select label="Status" name="status" options={statuses} hint="Open includes blocked" />
    </FieldRow>
  </form>
api:
  - {
      name: children,
      kind: prop,
      type: ReactNode,
      description: "The fields, in reading order.",
    }
  - {
      name: actions,
      kind: prop,
      type: ReactNode,
      description: "Optional buttons that apply to the fields, after the last one.",
    }
  - {
      name: className,
      kind: prop,
      type: string,
      description: Added to the root element's classes.,
    }
---

## Children

Pass each `Select` directly, not inside a fragment or a wrapper: the row lines up its direct
children. Conditional children (`{show && <Select … />}`) are fine. This package has no Text field
yet, so Select is the only field the row lines up.

## Layout

The row fills the width its container gives it, and wraps by that width, not the viewport's. It has
no margin.
