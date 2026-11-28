# Canvas styles ledger

Helm idea #237 · relay plan `platform/docs/relays/firehorse-page-templates/PLAN.md` ("Canvas styles", R8).

Every `cv-` class in `templates-canvas.css` has a row here. A relay that adds a class adds its row in the same commit. R8 works down this list: the style becomes a Firehorse family (or a variant of one), the templates switch to it, and the `cv-` rule and its row are deleted.

Status: `expected` (no Firehorse match, not built yet) · `canvas` (built as `cv-`, in use) · `lifted` (now Firehorse; delete the row once the `cv-` rule is gone).

| Class | What it draws | Board · section | Becomes (Firehorse) | Relay | Status |
|---|---|---|---|---|---|
| `cv-lever-tree` | Hero: oversized unit in an etched ring, lever tree on the right (Settings, Segments branches, dropdown pills), dashed leaders with travelling dots | 02 Segments · Unit page template · Chip · hero | specimen variant (SPC) or a new Lever tree composite | R5 | expected |
| `cv-lever-tabs` | Section 01: Settings and Segments tabs, one lever per row, segmented steps, default, tokens | Chip template · 01 levers | `fh-tabs` + a lever-table variant of the data table | R5 | expected |
| `cv-cascade` | Cascade: four steps (setting → unit → variants → units → every page) with its own tone picker | Chip template · 09 cascade | a Steps / flow composite | R5 | expected |
| `cv-level-rail` | Level rail: six levels, only the active one coloured | 01 Settings · header | `fh-tabs` level variant, or the site nav | R5b | expected |
| `cv-build-cta` | "Build with …": describe it, agent call to action | 02 Segments · closing section | CTA band (`patterns/cta-band.css`) variant | R5b | expected |
