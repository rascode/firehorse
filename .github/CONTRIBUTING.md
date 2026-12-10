# Contributing to Firehorse

1. `npm install`, then `npm test` (lint → build → contrast verify). It must pass.
2. Put new CSS in the right layer and file (`src/components/*`, `src/patterns/*`).
3. Read semantic tokens only. Add a primitive only in `src/tokens/primitives.css`, and a role only in `src/tokens/semantic.css` as a `light-dark()` pair.
4. Respond to containers, not the viewport. `@media` is for `prefers-*`, `pointer`, `forced-colors` and `print`.
5. Prefix classes with `fh-`. Private custom properties start with `--_`; public knobs are `--fh-<component>-<prop>` and must have a fallback.
6. Add a live demo to its category page under `apps/site/src/pages/` with `data-demo` on its stage and its Index ID (`data-fh-id`), then run `node tools/gen-index.mjs` and `node tools/agent-docs.mjs`. In a category listed in `SPECIMEN_CATEGORIES` (`scripts/specimen.mjs`) the family's specimen page (`/stacks/actions/button/`) is generated from the Index: check it there. Keep `site-*` helpers out of a variant's own markup; `scripts/lint-site.mjs` fails on any inside a specimen stage.
7. Run `npx changeset` from the repo root. Pick the packages your change touches, pick patch, minor or major (see [PUBLIC-API.md](../packages/firehorse/docs/PUBLIC-API.md)), and write one or two sentences for people who use Firehorse. Commit the file it writes in `.changeset/`.
8. If `npm test` says `public-api.json` is not current, run `node tools/public-api.mjs` and commit it. A name removed from that file is a breaking change.

## Releases

All seven packages share one version. To release:

1. `npm run version` from the repo root: Changesets turns the notes in `.changeset/` into each package's changelog and moves every package to the next version (betas stay betas while `.changeset/pre.json` exists).
2. `npm run build -w firehorse`, then `node packages/firehorse/tools/cdn-link.mjs`, so the README's CDN link names the new version and its integrity hash.
3. Write `packages/firehorse/docs/release-notes/v<version>.md` for people who use Firehorse, then merge.
4. Push the tag `v<version>`. The release job publishes all seven packages with provenance: betas under `next`, stable versions under `latest`.

A pull request to this repository is welcome: this repository is Firehorse's home, so nothing overwrites it.

