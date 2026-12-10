# Theme levers cascade (“write once, cascade everywhere”)

Working board for a **new thread**. Normative Fireharchy policy stays in `platform/docs/sdf/policies/fireharchy.md`. Adjacent work already shipped: level landings + `overrides_lever_key` + `site/levers.json`.

## Problem (locked)

Today a Firehorse **theme** is a hand-authored JSON → CSS dump (`src/themes/*.json`, `gen-themes.mjs`, `data-fh-theme` on `<html>`). It retunes tokens and a few `config` presets (avatar shape, button look, …). It does **not** assign Fireharchy levers, so it does **not** enter the override cascade that Templates → Structures → … → Settings already model.

The promise on level landings — **“Write once, cascade everywhere”** — is only true for lever values set *inside* the ladder. Setting a theme does not yet push values through every assignable lever down the tree.

## Goal (locked)

Model themes so that **levers assigned at the theme level set at the page-template root and cascade all the way down**, overriding every bound descendant via the existing Fireharchy override chain. One theme write → every landing, specimen, and composed unit that binds those levers follows.

## Presentation = Firehorse semantic fields (locked)

Every lever’s **authoring / display UI** is a real Firehorse **semantic field** — not a one-off Helm control, not a parallel widget spine.

| Rule | Detail |
|------|--------|
| Bind | Each `firehorse.levers` row names a `semantic_type_key` (from `devops.semantic_types` / published `schema/semantic-types.json`). Form, cell, and record presentation come from the data display contract (`schema/display-rules.json` → Values / FLD parts). |
| Helm selector | On Helm › Firehorse › **Levers**, `semantic_type_key` is an editable **dropdown** of registered semantic types (searchable). Changing it retargets how that lever renders everywhere (Themes matrix, level/item editors, landings). No free-text invent-a-control. |
| Derive | `value_type` / option sets / ranges follow the semantic type (and its option set) where possible. The provisional `control` column on levers must not invent UI; retire or derive it from the semantic field’s form variant. |
| Reuse | Color → existing color / tone field; enum → choice + option set; length/number → number/length field; boolean → switch/checkbox field; token_ref → whatever semantic already picks a token. |
| Gaps | If no semantic type or Values/FLD/composite/component can present the lever correctly, **build or modify that Firehorse unit** (and register the semantic type if missing). Do not hand-roll a third form language in Helm or on landings. |
| Surfaces | Helm Themes/Levers matrices, level landings, theme detail, and catalog item rails all render the **same** field presentation for a given lever. |

This is how “write once, cascade everywhere” stays honest for *values* **and** for *how humans edit those values*.

## Helm: Themes on the Firehorse rail (locked)

Themes are first-class Helm objects on the **Firehorse area rail** (same tab strip as Components, Levels, Levers, …) — not a side tool or filesystem-only workflow.

| Requirement | Detail |
|-------------|--------|
| Provision | Create / seed / hold / live themes in Helm (`firehorse.themes` or locked equivalent). Operators can add a theme without editing `src/themes/*.json` by hand. |
| Edit | Theme identity (key, label, status, sort) and **lever assignments** are editable in Helm. |
| Rail | Nav + `FirehorseTabs`: **Themes** sits beside Levels / Levers (and the rest of the Firehorse rail). Route e.g. `/firehorse/themes`, detail `/firehorse/themes/[key]`. |
| Compile | Helm remains SSOT; export/compile still writes the theme CSS / lever snapshot the site and `data-fh-theme` consume. |

## Helm: maintain lever settings per item, per level (locked)

Helm must let operators **set and maintain the value of every assignable lever for each item at each Fireharchy level** — not only theme-wide defaults.

| Scope | What Helm maintains |
|-------|---------------------|
| Lever definition | Key, label, level, `semantic_type_key` (**dropdown**), overrides chain, bindings, status |
| Theme | Lever values for context `theme:<key>` (brand envelope) |
| Level item | Lever values for a concrete unit at that rung: e.g. a **template**, **structure**, **component**, **composite**, **segment** (and settings packs where applicable) — keyed by Index id / catalog path + lever key |
| Inheritance | UI shows effective value + source (item → ancestor → theme → lever default); operator can clear to inherit or set to override |

Storage sketch (confirm in thread): extend `firehorse.lever_values` contexts, e.g. `theme:<key>`, `item:<level>:<id>` (or `component:<id>`), so one table serves themes and per-item overrides. Helm screens: Levers (definitions + semantic dropdown), Themes (theme × lever), and per-item drawer/page on Levels / Components / catalog that lists **roll-up levers for that level** with the bound semantic field as the editor.

Landings remain the public surface; Helm is the place every setting is maintained.

## Cascade order (proposed lock — confirm in thread)

```
Theme  →  Templates  →  Structures  →  Components  →  Composites  →  Segments  →  Settings
```

- Theme is **not** a seventh Fireharchy *composition* level (made-of still adjacent-only among the six).
- Theme is the **model / brand envelope**: a bag of lever *values* applied as if set on the active template (and thus winning over structure/component/… defaults through `overrides_lever_key` + bindings).
- Local `data-fh-*` / section presets remain the escape hatch *below* theme (existing `fh.config` above `fh.themes` layering stays; document who wins: theme lever value vs local preset — recommend **local section wins**, theme wins over catalog defaults).

## What exists today (do not reinvent)

