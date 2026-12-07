# design-sync notes

- [GENERAL] Target (2026-12-07): the system lives in the Claude Design System artifact named by
  `artifactSlug` in `config.json`. The standalone Claude Design project (`movedFrom.projectId`) moved
  to Claude on 2026-11-18 and is read-only, so `/design-sync` uploads to it are refused. Sync with
  Claude's artifact tools instead: build the bundle and previews here as before, then publish the
  changed `project/` files to the artifact (patch mode, index `project/design-system.json` last). The
  artifact is public, so every publish must pass `shared_live: "public"` and its title.
- [GENERAL] Taproot ships web components (`<ds-*>` custom elements, lit stories in `apps/storybook`), but Claude Design renders React. Decision (2026-11-18, user): sync `@taproot-ds/web-components` through thin React wrappers that render each `<ds-*>` element; the real web-components bundle registers the elements. The React package (`packages/react`) was not synced at first: only 8 components, private then.
- [GENERAL] The wrapper package is `.design-sync/react-wrappers/`: `generate.mjs` (committed) reads `packages/components/dist/custom-elements.json` and writes `dist/index.js`, `dist/index.d.ts` and `dist/taproot.css` (Google Fonts @import + tokens.css + base.css). Re-run it after every web-components build (`cfg.buildCmd` does both). New elements, attributes and events show up with no edits.
- [GENERAL] Generated story previews fail: the stories return lit templates, and React can't render them ("Objects are not valid as a React child ... _$litType$"). Fix: every component gets an owned `.design-sync/previews/<Name>.tsx` written in JSX with the wrappers, one export per story, using the same names. These also become the usage examples in `<Name>.prompt.md`.
- [GENERAL] Converter `--node-modules .ds-sync/node_modules` (react@19.3.1 + react-dom + @types/react installed there to match `packages/react`). `.design-sync/react-wrappers/node_modules` is a gitignored symlink to it, so the .d.ts step finds @types/react; recreate it on a fresh clone: `ln -sfn ../../.ds-sync/node_modules .design-sync/react-wrappers/node_modules`.
- [GENERAL] Playwright pinned to 1.62.1 in `.ds-sync` to match the cached chromium-1234 (the repo's own playwright-core version).
- Story titles `Progressbar`, `Radiogroup`, `Textarea`, `Textfield` need `cfg.titleMap`; the token pages (`Primitives`, `Semantic`) are mapped to null.
- Compare framing: the preview capture shows a white band above the warm page background, where Storybook fills its canvas. This is framing, not a mismatch.
- Dialog: the Storybook reference capture crops to the body height, so open-modal stories show only the dimmed backdrop. Judge the preview's modal on its own. Card is `cardMode: single`, `primaryStory: Open`.
- Page text outside components: Storybook doesn't load `@taproot-ds/tokens/base`, so loose text there is Times. Previews load it via `styles.css`, so it's Source Sans. Expected.
- Known render warns: `[RENDER_THIN]` on Checkbox, ProgressBar, Slider, Switch, TextArea, TextField and Tooltip. Their text and painting live in shadow DOM, which the check doesn't measure. The screenshots render correctly.
- [GENERAL] Trial (2026-11-19, user): `@taproot-ds/react-components` is published now, and Select and Tabs (with TabsSection) come from it instead of web component wrappers, to compare the two in Claude Design. `fromReact` in `react-wrappers/generate.mjs` lists them; the generator re-exports them and their prop types, and appends `packages/react/dist/style.css` to `taproot.css`. `buildCmd` builds the React package too. Owned previews `Select.tsx` and `Tabs.tsx` use the React API. Not yet compared to Storybook: the project moved to Claude before this could sync.
- Button stays a web component wrapper: the React `Button` has no `slot` prop, and the Alert, Card, Dialog, Divider, Icon and Tooltip previews put Button in a named slot. Swapping it would break those.

## Re-sync risks

- Owned previews mirror the lit stories by hand. When a story file changes (`[STORY_CHANGED]`), update the matching `.design-sync/previews/<Name>.tsx`. New stories need a new export.
- New web components appear in the wrappers automatically (from the manifest), but they ship with no preview until someone writes their `.tsx`. Story titles with spaces (e.g. "Progress bar") need a `titleMap` entry.
- The wrapper's runtime contract: attributes always render, writable fields are also assigned as properties after render, and events attach through `addEventListener`. If an element changes how it reads attributes vs properties (e.g. Dialog's `dismissible="false"`), check the wrapper still drives it.
- Fonts load at runtime from Google Fonts (`[FONT_REMOTE]`). Nothing ships in `fonts/`, so designs depend on network access to fonts.googleapis.com.
- `.prompt.md` files are generated from the wrapper `.d.ts` plus the previews. The web-specific `packages/components/implementation/*.md` files are not used (they describe HTML attributes, not React props).
- The Storybook capture cap is 6 stories. Button's 7th (`AllVariants`) was never compared one-to-one.
- The Select and Tabs previews have never been graded. The first sync after this change must recapture and grade both against Storybook (the web versions are the reference). React Select is a native select like the web one; React Tabs is built on React Aria, so check tab styling and the RTL story.
- Toolchain: react/react-dom 19.3.1 and playwright 1.62.1 in `.ds-sync`, plus the chromium-1234 cache.
- After the first upload (2026-11-18), the repo formatter rewrote `previews/Button.tsx` and `react-wrappers/generate.mjs`. The first re-sync will recapture and regrade the components those touch, even though nothing renders differently.

## Sync log

- 2026-12-07, `main@e740cb8` (from `4c11c14`): no changes to tokens, component source, stories,
  patterns or guidelines, so the bundle and previews were not rebuilt. New since the last sync: draft
  spec records `component.menu` and `component.table` (no implementation). The live README's
  "Designing with Taproot" list now says both are drafts and not on `window.Taproot`, so Claude proposes
  them instead of drawing look-alikes. `tokens.json` `meta.ref` and `meta.synced` updated. Edits were
  made in place on the live artifact (README, tokens.json meta, index `lastChange`). When Menu or Table
  ships, remove that README bullet, add the wrapper preview, and rebuild.
- The live README has drifted from `conventions.md` (file paths such as `tokens.css` and
  `components/bundle.css`, plus a "Designing with Taproot" section). Treat the live README as current;
  bring `conventions.md` in line before the next full regeneration, or it will undo those edits.
