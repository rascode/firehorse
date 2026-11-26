# RIG rules rubric + bottom-up l(int)ers

Working board for a **new thread**. Normative policy: [`platform/docs/sdf/policies/rig.md`](../../../../../platform/docs/sdf/policies/rig.md) (extend). Adjacent: Fireharchy, theme levers cascade.

In Firehorse proper these packs are **l(int)ers** (spoken “linters”) — one per RIG tier, rolled up bottom → top.

## Problem (locked)

Today Firehorse lint is a **single script** ([`scripts/lint.mjs`](../../scripts/lint.mjs)) that hard-codes spacing/type/colour checks and still says “HIG.” Rules are not first-class Helm objects, have no cascading IDs, and theme/app lint cannot **roll up from the bottom** by **inference** from RIG ownership.

## Goal (locked)

1. **Rename** Rascode HIG → **RIG** (Rascode Interface Guidelines) in operator-facing copy.
2. **Six RIG tiers** with a **rules rubric**: cascading IDs `T.R[.S]` (e.g. Foundations rule **1.1**, **1.2**, …).
3. **Helm is SSOT** for every rule (create/edit/status, ownership, enforcer).
4. **One l(int)er per RIG tier**; packs **always roll up bottom → top**.
5. Theme / app / package lint is **inference** from underlying RIG rules — not a parallel “defined values” allow-list.
6. **RIG overrides** — a design or component may define its **own RIG** that overrides the standard RIG so custom rules stay possible and the system does not go stuffy or stagnant.

## Six tiers (locked)

| # | key | name |
|---|-----|------|
| 1 | foundations | Foundations |
| 2 | expression | Expression |
| 3 | edges | Edges |
| 4 | motion | Motion |
| 5 | interaction | Interaction |
| 6 | stewardship | Stewardship |

## Rules rubric (locked)

| Piece | Shape | Example |
|-------|--------|---------|
| Tier | integer 1–6 | `1` = Foundations |
| Rule | `tier.rule` | `1.1` Inside is tighter than outside |
| Sub-rule (optional) | `tier.rule.sub` | `1.1.2` Padding ≥ gap |
| Stable key | `rig.{tier_key}.{snake_slug}` | `rig.foundations.inside_tighter` (assignable to functions + content) |
| Display id | dotted rubric | `1.1`, `5.3` |

Cascading definition: a higher Firehorse layer **infers** lower-tier rules; it does not re-number or fork them. New rules only append under their home tier (next free `T.R`).

### Seed map (first cut from today’s guidelines)

| Rubric | Tier | Rule (short) |
|--------|------|----------------|
| 1.1 | Foundations | Inside is tighter than outside |
| 1.2 | Foundations | Padding is at least the gap |
| 1.3 | Foundations | A rule replaces space |
| 1.4 | Foundations | One gap per relationship |
| 1.5 | Foundations | Numbers line up |
| 1.6 | Foundations | One left edge in a tile or card |
| 1.7 | Foundations | No odd spacing steps / no raw `--fh-space-*` in components |
| 2.1–2.n | Expression | Type floors, measure, colour roles, no raw hex in components |
| 3.1–3.n | Edges | Etch replaces gap; surface/materials; card anatomy |
| 4.1–4.n | Motion | Purpose, brevity, reduced-motion |
| 5.1–5.n | Interaction | Target size, item chrome, focus |
| 6.1 | Stewardship | No private library / no one-off designs — each level uses only assets from the level below (`rig.stewardship.no_private_library`) |
| 6.2–6.n | Stewardship | A11y page checks, naming, enforcer presence |

Exact seed text comes from `/guidelines/` + references; rubric numbers are Helm-editable after seed.

## Library inheritance (DRY) (locked)

Each Firehorse level **pulls only from the asset library of the level immediately below**. It **never** defines its own component library, twin set, or one-off designs. That is how the system stays interlocked, cascading, and DRY.

