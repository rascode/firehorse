# DRP · Menu

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/components/menus-as-rows/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Every menu is rows on the size scale's control rail, one anatomy left to right: an icon, the name, a quiet note (`fh-menu__note`), a shortcut, then a check or a submenu's chevron. The context menu (`--context`, opened at the pointer by right-click, a long press or Shift+F10) is the basic menu; `data-fh-size` on any menu sets its rows. The Display menu and the Tile menu run their choices as rows too, one per line. `--rich` is the site header's short menus and every table's column display menu: a tinted tile per row, walking the root's colours (`--fh-walk-0` … `8`). On the etched frost: quiet mono labels, sans items in rows that run the menu's width, shortcuts, checkable items, soft rules between groups and a danger zone. `--inset` sets the rows in from the frame, each rounded. Positioned with CSS anchor positioning. `--context` is the same menu opened at the pointer (right-click, long press, Shift+F10) on whatever names it with `data-fh-context`, with submenus. `--tiles` is a wide menu of tiles: a mono caps head with a status pill, labelled tile grids run edge to edge, an etched pill action and an ask row that opens into a short form.

States, on its page at `#state-<key>` with sub-ID `DRP.<key>`: `default`, `hover` (`:hover`), `focus-visible` (`:focus-visible` or `:focus-within`), `disabled` (`:disabled` or `[disabled]` or `[aria-disabled="true"]`), `selected` (`[aria-selected="true"]`), `checked` (`:checked` or `[aria-checked="true"]` or `[data-state="checked"]`), `expanded` (`[open]` or `[aria-expanded="true"]` or `[data-state="open"]`).

Layer: component. Slots: `title` `label` `chips` `body` `fields` `actions` `items`.

Classes: `fh-menu` `fh-menu__label` `fh-icon` `fh-menu__danger` `fh-menu--inset` `fh-menu--tiles` `fh-menu__head` `fh-menu__title` `fh-menu__status` `fh-tiles` `fh-tiles--launch` `fh-tile` `fh-tile__cube` `fh-tile__title` `fh-tile__note` `fh-tile__go` `fh-tile--command` `fh-menu__foot` `fh-menu__pill` `fh-menu__ask` `fh-menu__ask-q` `fh-menu__ask-go` `fh-field` `fh-input` `fh-field--optional` `fh-button` `fh-hcluster` `fh-card` `fh-label` `fh-muted` `fh-menu--context` `fh-menu__note` `fh-menu__sub` `fh-menu--rich` `fh-menu__item` `fh-menu__tile` `fh-roll` `fh-menu--display` `fh-menu__hint` `fh-menu__grid` `fh-option` `fh-option__preview` `fh-value` `fh-value--dot` `fh-badge` `fh-badge--dot` `fh-option__name` `fh-option__note` `fh-value--chip` `fh-chip` `fh-chip--tone` `fh-chip--sm` `fh-action-rail` `fh-action-rail--fill` `fh-button--ghost`

## DRP-1 · Default

### DRP-1.1 · Default

```html
<div class="fh-menu" aria-label="Sample menu (static)" style="position: static; display: block; margin: 0; opacity: 1; translate: none; max-inline-size: 16rem" data-fh="DRP-1.1">
  <p class="fh-menu__label" data-fh-slot="label">View</p>
  <button type="button"><i class="fh-icon fh-icon--table-2" aria-hidden="true"></i>Grid<kbd>G</kbd></button>
  <button type="button"><i class="fh-icon fh-icon--kanban" aria-hidden="true"></i>Board<kbd>B</kbd></button>
  <hr>
  <p class="fh-menu__label" data-fh-slot="label">Show</p>
  <button type="button"><i class="fh-icon fh-icon--users" aria-hidden="true"></i>Owners</button>
  <button type="button"><i class="fh-icon fh-icon--chart-line" aria-hidden="true"></i>Health</button>
  <hr>
  <button type="button" class="fh-menu__danger"><i class="fh-icon fh-icon--trash-2" aria-hidden="true"></i>Delete view</button>
</div>
```

### DRP-1.2 · Inset

