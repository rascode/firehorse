# Firehorse Index

> Every Firehorse component, group and variant has a stable ID, v1.0.0-beta.4. People
> name what they want by ID instead of describing it ("use CHP-1.3", "swap the
> pricing badge for TIR"). Look the ID up here, then open that family's file for
> its markup. Generated from https://firehorse.design. Rules: [system.md](system.md). Shared markup
> (page chrome, class index): [components.md](components.md). Machine-readable: [index.json](../index.json).

## How IDs work

- A **family** ID is three letters: `EYE` is the eyebrow pill family.
- A **group** adds a number: `EYE-5` is the eyebrow pill's parts (index, segments, count).
- A **variant** adds a dot: `EYE-5.2` is one specific treatment in that group.
  Variants that share the number before the dot are siblings.
- IDs are stable. A retired ID is never reused; new variants take the next number
  in their group. Retired IDs that moved are listed under [Former IDs](#former-ids).
- On the site, every demo shows its ID. Click an ID to copy it with its markup.
- Each family has its own file, `families/<id>.md` (`families/chp.md` for `CHP`), with every
  group and variant and its markup. Read only the files for what you build.
- When a person gives you an ID, use that family, group or variant's markup and
  classes, keep its structure, and change only the content. If an ID isn't listed
  here (or under Former IDs), say so; don't guess.

## Families

| ID | Name | Layer | Section | Groups | Markup | Demo |
|---|---|---|---|---|---|---|
| `NEU` | Neutral ramp | setting | Foundations | — | [families/neu.md](families/neu.md) | [open](https://firehorse.design/settings/neutral/) |
| `TON` | Tones | setting | Foundations | — | [families/ton.md](families/ton.md) | [open](https://firehorse.design/settings/tones/) |
| `TYP` | Type | setting | Foundations | 1 Type presets (4) | [families/typ.md](families/typ.md) | [open](https://firehorse.design/settings/type/) |
| `SPC` | Space | setting | Foundations | — | [families/spc.md](families/spc.md) | [open](https://firehorse.design/settings/spacing/) |
| `RAD` | Radius | setting | Foundations | — | [families/rad.md](families/rad.md) | [open](https://firehorse.design/settings/radius/) |
| `ELV` | Elevation | setting | Foundations | — | [families/elv.md](families/elv.md) | [open](https://firehorse.design/settings/elevation/) |
| `SZS` | Size scale | setting | Foundations | 1 Steps (5) | [families/szs.md](families/szs.md) | [open](https://firehorse.design/settings/size-scale/) |
| `DEN` | Density and spacers | setting | Foundations | 1 Spacers (15) | [families/den.md](families/den.md) | [open](https://firehorse.design/settings/density/) |
| `WTR` | Width tiers | setting | Foundations | 1 Tiers (5) | [families/wtr.md](families/wtr.md) | [open](https://firehorse.design/settings/width-tiers/) |
| `TGT` | Target floor | setting | Foundations | — | [families/tgt.md](families/tgt.md) | [open](https://firehorse.design/foundations/target-floor/) |
| `WRT` | Word rotator | segment | Foundations | 1 Word rotator (2) | [families/wrt.md](families/wrt.md) | [open](https://firehorse.design/foundations/word-rotator/) |
| `MOT` | Motion | setting | Motion | 1 Entrances (10) · 2 Sequences (2) · 3 Scroll-linked (5) · 4 Choreography (4) · 5 Drift (8) | [families/mot.md](families/mot.md) | [open](https://firehorse.design/motion/motion/) |
| `STK` | Vcluster | segment | Layout | 1 Vcluster (3) | [families/stk.md](families/stk.md) | [open](https://firehorse.design/layout/vcluster/) |
| `CLS` | Hcluster | segment | Layout | 1 Hcluster (3) | [families/cls.md](families/cls.md) | [open](https://firehorse.design/layout/hcluster/) |
| `GRD` | Auto grid | segment | Layout | — | [families/grd.md](families/grd.md) | [open](https://firehorse.design/layout/auto-grid/) |
| `SPT` | Spacer | segment | Columns | 1 Spacer (3) | [families/spt.md](families/spt.md) | [open](https://firehorse.design/layout/spacer/) |
| `COL` | Columns | segment | Columns | 1 Columns (3) · 2 Compositions (3) | [families/col.md](families/col.md) | [open](https://firehorse.design/layout/columns/) |
| `MST` | Masthead | composite | Masthead | 1 Header (3) · 2 Lockup (1) · 3 App bar (4) · 4 App bar layouts (4) · 5 Crumb trail (3) | [families/mst.md](families/mst.md) | [open](https://firehorse.design/layout/masthead/) |
| `BKD` | Backdrop | composite | Backdrop | 1 Backdrop (2) · 2 Frost (1) · 3 Blueprint (1) · 4 Chooser (1) | [families/bkd.md](families/bkd.md) | [open](https://firehorse.design/layout/backdrop/) |
| `AUT` | Sign in & sign up | composite | Forms | 1 Layouts (4) · 2 Method (1) | [families/aut.md](families/aut.md) | [open](https://firehorse.design/forms/sign-in-and-sign-up/) |
| `FLD` | Fields | segment | Fields & choices | 1 Labelled field (7) · 2 Dictation (3) · 3 Quiet (3) · 4 Password reveal (1) · 6 Controls (13) · 7 Range field (3) · 8 Progress field (4) | [families/fld.md](families/fld.md) | [open](https://firehorse.design/segments/fields/) |
| `SEG` | Segment switch | segment | Fields & choices | 1 Switch (3) · 2 Toggle (5) | [families/seg.md](families/seg.md) | [open](https://firehorse.design/segments/segment-switch/) |
| `CHO` | Choices | segment | Fields & choices | 1 Choice row (2) | [families/cho.md](families/cho.md) | [open](https://firehorse.design/segments/choices/) |
| `OPT` | Option | composite | Fields & choices | 1 Option (5) | [families/opt.md](families/opt.md) | [open](https://firehorse.design/composites/option/) |
| `UPD` | Upload | segment | Fields & choices | 1 Compact dropzone (4) · 2 Dropzone (4) | [families/upd.md](families/upd.md) | [open](https://firehorse.design/segments/upload/) |
| `TAG` | Tag field | segment | Fields & choices | 1 Field (1) · 2 Inline (4) | [families/tag.md](families/tag.md) | [open](https://firehorse.design/forms/tag-field/) |
| `DTB` | Datatable | composite | Data | 1 Datatable (1) | [families/dtb.md](families/dtb.md) | [open](https://firehorse.design/data/datatable/) |
| `TBL` | Table | composite | Table | 1 Table (1) · 2 Caption head (1) · 3 Record table (4) · 4 Row spacing (1) · 5 Table surface (12) · 6 Table components (6) | [families/tbl.md](families/tbl.md) | [open](https://firehorse.design/data/table/) |
| `MET` | Metric tiles | composite | Metrics | 1 Metric tile (11) · 2 Spread tiles (8) · 3 Icon looks (3) · 4 Parts (2) | [families/met.md](families/met.md) | [open](https://firehorse.design/data/metric-tiles/) |
| `MED` | Media | segment | Values | 1 Thumbnail (3) · 2 Sets (2) | [families/med.md](families/med.md) | [open](https://firehorse.design/segments/media-segment/) |
| `STS` | Stat | segment | Values | 1 Stat (3) · 2 Layout (2) | [families/sts.md](families/sts.md) | [open](https://firehorse.design/segments/stat/) |
| `INV` | Invoice | composite | Invoice | 1 Sheet (3) · 2 Pay (1) | [families/inv.md](families/inv.md) | [open](https://firehorse.design/commerce/invoice/) |
| `THM` | Brand theme file | setting | Theming | — | [families/thm.md](families/thm.md) | [open](https://firehorse.design/theming/brand-theme-file/) |
| `THS` | Theme select | segment | Themes | 1 Select (1) · 2 Colour menu (1) | [families/ths.md](families/ths.md) | [open](https://firehorse.design/theming/theme-select/) |
| `BTN` | Button | segment | Actions | 1 Solid (7) · 2 Quiet (6) · 3 States (3) · 4 Icon (4) · 5 Pill (2) · 6 Menu (5) | [families/btn.md](families/btn.md) | [open](https://firehorse.design/segments/button/) |
| `ACT` | Action & link | segment | Actions | 1 Action (2) · 2 Link (2) · 3 Cue (2) | [families/act.md](families/act.md) | [open](https://firehorse.design/segments/link/) |
| `MRK` | Markers | segment | Actions | 1 Markers (1) | [families/mrk.md](families/mrk.md) | [open](https://firehorse.design/composites/actions/markers/) |
| `BDG` | Badge | segment | Actions | 1 Label (4) · 2 Count (4) · 3 Dot (6) · 4 Key (3) | [families/bdg.md](families/bdg.md) | [open](https://firehorse.design/segments/badge/) |
| `HDL` | Handle | segment | Actions | 1 Handle (2) | [families/hdl.md](families/hdl.md) | [open](https://firehorse.design/segments/handle/) |
| `ACR` | Action rail | composite | Actions | 1 Action rail (4) | [families/acr.md](families/acr.md) | [open](https://firehorse.design/composites/action-rail/) |
| `EYE` | Eyebrow pill | segment | Actions | 1 Lines (7) · 2 Shapes (4) · 3 Fills (4) · 4 Edges (2) · 5 Parts (4) · 6 Sentences (3) | [families/eye.md](families/eye.md) | [open](https://firehorse.design/composites/actions/eyebrow-pill/) |
| `CHP` | Chips | segment | Actions | 1 Kinds (4) · 2 Parts (3) · 3 Chip cards (5) | [families/chp.md](families/chp.md) | [open](https://firehorse.design/segments/chip/) |
| `CUB` | Cubes | segment | Actions | 1 Cubes (9) · 2 Cube cards (4) · 3 Facts list (1) | [families/cub.md](families/cub.md) | [open](https://firehorse.design/segments/cube/) |
| `AVT` | Avatars | segment | Avatars | 1 Shapes (5) · 2 Presence (5) · 3 Lines (3) · 4 Generated (8) · 5 Groups (6) · 6 Kinds (6) | [families/avt.md](families/avt.md) | [open](https://firehorse.design/segments/avatar/) |
| `HGR` | Heading group | composite | Content | 1 Heading group (4) · 2 Head (5) | [families/hgr.md](families/hgr.md) | [open](https://firehorse.design/composites/heading-group/) |
| `MLN` | Meta line | composite | Content | 1 Meta line (4) | [families/mln.md](families/mln.md) | [open](https://firehorse.design/composites/meta-line/) |
| `XPL` | Exploded view | composite | Content | 1 Exploded view (1) | [families/xpl.md](families/xpl.md) | [open](https://firehorse.design/composites/content/exploded-view/) |
| `LGS` | Logo strip | composite | Content | 1 Logo strip (1) | [families/lgs.md](families/lgs.md) | [open](https://firehorse.design/composites/content/logo-strip/) |
| `CRD` | Card in a ruled grid | composite | Content | — | [families/crd.md](families/crd.md) | [open](https://firehorse.design/composites/content/card-in-a-ruled-grid/) |
| `TIL` | Tiles | composite | Content | 1 Index tiles (2) · 2 Launch tiles (3) | [families/til.md](families/til.md) | [open](https://firehorse.design/composites/content/tiles/) |
| `NOD` | Node | segment | Content | 1 Dot (4) · 2 Icon (2) | [families/nod.md](families/nod.md) | [open](https://firehorse.design/segments/node/) |
| `RAL` | Rail | segment | Content | 1 Line (3) · 2 State (2) | [families/ral.md](families/ral.md) | [open](https://firehorse.design/segments/rail/) |
| `STM` | Stamp | segment | Content | 1 Time (3) · 2 Look (2) | [families/stm.md](families/stm.md) | [open](https://firehorse.design/segments/stamp/) |
| `STA` | Stats strip | composite | Content | — | [families/sta.md](families/sta.md) | [open](https://firehorse.design/composites/content/stats-strip/) |
| `CKL` | Checklist | composite | Content | — | [families/ckl.md](families/ckl.md) | [open](https://firehorse.design/composites/content/checklist/) |
| `STP` | Steps | segment | Content | 1 Steps (1) · 2 Form steps (1) | [families/stp.md](families/stp.md) | [open](https://firehorse.design/composites/content/steps/) |
| `CAR` | Carousel | composite | Content | — | [families/car.md](families/car.md) | [open](https://firehorse.design/composites/content/carousel/) |
| `LST` | List & timeline | composite | Content | 1 Row (8) | [families/lst.md](families/lst.md) | [open](https://firehorse.design/composites/content/list-and-timeline/) |
| `FOL` | Text fold | segment | Content | 1 Text fold (3) | [families/fol.md](families/fol.md) | [open](https://firehorse.design/composites/content/text-fold/) |
| `IMS` | Image stack | composite | Content | 1 Image stack (2) · 2 Viewer (1) | [families/ims.md](families/ims.md) | [open](https://firehorse.design/composites/content/image-stack/) |
| `DET` | Code and divider | segment | Content | — | [families/det.md](families/det.md) | [open](https://firehorse.design/composites/content/code-and-divider/) |
| `TIR` | Pricing tiers | composite | Content | — | [families/tir.md](families/tir.md) | [open](https://firehorse.design/composites/content/pricing-tiers/) |
| `FEA` | Features | composite | Content | — | [families/fea.md](families/fea.md) | [open](https://firehorse.design/composites/content/features/) |
| `TST` | Testimonial | composite | Content | — | [families/tst.md](families/tst.md) | [open](https://firehorse.design/composites/content/testimonial/) |
| `TML` | Timelines | composite | Timelines | 1 Timelines (4) · 2 Activity log (1) · 3 Entry (3) | [families/tml.md](families/tml.md) | [open](https://firehorse.design/composites/content/timelines/) |
| `TAB` | Tabs | composite | Bars & tabs | — | [families/tab.md](families/tab.md) | [open](https://firehorse.design/composites/navigation/tabs/) |
| `NAV` | Navigation | composite | Bars & tabs | 1 Nav links (4) · 2 Search (1) · 3 Stepper (1) · 4 Pagination (1) · 5 Sidenav (2) | [families/nav.md](families/nav.md) | [open](https://firehorse.design/composites/navigation/navigation/) |
| `MEG` | Mega panel | composite | Drawers & menus | 1 Default (1) · 2 Headed (1) · 3 Tile panel (1) | [families/meg.md](families/meg.md) | [open](https://firehorse.design/composites/navigation/mega-panel/) |
| `DRW` | Drawer | composite | Drawers & menus | 1 Drawer (1) | [families/drw.md](families/drw.md) | [open](https://firehorse.design/composites/navigation/drawer/) |
| `DRP` | Menu | component | Drawers & menus | 1 Default (2) · 2 Tile menu (1) · 3 Context menu (1) · 4 Rich menu (1) | [families/drp.md](families/drp.md) | [open](https://firehorse.design/components/menus-as-rows/) |
| `ACC` | Accordion | composite | Overlays & feedback | — | [families/acc.md](families/acc.md) | [open](https://firehorse.design/composites/overlays/accordion/) |
| `DLG` | Dialog, menu, toast | composite | Overlays & feedback | — | [families/dlg.md](families/dlg.md) | [open](https://firehorse.design/composites/overlays/dialog-menu-toast/) |
| `IND` | Indicator | segment | Overlays & feedback | 1 Spinner (2) · 2 Skeleton (3) · 3 Progress (3) · 4 Meter (3) · 5 Ring (2) | [families/ind.md](families/ind.md) | [open](https://firehorse.design/segments/indicator/) |
| `FBK` | Feedback | segment | Overlays & feedback | — | [families/fbk.md](families/fbk.md) | [open](https://firehorse.design/composites/overlays/feedback/) |
| `EMP` | Empty state & banner | composite | Overlays & feedback | 1 Banner (2) · 2 Notice (4) | [families/emp.md](families/emp.md) | [open](https://firehorse.design/composites/overlays/empty-state-and-banner/) |

## Former IDs

IDs retired before or since release, and what replaced them. Use the new ID.

| Was | Now |
|---|---|
| `ACT-1.3` | `ACT-1.1` |
| `ACT-1.4` | `ACT-1.2` |
| `ACT-3.3` | `ACT-3.1` |
| `ACT-3.4` | `ACT-3.2` |
| `AUT-01` | `AUT-1.1` |
| `AUT-02` | `AUT-1.2` |
| `AUT-03` | `AUT-1.3` |
| `AUT-04` | `AUT-2.1` |
| `AVG` | `AVT-4` |
| `AVK` | `AVT-5` |
| `AVR` | `AVT` |
| `AVS` | `AVT-1` |
| `AVS-01` | `AVT-1.1` |
| `AVS-02` | `AVT-1.2` |
| `AVS-03` | `AVT-1.3` |
| `AVS-04` | `AVT-1.4` |
| `AVS-05` | `AVT-1.5` |
| `AVZ` | `AVT-2` |
| `BRG` | `BTN-6` |
| `BRG-1` | `BTN-6` |
| `BRG-1.1` | `BTN-6.1` |
| `BRG-1.2` | `BTN-6.4` |
| `BRG-1.3` | `BTN-6.5` |
| `BRG-2` | `BTN-6` |
| `BRG-2.1` | `BTN-6.2` |
| `BRG-2.2` | `BTN-6.2` |
| `BRG-3` | `BTN-6` |
| `BRG-3.1` | `BTN-6.1` |
| `BRG-3.2` | `BTN-6.3` |
| `BTN-01` | `BTN-1.1` |
| `BTN-02` | `BTN-1.2` |
| `BTN-03` | `BTN-2.1` |
| `BTN-04` | `BTN-2.1` |
| `BTN-05` | `BTN-2.2` |
| `BTN-06` | `BTN-1.6` |
| `BTN-07` | `BTN-3.1` |
| `BTN-08` | `BTN-3.2` |
| `BTN-09` | `BTN-1.1` |
| `CHC` | `CHP-3` |
| `CHC-01` | `CHP-3.1` |
| `CHC-02` | `CHP-3.2` |
| `CHC-03` | `CHP-3.3` |
| `CHC-04` | `CHP-3.4` |
| `CHP-01` | `CHP-1.1` |
| `CHP-02` | `CHP-1.2` |
| `CHP-03` | `CHP-1.3` |
| `CHP-04` | `CHP-1.4` |
| `CHP-05` | `CHP-2.1` |
| `CHP-06` | `CHP-2.2` |
| `CHP-07` | `CHP-2.3` |
| `CUB-01` | `CUB-1.1` |
| `CUB-02` | `CUB-1.2` |
| `CUB-03` | `CUB-1.3` |
| `CUB-04` | `CUB-1.4` |
| `CUC` | `CUB-2` |
| `CUC-01` | `CUB-2.1` |
| `CUC-02` | `CUB-2.2` |
| `CUC-03` | `CUB-2.3` |
| `EYE-01` | `EYE-6.1` |
| `EYE-02` | `EYE-1.1` |
| `EYE-03` | `EYE-1.5` |
| `EYE-04` | `EYE-1.6` |
| `EYE-05` | `EYE-1.7` |
| `EYE-06` | `EYE-2.1` |
| `EYE-07` | `EYE-2.2` |
| `EYE-08` | `EYE-2.3` |
| `EYE-09` | `EYE-1.2` |
| `EYE-10` | `EYE-3.1` |
| `EYE-11` | `EYE-3.2` |
| `EYE-12` | `EYE-3.3` |
| `EYE-13` | `EYE-4.1` |
| `EYE-14` | `EYE-4.2` |
| `EYE-15` | `EYE-3.4` |
| `EYE-16` | `EYE-2.4` |
| `EYE-17` | `EYE-5.1` |
| `EYE-18` | `EYE-5.2` |
| `EYE-19` | `EYE-5.3` |
| `EYE-20` | `EYE-6.2` |
| `EYE-21` | `EYE-6.3` |
| `EYE-22` | `EYE-1.1` |
| `EYE-23` | `EYE-1.3` |
| `FBK-1` | `IND-2` |
| `FBK-1.1` | `IND-2.2` |
| `KVL` | `TBL-3` |
| `KVL-1` | `TBL-3` |
| `KVL-1.1` | `TBL-3.1` |
| `KVL-1.2` | `TBL-3.2` |
| `KVL-1.3` | `TBL-3.3` |
| `KVL-2` | `TBL-4` |
| `KVL-2.1` | `TBL-4.1` |
| `MET-3.4` | `MET-3.3` |
| `MRK-01` | `EYE` |
| `MRK-1.2` | `BDG-1.1` |
| `MRK-02` | `MRK-1.1` |
| `MRK-03` | `BDG-1.1` |
| `PRP` | `TBL-3` |
| `PRP-1` | `TBL-3` |
| `PRP-1.1` | `TBL-3.1` |
| `PRP-1.2` | `TBL-3.2` |
| `PRP-1.3` | `TBL-3.3` |
| `RVW` | `TBL-3` |
| `RVW-1` | `TBL-3` |
| `TAG-01` | `TAG-1.1` |
| `TAG-02` | `TAG-2.1` |
| `TAG-03` | `TAG-2.2` |
| `TAG-04` | `TAG-2.3` |
| `TAG-05` | `TAG-2.4` |
| `TIL-3` | `OPT-1` |
| `TIL-3.1` | `OPT-1.2` |
| `TIL-3.2` | `OPT-1.3` |
| `TIL-3.3` | `OPT-1.4` |
| `TIL-3.4` | `OPT-1.5` |
| `TML-01` | `TML-1.1` |
| `TML-02` | `TML-1.3` |
| `TML-03` | `TML-1.4` |
| `TML-04` | `TML-1.2` |
| `UPL` | `UPD` |
| `UPL-1` | `FLD-7` |
| `UPL-2` | `UPD-1` |
| `WRT-01` | `WRT-1.1` |
| `WRT-02` | `WRT-1.2` |
