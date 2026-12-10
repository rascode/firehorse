# Firehorse level pages (design canvas)

Design work for the Fireharchy level landing pages: 01 Settings, 02 Segments, 03 Composites,
04 Components, 05 Structures, 06 Templates.

- Live canvas: https://claude.ai/artifact/H6mZotyxwQdnM2M5fvqCBx (Claude Design, slug `826066e7-efb3-460d-922d-3c56f9f1bc97`)
- Snapshot taken 2026-11-25. The canvas is the source of truth; this folder is a copy of it.

## Layout

`project/` mirrors the canvas's own `project/` folder:

| File | Canvas page | Board |
|---|---|---|
| `01-settings.dc.html` | 01 Settings | 01 Settings |
| `02-segments.dc.html` | 02 Segments | 02 Segments (lead page: hero, code, story, details, closing) |
| `02-segments-details-cards.dc.html` | 02 Segments | 02 Segments · Details · Cards |
| `02-segments-details-table.dc.html` | 02 Segments | 02 Segments · Details · Table |
| `02-segments-chip-template.dc.html` | 02 Segments | 02 Segments · Unit page template · Chip · 1 of 2 (hero to States; unit page spec, idea #237; built by `generators/chip-template.mjs` from the built `CHP.json`) |
| `02-segments-chip-template-2.dc.html` | 02 Segments | 02 Segments · Unit page template · Chip · 2 of 2 (Facets down to the footer; stacked under 1 of 2, since the canvas caps a board at 8000px) |
| `03-composites.dc.html` | 03 Composites | 03 Composites (newest layout: no rail, live card deck) |
| `04-components.dc.html` | 04 Components | 04 Components |
| `05-structures.dc.html` | 05 Structures | 05 Structures |
| `06-templates.dc.html` | 06 Templates | 06 Templates |
| `canvas.json` | — | board positions, pages, titles |

Avatar images are canvas uploads referenced as `/_blob/13f3de0932dc86326c60b106d5e3d82b` and
`/_blob/0221315f71086124974a9ecf072f44e7`; they only resolve inside the canvas.

Naming: `NN-level(-variant).dc.html`, board titles `NN Level`.

## Generators

`generators/` holds the Python scripts that first built the boards (`gen13.py <0-5>` for a level page,
`gen14.py` for the Segments sections, `carousel.py` for the Composites deck; `gen8/9/11.py` are their geometry
and shared pieces). They ran in a scratch container and read fonts and fragments from `/tmp`, so they are kept
as a record, not a build. Later edits were made on the canvas files directly; edit those, not the scripts.

## Standing design rules

- Page #161616 with the 14px dot matrix (1px dots, rgba(242,240,234,.05)); header and menu solid, no dots.
- Etched (dashed) lines, never dotted; connectors straight or orthogonal, no 45°; light (rgba(242,240,234,.24–.34), 0.8px, dash 3 4).
- No crosshair "stars". Flat, not warped.
- Only the active level is coloured; other levels etched at very low opacity, same weight.
- Level colours: Settings #38BDF8, Segments #A78BFA, Composites #2DD4BF, Components #FBBF24, Structures #FF5A1F, Templates #A3E635; root #DA3A00.
- Facts strip: each fact in the colour of the level it names; ladders solid only on the active step, grey lines elsewhere.
- Geist and Geist Mono; Firehorse etched segmented pills for chips; 3px card corners; CSS-only interactivity where possible.

## Open next

- Roll the 03 Composites layout out to the other levels, or not.
- Level navigation: keep the visible row on desktop; mock a compact cubes-only row and a
  "_firehorse / 03 Composites ▾" breadcrumb dropdown for mobile.
