---
component: component.link
package: "@taproot-ds/web-components"
tagName: ds-link
defineExport: defineLink
usage: |
  <p>Themes resolve through the <ds-link href="/adr/0003">token tier ADR</ds-link>.</p>
  <ds-link variant="standalone" href="/projects">View all projects</ds-link>
api:
  - { name: href, kind: attribute, parameter: href }
  - { name: variant, kind: attribute, parameter: variant }
  - { name: aria-current, kind: attribute, parameter: current }
  - { name: click, kind: event, event: activate }
---

## Navigation

`ds-link` renders a native anchor, so activation, middle-click, modifier-click, and the browser's
context menu open the destination as any link does. The browser limits `:visited` styling to color,
so Link publishes no visited style.

## Current page

`ds-link` passes `aria-current` to the anchor inside it, so assistive technology announces it on the
link. Use `page` when the link leads to the page being shown, and `true` when it leads to a section
that contains that page. Link adds no style (`component.link#show-current`). Style the navigation
around it. For a full sidebar, breadcrumb, or row of page links, see `pattern.navigation` and its
example. In short:

```html
<nav aria-label="Main">
  <ul>
    <li><ds-link variant="standalone" href="/releases" aria-current="page">Releases</ds-link></li>
    <li><ds-link variant="standalone" href="/review">Review queue</ds-link></li>
  </ul>
</nav>
```

```css
nav li:has([aria-current]) {
  border-inline-start: var(--ds-semantic-indicator-width) solid
    var(--ds-semantic-color-foreground-brand-default);
}
```
