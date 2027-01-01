# firehorse-next

The fresh Firehorse library. It is built next to `packages/firehorse`, which stays untouched as the backup until Helm, the Rascode site, Ringz and Pro have each switched over. Then this folder takes the name.

## How it works

- **One spec.** `spec/index.json` names the six levels (Setting, Element, Group, Component, Section, Page). Each family is one file under `spec/<level>/`. Meaning lives there. CSS is generated from it.
- **Two readers for every family.** `plain` says what it is for a person, with an example. `agent` says exactly how to use it, so an agent can read the library and know what to do.
- **Accessibility is a layer.** `spec/index.json` lists what each level must answer (contrast, scalable units, reduced motion, focus, target size at Setting; name, role and keyboard at Element; and so on). A family must say something for every line of its level. The check refuses a family that does not.
- **Published levels.** V1 publishes Setting, Element and Group. The other three arrive in later weekly releases.

```sh
npm run check      # validates the spec, runs 46 contrast checks in dark and light, confirms the CSS is current
npm run generate   # writes src/firehorse.css from the spec
npm test
```

## Ready-made pieces and pages

- **React pieces.** `react/index.tsx` holds one function for each piece, and `react/interactive.tsx` holds the ones a person types into. A piece takes words, numbers and choices from a short list. No piece takes a class or a style, so a page cannot restyle one.
- **A page is only pieces.** `specimen/client-page.tsx` is the first full page: a client's Agent on Board page with no class, no style and no markup of its own. `test/react.test.mjs` holds that rule.
- **Layouts.** `react/layouts.tsx` holds the page layouts. `Overview` shows many things at a glance (`specimen/today-page.tsx`); `Record` shows one thing and everything about it, and turns into fields while a person edits (`specimen/record-page.tsx`). A layout draws the frame, the header, the tabs and the figures, so a page only fills its named parts. `ListPage` shows many of one thing as a table, cards, lanes or a timeline, all from one list of items (`specimen/list-page.tsx`); `Workspace` is a full-height tool with parts, a stage and settings (`specimen/workspace-page.tsx`); `Focus` shows one thing in the middle, such as signing in (`specimen/focus-page.tsx`).
- **Page check.** `node tools/check-pages.mjs <folder> --old=<list.txt>` fails a page that sets a class or a style, draws raw markup, loads its own styles or does not start from a layout. Old pages stand on the list until they move, and the list may only shrink.
- **Client look.** Put `data-fh-view="client"` on the outermost element (or `<AppShell view="client">`) for any page a client sees: no label is in capitals.
- **Rascode look.** Put `data-fh-view="rascode"` with `data-fh-theme="light"` on the outermost element (or `<AppShell theme="light" view="rascode">`, or `view="rascode"` on a layout). Every value is a Firehorse value: the paper ground with white cards, Firehorse grays, and the Firehorse tones unchanged. Long tickets turn Firehorse gray with a near-black lead, and warm sand shows only on the principal picker (`specimen/agents-page.tsx`, `specimen/today-page-rascode.html`). `npm run check` checks every pair of colors in this look too.
- **Fonts.** The page loads Inter and Inter Tight. The library names the fonts and ships no font files.
- **Pictures.** Photos and company marks come from the app. Check each company's rules before you show its mark.

## Pulling a piece back from the old library

Copy its file from the old code (`packages/firehorse`, or the legacy tag once it exists) into this package, then it must pass five checks before it counts:

1. It has a spec entry with `plain` and `agent` text.
2. The canvas or a live consumer uses it.
3. It looks like the canvas.
4. It passes the accessibility check.
5. It has a test.

Nothing unused is carried over. The audit lists what is not (`/mnt/project-files/firehorse/audit/unused-classes.md`).

## Setting values come from the canvas

Colors, sizes, weights, radii and gaps were read from the Helm shell canvas boards (the most-used values), then adjusted only where they fail contrast. Examples: the canvas muted text `#6f6f6c` is too dim as a control edge on dark, so edge is `#7a7a76`; the light amber `#a16207` was 4.47:1 on a card, so it is `#8f5806`.
