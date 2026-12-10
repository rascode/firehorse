# Firehorse addresses and categories

Opened 2026-11-22. The public catalog address, the directory a category owns, and the category list for every level. Categories are not a fixed six. Each level has as many as its families need.

The builders today are `familyPath` in `core/scripts/levels.mjs` and `idPath` / `variantPath` in `core/scripts/families.mjs`. A family page is `/${level}/${slug}/`. A group page appends the Index id (`/parts/avatars/avt-1/`). A variant page appends the id again with the dot turned into a hyphen (`/parts/avatars/avt-1/avt-1-1/`). Slugs are declared in `core/site/levels.json`. Forwards for retired pages live in `core/site/moved-pages.json`.

`release.json` already has a `category` on each family. That field is the product area (content, commerce, admin, pro, audio). It is not the directory. This plan adds a directory, stored separately, and does not reuse that field.

## The address

```
/parts/user                    directory
/parts/avatar                  family
/parts/avatar/shapes           group
/parts/avatar/shapes/rounded   variant (item)
```

A directory is `/{level}/{category}`. It lists the families tagged with that category and links to them.

A family is `/{level}/{name}`. The name is the singular slug (`avatar`, not `avatars`, and not the Index code). The category is not a prefix. Avatar stays `/parts/avatar` if its directory changes.

A group is `/{level}/{name}/{group}` and a variant is `/{level}/{name}/{group}/{variant}`, using singular slugs of the Index **names**, not the Index numbers. `AVT-1` (Shapes) is `/parts/avatar/shapes`. `AVT-1.1` (Rounded) is `/parts/avatar/shapes/rounded`. The Index id (`AVT-1.1`) stays the catalog identity; it does not appear in the path. Slugs are unique under their parent. A rename updates the slug and adds a forward from the old path. A retired Index id is never reused, so the catalog row can keep the old slug history via forwards without giving the id to a new item.

One Index id has one address. A group that lives on the same level as its parent folds under that parent. `FLD-1` (Labelled field) is `/stacks/field/labelled-field`. A group that was given its own level keeps its own name. Cube is a part, and facts list is a pattern, so facts list is `/patterns/facts-list`.

A category key and a family slug on the same level cannot be the same string. Where the only family wears the category's name, no directory is emitted and the family page is the shelf. `/tokens/type` is the type family. Where the category has several families, the directory takes the category word and the namesake family keeps a distinct slug. `/tokens/space` is the directory. `/tokens/spacing` is the space scale.

Essay pages stay put: `/foundations/`, `/guidelines/`, `/legal/`, `/theming/`, `/agents/`, `/developer/`, `/motion/`. This cutover is the level catalog.

## Item pages (one variant)

A variant address is also the landing page for that one item: one specimen, full detail. It is not a second path. `/parts/avatar/shapes/rounded` is both AVT-1.1 in the catalog and the item page for Rounded.

The path says the names. Shape is the variant slug under its group. There is no Index number in the path and no `?shape=`. Skipping the group (`/parts/avatar/rounded`) is not an address.

| Shape (Index name) | Index id | Address |
|---|---|---|
| Rounded | `AVT-1.1` | `/parts/avatar/shapes/rounded` |
| Circle | `AVT-1.2` | `/parts/avatar/shapes/circle` |
| Oval | `AVT-1.3` | `/parts/avatar/shapes/oval` |
| Squircle | `AVT-1.4` | `/parts/avatar/shapes/squircle` |
| Square | `AVT-1.5` | `/parts/avatar/shapes/square` |

The item page is a new template (one specimen, its detail). The family and group pages stay the lists. Until that template exists, the variant path still answers with today's family-doc chrome.

### Query string

The path is the item. Query only changes how that specimen is shown on the same page. It never changes which Index id is the hero. Settled for Avatar (see [`item-address-plan.md`](item-address-plan.md)):

`?line=solid&color=violet&size=xl&status=online&kind=person`

Named tones only for `color` (no free hex). Other families get their own lever map later.

## How a family is filed

