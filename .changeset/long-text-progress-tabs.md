---
"@taproot-ds/web-components": patch
"@taproot-ds/spec": patch
---

Progress bar's label wraps a long string with no spaces instead of running past the edge. A tab is never wider than its tab row: a label longer than the whole row wraps inside its tab. Shorter labels stay on one line, and a row of tabs that does not fit still scrolls sideways.