| Level | May use (library below) | Must not |
|-------|-------------------------|----------|
| Segments | Settings (tokens/values) | Invent private tokens or one-off chrome |
| Composites | Segments (+ Settings via them) | Skip to Settings; invent a Segment twin |
| Components | Composites | Private composite/control library |
| Structures | Components | Structure-only widgets that bypass Components |
| Templates | Structures | Page-local one-off sections that are not Structures |
| Themes | Assign levers on Templates; cascade down | Seventh composition library |

Same law as Fireharchy **adjacent-only** ([`fireharchy.md`](../../../../../platform/docs/sdf/policies/fireharchy.md) §3), restated so agents and Helm copy cannot soft-pedal it. Enforced as Stewardship **6.1**; Stewardship l(int)er `06-stewardship` cites **`RIG · 6.1`**. Helm RIG detail shows “inherits library from” the owner’s adjacent lower level.

### Forbids (library)

- A per-level private component / control / section library
- One-off designs at this rung that are not registered units of the level below
- Skip-layer composition (e.g. Component → Segment)

**Not the same as RIG overrides:** forbidding a private *asset* library does not forbid a unit declaring its own *rules*. Overrides below are the escape hatch for intentional design.

## RIG overrides (locked)

The **standard RIG** (Helm `firehorse.rig_rules`, export) is the default for every unit. To keep designs from going stuffy and stagnant, a **design or component** (any Firehorse unit: segment → template, and theme contexts) may define **its own RIG** — a scoped override set that **wins over** the standard RIG for that unit and its descendants (until a deeper unit overrides again).

| Piece | Rule |
|-------|------|
| Default | Effective RIG = standard |
| Override | Unit attaches custom rules / rule revisions under its own RIG scope |
| Win order | Deeper unit override > ancestor override > standard |
| Rubric | Override rules keep a stable key; may cite a standard `T.R` they replace, or add a scoped id (`unit · T.R` / `override_key`) |
| Library | Overrides do **not** license a private component library — still pull assets from below (**6.1**) |
| l(int)ers | Resolve **effective** RIG (standard ⊕ overrides) before checking; findings cite standard rubric or override key |

Storage (with standard registry):

| Table | Role |
|-------|------|
| `firehorse.rig_overrides` | `unit_level_key`, `unit_id` (or theme context), `base_rule_key` (nullable = new custom rule), override body / severity / status, sort |
| or rows on `rig_rules` with `scope = 'standard' \| 'unit:<level>:<id>'` | same semantics |

Helm: RIG detail shows standard vs override; unit editors (Components, Themes, …) can attach / clear “own RIG.” Export includes override map for site + l(int)ers.

## Firehorse ownership (locked — plain)

| Firehorse layer | Defines (writes) | Infers (follows) |
|-----------------|------------------|------------------|
| Settings | Expression values; Foundation token names | Stewardship naming |
| Segments | Interaction targets; bound/related on one fact | Expression |
| Composites | Sibling gaps; one left edge; item frame | Settings + Segments |
| Components | Card/panel edges; control motion | Below |
| Structures | Section gaps/surfaces; band motion | Below |
| Templates | Page frame; page a11y; page motion | Entire RIG roll-up |

## Storage (recommended lock — confirm in thread)

Prefer a dedicated RIG registry (clear SSOT), not overload `devops.rules` (code/standards) or invent a third form language:

| Table | Role |
|-------|------|
| `firehorse.rig_tiers` | 1–6 keys, labels, sort |
| `firehorse.rig_rules` | `rubric_id`, `key`, `tier_key`, title, body, severity, status, `owner_level_key` (Firehorse level that **defines**), `linter_pack` (Firehorse **l(int)er** id), `enforcer_ref`, sort |
| `firehorse.rig_rule_refs` | optional links to `reference.entries` / standards |

Export: `site/rig-rules.json` (site + agents). Helm › Firehorse › **RIG** (or Guidelines) CRUD.

Alternative if Justin prefers one platform rules spine: extend `devops.rules` with `rubric_id` + `rig_tier` — only if Framework already owns UI; still require Helm Firehorse rail surface.

## l(int)er architecture (locked)

Firehorse name: **l(int)ers**. Code lives under `scripts/linters/` (alias path `scripts/rig-lint/` ok if thin re-export).

