---
id: pattern.navigation
type: pattern
title: Navigation
summary: Build a sidebar, a breadcrumb, or a row of page links from Link, with one current item that is easy to see and announced.
tags:
  - navigation
  - sidebar
  - breadcrumb
  - page-links
  - current-page
  - menu
links:
  related:
    - component.link
    - component.tabs
    - component.icon
    - guideline.page-setup
rules:
  - id: links-change-page
    level: must
    topic: behavior
    statement: >-
      Every destination is a Link, so the address, history, and back button work. A row of links
      never takes the role or the arrow keys of Tabs.
    references:
      - component.link#platform-navigation
  - id: one-current
    level: must
    topic: accessibility
    statement: >-
      At most one link in each set is current, and it is exposed as current. It leads to the page
      being shown or, when that page is not in the set, to the closest section that contains it.
    references:
      - component.link#current-exposed
  - id: current-colors
    level: should
    topic: behavior
    statement: >-
      In a sidebar or a row of page links, the current item has a
      `semantic.color.background.selected` fill with its text and icon in
      `semantic.color.foreground.selected`. No other item has a fill at rest.
  - id: current-second-cue
    level: must
    topic: accessibility
    statement: >-
      The current item differs from the others by more than color, such as heavier text or a bar.
      The difference stays visible under forced colors.
  - id: named-landmark
    level: must
    topic: accessibility
    statement: >-
      Each set of links is its own navigation landmark. When a page has more than one, each has a
      different name that says what the set covers, without the word navigation.
    examples:
      do:
        - Main
        - Breadcrumb
        - Release 2.4
      avoid:
        - Main navigation
  - id: links-in-list
    level: should
    topic: accessibility
    statement: The links are in a list, so their number is announced. A breadcrumb's list is ordered.
  - id: count-has-meaning
    level: must
    topic: accessibility
    statement: >-
      A count beside a label is part of the link's name, with a word that says what it counts.
    applicability: An item shows a count.
    examples:
      do:
        - Review queue, 4 waiting
      avoid:
        - Review queue 4
  - id: breadcrumb-ends-here
    level: should
    topic: content
    statement: >-
      A breadcrumb starts at the top level, has one link for each level, and ends with the page
      being shown as its current link.
    applicability: The set is a breadcrumb.
  - id: stable-order
    level: should
    topic: behavior
    statement: >-
      A sidebar or a row of page links has the same items in the same order on every page that
      shows it.
  - id: narrow-keeps-links
    level: must
    topic: behavior
    statement: >-
      On a narrow screen, every link stays reachable with its label. Links wrap onto more lines and
      do not run off the side.
---

Navigation is a set of links to pages. Link owns each destination and tells assistive technology
which one is current. The product draws the layout and the current style around it.

## Choose one

| Need | Use |
| --- | --- |
| Move between the main sections of an app | A [sidebar](#sidebar) |
| See where a page sits, and go back up | A [breadcrumb](#breadcrumb) |
| Move between a few pages about one subject | A [row of page links](#row-of-page-links) |
| Switch views in place, at the same address | Tabs (`component.tabs`) |

A page can use all three. Skip the breadcrumb when pages are only one level deep, because the
sidebar already shows where the person is.

## Sidebar

Each item is a standalone Link holding an optional icon, a label, and an optional count. The whole
row is the target, so put the padding and the fill inside the link. Use icons on every item or on
none. They repeat the label, so they have no name of their own.

Set items in the `semantic.typography.body.md` recipe and the current one in
`semantic.typography.title`. Both have the same size and line height, so only the weight changes.

## Breadcrumb

Place the breadcrumb above the page title. Set it in `semantic.typography.body.sm`, with a
decorative separator between steps. The last step is the current page. Its position and heavier text
mark it, so it needs no fill.

## Row of page links

Use a row for a few pages about one subject, such as a release's Overview, Checks, and Activity. The
row can look like Tabs, with a line under it and a bar on the current item. It still changes the
address, and each link is its own keyboard stop.

## On a narrow screen

Move the sidebar above the content and let its items wrap. A row of page links wraps too. Do not
hide the labels to save room. A sidebar with too many items to stack needs fewer top-level items
first.

## Avoid

- Tabs whose panels are separate pages
- A menu or an accordion used as site navigation
- Two current items in one set, such as a section and the page inside it
- The selected colors used for hover, for status, or as decoration
- A breadcrumb that shows the pages the person visited instead of the page's place
