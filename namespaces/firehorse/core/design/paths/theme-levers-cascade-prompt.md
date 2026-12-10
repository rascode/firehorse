# Prompt — new thread: Theme levers cascade

Copy everything below the line into a **new** Cursor agent chat (this thread stays on Fireharchy leftovers).

---

You are continuing Firehorse / Rascode platform work in `/Users/rascode/Dev/platforms/rascode`.

## Mission

Make Firehorse **themes** assign Fireharchy **levers** so a theme “sets” at the **page template** root and **cascades down the whole tree** — fulfilling “write once, cascade everywhere.” Today themes are JSON→CSS token dumps (`src/themes/*`); they do **not** enter the lever override cascade. Level landings already surface levers with `overrides_lever_key` roll-up; themes must sit above that.

## Read first (in order)

1. `namespaces/firehorse/core/design/paths/theme-levers-cascade-plan.md` — **this work’s plan (SSOT for the thread)**
2. `namespaces/firehorse/core/design/paths/fireharchy-plan.md` — ladder + lever API already locked
3. `platform/docs/sdf/policies/fireharchy.md` — extend or add a sibling policy for theme→ladder cascade
4. Live proof of current lever landings: http://firehorse.rascode.local/structures/ (and `/templates/`, `/composites/`)
5. Helm levers (sign-in): http://helm.rascode.local/firehorse/levers
6. Registry brief before writing: `npx tsx namespaces/rascode/helm/web/scripts/registry-brief.mts` (firehorse / helm as needed)
7. Claim paths before edits: `npx tsx namespaces/rascode/helm/web/scripts/claim.mts start --paths '…'`

## Locked from prior work (do not reopen)

- Fireharchy order: Settings → Segments → Composites → Components → Structures → Templates
- Lever key: `{level}.{family}.{lever}`; universal levers; no forked twins
- Higher `overrides_lever_key` cascades to every assignable value below
- Helm is lever SSOT; site consumes export (`site/levers.json`)
- Theme is **not** a seventh made-of composition layer; it is the brand/model envelope that **assigns values** into the ladder
- **Lever presentation = Firehorse semantic fields** (locked): every lever binds `semantic_type_key` from `devops.semantic_types` / display-rules; Helm Themes/Levers and site landings edit/show with that field’s Values/FLD form variant. No ad-hoc controls, no third form language. If a composite/component/segment (or semantic type) is missing, **build or modify it** — do not reinvent the wheel.
- **Helm semantic dropdown (locked):** on Firehorse › Levers, `semantic_type_key` is a searchable dropdown of registered semantic types so operators can retarget field rendering without code.
- **Helm per-item maintainability (locked):** operators can set/clear lever values for **each item at each Fireharchy level** (theme + item contexts); UI shows effective value and inheritance source.
- **Helm Themes on the Firehorse rail (locked):** themes are **provisioned and editable** in Helm alongside the Firehorse area rail (tabs/nav with Components, Levels, Levers, …) — route `/firehorse/themes` (+ detail). Filesystem theme JSON/CSS are compile output, not the operator SSOT.

## Proposed cascade (confirm with ask dialog, then execute)

`Theme → Templates → Structures → Components → Composites → Segments → Settings`

Local section `data-fh-*` still wins inside a subtree; theme wins over catalog defaults.

## Open locks — ask Justin with the dialog (recommended options)

1. Store theme assignments in existing `firehorse.lever_values` with `context = 'theme:<key>'` **(recommended)** vs new `theme_lever_values` table
2. `firehorse.themes` + Helm Firehorse rail **Themes** (provision + edit) is **locked** — confirm only tab order / label if needed; do not leave themes filesystem-only
3. Compile theme levers into both generated theme CSS **and** a levers snapshot for landings/agents **(recommended)**
4. First semantic map for seeded levers (recommend: color→existing color/tone semantic; enum→choice+option set; length→length/number; boolean→boolean switch) — confirm or adjust; gap-build Firehorse parts as needed
5. Per-item `lever_values` context shape: `item:<level>:<id>` **(recommended)** vs `component:<id>` only — confirm, then ship Levers dropdown + Themes matrix + per-item editors

Then execute all phases in the plan (including **0b semantic map**, **4** Firehorse-rail Themes provision/edit + Levers semantic dropdown, **4b** per-item maintainability, and **5b** build/modify parts) through verify + live links. Do **not** edit the plan file after locks except to mark decisions. No plan-file bikeshedding mid-run.

## Constraints

- Configuration over code; SDF + registry first
- No skip-layer composition; no duplicate universal levers
- Prefer extending `lever_values` / resolver over a parallel value system
- **Presentation spine is semantic fields + Firehorse Index parts only**
- Show work in Helm Ideas if this maps to an idea; otherwise keep CHANGELOG + live URLs
- When confirming done, include openable links (local `*.rascode.local`)

## Out of scope unless blocking

`fh-vstack`/`fh-hstack` rename, SEG→Switcher, unrelated Fireharchy cleanup.
