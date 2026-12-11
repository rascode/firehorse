# Firehorse in plain HTML

Link one stylesheet and write HTML with `fh-` classes. You need no build step and no JavaScript.

## 1. Add the stylesheet

Put this tag in your page's `<head>`. The link is pinned to one version and carries an integrity hash, so the browser loads that exact file or nothing. The README always shows the link for the newest release.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My page</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/firehorse@1.0.0-beta.5/dist/firehorse.min.css" integrity="sha384-lHFHIEFC/8Kc/5X+aKlWr7rKdWY7BrlT93UmJkFiiq80Qp1yRMMRUzzvqaYPsGXS" crossorigin="anonymous">
</head>
```

## 2. Build the page from frames and slots

```html
<body>
  <div class="fh-page">
    <main id="main" class="fh-main">
      <section class="fh-section fh-section--hero">
        <div class="fh-hero">
          <h1 class="fh-display-2">Hello, Firehorse.</h1>
          <p class="fh-subtitle-1">Every component fits its container, not the screen.</p>
          <div class="fh-hero__actions"><a class="fh-button" href="#start">Get started</a></div>
        </div>
      </section>
    </main>
  </div>
</body>
```

## 3. Check it

Open the page. Add `data-fh-scheme="light"` to `<html>` to see the light scheme. Run `npx firehorse-cli check index.html` to check the page against the Firehorse rules.

Next: copy any component's markup from [firehorse.design/components](https://firehorse.design/components/).
