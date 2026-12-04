# Prompt — new thread: RIIG rules rubric + bottom-up l(int)ers

Copy everything below the line into a **new** Cursor agent chat. Attach the plan; do not re-litigate theme levers cascade.

---

You are continuing Firehorse / Rascode platform work in `/Users/rascode/Dev/platforms/rascode`.

## Mission

Give **RIIG** (Rascode Infrastructure and Interface Guide) a **cascading rules rubric** (`1.1`, `1.2`, … under each of six tiers), define every rule in **Helm**, and ship **one Firehorse l(int)er per tier** so a section’s rules are **only and always rolled up from the bottom** by **inference**. Theme / package lint cites RIIG rubric ids — not a parallel “HIG values allow-list.” In Firehorse proper these packs are called **l(int)ers** (spoken “linters”).

## Read first (in order)

1. `namespaces/firehorse/core/design/paths/riig-rules-lint-plan.md` — **this work’s plan (SSOT for the thread)**
2. `platform/docs/sdf/policies/riig.md` — extend; do not contradict
3. `namespaces/firehorse/core/design/paths/theme-levers-cascade-plan.md` — theme ownership / inference already locked (do not reopen cascade)
4. `platform/docs/sdf/policies/fireharchy.md` §9 — Firehorse ↔ RIIG ownership table
5. Live: http://firehorse.rascode.local/guidelines/ · http://firehorse.rascode.local/fireharchy/
6. Helm Firehorse rail (sign-in): http://helm.rascode.local/firehorse/themes (pattern for a new **RIIG** tab)
7. Today’s lint: `namespaces/firehorse/core/scripts/lint.mjs`
8. Registry brief before writing: `npx tsx namespaces/rascode/helm/web/scripts/registry-brief.mts` (firehorse / helm)
9. Claim paths: `npx tsx namespaces/rascode/helm/web/scripts/claim.mts start --paths '…'`

## Locked from prior work (do not reopen)

- **HIG → RIIG** rename for operator-facing copy and lint findings
- **Six RIIG tiers:** Foundations (1), Expression (2), Edges (3), Motion (4), Interaction (5), Stewardship (6)
- **Rubric ids:** `T.R` (optional `.S`) — e.g. Foundations rules `1.1` … `1.7` from today’s spacing chapter as seed
- **Stable keys:** `riig.{tier_key}.{slug}`
- **Cascading definition:** higher Firehorse layers **infer** lower-tier rules; they do not fork or re-number them
- **l(int)ers:** Firehorse proper name for the per-tier RIIG check packs (spoken “linters”); code under `scripts/linters/`
- **Roll-up direction:** l(int)ers always run **bottom → top** (01 Foundations first); never Edges-only without Foundations when Foundations applies
- **Theme lint = inference:** resolve theme levers → Firehorse `level_key` → RIIG ownership → required packs. No theme-private hex/px dictionary that bypasses RIIG
- **Firehorse ownership (plain):** Settings define Expression (+ Foundation token names); Segments define Interaction targets; Composites define gaps / left edge; Components define card edges / control motion; Structures define section gaps/surfaces; Templates define page frame / a11y / page motion — each **infers** everything below
- **Library inheritance (DRY):** Each Firehorse level **pulls only from the asset library of the level immediately below**. It **never** defines its own component library, twin set, or one-off designs. That is how the system stays interlocked, cascading, and DRY. Seed Stewardship **6.1** (`riig.stewardship.no-private-library`); findings cite **`RIIG · 6.1`**
- **RIIG overrides:** A design or component may define its **own RIIG** that overrides the standard RIIG (custom rules / rule revisions for that unit and descendants) so designs do not go stuffy or stagnant. Effective RIIG = standard ⊕ overrides; deeper wins. Overrides are **rules**, not a private asset library. l(int)ers resolve effective RIIG before checking
- **Helm is rule SSOT;** site `/guidelines/` (or `/riig/`) consumes export
- Community theme profiles (`my.firehorse.design/@username`) stay out of scope
- Do **not** edit the Cursor theme-levers plan file; only mark decisions on **this** board after locks

## Open locks — ask Justin with the dialog (recommended options)

1. Storage: dedicated `firehorse.riig_tiers` + `firehorse.riig_rules` **(recommended)** vs extend `devops.code_rules` / Framework rules spine
2. Site path: keep `/guidelines/` content under RIIG branding **(recommended)** vs add `/riig/` alias that redirects
3. First ship: Foundations pack **fully** real + Expression/Edges stubs that still load registry rules **(recommended)** vs all six packs fully implemented in one run
4. Enforcer wiring: `rule_enforcers`-style rows on RIIG rules pointing at pack + check id **(recommended)** vs enforcer text-only until Framework join

Then execute all phases in the plan through verify + live links. Do **not** edit the plan file after locks except to mark decisions. No plan-file bikeshedding mid-run.

## Constraints

- Configuration over code; SDF + registry first
- Every rule maps to a Helm page; findings cite **`RIIG · 1.7`** (rubric), never “HIG · Spacing”
- **No skip-layer composition; no per-level private libraries; no one-off asset designs** — each level uses only the registered library of the level below
- **Do allow** per-unit **own RIIG** overrides (rules) so intentional custom rules can beat the standard without forking libraries
- Prefer extracting existing `lint.mjs` checks into packs over rewriting from scratch
- Schema registry + migration for new tables; claim / preflight before push proposals
- When confirming done, include openable local links (`helm.rascode.local`, `firehorse.rascode.local`) and show `npm run lint` pack summary

## Out of scope unless blocking

Theme levers cascade rework, Fireharchy rename leftovers, community profiles, wholesale Framework rules migration.