The directory is the job of the family, not the product area it shipped under. A cube displays a figure, so it is Value, even though `release.json` files it under actions. A computed field takes the directory of the value it returns. A formula that yields money is Value. Formula, lookup, and rollup are not directories.

Empty directories are recorded and get a page when the first family is tagged. Place is one of these.

## Tokens

What the token sets. Seven directories. Motion and theme are included because those families exist (`MOT`, `THM`, `MTL`, `SPD`, `DTH`) even where the V1 level page has not listed them yet.

| Directory | Families |
|---|---|
| Color | Neutral ramp `NEU`, Tones `TON` |
| Type | Type `TYP`, Text align helpers `HLP` |
| Space | Space `SPC` at `/tokens/spacing`, Size scale `SZS`, Density `DEN`, Width tiers `WTR`, Target floor `TGT` |
| Radius | Radius `RAD`. One family, so `/tokens/radius` is the family page and no directory is emitted. |
| Elevation | Elevation `ELV`. Same as radius. |
| Motion | Motion `MOT`, The motion layer `MTL`, Speed blur `SPD`, Dither `DTH` |
| Theme | Brand theme file `THM` |

`/tokens/type` is the family page. `/tokens/space` is the directory and links to `/tokens/spacing`.

## Parts

What the piece is. Ten directories. Place is empty.

| Directory | Families |
|---|---|
| User | Avatars `AVT` |
| Text | Text fold `FOL`, Code and divider `DET`, Word rotator `WRT` |
| Value | Stat `STS`, Cube `CUB`, Gauge `GAU` |
| Time | Stamp `STM` |
| Choice | Choices `CHO`, Segment switch `SEG`, Tag field `TAG` |
| Media | Media `MED`, Thumbnails `THB`, Image field `IMF`, Upload `UPD` |
| Action | Button `BTN`, Action and link `ACT`, Badge `BDG`, Eyebrow pill `EYE`, Chips `CHP`, Handle `HDL`, Chip rules `SCR` |
| Field | Fields `FLD`, Entity picker `ENT`, Key fields `KEY` |
| Layout | Stack `STK`, Cluster `CLS`, Auto grid `GRD`, Columns `COL`, Spacer `SPT`, Guides `GDS` |
| Feedback | Indicator `IND`, Feedback `FBK` |
| Navigation | Breadcrumb `MRK` |
| Theme | Theme select `THS` |
| Frame | Node `NOD`, Rail `RAL`, Steps `STP` |
| Place | none yet |

## Fields

The field layer is `VAL`. Directories follow the value, and they cover the ten groups already in `release.json` (`text-numbers`, `choices`, `dates-times`, `people-places`, `business-ids`, `media`, `barcode`, `crypto`, `secrets`, `computed-system`). People and places split. Time stands on its own. Computed does not get a directory.

| Directory | What lands here |
|---|---|
| User | Names, email, phone, username, pronouns, honorific, initials, nationality, language |
| Place | Street, city, region, postal code, country, latitude, longitude |
| Text | Short and long text, title, slug, URL, markdown, transcript |
| Value | Whole and decimal numbers, quantity, percent, money, crypto amount, bitrate |
| Time | Date, time, datetime, timestamp, duration, created and updated |
| Choice | Status, priority, checkbox, tags, and any closed set (currency code, mime type, codec) |
| Media | Image, document, audio, waveform, barcode image |
| Key | Business identifiers, barcodes and ISBNs, hashes, wallet addresses, secrets, system ids |

A coordinate is Place and an email is User, including when the stored shape is a number or a string. `/fields/email` is the family-style address for a field type, because a field type has no `AVT-1.1`. The directory is `/fields/user`.

## Components

The block's job. Twelve directories. Website bands (hero, feature, proof) are sections, not components, except where a shipped family already is that band.

