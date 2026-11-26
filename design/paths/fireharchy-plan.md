# Fireharchy (working board)

Transition SSOT for agents. Normative policy: `platform/docs/sdf/policies/fireharchy.md`.

## Ladder (locked)

| # | key | name | kind | layer | Cascade |
|---|-----|------|------|-------|---------|
| 1 | settings | Settings | Setting | setting | Values (colour, type, size) |
| 2 | segments | Segments | Segment | segment | Core drawn piece |
| 3 | composites | Composites | Composite | composite | Group of **segments** only |
| 4 | components | Components | Component | component | Group of **composites** only |
| 5 | structures | Structures | Structure | structure | Group of **components** only |
| 6 | templates | Templates | Template | template | Group of **structures** only |

Adjacent-only made-of. Parents bind levers from below or define a new lower unit — never skip.

## Lever API

Key: `{level}.{family}.{lever}` (kebab). Types: color, enum, enum_multi, number, boolean, length, token_ref. Controls derived. Universal levers shared; bindings many→one.

### Where levers are defined (locked)

Levers for a type live on the **accordant Fireharchy level (or sub-level) landing** — e.g. Structure levers on `/structures/`, Composite levers on `/composites/`, not only in Helm. Helm remains the SSOT; landings **surface** the levers for that rung (and roll-up from below).

### Override cascade (locked)

Higher rungs **override** lower ones when assigning values down the tree:

1. **Roll-up (UI):** a landing shows levers declared at this level **plus** assignable levers from levels below (cumulative query).
2. **Override:** a value set at this level wins over the same lever (or same semantic / bound child lever) from below for this unit and everything composed under it.
3. **Cascade:** changing a Structure lever updates that structure and every assignable value beneath it (components → composites → segments → settings bindings), respecting adjacent-only composition — parents still only bind child levers; the override is the inherited value pushed down.

Example: `structures.hero.background` overrides `composites.form.background` (and cascades to every binding under that form) via `overrides_lever_key`; unbound children keep their own lever defaults. Templates may override structures the same way (`templates.page.background` → `structures.hero.background` → …).

**Presentation:** each lever binds a Firehorse **semantic field** (`semantic_type_key` → display-rules / Values / FLD). Theme cascade (brand envelope above Templates) is planned in `theme-levers-cascade-plan.md` — same rule: no ad-hoc controls; build/modify composites/components when the field is missing.

## Conflicts

| Word | Lock |
|------|------|
| SEG | Public name **Switcher** (code SEG) |
| Old Index `composite` | → layer `component` |
| Old Index `pattern` | → layer `composite` |
| Helm Index tab | Label **Index** |
| Layout | `fh-vstack` / `fh-hstack` |

## Resort (from today’s levels)

| From (today) | To (Fireharchy) | Why |
|--------------|-----------------|-----|
| tokens | settings | rename |
| parts | segments | rename |
| stacks families | **composites** | groups of segments (parts) |
| patterns families | **components** | groups of composites |
| sections | structures | rename |
| layouts | templates | rename |

Further family-by-family moves only when made-of still skips a layer after this map.

## Layout

`fh-vcluster` → `fh-vstack`, `fh-cluster`/`fh-hcluster` → `fh-hstack`. Paths `/layout/vstack/`, `/layout/hstack/`.
