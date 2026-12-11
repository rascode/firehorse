# TGT · Target floor

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/foundations/target-floor/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

The smallest hit area on a fine pointer is --fh-target-floor (1rem), in both directions. A control drawn smaller keeps its size and grows the hit area around it. Coarse pointers keep --fh-tap-target. Each family is at its smallest size.

States, on its page at `#state-<key>` with sub-ID `TGT.<key>`: `default`, `hover` (`:hover`), `checked` (`:checked` or `[aria-checked="true"]` or `[data-state="checked"]`), `long-text`. Missing (no CSS yet): `focus-visible`, `disabled`, `read-only`, `selected`, `loading`, `invalid`, `required`, `rtl`.

Layer: setting.

Classes: `fh-target-floor` `fh-vcluster` `fh-vcluster--lg` `fh-check` `fh-hcluster` `fh-vcluster--2xs` `fh-label` `fh-button` `fh-button--icon` `fh-icon` `fh-button--pill` `fh-chip` `fh-chip--sm` `fh-chip__remove` `fh-switch` `fh-segment` `fh-segment--mode` `fh-sr-only` `fh-vcluster--sm` `fh-tabs` `fh-tabs--sub` `fh-menu` `fh-entity` `fh-sidenav` `fh-sidebar__item` `fh-masthead` `fh-crumbs` `fh-crumbs__list` `fh-crumb` `fh-crumb--area` `fh-crumb__button` `fh-crumb__name` `fh-account-menu` `fh-account-menu--static` `fh-account-menu__stage` `fh-account-menu__panel` `fh-account-row` `fh-cube` `fh-cube--icon` `fh-account-row__label` `fh-account-row__value` `fh-account-row__go`

```html
<div class="fh-target-floor" data-fh="TGT">
  
  
    <div class="fh-vcluster fh-vcluster--lg">
      <label class="fh-check" data-fh="CHO"><input type="checkbox" data-fh-hit-toggle> Outline hit areas</label>
      <div class="fh-hcluster">
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Button</span>
          <button class="fh-button" type="button" data-fh-hit data-fh="BTN">Go</button>
        </div>
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Icon</span>
          <button class="fh-button fh-button--icon" type="button" aria-label="Add" data-fh-hit data-fh="BTN"><i class="fh-icon fh-icon--plus" aria-hidden="true"></i></button>
        </div>
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Disc</span>
          <button class="fh-button fh-button--icon fh-button--pill" type="button" aria-label="Typeface" data-fh-hit data-fh="BTN-4">T</button>
        </div>
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Link</span>
          <a class="fh-button" href="#foundations" data-fh-hit data-fh="BTN">Link</a>
        </div>
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Chip</span>
          <span class="fh-chip fh-chip--sm" data-tone="teal" data-fh="CHP">Tag <button class="fh-chip__remove" type="button" aria-label="Remove tag" data-fh-hit></button></span>
        </div>
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Checkbox</span>
          <label class="fh-check" data-fh="CHO"><input type="checkbox" data-fh-hit> On</label>
        </div>
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Radio</span>
          <label class="fh-check" data-fh="CHO"><input type="radio" name="tgt-radio" data-fh-hit> One</label>
        </div>
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Switch</span>
          <input class="fh-switch" type="checkbox" role="switch" aria-label="Switch" data-fh-hit data-fh="SEG">
        </div>
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Segmented</span>
          <fieldset class="fh-segment fh-segment--mode" data-fh-size="sm" data-fh="SEG">
            <legend class="fh-sr-only">Segment</legend>
            <label data-fh-hit><input type="radio" name="tgt-seg" checked> A</label>
            <label data-fh-hit><input type="radio" name="tgt-seg"> B</label>
          </fieldset>
        </div>
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Segment</span>
          <nav class="fh-segment" aria-label="Segment" data-fh="SEG-1.1">
            <a href="#foundations" aria-current="true" data-fh-hit>All</a>
          </nav>
        </div>
      </div>
      <div class="fh-vcluster fh-vcluster--sm">
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Tabs</span>
          <div class="fh-tabs fh-tabs--sub" role="tablist" aria-label="Sections" data-fh="TAB">
            <button type="button" role="tab" aria-selected="true" data-fh-hit>One</button>
            <button type="button" role="tab" data-fh-hit>Two</button>
          </div>
        </div>
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Menu</span>
          <div class="fh-menu" role="menu" aria-label="Sample" data-fh="DRP-1.1">
            <button type="button" role="menuitem" data-fh-hit>Item</button>
          </div>
        </div>
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Picker</span>
          <button class="fh-entity" type="button" data-fh-hit data-fh="ENT">Rascode</button>
        </div>
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Sidenav</span>
          <nav class="fh-sidenav" aria-label="Sample" data-fh="SEG">
            <section><a href="#foundations" data-fh-hit>Overview</a></section>
          </nav>
        </div>
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Sidebar</span>
          <button class="fh-sidebar__item" type="button" data-fh-hit>Overview</button>
        </div>
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Crumb</span>
          <header class="fh-masthead" data-fh="MST-1.2">
            <nav class="fh-crumbs" aria-label="Breadcrumb" data-fh-slot="body">
              <ol class="fh-crumbs__list">
                <li class="fh-crumb fh-crumb--area" data-fh-slot="body">
                  <button class="fh-crumb__button" type="button" data-fh-hit><span class="fh-crumb__name" data-fh-slot="name">Area</span></button>
                </li>
              </ol>
            </nav>
          </header>
        </div>
        <div class="fh-vcluster fh-vcluster--2xs">
          <span class="fh-label">Account</span>
          <div class="fh-account-menu fh-account-menu--static" role="menu" aria-label="Account sample" data-fh="PRF-2.5">
            <div class="fh-account-menu__stage">
              <div class="fh-account-menu__panel" data-fh-panel="main" data-state="active">
                <button class="fh-account-row" type="button" role="menuitem" data-tone="amber" data-fh-hit data-fh-slot="stage">
                  <span class="fh-cube fh-cube--icon" data-fh="CUB" data-fh-slot="media"><i class="fh-icon fh-icon--calendar" aria-hidden="true"></i></span>
                  <span class="fh-account-row__label" data-fh-slot="label">Now</span>
                  <span class="fh-account-row__value" data-fh-slot="value">Tue 17 Nov</span>
                  <i class="fh-icon fh-icon--chevron-right fh-account-row__go" aria-hidden="true" data-fh-slot="link"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  
</div>
```
