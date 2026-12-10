# Firehorse with Astro

## 1. Install

```sh
npm i firehorse@next
```

## 2. Import it in a layout

Import Firehorse in the frontmatter of the layout every page shares, for example `src/layouts/Base.astro`:

```astro
---
import "firehorse";
const { title } = Astro.props;
---
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{title}</title>
  </head>
  <body>
    <div class="fh-page">
      <main id="main" class="fh-main"><slot /></main>
    </div>
  </body>
</html>
```

## 3. Add behavior (optional)

Astro sends no JavaScript unless you ask. For a behavior module, add `firehorse-js` and import the module in a `<script>` tag; Astro bundles it for the browser:

```sh
npm i firehorse-js@next
```

```astro
<script>
  import "firehorse-js/fold";
</script>
```

## 4. Write markup

Astro takes HTML as is, so copy any component's markup from [firehorse.design/components](https://firehorse.design/components/).
