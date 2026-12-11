# STP · Steps

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/composites/content/steps/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Numbered because order matters. Form steps live on Forms.

Layer: segment. Slots: `items` `mark` `body`.

Classes: `fh-steps` `fh-steps__mark` `fh-form-step` `fh-form-step__head` `fh-form-step__text` `fh-cubes` `fh-form-step__cube` `fh-cube` `fh-cube--outline` `fh-form-step__title` `fh-muted` `fh-form-step__body` `fh-form` `fh-field` `fh-input`

## STP-1 · Steps

### STP-1.1 · Steps

```html
<ol class="fh-steps" data-fh="STP-1.1">
  <li data-tone="sky"><span class="fh-steps__mark"></span><div><h3>Assess</h3><p>Understand the current state and its risks.</p></div></li>
  <li data-tone="teal"><span class="fh-steps__mark"></span><div><h3>Build</h3><p>Ship the foundation, then connect the systems.</p></div></li>
  <li data-tone="orange"><span class="fh-steps__mark"></span><div><h3>Operate</h3><p>Keep it healthy as you grow.</p></div></li>
</ol>
```

## STP-2 · Form steps

Numbered form sections with outline-cube heads (CUB-1.4). Wide slots put the head sticky beside the fields.

### STP-2.1 · Form step

```html
<section data-fh-slot="items" class="fh-form-step" data-fh="STP-2.1">
  <header class="fh-form-step__head">
    <div class="fh-form-step__text">
      <ul data-fh-slot="mark" class="fh-cubes fh-form-step__cube" data-tone="sky" data-fh="CUB-3"><li><b data-fh-slot="items" class="fh-cube fh-cube--outline" data-fh="CUB">01</b></li></ul>
      <h3 class="fh-form-step__title">About you</h3>
      <p class="fh-muted" style="margin:0">Who we are talking to.</p>
    </div>
  </header>
  <div data-fh-slot="body" class="fh-form-step__body fh-form" data-fh="FBD">
    <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="fs-name">Name</label><input data-fh-slot="input" class="fh-input" id="fs-name" value="Ada Lovelace" data-fh="FLD"></div>
    <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="fs-email">Email</label><input data-fh-slot="input" class="fh-input" id="fs-email" type="email" value="ada@analytical.engine" data-fh="FLD"></div>
  </div>
</section>
```