| Directory | Families |
|---|---|
| User | Social card `SCD`, Member card `MBR`, Profile headers `HDR`, Profile picker `PRF`, Account card `ACN`, Business cards `BIZ` |
| Text | Heading group `HGR`, Head `HGR-2` at `/stacks/heading-group/2`, Meta line `MLN`, Captions `CAP` |
| Value | Metric tiles `MET`, Landing metric row `TMR`, Stats strip `STA`, Balance `BAL`, Invoice `INV`, Ledger `LDG`, Virtual card `VCD`, Cube cards `CUB-2` at `/stacks/cube/2` |
| Time | Timelines `TML`, Calendar pickers `CAL` |
| Choice | Option `OPT`, Checklist `CKL`, Environment selector `ENV` |
| Media | Image stack `IMS`, Carousel `CAR`, Cover art `CVR`, Audio player `PLY`, Playlist `TRK`, Reel `REL`, Mixer `MIX`, Posts and stories `SOC`, Story card `STY`, Wallpapers `WAL`, Slide layouts `SLD` |
| Action | Action rail `ACR`, Floating action bar `FAB` |
| Navigation | Navigation `NAV`, Tabs `TAB`, Tab bar `TBR`, Mega panel `MEG`, Drawer `DRW`, Dropdown menu `DRP`, Floating bar `DCK`, Admin dock `ADK`, Masthead `MST` |
| Overlay | Dialog, menu, toast `DLG`, Accordion `ACC`, Empty state and banner `EMP` |
| Data | Datatable `DTB`, Table `TBL`, List and timeline `LST`, Reference cell `REF`, Card catalog `CAT`, Record header `REC` |
| Feedback | Working indicator `WRK`, Connection status `CNX`, Tracker `TRA` |
| Layout | Backdrop `BKD`, Section card `SEC`, Tiles `TIL`, Card `CRD`, Stacking deck `DEK`, Render stages `STG` |
| Field | Sign in and sign up `AUT`, Composer `CPS`, Parameters `PRM`, Range field `FLD-7` at `/stacks/field/7`, Progress field `FLD-8` at `/stacks/field/8`, Labelled field `FLD-1` at `/stacks/field/1`, Dictation `FLD-2` at `/stacks/field/2` |
| Conversation | Chat `CHT` |

Dictation is a field that produces text. Its address follows the parent family, `/stacks/field/2`. The Text directory on the parts level is where the text fold lives. A directory may link across levels. It does not rewrite the address.

## Patterns

Page-sized compositions. The two families on the V1 patterns level, plus the pattern stylesheets in `core/src/patterns/` that have no Index family yet.

| Directory | Families |
|---|---|
| Menu | Menus as rows `DRP` |
| Value | Facts list `CUB-3` at `/patterns/facts-list` |
| Hero | Hero, Cinch `CIN` |
| Split | Etched split, offset panel |
| Call | CTA band |
| Story | Letter |
| Frame | Window frame, section head |

## Sections

Two kits, because both are real. Page sections are the bands of a website. Record sections are the sidecar library already built under `core/src/components/sections/` and `core/sections.json`, held in `release.json`.

Page sections. None of these have a family yet. Cinch is filed under patterns until a section family exists.

| Directory | What it is |
|---|---|
| Hero | The opening band |
| Feature | A band that explains a capability |
| Proof | Logos, stats, quotes |
| Offer | Pricing and the ask |
| Story | A long read |
| Close | Footer and the last band |

Record sections.

| Directory | Families |
|---|---|
| Properties | Properties `SPR` |
| Records | Records `SRC`, Board `SBD`, Matrix `SMX`, Tree `STR`, Links `SLK` |
| Writing | Code `SCO`, Document `SDO`, Diff `SDF`, Log `SLG` |
| Measure | Metrics `SMT`, Chart `SCV` |
| Files | Files `SFL`, Gallery `SGA` |
| Time | Timeline `STL`, Timetable `STT` |
| Conversation | Chat `SCH`, Activity `SAC`, Prompts `SPM` |
| Form | Form `SFM` |
| Stage | Stage `SSG` |
| Chrome | Section shell `SCT`, Sidebar `SBR` |

A form is a section (`SFM`) or a component (`AUT`). It is not a page template.

## Templates

The page. Seven directories. `TPL-1.4` form is not one of them. A page that is mostly a form uses Detail or Utility and hosts the form section.

