# How to add a piece

A piece is one family: one spec file, optionally one CSS file. Do these in order. The check refuses anything out of order.

1. **Pick the level.** Setting, Element, Group, Component, Section or Page (`spec/index.json`). A piece sits at the lowest level that fits: a button is an Element, a set of choices with a legend is a Group.
2. **Ask for the code.** Each family has a short `code` (`btn`, `fld`, `cho`). Do not invent one in a branch. Send the code you want to the owner of the spec (PR 23's author) and wait for the reply. This keeps codes unique across branches.
3. **Write the spec file** at `spec/<level>/<id>.json`, copying a neighbor. Required: `id`, `code`, `level`, `name`, `plain`, `agent`, `a11y`, `classes`, `tokens`, `css`.
   - `plain`: what it is, for a person, with one real example.
   - `agent`: exactly how to use it, in the form an agent can copy (the HTML to write, what never to do).
   - `a11y`: one answer for every line listed for your level in `spec/index.json`. "Not applicable" needs a reason.
4. **Write the CSS** at `src/<level>/<id>.css`, inside `@layer fh.<level>`. Rules the check enforces: no hex or rgb colors (use `--fh-color-*`), no px except 1px and 2px lines (use rem or tokens), every `var(--fh-...)` must exist in the spec, every class in `classes` is styled and every `.fh-` class styled is listed, never `outline: none`.
5. **Add the family** to `families.<level>` in `spec/index.json`.
6. **Add it to the specimen** (`specimen/<level>.html`) so the browser check sees it.
7. **Run** `npm run generate`, then `npm run check` and `npm test`. All three must pass. The browser check covers names, labels, 24px targets, text and edge contrast, focus rings and reduced motion in dark and light.
8. **Look at it** beside the canvas board it comes from, in both themes.

Shared files (`spec/index.json`, `tools/`, `spec/setting/`) belong to the spec owner. If your piece needs a new color, size or code, ask for it; do not edit those files on a side branch.

## Pulling a piece back from the old library

Copy the file from `packages/firehorse` (old code, main at commit 96d9545), then do steps 3 to 8. A piece comes across only if the canvas or a live consumer uses it.
