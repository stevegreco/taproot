---
id: example.navigation.release
type: example
title: Release navigation
summary: A release page with a sidebar, a breadcrumb, and a row of page links, each with one current item, plus web markup and styles.
tags:
  - navigation
  - sidebar
  - breadcrumb
  - page-links
links:
  example-of:
    - pattern.navigation
  related:
    - component.link
    - component.icon
assets:
  - id: wide
    path: assets/navigation-release-wide.png
    mediaType: image/png
    width: 1280
    height: 300
    alt: Release page with a sidebar on the left where Releases is current, a breadcrumb ending in Release 2.4 above the title, and a row of page links under it where Overview is current.
  - id: narrow
    path: assets/navigation-release-narrow.png
    mediaType: image/png
    width: 375
    height: 360
    alt: The same page on a narrow screen. The sidebar items wrap above the content, and every label is still visible.
annotations:
  - id: sidebar-current
    label: Current section
    description: Releases contains the page being shown, so it is current in the sidebar. It has the selected fill, the selected text color, and heavier text.
    references:
      - pattern.navigation#one-current
      - pattern.navigation#current-second-cue
  - id: count
    label: Count with a meaning
    description: The sidebar shows 4 beside Review queue, and the link's name is "Review queue 4 waiting".
    references:
      - pattern.navigation#count-has-meaning
  - id: trail
    label: Breadcrumb
    description: The trail runs from the top level to this page, which is the last step and the current link.
    references:
      - pattern.navigation#breadcrumb-ends-here
  - id: page-links
    label: Row of page links
    description: Each link opens a page with its own address. A bar joins the fill and the heavier text to mark the current one.
    references:
      - pattern.navigation#links-change-page
---

This is the overview page of one release. It has three sets of links, and each is a landmark with
its own name: Main, Breadcrumb, and Release 2.4.

![Release navigation on a wide screen](assets/navigation-release-wide.png)

![Release navigation on a narrow screen](assets/navigation-release-narrow.png)

## Web markup

The padding, fill, and type sit on an element inside each `ds-link`. That makes the whole item the
link's target and leaves Link's own styles alone. Keep that element `inline-flex`. Inside a Link,
Chromium draws no focus ring around a block.

```html
<div class="shell">
  <nav class="sidebar" aria-label="Main">
    <ul>
      <li>
        <ds-link variant="standalone" href="/">
          <span class="nav-item">
            <ds-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 11l8-7 8 7v9H4z"/></svg></ds-icon>
            <span>Overview</span>
          </span>
        </ds-link>
      </li>
      <li>
        <ds-link variant="standalone" href="/releases" aria-current="true">
          <span class="nav-item">
            <ds-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/></svg></ds-icon>
            <span>Releases</span>
          </span>
        </ds-link>
      </li>
      <li>
        <ds-link variant="standalone" href="/review">
          <span class="nav-item">
            <ds-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12l5 5L20 6"/></svg></ds-icon>
            <span>Review queue</span>
            <span class="nav-count">4 <span class="visually-hidden">waiting</span></span>
          </span>
        </ds-link>
      </li>
    </ul>
  </nav>

  <main>
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li><ds-link href="/">Home</ds-link></li>
        <li><ds-link href="/releases">Releases</ds-link></li>
        <li>
          <ds-link variant="standalone" href="/releases/2.4" aria-current="page">
            <span class="crumb-current">Release 2.4</span>
          </ds-link>
        </li>
      </ol>
    </nav>

    <h1>Release 2.4</h1>

    <nav class="page-links" aria-label="Release 2.4">
      <ul>
        <li>
          <ds-link variant="standalone" href="/releases/2.4" aria-current="page">
            <span class="nav-item">Overview</span>
          </ds-link>
        </li>
        <li>
          <ds-link variant="standalone" href="/releases/2.4/checks">
            <span class="nav-item">Checks</span>
          </ds-link>
        </li>
        <li>
          <ds-link variant="standalone" href="/releases/2.4/activity">
            <span class="nav-item">Activity</span>
          </ds-link>
        </li>
      </ul>
    </nav>

    <p>23 of 30 checks have passed.</p>
  </main>
</div>
```