```
scripts/linters/
  packs/
    01-foundations.mjs   # rules 1.*
    02-expression.mjs    # rules 2.*
    03-edges.mjs
    04-motion.mjs
    05-interaction.mjs
    06-stewardship.mjs
  rollup.mjs             # run packs 01→06; filter by target surface
  theme.mjs              # theme context: infer packs from lever levels + ownership
  index.mjs              # CLI entry
```

- `npm run lint` → roll-up (migrate today’s `lint.mjs` spacing/hex/type checks into l(int)er packs; keep thin shim).
- Each l(int)er loads **effective** rules for its tier (standard ⊕ unit/theme overrides) from export or DB snapshot; findings cite **`RIG · 1.7`** or the override key, not “HIG · Spacing.”
- **Roll-up always bottom-up.** Lint of a Component surface runs Foundations→…→Interaction l(int)ers that apply; never Edges-only without Foundations.
- **Theme lint:** resolve theme lever keys → Firehorse `level_key` → ownership map → required l(int)ers → run **effective** RIG (including that theme’s own RIG overrides) against theme CSS / lever values / captured set. Overrides are declared rules, not a silent hex/px allow-list.

## Helm (locked)

- Firehorse rail tab **RIG** (after Themes or beside Levels): list by tier, rubric id, owner level, severity, status, l(int)er pack; filter standard vs overrides.
- Detail: edit rule text, ownership, enable/disable enforcer; show “inferred by” Firehorse levels; show units that override this rule.
- Unit / theme editors: attach **own RIG** (override or add rules) and clear back to standard.
- Structured table (not ad-hoc markdown only). Site `/guidelines/` (or `/rig/`) **consumes export** — Helm remains SSOT.

## Phases

| Phase | Work |
|-------|------|
| 0 | Lock asks; extend `rig.md`; claim paths; mark decisions on this board |
| 1 | Schema `rig_tiers` + `rig_rules` + **`rig_overrides` (or scoped rules)**; seed from guidelines; rubric 1.1… **including 6.1**; override attach on a sample component |
| 2 | Export `site/rig-rules.json` (standard + overrides); agent/docs pointer |
| 3 | Extract `lint.mjs` → pack 01 (+ stub 02–06); rollup resolves **effective** RIG; **06 cites RIG · 6.1** for skip-layer / one-offs where detectable |
| 4 | Helm Firehorse › RIG list/detail (inherits library from; standard vs override); unit “own RIG” UI; rename HIG→RIG on `/guidelines/` |
| 5 | Theme inference lint (`--theme`) with theme RIG overrides; package path lint; CI note |
| 6 | Demo + CHANGELOG + live links (Helm RIG, override on a component, guidelines, lint exit codes) |

## Done when

1. Every RIG rule has rubric id `T.R` in Helm and export.
2. Six Firehorse **l(int)ers** exist; roll-up is bottom-up only.
3. Theme lint fails/passes on **effective** (inferred + override) RIG rules, not a silent value dictionary.
4. A design/component can define its **own RIG** that overrides the standard; l(int)ers and Helm show the win.
5. Site guidelines say RIG; findings cite rubric ids or override keys.
6. Stewardship **6.1** (`rig.stewardship.no-private-library`) is seeded and cited when skip-layer / private-library / one-off *assets* are flagged (overrides are rules, not libraries).
7. Live: Helm RIG table, `/guidelines/` or `/rig/`, `npm run lint` green with pack summary.

## Out of scope

- Community theme distribution / `my.firehorse.design/@username` profiles
- Replacing Framework `devops.rules` wholesale (unless chosen in lock)
- Finishing every 2.*–6.* check body in one run (stubs OK if 01 is real + registry complete)

## Related

- [`rig.md`](../../../../../platform/docs/sdf/policies/rig.md)
- [`theme-levers-cascade-plan.md`](theme-levers-cascade-plan.md)
- [`fireharchy-plan.md`](fireharchy-plan.md)
- `scripts/lint.mjs`, `site/pages/guidelines/index.html`
- `namespaces/rascode/db/seeds/reference/hig-references.seed.yaml` (rename/retag follow-on)