| Piece | Role |
|-------|------|
| `firehorse.levers` + `overrides_lever_key` | Typed levers; higher→lower cascade declaration |
| `firehorse.lever_bindings` | Which Index families bind which lever |
| `firehorse.lever_values` | Optional values by `context` (unused for themes yet) |
| `firehorse.levers_rollup` / `lever_override_chain` | Landing roll-up + chain walk |
| Level landings + `site/levers.json` | Surface levers per Fireharchy rung |
| Helm › Firehorse › Levers | SSOT table (read-mostly) |
| `devops.semantic_types` + `schema/display-rules.json` | **Presentation spine** for every lever (Values / FLD) |
| Firehorse field / Values Index (FLD, VAL, OPT, …) | Parts that draw and edit lever values |
| `src/themes/*.json` + CSS | Current theme authoring (tokens/config, not levers) |
| `data-fh-theme` / THS | Runtime theme switch |

## Design locks (decided)

1. **Storage:** `firehorse.lever_values` with `context = 'theme:' || theme_key`.
2. **Theme registry:** `firehorse.themes` + Helm Firehorse rail Themes; JSON/CSS compile output only.
3. **Compile path:** both generated theme CSS and levers snapshot.
4. **API key shape:** existing lever keys only; no `theme.*.*` forks.
5. **Cascade entry:** Theme → Templates → … → Settings; theme wins over catalog defaults; local `data-fh-*` wins in subtree.
6. **Authoring UX:** Helm Themes (same chrome for both kinds) + Create inference theme on Templates.
7. **Presentation:** every lever binds `semantic_type_key`; semantic fields only.
8. **Semantic dropdown:** searchable select on Levers.
9. **Per-item context:** `item.<level>.<family>.<n>[.<variant>]`.
10. **Theme kinds:** inference = bottom-up (capture); structured = top-down (Default from theme); same chrome.
11. **Starters:** vocabulary + aside only this run.
12. Normative policy: `platform/docs/sdf/policies/theme-levers.md`.

## Resolution algorithm (normative sketch)

For unit U at Fireharchy level L, lever K:

1. If U (or an ancestor structure/template under the active page) has an explicit lever_value for K → use it.
2. Else if active theme has a lever_value for K → use it (theme “sets at template root”).
3. Else if active theme has a lever_value for any lever T that **overrides** K (chain from T reaches K) → use theme’s T value as K’s effective value.
4. Else walk bindings / defaults on `firehorse.levers.default_value`.
5. Local `data-fh-*` on a subtree still wins for that subtree only (document explicitly).

Agents and site builders call one resolver (`resolveLever(context: { theme, template?, … }, leverKey)`); no hand-duplicated maps.

## Phases (for the executing thread)

| Phase | Work |
|-------|------|
| 0 | Lock asks above; write/extend SDF (`fireharchy.md` or new `theme-levers.md`); claim paths |
| 0b | **Semantic map:** every existing lever → `semantic_type_key` + form variant; gap list of missing semantics / FLD / composites / components to build or modify |
| 1 | Schema: `firehorse.themes` + `levers.semantic_type_key` FK + lever_values contexts; seed shipped themes; backfill semantics on levers |
| 2 | Resolver + tests (theme → template → … → settings); export `site/themes.levers.json` or per-theme files |
| 3 | Wire `gen-themes.mjs` (or successor) so compiled CSS reflects resolved lever→css_var map |
| 4 | Helm Firehorse rail: **Themes** tab (provision + edit themes) + **Levers** (`semantic_type_key` dropdown); Themes detail = semantic-field lever matrix; export/compile scripts |
| 4b | Helm per-item editors: for each level item (template / structure / component / composite / segment / …), maintain that item’s lever values (roll-up list + override/clear); show effective source |
| 5 | Site landings / theme detail: same field presentation as Helm for assigned levers + cascade copy |
| 5b | Build/modify Firehorse composites/components/segments called out in the gap list (adjacent-only) |
| 6 | Demo: (a) change semantic type on a lever via dropdown → editors retarget; (b) set a theme lever and an item override → cascade + inheritance UI; rebuild specimens |
| 7 | Grep/lint gates (no lever without semantic_type_key; no ad-hoc control); CHANGELOG; live links |

## Out of scope (this plan)

- Finishing Fireharchy leftovers (`fh-vstack`/`fh-hstack`, SEG→Switcher) unless they block theme cascade.
- Inventing a seventh composition layer or skip-layer made-of.
- Replacing THS / `data-fh-theme` runtime switch — extend it to load resolved lever packs.
- A third form language for lever editing (forbidden).

## Done when

1. Themes are provisionable and editable on the Helm Firehorse rail; assigning levers there (or via seed) and applying `data-fh-theme` changes effective values at template scope and every assignable descendant.
2. Every lever has a `semantic_type_key` editable via **Helm dropdown**; Helm and site edit/show values with that Firehorse field — gaps closed by real Firehorse parts, not custom widgets.
3. Helm can maintain lever settings for **each item at each Fireharchy level** (override / inherit / effective source visible).
4. Themes landing (or theme detail) shows the assignment + cascade chain, same vocabulary as Structures levers.
5. SDF states theme → Fireharchy cascade **and** lever presentation → semantic fields; agents resolve through one API.
6. Live proof links: Helm Firehorse rail **Themes** (provision + edit), Helm Levers (semantic dropdown), one per-item lever editor, site theme detail, before/after specimen.

## Related

- `design/paths/fireharchy-plan.md`
- `platform/docs/sdf/policies/fireharchy.md`
- `site/levers.json`, `scripts/levels.mjs` (landing roll-up pattern to mirror)
- `src/themes/*.json`, `scripts/gen-themes.mjs`
- `schema/semantic-types.json`, `schema/display-rules.json`, `agent/components/values.md`