| Directory | What it is | Existing family |
|---|---|---|
| Home | The front door | none yet |
| Landing | One area, or one campaign | `TPL-1.1` |
| Index | Every item of a kind | none yet |
| Category | A filtered list | `TPL-1.2` |
| Detail | One item | `TPL-1.3` |
| Utility | Empty, search, not found, legal | `TPL-1.5` |
| Shell | The app frame and the sidecar | `SHL`, `SDC`, `SDD` |

Slugs for the page types, so the directories and the pages stay distinguishable:

| Page | Address |
|---|---|
| Front door | `/templates/home` |
| Area landing | `/templates/landing` |
| All posts | `/templates/index` |
| A category of posts | `/templates/category` |
| One record | `/templates/detail` |
| An empty or missing page | `/templates/utility` |
| The app frame | `/templates/shell` |

## The database

Helm is the source of `release.json`. `firehorse.categories` and `firehorse.components.category_key` are that release category (Actions, Forms, Commerce), written by migration 425 and round-tripped in `packages/server/src/firehorse-catalog.ts`. Changing a category key cascades onto every family (`ON UPDATE CASCADE`). The next export then rewrites `release.json`, and the site build holds or shows whole docs sections from it. Groups and variants are not allowed a `category_key` (`components_kind_shape`). The index sync preserves `category_key` on a family and overwrites `page` from the Index on every run.

The directory is a new fact. It does not reuse `category_key`, `firehorse.categories`, or `components.page`.

### Add, and leave the release columns alone

One migration, all additive. New rows default to `hold`, which is the catalog's default deny: a row nobody has set does not publish.

`firehorse.directories` holds one shelf per level. `level` is `token`, `part`, `field`, `composite`, `section`, `template`, or `pattern`. `key` matches the same shape as a category key (`^[a-z][a-z0-9-]*$`). Unique on `(level, key)`. `status` defaults to `hold`.

`firehorse.components.directory_id` is a nullable reference to that table, `ON DELETE SET NULL`. A check constraint allows it on a family only, the same rule `category_key` already follows. Groups and variants stay null and read the family's directory through `family_id`. The index sync's `INSERT … ON CONFLICT DO UPDATE` must not gain this column. A column absent from that statement is left as it stands. Putting it in the insert list would null it on the next sync.

`firehorse.components.slug` is the singular name used in the address (`avatar`), nullable, families only, unique per `layer`. The sync must not write it either. Backfill it from `core/site/levels.json` for the 42 families already on a level, and from this document's tables for the rest. `spacing` stays the slug for `SPC`, so the space directory and the space family do not share a path.

No path column. The address is computed from `layer`, `slug`, and the Index numbers. A stored path would go stale the moment a slug changed, and the sync would be one more place that could overwrite it.

Register the new table and both columns in `namespaces/rascode/db/seeds/catalogs/rascodev-firehorse.catalog.yaml` in the same change (label, description, semantic type). The migration ends with `SELECT devops.register_schema_drift()`. `devops.schema_drift` stays empty. The schema binding for `firehorse` already exists (migration 425).

### Backfill without publishing

Insert every directory in this document as `hold`. Set `directory_id` and `slug` on each family in one transaction. Do not update `category_key`, `status`, `tier`, `page`, or `in_index`. Do not delete a component. An Index id that leaves the catalog is `in_index = false`, which is already the rule.

Do not seed the catalog from `release.json` after this. `seed` writes `category_key` from the manifest (`ON CONFLICT DO UPDATE SET category_key = EXCLUDED.category_key`) and would not know `directory_id`. The export (`buildFirehorseManifest`) keeps emitting `category` from `category_key`. Directories stay out of `release.json` until the site build reads them. Adding them to the manifest early would be an unknown key in a file the build treats as a contract.

Field groups follow the same caution. The eight field directories are not a rewrite of `firehorse.field_groups`. Insert the new group keys as `hold`. Leave `field_types.group_key` on the ten live groups until the forms page reads the new keys. Then one transaction moves each type and sets the old group to `hold`. A type with a null group drops off the forms page, so the new key is written in the same statement as the old one is left behind, never as a delete.

