---
"@taproot-ds/web-components": patch
"@taproot-ds/tokens": patch
"@taproot-ds/spec": patch
---

Motion and press feedback. Button shrinks slightly while pressed. Switch slides its thumb between the ends of the track. Dialog fades and grows in on opening and closes at once. Progress bar moves its fill with a transform instead of resizing it. Under reduced motion, Button does not shrink, Switch and Progress bar move at once, and Dialog only fades. Hover styles apply only where a pointer can hover, so a tap on a touch screen no longer leaves a control looking hovered. The `primitives.ease.out` token is now a stronger ease-out, `cubic-bezier(0.23, 1, 0.32, 1)`, and `primitives.duration.slow` is 280ms instead of 360ms.
