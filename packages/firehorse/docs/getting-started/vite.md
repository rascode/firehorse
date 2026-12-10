# Firehorse with Vite

## 1. Install

```sh
npm i firehorse@next
```

## 2. Import it once

At the top of your entry file (`src/main.js`, `src/main.ts` or `src/main.tsx`):

```js
import "firehorse";
```

Vite bundles the stylesheet and puts it in the page's `<head>`. To load less CSS, import only the areas you use instead (see [areas.md](areas.md)).

## 3. Add behavior where you need it (optional)

The CSS needs no JavaScript. For data tables, text folds, menus and the other behavior modules, add `firehorse-js` and import each module you use once:

```sh
npm i firehorse-js@next
```

```js
import "firehorse-js/fold";       // text folds on the page set themselves up
import "firehorse-js/datatable";  // so do data tables
```

## 4. Write markup

```html
<div class="fh-grid fh-grid--ruled fh-grid--etched" data-cols="3">
  <article class="fh-card" data-tone="sky">
    <p class="fh-card__meta">Agents</p>
    <h3 class="fh-card__title">Lead follow-up</h3>
    <p class="fh-card__body">Answers, books and follows up, around the clock.</p>
  </article>
</div>
```

In a React app, `firehorse-react` adds ready-made components with focus and keyboard handling: `npm i firehorse-react@next`.
