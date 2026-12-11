# firehorse-js

## 1.0.0-beta.5

### Patch Changes

- Updated dependencies
  - firehorse@1.0.0-beta.5

## 1.0.0-beta.4

### Minor Changes

- 09a7903: Breaking (beta): `firehorse` drops the `firehorse/src/*` import and the `.js` twin of every module import (`firehorse/fold.js` is now only `firehorse/fold`; `firehorse/firehorse.js` is `firehorse/js`). The package's `main` and `types` fields are gone, because `import "firehorse"` has always meant the CSS. The npm package no longer swaps in raw source files in a development build. New: `firehorse/metrics` and `firehorse-js/metrics` (metric tiles), types for every JavaScript module, and `public-api.json`, the list of every name Firehorse promises to keep (see PUBLIC-API.md). Every module that sets itself up on load is now marked as having side effects, so a bundler keeps `import "firehorse-js/datatable"`.

### Patch Changes

- Updated dependencies [09a7903]
  - firehorse@1.0.0-beta.4
