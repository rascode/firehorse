# Canvas styles ledger

Helm idea #237 · relay plan `platform/docs/relays/firehorse-page-templates/PLAN.md` ("Canvas styles", R8).

Every `cv-` class in `templates-canvas.css` has a row here. A relay that adds a class adds its row in the same commit. R8 works down this list: the style becomes a Firehorse family (or a variant of one), the templates switch to it, and the `cv-` rule and its row are deleted.

Status: `expected` (no Firehorse match, not built yet) · `canvas` (built as `cv-`, in use) · `lifted` (now Firehorse; delete the row once the `cv-` rule is gone).

| Class | What it draws | Board · section | Becomes (Firehorse) | Relay | Status |
|---|---|---|---|---|---|
| `cv-lever-tree` | Hero: oversized unit in an etched ring, lever tree on the right (Settings, Segments branches, dropdown pills), dashed leaders with travelling dots | 02 Segments · Unit page template · Chip · hero | specimen variant (SPC) or a new Lever tree composite | R5 | built as the hero groups in the R5 table below |
| `cv-lever-tabs` | Section 01: Settings and Segments tabs, one lever per row, segmented steps, default, tokens | Chip template · 01 levers | `fh-tabs` + a lever-table variant of the data table | R5 | built as `cv-lvt*`, `cv-spc*` (R5 table below) |
| `cv-cascade` | Cascade: four steps (setting → unit → variants → units → every page) with its own tone picker | Chip template · 09 cascade | a Steps / flow composite | R5 | built as `cv-cc*` (R5 table below) |
| `cv-level-rail` | Level rail: six levels, only the active one coloured | 01 Settings · header | `fh-tabs` level variant, or the site nav | R5b | expected (the unit template uses the site's own rail, `header()` in levels.mjs) |
| `cv-build-cta` | "Build with …": describe it, agent call to action | 02 Segments · closing section | CTA band (`patterns/cta-band.css`) variant | R5b | built for unit pages as `cv-fha` and the Build section (R5 table below); the landing's version is R5b |

## Unit page template (R5, built by Claude 2026-11-28)

The page has seven sections since Rascode's review on 2026-11-28, most used first: 01 Variants, 02 Code (with the API and MCP pair), 03 Customize (levers, tokens, cascade), 04 States, 05 Rules, 06 Where it's used, 07 About (identity, versions, facets). The boards' Interfaces, Facets, Identity and Cascade sections are folded in; their classes stay where the parts are still drawn.

The classes below are the two live Chip boards' own, prefixed `cv-` (scripts/unit-canvas.mjs, site/templates-canvas.css). One row per part of the page; every class is listed. The seeded rows above for the lever tree, lever tabs, cascade and build call are these groups.

| Classes | What they draw | Board · section | Becomes (Firehorse) | Relay | Status |
|---|---|---|---|---|---|
| `cv-build-sec`, `cv-co-sec`, `cv-code-sec`, `cv-fp`, `cv-fp-box`, `cv-fp-h2`, `cv-fp-h3`, `cv-fp-hd`, `cv-fp-hd__l`, `cv-fp-k`, `cv-fp-no`, `cv-fp-p`, `cv-fp-sec`, `cv-fp-split`, `cv-id-sec`, `cv-lvs-sec`, `cv-nc`, `cv-ru-sec`, `cv-st-sec`, `cv-var-sec` | Section frame and head | both boards · every section (.fp-sec, .fp-hd, number cubes) | Section (SEC) with its head; number cubes are Cube (CUB) | R5 | canvas |
| `cv-fp-op`, `cv-fp-op--api`, `cv-fp-op--mcp` | Operation chips in section heads | both boards · section heads (op chips with icons) | Badge (BDG) or Chip (CHP) operation variant | R5 | canvas |
| `cv-fha`, `cv-fha--xl`, `cv-fha__d`, `cv-fha__l`, `cv-hero`, `cv-hero__copy`, `cv-hero__cta`, `cv-hero__dot`, `cv-hero__eye`, `cv-hero__lede`, `cv-hero__links`, `cv-hero__title`, `cv-hi`, `cv-in-av`, `cv-in-ch`, `cv-in-ln`, `cv-in-tt` | Hero: title, lede, call, connectors | 1 of 2 · hero; 2 of 2 · Build with Firehorse (call pills) | Hero section (HER) and Button (BTN) pill variant | R5 | canvas |
| `cv-cpw`, `cv-eye`, `cv-eye--xs`, `cv-eye__seg`, `cv-fpl`, `cv-hce`, `cv-hring`, `cv-hunit`, `cv-hunit__in`, `cv-sgc`, `cv-sgch`, `cv-sgi`, `cv-sgm`, `cv-tnode`, `cv-tree-at`, `cv-xi` | Hero: the unit in its etched ring and the lever tree | 1 of 2 · hero specimen v2, etched ring, setting pills | a Lever tree composite (expected) or Specimen (SPC) variant | R5 | canvas |
| `cv-ff`, `cv-ff--acts`, `cv-ff__k`, `cv-ff__v`, `cv-ffb`, `cv-ffs`, `cv-ffs--etched`, `cv-fg`, `cv-fg--bars`, `cv-fg--cells` | Facts row | 1 of 2 · facts row under the hero | Metrics strip (fh-metrics) facts variant | R5 | canvas |
| `cv-lvp`, `cv-lvp--1`, `cv-lvp--2`, `cv-lvs`, `cv-lvstage`, `cv-lvstage__in`, `cv-lvt`, `cv-lvt__r`, `cv-lvt__r--1`, `cv-lvt__r--2`, `cv-lvt__tab`, `cv-lvt__tab--1`, `cv-lvt__tab--2`, `cv-lvt__tabs`, `cv-spc`, `cv-spc__k`, `cv-spc__n`, `cv-spc__o`, `cv-spc__o--sw`, `cv-spc__row`, `cv-xo` | 01 Levers: tabs, rows, stage | 1 of 2 · 01 Levers and tokens (round 7: two tabs, one row per lever) | Tabs (fh-tabs) and a lever-table variant of the data table | R5 | canvas |
| `cv-c-at`, `cv-c-cm`, `cv-c-kw`, `cv-c-ln`, `cv-c-nm`, `cv-c-st`, `cv-c-tg`, `cv-cb`, `cv-cb__acts`, `cv-cb__bar`, `cv-cb__btn`, `cv-cb__p`, `cv-cb__p--1`, `cv-cb__p--2`, `cv-cb__p--3`, `cv-cb__p--4`, `cv-cb__p--5`, `cv-cb__r`, `cv-cb__r--1`, `cv-cb__r--2`, `cv-cb__r--3`, `cv-cb__r--4`, `cv-cb__r--5`, `cv-cb__tabs`, `cv-cl` | Code panel with tabs | both boards · code block with tabs | Code panel (sx-code / fh code) tabbed variant | R5 | canvas |
| `cv-c1`, `cv-c2`, `cv-c3`, `cv-cpy`, `cv-tk`, `cv-tkh`, `cv-tkl`, `cv-tkuse`, `cv-tkx`, `cv-w3c`, `cv-w3c--none` | Token table | 1 of 2 · 02 Code · token table | Data table (DTB) token variant | R5 | canvas |
| `cv-ifc`, `cv-ifc-pair`, `cv-ifc__aud`, `cv-ifc__hd`, `cv-ifc__list`, `cv-ifc__note`, `cv-ifc__note--mcp`, `cv-ifc__row`, `cv-ifc__t` | Interface pair (inside Code since 2026-11-28; request and answer moved to the code panel's API and MCP tabs) | 1 of 2 · interface pair | Card (CRD) pair with Cube icon (CUB) | R5 | canvas |
| `cv-grh`, `cv-grh__id`, `cv-grh__n`, `cv-grh__t`, `cv-kc`, `cv-kc--here`, `cv-kc-grid`, `cv-kc-grid--3`, `cv-kc__arr`, `cv-kc__go`, `cv-kc__hit`, `cv-kc__k`, `cv-kc__n`, `cv-kc__s`, `cv-kc__slot`, `cv-kc__spec`, `cv-kc__top` | Index cards and group heads | 1 of 2 · 03 Variants; 2 of 2 · 04 States (index cards) | Card in a ruled grid (CRD) index variant | R5 | canvas |
| `cv-an`, `cv-an--gap`, `cv-an__c`, `cv-emp`, `cv-emp__ic` | Stages and empty states | 2 of 2 · states, do and don't, facets (empty state) | Stage (site-stage → Specimen) and Notice EMP-2.1 | R5 | canvas |
| `cv-dd__k`, `cv-dd__k--do`, `cv-dd__k--dont`, `cv-ddr`, `cv-ddr__h`, `cv-sev`, `cv-sev--err`, `cv-sev--warn`, `cv-tb`, `cv-tb__more`, `cv-tb__rule` | Rules table, do and don't | 2 of 2 · 06 Rules and examples | Data table (DTB) and a Do/Don't composite | R5 | canvas |
| `cv-ix`, `cv-ix__c` | Used-by grid | 2 of 2 · 07 Composition (used by) | Card in a ruled grid (CRD) compact variant | R5 | canvas |
| `cv-ccend`, `cv-ccflow`, `cv-ccm`, `cv-ccm__row`, `cv-ccs`, `cv-ccstep`, `cv-ccstep__n`, `cv-ccstep__stage`, `cv-ccsw`, `cv-csc`, `cv-vh` | Cascade (the end of Customize since 2026-11-28) | 2 of 2 · 09 Cascade (four steps, tone picker) | a Steps / flow composite (expected) | R5 | canvas |
| `cv-xchip`, `cv-xchip--plain` | Tag chips (facets) | 2 of 2 · 05 Facets | Chip (CHP) plain variant | R5 | canvas |
| `cv-pn`, `cv-pn__c`, `cv-pn__c--prev`, `cv-pn__c--next`, `cv-pn__c--none`, `cv-pn__k` | Pager (previous and next) | none: added by Rascode 2026-11-28 in the boards' card language | Pager (sx-pn) restyled, or a Pager composite (expected) | R5 | added |
| `cv-hero--wide`, `cv-hunit--wide` | Hero for wider units (composites and up) | none: added by Rascode 2026-11-28; unit beside the copy, title on its own row | Hero composite variant (expected) | R5 | added |
| `cv-bld`, `cv-bld-pair`, `cv-bld__hd`, `cv-bld__eye`, `cv-bld__pts`, `cv-bld__go` | Build with Firehorse cards: cube, who it is for, what you get, the header's square button | 2 of 2 · Build with Firehorse (reworked by Rascode's review, 2026-11-28) | Card (CRD) with Cube (CUB) and a list; button is the hero action (cv-fha--xl) | R5 | added |
| `cv-hunit--set`, `cv-lvstage--set`, `cv-cpw--bare` | Setting sets: one example in the hero and Customize, picked by the levers that tell the examples apart; a hero with no levers | none: added by Rascode's review, 2026-11-28 | Hero composite variant (expected) | R5 | added |
| (site chrome) `.cv-page .hx-meter`, `html:has(.cv-page)` | Flat black page, no backdrop grid or side rules, level rail edge to edge with only the current level in colour | 1 of 2 · header and level rail | the site shell's own styles (site/levels.css) once the level landings follow | R5 | added |
