# AVT · Avatars

> Firehorse v1.0.0-beta.5. Live demo: https://firehorse.design/segments/avatar/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Five sizes, XS to XL, on the avatar rail: shapes, presence, lines, generated faces, groups and kinds (shape by what the avatar stands for).

States, on its page at `#state-<key>` with sub-ID `AVT.<key>`: `default`, `hover` (`:hover`), `focus-visible` (`:focus-visible` or `:focus-within`).

Layer: segment.

Classes: `fh-avatar` `fh-avatar--circle` `fh-avatar--oval` `fh-avatar--squircle` `fh-avatar--square` `fh-avatar--solid` `fh-avatar--plain` `fh-avatar--generated` `fh-avatars` `fh-avatars__more` `fh-avatars--spread` `fh-avatars--grid` `fh-avatars--row` `fh-person` `fh-person__text` `fh-avatar--add` `fh-icon`

## AVT-1 · Shapes

The rounded plate is the default; --circle, --oval, --squircle and --square. The photo follows the plate's shape.

### AVT-1.1 · Rounded

```html
<figure><span class="fh-avatar" data-face data-fh="AVT-1.1"><img src="img/avatars/ava.webp" alt="Ava"></span><figcaption>Rounded</figcaption></figure>
```

### AVT-1.2 · Circle

```html
<figure><span class="fh-avatar fh-avatar--circle" data-face data-fh="AVT-1.2"><img src="img/avatars/mateo.webp" alt="Mateo"></span><figcaption>Circle</figcaption></figure>
```

### AVT-1.3 · Oval

```html
<figure><span class="fh-avatar fh-avatar--oval" data-face data-fh="AVT-1.3"><img src="img/avatars/eleanor.webp" alt="Eleanor"></span><figcaption>Oval</figcaption></figure>
```

### AVT-1.4 · Squircle

```html
<figure><span class="fh-avatar fh-avatar--squircle" data-face data-fh="AVT-1.4"><img src="img/avatars/ray.webp" alt="Ray"></span><figcaption>Squircle</figcaption></figure>
```

### AVT-1.5 · Square

```html
<figure><span class="fh-avatar fh-avatar--square" data-face data-fh="AVT-1.5"><img src="img/avatars/isla.webp" alt="Isla"></span><figcaption>Square</figcaption></figure>
```

## AVT-2 · Presence

data-status: online, away, busy or offline puts a dot at the corner, sized with the plate; no status, no dot.

### AVT-2.1 · Online

```html
<figure><span class="fh-avatar" data-status="online" data-face data-fh="AVT-2.1"><img src="img/avatars/maya.webp" alt="Maya"></span><figcaption>Online</figcaption></figure>
```

### AVT-2.2 · Away

```html
<figure><span class="fh-avatar" data-status="away" data-face data-fh="AVT-2.2"><img src="img/avatars/cole.webp" alt="Cole"></span><figcaption>Away</figcaption></figure>
```

### AVT-2.3 · Busy

```html
<figure><span class="fh-avatar" data-status="busy" data-face data-fh="AVT-2.3"><img src="img/avatars/ruth.webp" alt="Ruth"></span><figcaption>Busy</figcaption></figure>
```

### AVT-2.4 · Offline

```html
<figure><span class="fh-avatar" data-status="offline" data-face data-fh="AVT-2.4"><img src="img/avatars/reginald.webp" alt="Reginald"></span><figcaption>Offline</figcaption></figure>
```

### AVT-2.5 · No status

```html
<figure><span class="fh-avatar" data-face data-fh="AVT-2.5"><img src="img/avatars/sam.webp" alt="Sam"></span><figcaption>No status</figcaption></figure>
```

## AVT-3 · Lines

A subtle etched line round the plate by default (--fh-avatar-line-* tokens); --solid draws it solid, --plain leaves it off.

### AVT-3.1 · Etched

```html
<figure><span class="fh-avatar" data-face data-fh="AVT-3.1"><img src="img/avatars/isla.webp" alt="Isla"></span><figcaption>Etched</figcaption></figure>
```

### AVT-3.2 · Solid

