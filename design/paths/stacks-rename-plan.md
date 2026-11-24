# Stacks rename + layout parity (vcluster / hcluster)

Opened 2026-11-23. Local first.

## Clean slate (locked)

This is a fresh project. **Do not inherit rename debt.**

- **No forwards** — not for `/stacks/→/stacks/`, not for class renames, not for leftover catalog moves.
- **Purge existing debt** — empty / remove `site/moved-pages.json` catalog forwards (and stop emitting ghost forward pages from that file for address renames). Anything that still needs the new URL gets its **source link updated**, not a redirect shim.
- **Broken-link sweep** — after renames, full pass over generated site + agent docs + hand-written pages; list every dead `href` / path. Generated/query-driven pages: verify builders and manifests emit only live paths (no ghost “moved” HTML).
- **Expose, don’t hide** — if something still points at an old name, fix the pointer in the open. Do not paper over it with `moved-pages`.

Index-ledger ID moves (`index-ledger.json` `moved`) are a separate concern (retired Index codes → replacements). Do not expand that into path forwards. Path address = current name only.

## Decisions (locked)

| From | To |
|---|---|
| Site level `components` (Components) | **`stacks` (Stacks)** — URL `/stacks/…` |
| Singular badge / KIND | **Stack** |
| Index layer | stays **`composite`** (data word ≠ site word) |
| `fh-stack` (and `fh-stack--2xs` … `--2xl`) | **`fh-vcluster`** (`fh-vcluster--2xs` … `--2xl`) |
| `fh-cluster` (and `fh-cluster--between`, `--end`) | **`fh-hcluster`** (`fh-hcluster--between`, `--end`) |
| Bare `fh-stack` / `fh-cluster` | **gone** — parity pair only (Apple VStack / HStack style) |
| Old `/stacks/…` and prior rename ghosts | **delete** — no `moved-pages` entries |
| Level keys in builders | **`LEVEL.*` constants** from one module; no string literals for level keys |
| Config visibility | **Helm › Firehorse › Levels** — not buried only in code |

Layout modifiers that use English “stacked” (`fh-segment--stack`, `--stacked`) may stay as English unless they collide in agent docs; do not invent a third layout primitive named stack.

## Why

- Level owns the word **stack**. Layout must not.
- Explicit axis: **v** = column, **h** = wrapping row. Same construction/destruction story for both.
- Renames without a Levels SSOT burn time hunting string literals. Helm must show the map.
- Agents and humans should only ever see current paths. Ghost forwards teach the wrong map.

## Scope

### In

1. **Levels cake**
   - One module (e.g. `scripts/levels-keys.mjs`) loads `site/levels.json` and exports `LEVEL`, `KIND`, `LEVEL_TO_DB`.
   - All builders import `LEVEL.stacks` (etc.); never hardcode `"components"` / `"stacks"` as the level key.
   - Helm-visible Levels config (prefer `firehorse.levels` + Helm page; interim: capability that edits/syncs the manifest if DB lands after). Bridge: site key ↔ Index layer (`stacks` ↔ `composite`).

2. **Level rename**
   - `levels.json`: `key`, `name`, `noun`, titles, ledes, facts, Parts `"up"`.
   - Rebuild; `/stacks/` absent from dist.
   - Agent docs / plans / `llms.txt` / any hand HTML: update links to `/stacks/…` (no redirects).
   - Helm catalog UI label “Components” → “Stacks” where it means this level (route `/firehorse/components` can follow in the same pass or a named follow-up — do not leave the word wrong in the tab).

3. **Layout rename**
   - CSS: `primitives.css` (and any other selectors).
   - Index / demos / agent markdown / site pages: every `fh-stack` → `fh-vcluster`, every `fh-cluster` → `fh-hcluster` (including `--between` / `--end` → `fh-hcluster--*`, gap size modifiers on vcluster).
   - CLS family docs: Cluster → describe as horizontal cluster (`fh-hcluster`); note vertical cousin `fh-vcluster`.
   - Layout essay `/layout/stack/` → rename path/copy to the vcluster story (no “stack” in the URL if it fights the level — e.g. `/layout/vcluster/` or fold under a clusters layout page). Prefer one clear layout docs home for the pair.

