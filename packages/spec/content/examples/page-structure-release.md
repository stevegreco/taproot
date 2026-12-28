---
id: example.page-structure.release
type: example
title: Release overview
summary: A release overview that opens with four key numbers, then shows list rows, a key-value list, and an empty state, with web markup and styles.
tags:
  - page-header
  - key-number
  - list-row
  - key-value
  - empty-state
  - overview
links:
  example-of:
    - pattern.page-structure
  related:
    - component.badge
    - component.button
    - component.link
assets:
  - id: wide
    path: assets/page-structure-release-wide.png
    mediaType: image/png
    width: 1280
    height: 757
    alt: Release overview with a breadcrumb, the title Release 2.4 beside an In review badge, and two buttons. Four key numbers are in one row. Below are a list of checks that need attention, a list of release details, and an empty state for open issues.
  - id: narrow
    path: assets/page-structure-release-narrow.png
    mediaType: image/png
    width: 375
    height: 1278
    alt: The same page on a narrow screen, with the actions under the title, the key numbers in two columns, and every section in one column.
annotations:
  - id: header
    label: Page header
    description: The title is the only level 1 heading. The status is a Badge beside it, and the actions apply to the whole release.
    references:
      - pattern.page-structure#one-title
      - pattern.page-structure#header-actions
  - id: key-numbers
    label: Four key numbers
    description: Each has a label, a value, and a line of context. Checks and approvals also show their total.
    references:
      - pattern.page-structure#number-in-context
      - pattern.page-structure#few-numbers
  - id: rows
    label: List rows
    description: The name of each check is its one link, and every row ends with its status.
    references:
      - pattern.page-structure#row-one-destination
      - pattern.page-structure#rows-share-structure
  - id: details
    label: Key-value list
    description: Each label is tied to its value. The rollback plan is missing, and the value says so.
    references:
      - pattern.page-structure#label-tied-to-value
      - pattern.page-structure#missing-value
  - id: empty
    label: Empty state
    description: It says that there are no open issues and what would appear here.
    references:
      - pattern.page-structure#empty-says-next
---

A person opens this page to decide whether the release can ship. The header says what it is and what
can be done. Four key numbers give its state, and the sections below give the detail.

![Release overview on a wide screen](assets/page-structure-release-wide.png)

![Release overview on a narrow screen](assets/page-structure-release-narrow.png)

## Web markup

A `dl` ties each label to its value, for the key numbers and for the details.

```html
<main class="page">
  <header class="page-header">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li><ds-link href="/releases">Releases</ds-link></li>
        <li>
          <ds-link variant="standalone" href="/releases/2.4" aria-current="page">
            <span class="crumb-current">Release 2.4</span>
          </ds-link>
        </li>
      </ol>
    </nav>
    <div class="title-line">
      <h1>Release 2.4</h1>
      <ds-badge variant="info">In review</ds-badge>
      <div class="page-actions">
        <ds-button variant="secondary">Edit release</ds-button>
        <ds-button>Approve release</ds-button>
      </div>
    </div>
  </header>

  <dl class="key-numbers">
    <div>
      <dt>Checks passed</dt>
      <dd class="value">23 <span class="total">of 30</span></dd>
      <dd class="context">2 failed, 5 are waiting</dd>
    </div>
    <div>
      <dt>Approvals</dt>
      <dd class="value">3 <span class="total">of 4</span></dd>
      <dd class="context">Waiting for Security</dd>
    </div>
    <div>
      <dt>Open issues</dt>
      <dd class="value">0</dd>
      <dd class="context">None reported so far</dd>
    </div>
    <div>
      <dt>Days to launch</dt>
      <dd class="value">6</dd>
      <dd class="context">On schedule for 14 May</dd>
    </div>
  </dl>

  <div class="sections">
    <section>
      <h2>Checks that need attention</h2>
      <ul class="rows">
        <li>
          <div class="row-text">
            <ds-link href="/releases/2.4/checks/contrast">Color contrast</ds-link>
            <p>Two text colors are below 4.5:1</p>
          </div>
          <ds-badge variant="danger">Failed</ds-badge>
        </li>
        <li>
          <div class="row-text">
            <ds-link href="/releases/2.4/checks/size">Package size</ds-link>
            <p>4 KB over the limit</p>
          </div>
          <ds-badge variant="danger">Failed</ds-badge>
        </li>
        <li>
          <div class="row-text">
            <ds-link href="/releases/2.4/checks/browsers">Browser tests</ds-link>
            <p>Needs a test device</p>
          </div>
          <ds-badge variant="warning">Waiting</ds-badge>
        </li>
      </ul>
    </section>

    <section>
      <h2>Details</h2>
      <dl class="details">
        <div>
          <dt>Owner</dt>
          <dd>Avery Morgan</dd>
        </div>
        <div>
          <dt>Branch</dt>
          <dd><code>release/2.4</code></dd>
        </div>
        <div>
          <dt>Launch date</dt>
          <dd>14 May</dd>
        </div>
        <div>
          <dt>Rollback plan</dt>
          <dd>Not written yet</dd>
        </div>
      </dl>
    </section>

    <section>
      <h2>Open issues</h2>
      <div class="empty">
        <h3>No open issues</h3>
        <p>Issues found while testing this release appear here.</p>
        <ds-button variant="secondary">Report an issue</ds-button>
      </div>
    </section>
  </div>
</main>
```