```html
<figure><span class="fh-avatar fh-avatar--solid" data-face data-fh="AVT-3.2"><img src="img/avatars/mateo.webp" alt="Mateo"></span><figcaption>Solid</figcaption></figure>
```

### AVT-3.3 · No line

```html
<figure><span class="fh-avatar fh-avatar--plain" data-face data-fh="AVT-3.3"><img src="img/avatars/ava.webp" alt="Ava"></span><figcaption>No line</figcaption></figure>
```

## AVT-4 · Generated

No photo: two initials on a flat tone (--generated, data-tone), their colour worked out to read. One tone per person.

### AVT-4.1 · Sky

```html
<figure><span class="fh-avatar fh-avatar--generated" data-tone="sky" role="img" aria-label="Sky initials" data-fh="AVT-4.1">AL</span><figcaption>Sky</figcaption></figure>
```

### AVT-4.2 · Teal

```html
<figure><span class="fh-avatar fh-avatar--generated" data-tone="teal" role="img" aria-label="Teal initials" data-fh="AVT-4.2">GH</span><figcaption>Teal</figcaption></figure>
```

### AVT-4.3 · Lime

```html
<figure><span class="fh-avatar fh-avatar--generated" data-tone="lime" role="img" aria-label="Lime initials" data-fh="AVT-4.3">AT</span><figcaption>Lime</figcaption></figure>
```

### AVT-4.4 · Amber

```html
<figure><span class="fh-avatar fh-avatar--generated" data-tone="amber" role="img" aria-label="Amber initials" data-fh="AVT-4.4">KJ</span><figcaption>Amber</figcaption></figure>
```

### AVT-4.5 · Orange

```html
<figure><span class="fh-avatar fh-avatar--generated" data-tone="orange" role="img" aria-label="Orange initials" data-fh="AVT-4.5">DR</span><figcaption>Orange</figcaption></figure>
```

### AVT-4.6 · Rose

```html
<figure><span class="fh-avatar fh-avatar--generated" data-tone="rose" role="img" aria-label="Rose initials" data-fh="AVT-4.6">MH</span><figcaption>Rose</figcaption></figure>
```

### AVT-4.7 · Fuchsia

```html
<figure><span class="fh-avatar fh-avatar--generated" data-tone="fuchsia" role="img" aria-label="Fuchsia initials" data-fh="AVT-4.7">LT</span><figcaption>Fuchsia</figcaption></figure>
```

### AVT-4.8 · Violet

```html
<figure><span class="fh-avatar fh-avatar--generated" data-tone="violet" role="img" aria-label="Violet initials" data-fh="AVT-4.8">RP</span><figcaption>Violet</figcaption></figure>
```

## AVT-5 · Groups

A stack (at most three faces, then a count at the same size and shape), a stack that fans out on hover, a packed grid, a plain row, and a person with a name. Every group takes the size step from data-fh-size.

### AVT-5.1 · Stack

```html
<figure><div class="fh-avatars" role="group" aria-label="Team: Ava, Cole and Maya" data-fh="AVT-5.1"><span class="fh-avatar" data-face><img src="img/avatars/ava.webp" alt="Ava"></span><span class="fh-avatar" data-face><img src="img/avatars/cole.webp" alt="Cole"></span><span class="fh-avatar" data-face><img src="img/avatars/maya.webp" alt="Maya"></span></div><figcaption>Stack</figcaption></figure>
```

### AVT-5.2 · Stack with count

```html
<figure><div class="fh-avatars" role="group" aria-label="Team: Ava, Cole, Maya and 7 more" data-fh="AVT-5.2"><span class="fh-avatar" data-face><img src="img/avatars/ava.webp" alt="Ava"></span><span class="fh-avatar" data-face><img src="img/avatars/cole.webp" alt="Cole"></span><span class="fh-avatar" data-face><img src="img/avatars/maya.webp" alt="Maya"></span><span class="fh-avatar fh-avatars__more" aria-hidden="true">+7</span></div><figcaption>Stack with count</figcaption></figure>
```

### AVT-5.3 · Spread

