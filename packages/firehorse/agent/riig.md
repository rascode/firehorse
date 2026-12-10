# Rascode RIIG (for agents)

> **RIIG** = Rascode Infrastructure and Interface Guide. Not HIG.

## Keys

Stable key grammar: `riig.{tier_key}.{slug}` with snake_case leaf.

Example: `riig.foundations.inside_tighter`, `riig.stewardship.no_private_library`.

The same key can be assigned to a **function** (`devops.application_functions.function_key`) or to **content/units/themes** via `firehorse.riig_rule_assignments`.

### Facet keys (inheritance)

Same model as levers: rooted at the Firehorse recording level, then dot descendants.

| Form | Example |
|------|---------|
| `{level}` | `components` |
| `{level}.{ns}.{slug}` | `segments.a11y.focus` |

Required facets must all match; optional never gates. Resolve: `npm run lint -- --unit components/BTN --facet segments.kind.control`.

## Sources

| What | Where |
|------|--------|
| Policy | `platform/docs/sdf/policies/riig.md` |
| Helm SSOT | http://helm.rascode.local/firehorse/riig |
| Export | `data/riig-rules.json` (also `/riig-rules.json` on the site) |
| Human page | http://firehorse.rascode.local/guidelines/ (generated from export) |
| l(int)ers | `scripts/linters/` — `npm run lint` |

## Copy on one row

Each rule has `description` (canonical), `ensures` (purpose: “Ensures that …”), `human_body`, `agent_body`, and `check` jsonb. Findings cite **`RIIG · <number>`** and lead with purpose.

## Roll-up

Always Foundations → Expression → Edges → Motion → Interaction → Stewardship. Theme lint is inference + overrides, not a hex/px allow-list. Overrides are rules (own RIIG), not a private asset library — Stewardship **6.1** still applies.
