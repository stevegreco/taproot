---
component: component.table
package: "@taproot-ds/web-components"
tagName: ds-table
defineExport: defineTable
usage: |
  <ds-table narrow-layout="stack">
    <table>
      <caption>Requirements in release R26.10</caption>
      <thead>
        <tr>
          <th>Requirement</th>
          <th>Status</th>
          <th data-short>Owner</th>
          <th data-numeric>Tests</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row"><ds-link href="/requirements/101">REQ-101</ds-link></th>
          <td><ds-badge variant="success">Verified</ds-badge></td>
          <td>QA-1</td>
          <td>128</td>
        </tr>
      </tbody>
    </table>
  </ds-table>
api:
  - { name: narrow-layout, kind: attribute, parameter: narrowLayout }
  - { name: narrowLayout, kind: property, parameter: narrowLayout }
  - { name: stack-width, kind: attribute, parameter: stackWidth }
  - { name: stackWidth, kind: property, parameter: stackWidth }
parts:
  caption:
    tagName: caption
    api:
      - name: textContent
        kind: property
        parameter: label
        description: The caption's text.
      - { name: data-visually-hidden, kind: attribute, parameter: visuallyHidden }
items:
  column-header:
    tagName: th
    api:
      - name: textContent
        kind: property
        parameter: label
        description: The text of each `th` in the `thead` row.
      - { name: data-numeric, kind: attribute, parameter: numeric }
      - { name: data-short, kind: attribute, parameter: short }
      - name: scope
        kind: attribute
        parameter: rowHeader
        description: >-
          Not set on the column header itself. Write each of the column's cells as
          `<th scope="row">` instead of `<td>`.
---

## The table element

Put one native `<table>` directly in `ds-table`, with a `caption`, a `thead` of one row, and a
`tbody`. The table stays in the page, so assistive technology meets a native table, frameworks
render rows as they do any others, and cells can hold any element, such as `ds-badge` or `ds-link`.

Set `data-numeric` and `data-short` on the column's `th` only. `ds-table` applies them to the cells
below it.

## Fit more columns

A text column is at least 8rem wide. Set `data-short` on each column of IDs, codes, or dates to
remove that minimum. If the table still scrolls sooner than you want, stack it at a larger width:
`<ds-table narrow-layout="stack" stack-width="56">` stacks at 56rem and below. Do not style the
`data-ds-*` attributes to change column widths.

## What it changes in the page

`ds-table` adds a stylesheet to the document, or to the shadow root that holds it, because a shadow
root cannot style the cells of a supplied table. The styles apply only to its own table.

It also sets `data-ds-*` attributes on the table and its cells, and `role` attributes while
`narrow-layout` is `stack`, because browsers can drop table semantics when the layout changes
(`component.table#cells-keep-headers`). Do not set these yourself. They follow rows, cells, and
headers that are added, removed, or changed later.

## Framework notes

- The table stacks by the width of `ds-table`, not of the viewport. It fills the width its container
  gives it, and has no margin.
- In React, use `Table` from `@taproot-ds/react-components`.
