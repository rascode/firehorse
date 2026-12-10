# Import one area at a time

`firehorse` holds everything in one sheet. To load less, import only the areas you use. Load `tokens.css` first, because every other area reads the token variables:

```css
@import "firehorse/tokens.css";
@import "firehorse/base.css";
@import "firehorse/layout.css";
@import "firehorse/components/forms.css";
```

| File | What the file holds | Needs `tokens.css` |
| --- | --- | --- |
| `tokens.css` | Every token: colors, space, type, size, motion and the theme switches | |
| `colors.css` | Only the color tokens, for a palette without the rest | |
| `reset.css` | Only the reset, which clears browser defaults (margins, box sizing, form fonts) | |
| `base.css` | The reset, page defaults and text styles | ✓ |
| `typography.css` | Only the text styles (headings, prose, lists) | ✓ |
| `layout.css` | Grids, columns and the page frame | ✓ |
| `grid.css` | Only the two grids: `fh-grid` (auto-fit cards) and `fh-cols` (12 or 16 columns) | ✓ |
| `components.css` | Every public component | ✓ |
| `components/<group>.css` | One group of components: `actions`, `commerce`, `content`, `data`, `feedback`, `forms`, `media`, `navigation`, `overlays`, `people`, `sections` | ✓ |
| `patterns.css` | Page sections such as the hero and the call-to-action band | ✓ |
| `utilities.css` | Tone, motion and helper classes | ✓ |

Each file declares the same nine cascade layers as `firehorse.css`, so the files can load in any order and still stack the same way. Tokens, base, layout, components, patterns and utilities together render the same as `firehorse.css`. Components in different groups sometimes share parts (a form field inside a dialog, for example), so load every group a page uses. The files are not minified; your bundler minifies them.
