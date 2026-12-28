# Consumers

Who uses Taproot, which versions they pin, and what they want next. Inspections score adoption
and feedback (Stations 1 and 8) from this page, and the component backlog is ranked from it. Update
it when a product starts or stops using a package.

Last checked: 2026-12-28.

## Products

Every product that uses Taproot belongs to its maintainer, Steve Greco. One of them, a release
review app, pins published packages. No other team uses Taproot: the npm download counts are release
and tooling activity.

| Product | Packages | Version | Wants next |
| --- | --- | --- | --- |
| Release review app | `@taproot-ds/tokens`, `@taproot-ds/web-components` | 0.5.0, 0.4.0 | Table, navigation, a selected color |
| The maintainer's other projects | `@taproot-ds/tokens`, `@taproot-ds/web-components`, `@taproot-ds/spec` | Latest | Decided by the maintainer, in the issue tracker |

## Inside this repository

These apps use the packages from the workspace, so they always run the current source.

| App | Packages |
| --- | --- |
| `apps/documentation` | spec, tokens, web-components |
| `apps/mcp` | spec, tokens, web-components |
| `apps/storybook` | tokens, web-components |
| `apps/cli-explorer` | tokens |
| `apps/videos` | tokens, web-components |

## What this means

- Every `feedback` issue is the maintainer's own. No outside requests are waiting.
- The order of new components follows what the maintainer's products need, then how often other
  design systems ship them.
- When another product or team starts using a package, add a row and ask what it wants next.

## Component backlog

Missing components, in the order they will be specified. The order follows what the maintainer's
products need, then how many reference systems ship each one (the 2026-11-04 inspection checked five). Ranked 2026-11-19, for issue #313. Navigation and Breadcrumb moved up on 2026-12-28,
for the release review app.

| Rank | Component | Why here |
| --- | --- | --- |
| 1 | Table | All five reference systems ship one. Nothing in Taproot shows rows of records to compare. |
| 2 | Navigation | The release review app needs it next. Until then, product layout composed from Link covers it. |
| 3 | Breadcrumb | Small, and goes with Navigation. Link covers each step until a site has deep hierarchies. |
| 4 | Menu | Four of five ship one. Overflow and per-item actions have no home: Select stores a value and Tooltip only names a control. |
| 5 | Toast | Four of five ship one. Alert covers status in the flow of the page, not a brief message after an action. |
| 6 | Pagination | Four of five ship one. It matters once Table exists. |
| 7 | Popover | Four of five ship one. Menu and Combobox open the same kind of overlay, so it may come out of their work. |
| 8 | Combobox | Select cannot filter a long list or take free text. |
| 9 | Date picker | Text field with a date hint covers it for now. Large, and needs Popover. |
| 10 | Empty state and skeleton | Composed from text, Button, and tokens for now. |

Button's loading state is a change to an existing component, not a new one, and is tracked apart
from this list.
