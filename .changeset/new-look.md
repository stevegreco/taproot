---
"@taproot-ds/tokens": minor
---

A cleaner default look, in every palette:

- Headings use Source Sans 3 at semibold weight instead of Lora. `--ds-primitives-font-display` is still Lora, for a logotype or editorial text, and nothing else needs that font now.
- New `background.selected` and `foreground.selected` colors mark the selected item in navigation, lists, and rows. They look different from every status color. Use them instead of `background.brand.muted`.
- In the dark theme, primary actions have a light fill with dark text, so the button is easy to see. Hover and pressed get lighter. The solid brand fill changes the same way, so the bar of a Progress bar stands out from its track.
- Corners are tighter: `radius.control` is 8px (was 10px) and `radius.surface` is 12px (was 14px).
