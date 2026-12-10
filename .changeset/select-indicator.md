---
"@taproot-ds/web-components": patch
"@taproot-ds/react-components": patch
"@taproot-ds/spec": patch
---

Select draws its own arrow, inset by the control's padding. Before, the browser drew it, and Chrome placed it against the border. A disabled Select also shows its disabled colors at full strength, without the fade Chrome adds. The spec adds the `indicator` part, and the web component exposes it as `part="indicator"`.