```html
<div class="fh-menu fh-menu--inset" aria-label="Sample inset menu (static)" style="position: static; display: block; margin: 0; opacity: 1; translate: none; max-inline-size: 16rem" data-fh="DRP-1.2">
  <p class="fh-menu__label" data-fh-slot="label">View</p>
  <button type="button"><i class="fh-icon fh-icon--table-2" aria-hidden="true"></i>Grid<kbd>G</kbd></button>
  <button type="button"><i class="fh-icon fh-icon--kanban" aria-hidden="true"></i>Board<kbd>B</kbd></button>
  <hr>
  <p class="fh-menu__label" data-fh-slot="label">Show</p>
  <button type="button"><i class="fh-icon fh-icon--users" aria-hidden="true"></i>Owners</button>
  <button type="button"><i class="fh-icon fh-icon--chart-line" aria-hidden="true"></i>Health</button>
  <hr>
  <button type="button" class="fh-menu__danger"><i class="fh-icon fh-icon--trash-2" aria-hidden="true"></i>Delete view</button>
</div>
```

## DRP-2 · Tile menu

### DRP-2.1 · Tile menu

```html
<div class="fh-menu fh-menu--tiles" role="dialog" aria-label="Send to an agent (static)" style="position: relative; inset: auto; margin: 0; opacity: 1; translate: none; max-block-size: none;" data-fh="DRP-2.1">
  <header class="fh-menu__head"><span class="fh-menu__title" data-fh-slot="title">Send to an agent</span><span class="fh-menu__status" data-tone="lime" data-fh-slot="chips"><i class="fh-icon fh-icon--check" aria-hidden="true"></i>Prompt copied on every pick</span></header>
  <p class="fh-menu__label" data-fh-slot="label">Open with the prompt</p>
  <div class="fh-tiles fh-tiles--launch" data-fh="TIL-2.1" data-fh-slot="items"><button class="fh-tile" type="button" data-tone="accent" style="--_i: 0" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--sparkles" aria-hidden="true"></i></span><b class="fh-tile__title" data-fh-slot="title">Claude</b><span class="fh-tile__note" data-fh-slot="note">Anthropic</span><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button><button class="fh-tile" type="button" data-tone="teal" style="--_i: 1" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--bot" aria-hidden="true"></i></span><b class="fh-tile__title" data-fh-slot="title">ChatGPT</b><span class="fh-tile__note" data-fh-slot="note">OpenAI</span><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button><button class="fh-tile" type="button" data-tone="neutral" style="--_i: 2" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--terminal" aria-hidden="true"></i></span><b class="fh-tile__title" data-fh-slot="title">Cursor</b><span class="fh-tile__note" data-fh-slot="note">In your editor</span><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button><button class="fh-tile" type="button" data-tone="rose" style="--_i: 3" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--heart" aria-hidden="true"></i></span><b class="fh-tile__title" data-fh-slot="title">Lovable</b><span class="fh-tile__note" data-fh-slot="note">Builds the app</span><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button><button class="fh-tile" type="button" data-tone="sky" style="--_i: 4" data-fh="TIL" data-fh-slot="items"><span class="fh-tile__cube" data-fh-slot="media"><i class="fh-icon fh-icon--zap" aria-hidden="true"></i></span><b class="fh-tile__title" data-fh-slot="title">Bolt</b><span class="fh-tile__note" data-fh-slot="note">StackBlitz</span><i class="fh-icon fh-icon--arrow-up-right fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button></div>
  <p class="fh-menu__label" data-fh-slot="label">From your terminal</p>
  <div class="fh-tiles fh-tiles--launch" data-fh="TIL-2.3" data-fh-slot="items"><button class="fh-tile fh-tile--command" type="button" data-tone="accent" style="--_i: 5" data-fh="TIL" data-fh-slot="items"><b class="fh-tile__title" data-fh-slot="title">Claude Code</b><code>claude "…"</code><i class="fh-icon fh-icon--copy fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button><button class="fh-tile fh-tile--command" type="button" data-tone="teal" style="--_i: 6" data-fh="TIL" data-fh-slot="items"><b class="fh-tile__title" data-fh-slot="title">Codex CLI</b><code>codex "…"</code><i class="fh-icon fh-icon--copy fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button><button class="fh-tile fh-tile--command" type="button" data-tone="sky" style="--_i: 7" data-fh="TIL" data-fh-slot="items"><b class="fh-tile__title" data-fh-slot="title">Gemini CLI</b><code>gemini -p "…"</code><i class="fh-icon fh-icon--copy fh-tile__go" aria-hidden="true" data-fh-slot="link"></i></button></div>
  <div class="fh-menu__foot"><button class="fh-menu__pill" type="button" data-fh-slot="chips"><i class="fh-icon fh-icon--copy" aria-hidden="true"></i>Copy the prompt only</button></div>
  <details class="fh-menu__ask">
    <summary><span class="fh-menu__ask-q"><b>Don't see your agent?</b><small>Tell us and we'll add it</small></span><span class="fh-menu__ask-go">Request it<i class="fh-icon fh-icon--chevron-down" aria-hidden="true"></i></span></summary>
    <form novalidate>
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="drp-ask-agent">Agent</label><input data-fh-slot="input" class="fh-input" id="drp-ask-agent" name="agent" required placeholder="Its name" autocomplete="off" data-fh="FLD"></div>
      <div class="fh-field fh-field--optional" data-fh="FLD-4.1" data-fh-slot="fields"><label for="drp-ask-email">Your email</label><input data-fh-slot="input" class="fh-input" id="drp-ask-email" name="email" type="email" placeholder="you@company.com" data-fh="FLD"></div>
      <button class="fh-button" type="submit" data-fh="BTN" data-fh-slot="actions">Send request</button>
    </form>
  </details>
</div>
```

