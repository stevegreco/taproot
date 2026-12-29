# @taproot-ds/react-components

## 0.3.0

### Minor Changes

- d6c72fd: Table fits more columns. Mark a column of IDs, codes, or dates as short (`data-short` on its `th`, or `short` in React) and it can be as narrow as its longest value, instead of at least 8rem. Set `stack-width` (`stackWidth` in React) to choose the width, in rem, at which a table with the `stack` layout stacks. It defaults to 40, as before.

### Patch Changes

- Updated dependencies [39c4496]
  - @taproot-ds/tokens@0.6.1

## 0.2.0

### Minor Changes

- f9a2a0b: Button takes a `name` and `value`, so a form with several submit buttons, such as Approve and Reject, can tell which one was pressed. Only the pressed button's pair is in the submitted data (`component.button#pressed-button-in-data`).
- 442fe31: Add Field row, which places a few short fields and their button side by side. The controls stay lined up when a label wraps or a field shows a hint or an error, and fields that do not fit wrap to the next line. The form field pattern now says that controls in a row line up (`pattern.form-field#align-row-controls`).
- a1154ee: Add Meter, which shows an amount within a known range, such as 23 of 30 tests passed, with a visible label and value text. Progress bar and Slider now point to it for measurements.
- 496d162: Add Text field, a single line of text with a label, hint, and error. It lines up with Select inside Field row. `onInput` runs on every edit and `onChange` when the value is committed.
- 07a1ae3: Add a small `size` to Select, Text field, and Text area for dense views, such as filters above a table. A small Select or Text field is as tall as a small Button, and Field row makes its actions match. Medium stays the default.
- 613c10d: Add Table, which shows records in rows and columns. It has a caption, column headers, optional row headers, numeric columns that line up, and cells that can hold a Badge or a Link. When the columns do not fit, the table scrolls sideways in its own keyboard-reachable region. Set `narrowLayout` to `stack` to show each record as a block with labeled values in a narrow container instead. Sorting, row selection, pagination, sticky headers, and editing are not included.

### Patch Changes

- 785fd9e: The setup guide that `taproot setup` prints now lists the `fjord`, `flint`, and `loam` palettes.
- e363852: The setup guide that `taproot setup` prints now says that without `data-theme` the theme follows the system, and that a product that wants light by default sets `data-theme="light"`.
- a54c2cc: The published package includes its `CHANGELOG.md`.
- Updated dependencies [785fd9e]
- Updated dependencies [483e84b]
- Updated dependencies [a54c2cc]
  - @taproot-ds/tokens@0.6.0

## 0.1.1

### Patch Changes

- 3390558: The setup guide that `taproot setup` prints now covers the experimental color palettes: how to load one, and that token values in the spec are the default palette's.
- Updated dependencies [6838a6d]
  - @taproot-ds/tokens@0.5.0

## 0.1.0

### Minor Changes

- c785f4b: First public release. The React components are published to npm, with the same API mapping files as before, so `taproot get --impl react` describes them.

### Patch Changes

- de9fcf3: Button shrinks slightly while pressed, as the web component does. Under reduced motion it does not shrink.
- 026ed5d: Select draws its own arrow, inset by the control's padding. Before, the browser drew it, and Chrome placed it against the border. A disabled Select also shows its disabled colors at full strength, without the fade Chrome adds. The spec adds the `indicator` part, and the web component exposes it as `part="indicator"`.
- Updated dependencies [bda70d4]
- Updated dependencies [d010113]
  - @taproot-ds/tokens@0.4.0