## Web styles

These use the token stylesheet and the base stylesheet (`guideline.page-setup`), which sets the
headings, the body text, and the code. The breadcrumb styles are in `example.navigation.release`.

```css
.page {
  display: grid;
  gap: var(--ds-primitives-space-8);
  max-inline-size: 72rem;
  margin-inline: auto;
  padding: var(--ds-primitives-space-6) var(--ds-primitives-space-4);
}

.page :is(h1, h2, h3, p, ul, dl, dd) {
  margin: 0;
}

.page-header {
  display: grid;
  gap: var(--ds-primitives-space-2);
}

.title-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ds-primitives-space-3);
}

.page-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-primitives-space-2);
  margin-inline-start: auto;
}

/* Key numbers */
.key-numbers {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr));
  gap: var(--ds-primitives-space-3);
}

.key-numbers > div {
  display: grid;
  align-content: start;
  gap: var(--ds-primitives-space-1);
  padding: var(--ds-primitives-space-4);
  border: var(--ds-semantic-border-width) solid var(--ds-semantic-color-border-subtle);
  border-radius: var(--ds-semantic-radius-surface);
  background-color: var(--ds-semantic-color-background-surface);
}

.key-numbers :is(dt, .context, .total),
.row-text p,
.details dt,
.empty p {
  color: var(--ds-semantic-color-foreground-muted);
}

.key-numbers dt {
  font-family: var(--ds-semantic-typography-label-md-font-family);
  font-size: var(--ds-semantic-typography-label-md-font-size);
  font-weight: var(--ds-semantic-typography-label-md-font-weight);
  line-height: var(--ds-semantic-typography-label-md-line-height);
  letter-spacing: var(--ds-semantic-typography-label-md-letter-spacing);
}

.key-numbers .value {
  font-family: var(--ds-semantic-typography-heading-lg-font-family);
  font-size: var(--ds-semantic-typography-heading-lg-font-size);
  font-weight: var(--ds-semantic-typography-heading-lg-font-weight);
  line-height: var(--ds-semantic-typography-heading-lg-line-height);
  letter-spacing: var(--ds-semantic-typography-heading-lg-letter-spacing);
}

.key-numbers .total {
  font-family: var(--ds-semantic-typography-body-md-font-family);
  font-size: var(--ds-semantic-typography-body-md-font-size);
  font-weight: var(--ds-semantic-typography-body-md-font-weight);
  letter-spacing: var(--ds-semantic-typography-body-md-letter-spacing);
}

.key-numbers .context,
.row-text p {
  font-family: var(--ds-semantic-typography-body-sm-font-family);
  font-size: var(--ds-semantic-typography-body-sm-font-size);
  font-weight: var(--ds-semantic-typography-body-sm-font-weight);
  line-height: var(--ds-semantic-typography-body-sm-line-height);
  letter-spacing: var(--ds-semantic-typography-body-sm-letter-spacing);
}

/* Sections: two columns when there is room */
.sections {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(24rem, 100%), 1fr));
  gap: var(--ds-primitives-space-8);
}

.sections > section {
  display: grid;
  align-content: start;
  gap: var(--ds-primitives-space-3);
}

/* List rows */
.rows {
  padding: 0;
  list-style: none;
}

.rows li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-primitives-space-4);
  padding-block: var(--ds-primitives-space-3);
}

.rows li + li {
  border-block-start: var(--ds-semantic-border-width) solid var(--ds-semantic-color-border-subtle);
}

.row-text {
  min-inline-size: 0;
}

/* Key-value list */
.details {
  display: grid;
  gap: var(--ds-primitives-space-3);
  padding-block: var(--ds-primitives-space-3);
}

.details > div {
  display: grid;
  grid-template-columns: 9rem minmax(0, 1fr);
  gap: var(--ds-primitives-space-1) var(--ds-primitives-space-4);
}

.details dd {
  overflow-wrap: anywhere;
}

/* Empty state */
.empty {
  display: grid;
  justify-items: start;
  gap: var(--ds-primitives-space-2);
  padding-block: var(--ds-primitives-space-3);
}

@media (width < 48rem) {
  .page-actions {
    margin-inline-start: 0;
  }

  .details > div {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }
}
```
