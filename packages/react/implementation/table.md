---
component: component.table
package: "@taproot-ds/react-components"
export: Table
usage: |
  <Table
    caption="Requirements in release R26.10"
    narrowLayout="stack"
    columns={[
      { key: "id", label: "Requirement", rowHeader: true },
      { key: "status", label: "Status" },
      { key: "tests", label: "Tests", numeric: true },
    ]}
    rows={requirements.map(({ id, tests }) => ({
      id,
      cells: {
        id: <a href={`/requirements/${id}`}>{id}</a>,
        status: <Badge variant="success">Verified</Badge>,
        tests: tests.toLocaleString(),
      },
    }))}
  />
api:
  - {
      name: columns,
      kind: prop,
      type: "TableColumn[]",
      description: The columns in order. Their fields are listed under the column header item.,
    }
  - {
      name: rows,
      kind: prop,
      type: "TableRow[]",
      description: "The records in order. Each has a unique `id`, and `cells`: its values by column key.",
    }
  - { name: narrowLayout, kind: prop, parameter: narrowLayout }
  - { name: stackWidth, kind: prop, parameter: stackWidth }
  - {
      name: className,
      kind: prop,
      type: string,
      description: Added to the root element's classes.,
    }
parts:
  caption:
    api:
      - { name: caption, kind: prop, parameter: label }
      - { name: hideCaption, kind: prop, parameter: visuallyHidden }
items:
  column-header:
    prop: columns
    api:
      - {
          name: key,
          kind: field,
          type: string,
          description: Identifies the column. Each row's cells use it as the key of their value.,
        }
      - { name: label, kind: field, parameter: label }
      - { name: numeric, kind: field, parameter: numeric }
      - { name: short, kind: field, parameter: short }
      - { name: rowHeader, kind: field, parameter: rowHeader }
---

## Cells

A cell's value is any React node: text, a `Badge`, or a link. Format numbers and dates yourself.
A key missing from `cells` leaves that cell empty.

## Layout

The table stacks by the width its container gives it, not the viewport's. It fills that width and
has no margin.

A text column is at least 8rem wide. Set `short` on each column of IDs, codes, or dates to remove
that minimum. If the table still scrolls sooner than you want, stack it at a larger width:
`narrowLayout="stack" stackWidth={56}` stacks at 56rem and below.