4. **Kill path-forward debt**
   - Clear `site/moved-pages.json` pages map (or delete the file and the site.mjs emit loop if nothing legitimate remains).
   - Grep for other forward / “Moved · Firehorse” generators tied to catalog address renames; remove them for this policy.
   - Update any remaining callers of old paths at the source.

5. **Broken-link sweep**
   - Run site build with link check if available (`site.mjs --check` / equivalent); fix real dead anchors where cheap, or report the list.
   - Sweep agent `*.md`, plan docs, and hand pages for `/stacks/`, old plural family slugs, `fh-stack`, bare `fh-cluster`.
   - For catalog paths that only exist when generated: confirm dist contains the canonical page; do not leave a forward stub at an old path.

6. **Verify**
   - `FH_RELEASE=all node scripts/site.mjs`.
   - Spot-check `/stacks/`, `/stacks/field/dictation/`, a size-row demo using `fh-hcluster`, a form column using `fh-vcluster`.
   - Grep: zero `fh-stack`, bare `fh-cluster` (as class), site `/stacks/`, and empty (or absent) catalog `moved-pages` forwards.

### Out

- Renaming `src/components/` (CSS package tree) — different meaning; optional later.
- Renaming Index layer `composite` → something else.
- Renaming Image stack (IMS) in this pass (note the remaining word collision; optional follow-up).
- Public `firehorse.design` publish / release.json cutover (local first; when publishing, old URLs 404 by design).
- Any new redirects “for safety.”

## Work order

1. Land `LEVEL.*` + wire builders + Helm Levels surface (or stub that lands in-thread).
2. Rename level `components` → `stacks`; rebuild; fix all source links.
3. Rename `fh-stack` / `fh-cluster` → `fh-vcluster` / `fh-hcluster`; fix layout pages.
4. Purge `moved-pages` catalog forwards + any sibling forward emit for address renames.
5. Broken-link sweep; fix sources; report anything that can’t be auto-fixed.
6. Grep clean + click-through verify + short CHANGELOG under Unreleased.

## Done when

- `/stacks/` is the level landing; `/stacks/` does not exist locally.
- Specimens use only `fh-vcluster` / `fh-hcluster`.
- Builders reference `LEVEL.stacks`, not string literals.
- Helm shows Levels (or an agreed interim surface) for site key ↔ layer.
- No catalog path forwards in dist; `moved-pages` cleared of rename debt.
- Broken-link sweep done; remaining issues listed, not papered over.
- Handoff prompt below was used to start the build thread.

---

## Handoff prompt (paste into a new Cursor thread)

```
Firehorse: execute design/paths/stacks-rename-plan.md (local only).

Locked decisions:
- Level components → stacks (Stacks). Singular badge: Stack. Index layer stays composite.
- fh-stack → fh-vcluster. fh-cluster → fh-hcluster. No bare fh-stack/fh-cluster left. Parity pair only.
- Clean slate: no forwards, no moved-pages for renames. Purge existing catalog moved-pages debt. Update source links instead. Old paths die.
- Full broken-link sweep after renames; fix pointers in the open; report what can’t be fixed. No ghost forward HTML.
- Bake LEVEL.* (from levels.json) into builders so level keys are never string-literal haystacks.
- Surface Levels in Helm (Firehorse) so site key ↔ Index layer is not buried in code only.

Do not rename src/components/ or Index composite in this pass. Note IMS “Image stack” as residual word collision; don’t block on it.

Order: LEVEL cake → level rename + rebuild → layout class rename → purge moved-pages → broken-link sweep → Helm Levels surface → grep clean + verify /stacks/ and a vcluster/hcluster demo.

Claim paths, rebuild with FH_RELEASE=all, leave links to the live local pages when done.
```