`firehorse.pages.path` is unique and is the hand-set status of a docs page. Do not `UPDATE` a path in place. Insert the new address as `hold`. Leave the old row. The level addresses (`/parts/avatars/`) are generated and most are not rows here. `components.page` is the docs page (`/actions/`), and the index sync overwrites it, so the level address never goes in that column.

### Then the site may cut over

The parity check fails the build when a family in `levels.json` disagrees with `directory_id` or `slug`. That check lands before any URL moves, so Helm and the site cannot drift.

Directories publish by setting their row to `live`. Family addresses move in the site builder, not by updating a path column. Forwards are files (`moved-pages.json`), generated from the old slug and the old `avt-1` / `avt-1-1` paths. After a forward exists, a `firehorse.pages` row for the new address can go `live`. The old row stays until nothing links to it, then goes `hold`. It is not deleted, so an export still knows the path.

`packages/server/src/firehorse-catalog.test.ts` covers the sync preserving `category_key` and nulling it on groups. Extend that test: a sync leaves `directory_id` and `slug` in place, and a group still has both null.

## Work

### 1. Tag the families in the database

Ship the migration and the catalog YAML. Backfill `firehorse.directories` as `hold` and set `directory_id` and `slug` on every family. Mirror the slug into `core/site/levels.json` for the 42 level families, still on the old URLs.

Singularize the slug (`avatars` becomes `avatar`). Keep `spacing` for `SPC`.

No URL changes in this step. The site keeps serving the old paths. `category_key` is untouched, and `release.json` exports as it does today.

### 2. One builder

Replace `familyPath`, `idPath`, and `variantPath` with one function used by the level pages, the breadcrumbs, prev and next, and the sitemap.

| Index id | Address |
|---|---|
| `AVT` | `/parts/avatar` |
| `AVT-1` | `/parts/avatar/shapes` |
| `AVT-1.1` | `/parts/avatar/shapes/rounded` |
| `FLD-1` | `/stacks/field/labelled-field` |
| `HGR-2` | `/stacks/heading-group/head` |
| `CUB-3` | `/patterns/facts-list` |
| `SPC` | `/tokens/spacing` |

### 3. Directories first, then the cut, then the forwards

Publish `/{level}/{directory}` while the old family URLs still answer. `/parts/user` can list Avatar before Avatar moves.

Switch the builder. Generate the forward map into `core/site/moved-pages.json` from the old slug paths and the old `avt-1` / `avt-1-1` paths. `core/scripts/site.mjs` already emits a page that forwards.

Sweep links in `core/site/pages/`, the level tiles, the agent index, and `llms.txt`. The site check already fails on a dead link.

### 4. Check

- Every old catalog URL forwards once and lands on the new address.
- No page links to an old catalog URL.
- `/parts/avatar/shapes/rounded` is AVT-1.1, and the crumb is Parts, Avatar, Shapes, Rounded.
- `/parts/user` lists Avatar and is not a prefix of `/parts/avatar`.
- `/tokens/type` is the family. `/tokens/space` is the directory and links to `/tokens/spacing`.
- The release check, the site build, and the link check pass.
- An index sync leaves `directory_id` and `slug` in place, and `release.json` `category` is still the old release category.
- `devops.schema_drift` is empty.

### 5. Name-based group and variant paths

Switch the builder from Index numbers to name slugs (`shapes` / `rounded`). Forward from `/parts/avatar/1/1` (and the older `avt-1` / `avt-1-1` paths) to `/parts/avatar/shapes/rounded`. Derive slugs from the Index names; unique under the parent; rename writes a forward.

### 6. Item page template

Build the item template for the variant address: one specimen, full detail, no sibling grid as the hero. Path is the name-based variant (`/parts/avatar/shapes/rounded`). Wire only the query knobs settled below. Shape is the variant slug, not a query.

### Query settlement

Settled for Avatar: `line` · `color` · `size` · `status` · `kind`. Full build plan and template list: [`item-address-plan.md`](item-address-plan.md).

Never: `?shape=` on a shapes item, `/parts/avatar/rounded` (group missing), free `#hex` color, or Index numbers in the public path.

Sections and layouts stay unpublished until the first family is tagged. Their directories are already listed above, so the shelf exists before the page does.