```html
<figure><div class="fh-avatars fh-avatars--spread" role="group" aria-label="On shift: Isla, Mateo and Eleanor" tabindex="0" data-fh="AVT-5.3"><span class="fh-avatar" data-kind="person" data-face><img src="img/avatars/isla.webp" alt="Isla"></span><span class="fh-avatar" data-kind="person" data-face><img src="img/avatars/mateo.webp" alt="Mateo"></span><span class="fh-avatar" data-kind="person" data-face><img src="img/avatars/eleanor.webp" alt="Eleanor"></span></div><figcaption>Spread</figcaption></figure>
```

### AVT-5.4 · Grid

```html
<figure><div class="fh-avatars fh-avatars--grid" role="group" aria-label="Clients" data-fh="AVT-5.4"><span class="fh-avatar" data-face><img src="img/avatars/ruth.webp" alt="Ruth"></span><span class="fh-avatar fh-avatar--generated" data-tone="teal">NW</span><span class="fh-avatar" data-face><img src="img/avatars/ray.webp" alt="Ray"></span><span class="fh-avatar fh-avatar--generated" data-tone="amber">HC</span><span class="fh-avatar" data-face><img src="img/avatars/maya.webp" alt="Maya"></span><span class="fh-avatar fh-avatar--generated" data-tone="violet">TJ</span></div><figcaption>Grid</figcaption></figure>
```

### AVT-5.5 · Row

```html
<figure><div class="fh-avatars fh-avatars--row" role="group" aria-label="Reviewers: Cole, Isla and Ava" data-fh="AVT-5.5"><span class="fh-avatar" data-face><img src="img/avatars/cole.webp" alt="Cole"></span><span class="fh-avatar" data-face><img src="img/avatars/isla.webp" alt="Isla"></span><span class="fh-avatar" data-face><img src="img/avatars/ava.webp" alt="Ava"></span></div><figcaption>Row</figcaption></figure>
```

### AVT-5.6 · Person

```html
<figure><a class="fh-person" href="#avatars" data-tone="sky" data-fh="AVT-5.6"><span class="fh-avatar" data-status="online" data-face><img src="img/avatars/reginald.webp" alt></span><span class="fh-person__text"><b>Reginald</b><small>Head of agent services</small></span></a><figcaption>Person</figcaption></figure>
```

## AVT-6 · Kinds

data-kind sets the shape from what the avatar stands for: a person is a circle; an organisation, an agent and a record are rounded plates, their initials on their tone until a logo arrives. The add slot is the one dashed avatar.

### AVT-6.1 · Person, photo

```html
<figure><span class="fh-avatar" data-kind="person" data-face data-fh="AVT-6.1"><img src="img/avatars/ava.webp" alt="Ava Mendes"></span><figcaption>Person, photo</figcaption></figure>
```

### AVT-6.2 · Person, initials

```html
<figure><span class="fh-avatar" data-kind="person" role="img" aria-label="Ava Mendes" data-fh="AVT-6.2">AM</span><figcaption>Person, initials</figcaption></figure>
```

### AVT-6.3 · Organisation

```html
<figure><span class="fh-avatar" data-kind="org" data-tone="sky" role="img" aria-label="Northwind Systems" data-fh="AVT-6.3">NS</span><figcaption>Organisation</figcaption></figure>
```

### AVT-6.4 · Agent

```html
<figure><span class="fh-avatar" data-kind="agent" data-tone="violet" role="img" aria-label="Support agent" data-fh="AVT-6.4">SA</span><figcaption>Agent</figcaption></figure>
```

### AVT-6.5 · Record

```html
<figure><span class="fh-avatar" data-kind="record" data-tone="amber" role="img" aria-label="Glacier lodge" data-fh="AVT-6.5">GL</span><figcaption>Record</figcaption></figure>
```

### AVT-6.6 · Add slot

```html
<figure><button class="fh-avatar fh-avatar--add" type="button" aria-label="Add a person" data-fh="AVT-6.6"><i class="fh-icon fh-icon--plus" aria-hidden="true"></i></button><figcaption>Add slot</figcaption></figure>
```
