---
id: pattern.page-structure
type: pattern
title: Page structure
summary: Lay out a page header, key numbers, list rows, key-value details, and an empty state from text, Link, Badge, Button, and semantic tokens.
tags:
  - page-header
  - key-number
  - metric
  - stat
  - list-row
  - key-value
  - description-list
  - empty-state
  - overview
  - dashboard
links:
  related:
    - guideline.page-setup
    - guideline.compose-or-propose
    - pattern.action-hierarchy
    - pattern.navigation
    - component.card
    - component.badge
    - component.link
    - component.divider
    - component.table
rules:
  - id: one-title
    level: must
    topic: accessibility
    statement: >-
      The page header has one title. It names the page, is the page's only level 1 heading, and
      uses the page title recipe. A status is beside the title, not part of its text.
    references:
      - guideline.page-setup#heading-recipes
  - id: header-actions
    level: should
    topic: content
    statement: >-
      The page header's actions apply to the whole page, with at most one primary. Actions for one
      section or row stay with it.
    references:
      - pattern.action-hierarchy#assign-emphasis
  - id: number-in-context
    level: must
    topic: content
    statement: >-
      A key number has a visible label and one line of context that says what the number means now.
      When it counts toward a known total, the total is beside it.
    examples:
      do:
        - Checks passed, 23 of 30, 2 failed and 5 are waiting
      avoid:
        - Checks, 23
  - id: number-recipe
    level: should
    topic: behavior
    statement: >-
      The value uses `semantic.typography.heading.lg`, the largest recipe, without being a heading.
      Its label and context use smaller recipes.
  - id: few-numbers
    level: should
    topic: content
    statement: A page opens with four key numbers or fewer.
  - id: judgment-in-words
    level: must
    topic: accessibility
    statement: When a number is good or bad news, the context says so in words, not by color alone.
  - id: row-one-destination
    level: should
    topic: behavior
    statement: >-
      A list row that leads somewhere has one Link, on the name of its item. Other actions in the
      row are separate controls.
  - id: rows-share-structure
    level: should
    topic: content
    statement: Rows in one list show the same facts in the same order.
  - id: real-list
    level: must
    topic: accessibility
    statement: List rows are exposed as items of one list, so their number is announced.
  - id: label-tied-to-value
    level: must
    topic: accessibility
    statement: >-
      In a key-value list and a key number, each label is associated with its value, so assistive
      technology reads them together.
  - id: missing-value
    level: should
    topic: content
    statement: A value that is missing says so in words. It is not blank or a dash.
    examples:
      do:
        - Not scheduled
      avoid:
        - "-"
  - id: empty-says-next
    level: must
    topic: content
    statement: >-
      An empty state is in the place of the missing content. It says what is empty, then why or
      what to do next.
    examples:
      do:
        - No open issues. Issues found while testing this release appear here.
      avoid:
        - No data
  - id: empty-one-action
    level: should
    topic: content
    statement: An empty state offers at most one action, the one that fills or widens the view.
  - id: empty-is-not-error
    level: must
    topic: content
    statement: >-
      Content that failed to load is shown as an error with Alert, not as an empty state.
    references:
      - component.alert
---

These are layouts for product code, not components. Each one is text and existing components, set in
semantic type and color, with spacing primitives between them.

## Choose a layout

| Need | Use |
| --- | --- |
| Say which page this is and act on all of it | A [page header](#page-header) |
| Give the state of the page's subject at a glance | [Key numbers](#key-number) |
| Read and open items one at a time | [List rows](#list-row) |
| Compare many items by the same few facts | Table (`component.table`) |
| Browse items that each need a summary or an image | Card (`component.card`) |
| List the facts about one subject | A [key-value list](#key-value-list) |
| Explain why a list or a page has nothing in it | An [empty state](#empty-state) |

## Page header

Put the parts in this order: an optional breadcrumb, the title, an optional Badge with the status,
and the actions. The actions go at the end of the title's line. When they do not fit, they wrap
below it.

## Key number

Put the label first, then the value, then the context. Set the label in
`semantic.typography.label.md`, the value in `semantic.typography.heading.lg`, and the context in
`semantic.typography.body.sm`. The total is in `semantic.typography.body.md` beside the value. Label,
total, and context use `semantic.color.foreground.muted`.

A box around each number is optional. If you draw one, use `semantic.color.background.surface` with a
`semantic.color.border.subtle` edge. A key number has no heading, so it is not a Card. To lead to
more detail, put a Link in the context.

## List row

Start with the item's name, with one line of supporting text under it. A Badge, a date, or a quiet
action goes at the end of the row. Separate rows with a `semantic.color.border.subtle` line.

## Key-value list

Labels are in one column and values in the next, both in `semantic.typography.body.md`. Labels use
`semantic.color.foreground.muted`. On a narrow screen, each value moves below its label.

## Empty state

Use a short heading at the level the content would have, one sentence, and one action if there is
one to take. An empty state can mean that nothing exists yet, that a filter matches nothing, or that
the work is done. Say which.

## Avoid

- A value set larger than the page title
- Four boxes that hold numbers nobody acts on
- A whole row that is a click target and also holds buttons
- A key-value list used for several items, which is a table
- An illustration in place of the sentence in an empty state