## DRP-3 · Context menu

### DRP-3.1 · Context menu

```html
<div class="fh-hcluster" style="align-items: start">
            <div class="fh-card" tabindex="0" data-fh-context="drp-context-live" aria-label="Q3 report: right-click, long press or Shift+F10 for its menu" style="inline-size: min(20rem, 100%)" data-fh="DRP-3.1">
              <p class="fh-label">Q3 report.pdf</p>
              <p class="fh-muted">Right-click, long press or Shift+F10 here.</p>
            </div>
            <div class="fh-menu fh-menu--context" role="menu" aria-label="Sample context menu (static)" style="position: static; display: block; margin: 0; opacity: 1; translate: none; max-inline-size: 16rem" data-fh="DRP-3.1">
              <p class="fh-menu__label" data-fh-slot="label">File</p>
              <button type="button" role="menuitem"><i class="fh-icon fh-icon--pencil" aria-hidden="true"></i>Rename<kbd>F2</kbd></button>
              <button type="button" role="menuitem"><i class="fh-icon fh-icon--copy" aria-hidden="true"></i>Duplicate<kbd><kbd>CMD</kbd><kbd>D</kbd></kbd></button>
              <button type="button" role="menuitem"><i class="fh-icon fh-icon--share-2" aria-hidden="true"></i>Share<span class="fh-menu__note">3 people</span></button>
              <button type="button" role="menuitem" aria-disabled="true"><i class="fh-icon fh-icon--download" aria-hidden="true"></i>Download<span class="fh-menu__note">Offline</span></button>
              <div class="fh-menu__sub">
                <button type="button" role="menuitem" aria-haspopup="menu" aria-expanded="false"><i class="fh-icon fh-icon--folder" aria-hidden="true"></i>Move to</button>
                <div popover class="fh-menu" role="menu" aria-label="Move to" data-fh="DRP-1.1" data-fh-slot="body">
                  <button type="button" role="menuitem"><i class="fh-icon fh-icon--folder" aria-hidden="true"></i>Drafts</button>
                  <button type="button" role="menuitem"><i class="fh-icon fh-icon--folder" aria-hidden="true"></i>Shared</button>
                  <button type="button" role="menuitem"><i class="fh-icon fh-icon--folder" aria-hidden="true"></i>Archive</button>
                </div>
              </div>
              <hr>
              <p class="fh-menu__label" data-fh-slot="label">Show</p>
              <button type="button" role="menuitemcheckbox" aria-checked="true"><i class="fh-icon fh-icon--eye" aria-hidden="true"></i>Preview</button>
              <hr>
              <button type="button" role="menuitem" class="fh-menu__danger"><i class="fh-icon fh-icon--trash-2" aria-hidden="true"></i>Delete<kbd>⌫</kbd></button>
            </div>
            <div id="drp-context-live" popover class="fh-menu fh-menu--context" role="menu" aria-label="Q3 report" data-fh="DRP-3.1">
              <p class="fh-menu__label" data-fh-slot="label">File</p>
              <button type="button" role="menuitem"><i class="fh-icon fh-icon--pencil" aria-hidden="true"></i>Rename<kbd>F2</kbd></button>
              <button type="button" role="menuitem"><i class="fh-icon fh-icon--copy" aria-hidden="true"></i>Duplicate<kbd><kbd>CMD</kbd><kbd>D</kbd></kbd></button>
              <button type="button" role="menuitem"><i class="fh-icon fh-icon--share-2" aria-hidden="true"></i>Share<span class="fh-menu__note">3 people</span></button>
              <button type="button" role="menuitem" aria-disabled="true"><i class="fh-icon fh-icon--download" aria-hidden="true"></i>Download<span class="fh-menu__note">Offline</span></button>
              <div class="fh-menu__sub">
                <button type="button" role="menuitem" aria-haspopup="menu" aria-expanded="false"><i class="fh-icon fh-icon--folder" aria-hidden="true"></i>Move to</button>
                <div popover class="fh-menu" role="menu" aria-label="Move to" data-fh="DRP-1.1" data-fh-slot="body">
                  <button type="button" role="menuitem"><i class="fh-icon fh-icon--folder" aria-hidden="true"></i>Drafts</button>
                  <button type="button" role="menuitem"><i class="fh-icon fh-icon--folder" aria-hidden="true"></i>Shared</button>
                  <button type="button" role="menuitem"><i class="fh-icon fh-icon--folder" aria-hidden="true"></i>Archive</button>
                </div>
              </div>
              <hr>
              <p class="fh-menu__label" data-fh-slot="label">Show</p>
              <button type="button" role="menuitemcheckbox" aria-checked="true"><i class="fh-icon fh-icon--eye" aria-hidden="true"></i>Preview</button>
              <hr>
              <button type="button" role="menuitem" class="fh-menu__danger"><i class="fh-icon fh-icon--trash-2" aria-hidden="true"></i>Delete<kbd>⌫</kbd></button>
            </div>
</div>
```

