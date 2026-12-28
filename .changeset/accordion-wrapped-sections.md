---
"@taproot-ds/web-components": patch
---

Accordion logs a console warning when it has children but none is a section, such as when its sections are wrapped in another element. It showed nothing without saying why.
