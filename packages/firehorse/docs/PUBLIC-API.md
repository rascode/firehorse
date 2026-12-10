# Firehorse public API

[`data/public-api.json`](../data/public-api.json) lists everything you can rely on in Firehorse. Anything not on the list is internal: it can change or disappear in any release, without notice.

## What the list covers

| List | Example | What you can rely on |
| --- | --- | --- |
| `entryPoints` | `firehorse/min.css`, `firehorse/fold` | The import name resolves, and the file does the same job |
| `classes` | `fh-card`, `fh-card__title` | The class keeps its name and its role in the markup on the component's page |
| `customProperties` | `--fh-color-accent` | The token keeps its name and its kind of value (a color stays a color) |
| `dataAttributes` | `data-fh-scheme`, `data-tone` | The attribute keeps its name and the values its component page documents |
| `ids` | `CHP`, `CHP-1`, `CHP-1.3` | The ID keeps meaning the same component, group or variant. A retired ID is never reused (`data/index-ledger.json`) |

The list is built from the public build, so it holds only what ships on npm. Firehorse Pro parts and unreleased parts are not on it.

## How a listed name may change

- **Adding** to any list is a minor release (1.1.0).
- **Removing or renaming** anything on the list is a major release (2.0.0). The old name first stays working for at least one minor release, and that release's notes name the replacement.
- **Fixing a bug** that makes a name do what its component page says is a patch release (1.0.1), even when your page relied on the bug.
- **Before 1.0.0**, a beta can still remove or rename a listed name. Its release notes name every removal and its replacement.

## For contributors

`npm test` fails when `data/public-api.json` does not match the build, and prints every name added or removed. Run `node tools/public-api.mjs` after the build, then commit the file with your change. A removal in that diff needs a major version, or a note in the beta's release notes.