`aria-current="page"` marks the link to the page being shown. `aria-current="true"` marks a link to
a section that contains it. The sidebar has no link to this page, so its Releases link uses `true`.
The breadcrumb and the row of page links both lead here, so they use `page`.

## Web styles

These use the token stylesheet and the base stylesheet (`guideline.page-setup`).

```css
.shell {
  display: grid;
  grid-template-columns: 15rem minmax(0, 1fr);
  min-block-size: 100dvh;
}

.sidebar,
.shell main {
  padding: var(--ds-primitives-space-6);
}

.sidebar {
  border-inline-end: var(--ds-semantic-border-width) solid var(--ds-semantic-color-border-subtle);
}

.shell h1 {
  margin-block: var(--ds-primitives-space-2) var(--ds-primitives-space-4);
}

.shell ul,
.breadcrumb ol {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-primitives-space-1);
  margin: 0;
  padding: 0;
  list-style: none;
}

.sidebar ul {
  flex-direction: column;
}

/* The item: used by the sidebar and the row of page links. */
.shell li:has(.nav-item) ds-link {
  display: block;
}

.nav-item {
  display: inline-flex;
  box-sizing: border-box;
  inline-size: 100%;
  align-items: center;
  gap: var(--ds-primitives-space-2);
  padding: var(--ds-primitives-space-2) var(--ds-primitives-space-3);
  border-radius: var(--ds-semantic-radius-control);
  color: var(--ds-semantic-color-foreground-default);
  font-family: var(--ds-semantic-typography-body-md-font-family);
  font-size: var(--ds-semantic-typography-body-md-font-size);
  font-weight: var(--ds-semantic-typography-body-md-font-weight);
  line-height: var(--ds-semantic-typography-body-md-line-height);
  letter-spacing: var(--ds-semantic-typography-body-md-letter-spacing);
}

.nav-count {
  margin-inline-start: auto;
}

@media (hover: hover) and (pointer: fine) {
  .nav-item:hover {
    background-color: var(--ds-semantic-color-background-action-tertiary-hover);
  }
}

[aria-current] > .nav-item {
  background-color: var(--ds-semantic-color-background-selected);
  color: var(--ds-semantic-color-foreground-selected);
  font-family: var(--ds-semantic-typography-title-font-family);
  font-size: var(--ds-semantic-typography-title-font-size);
  font-weight: var(--ds-semantic-typography-title-font-weight);
  line-height: var(--ds-semantic-typography-title-line-height);
  letter-spacing: var(--ds-semantic-typography-title-letter-spacing);
}

.breadcrumb {
  font-size: var(--ds-semantic-typography-body-sm-font-size);
  line-height: var(--ds-semantic-typography-body-sm-line-height);
}

.breadcrumb li {
  display: flex;
  gap: var(--ds-primitives-space-1);
}

.breadcrumb li + li::before {
  color: var(--ds-semantic-color-foreground-muted);
  content: "/" / "";
}

.crumb-current {
  font-weight: var(--ds-semantic-typography-title-font-weight);
}

.page-links ul {
  border-block-end: var(--ds-semantic-border-width) solid var(--ds-semantic-color-border-subtle);
}

.page-links .nav-item {
  border-block-end: var(--ds-semantic-indicator-width) solid transparent;
  border-end-start-radius: 0;
  border-end-end-radius: 0;
}

.page-links [aria-current] > .nav-item {
  border-block-end-color: var(--ds-semantic-color-foreground-selected);
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (width < 48rem) {
  .shell {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto 1fr;
  }

  .sidebar,
  .shell main {
    padding: var(--ds-primitives-space-4);
  }

  .sidebar {
    border-inline-end: none;
    border-block-end: var(--ds-semantic-border-width) solid var(--ds-semantic-color-border-subtle);
  }

  .sidebar ul {
    flex-direction: row;
  }
}

@media (forced-colors: active) {
  [aria-current] > .nav-item {
    forced-color-adjust: none;
    background-color: Highlight;
    color: HighlightText;
  }

  /* Forced colors paint a transparent border. */
  .page-links .nav-item {
    border-block-end-color: Canvas;
  }

  .page-links [aria-current] > .nav-item {
    border-block-end-color: Highlight;
  }
}
```