## DRP-4 · Rich menu

### DRP-4.2 · Display menu

```html
<div class="fh-menu fh-menu--rich fh-menu--display" role="menu" aria-label="Stage, display (static)" style="position: static; display: block; margin: 0; opacity: 1; translate: none; max-block-size: none" data-fh="DRP-4.2">
  <header class="fh-menu__head"><span class="fh-menu__title" data-fh-slot="title">Stage</span><span class="fh-menu__label" data-fh-slot="label">Display as</span><small class="fh-menu__hint">2 options · saved in this browser</small></header>
  <div class="fh-menu__grid">
    <button class="fh-option" type="button" data-fh="OPT" data-fh-slot="items" role="menuitemradio" aria-checked="false"><span class="fh-option__preview"><span class="fh-value fh-value--dot" data-tone="amber" data-fh="VAL-1.1" data-fh-slot="body"><span class="fh-badge fh-badge--dot"></span>Proposal</span></span><span class="fh-option__name">Dot and word</span><small class="fh-option__note">Default</small></button>
    <button class="fh-option" type="button" data-fh="OPT" data-fh-slot="items" role="menuitemradio" aria-checked="true"><span class="fh-option__preview"><span class="fh-value fh-value--chip" data-fh="VAL-1.2" data-fh-slot="body"><span class="fh-chip fh-chip--tone fh-chip--sm" data-tone="amber" data-fh="CHP">Proposal</span></span></span><span class="fh-option__name">Toned chip</span></button>
      </div>
  <div class="fh-action-rail fh-action-rail--fill" data-fh="ACR-1.1" data-fh-slot="actions"><button class="fh-button fh-button--ghost" data-fh="BTN" data-fh-slot="actions" type="button" role="menuitem"><i class="fh-icon fh-icon--rotate-ccw" aria-hidden="true"></i>Reset to default</button></div>
</div>
```
