# @taproot-ds/react-components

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
