# firehorse-js

The optional behavior for [Firehorse](https://firehorse.design), the agent-first CSS design system. Firehorse works without JavaScript: a page that only loads the CSS gets every component. Add a module from this package when a page needs more than CSS can do, such as a sortable data table or a money field that formats as you type.

Plain ES modules with TypeScript types. No dependencies.

```sh
npm i firehorse firehorse-js
```

```js
import "firehorse";             // the CSS
import "firehorse-js";          // the enhancer: docks, carousels, scroll spy, field hints, command menu
import "firehorse-js/fold";     // one module: long text folds with a Show all button
```

## Modules

| Import | What the module adds |
| --- | --- |
| `firehorse-js` | The enhancer: dock and carousel fallbacks, tone follow, scroll spy, field accessibility, steppers, card formatting and the command menu |
| `firehorse-js/datatable` | A database-style table from fields and rows: search, filters, sort, grouping, selection, pagination, and grid, gallery and board views |
| `firehorse-js/table-surface` | One table that draws the same data as a grid, list, cards, tree, timeline, gallery, board or matrix, offering only the views the data can fill |
| `firehorse-js/values` | One way to show any value: `resolveValue()` picks the display for a field, `renderValue()` draws it, `textOf()` gives its plain text |
| `firehorse-js/audio` | Players, waveforms, playlists and captions on top of real `<audio>` elements |
| `firehorse-js/sidecar` | Opens the record side panel from any element that names a record |
| `firehorse-js/records` | Opens and closes the detail row of an expandable records table |
| `firehorse-js/money` | Formats a money field as the person types and posts whole cents |
| `firehorse-js/fold` | Folds long text to a few lines with a Show all and Show less button |
| `firehorse-js/tabs-nav` | Keeps the current tab in view in a sideways-scrolling tab row |
| `firehorse-js/account-menu` | Panels inside the account menu |
| `firehorse-js/crumb-menu` | Menus that open from each crumb of a breadcrumb trail |
| `firehorse-js/exploded-view` | Click and keyboard selection for the exploded view |
| `firehorse-js/image-stack` | Opens the image stack toward the side with room, on touch too, and shows each image in a viewer |
| `firehorse-js/activity-log` | The Rendered and Plain text switch for an activity log, with a small, safe Markdown renderer |
| `firehorse-js/image-field` | Upload, paste a URL or pick an icon in the image field |
| `firehorse-js/metrics` | Metric tiles (a figure, its change, a ring or a meter) drawn from a field and its value |

Each module's markup is on its component page at [firehorse.design](https://firehorse.design). A module that changes the page when it loads (the enhancer, the openers and the field modules) is listed under `sideEffects`, so a bundler keeps it; the others are pure and tree-shake.

## Versions

`firehorse-js` ships with `firehorse` from one release and shares its version. Use the same version of both: `firehorse-js@1.0.0-beta.3` with `firehorse@1.0.0-beta.3`.

MIT licensed. Source and issues: [github.com/rascode/firehorse](https://github.com/rascode/firehorse).
