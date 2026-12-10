# IMS · Image stack

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/composites/content/image-stack/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Images that belong together sit as one card with the next two peeking out behind it and a count on its corner. Point at the stack, tab into it, or tap it once on a phone, and the cards fan out in a row to the right, floating over what sits there so nothing moves. Click a card to open the viewer: the full image, its details, a count and previous / next (arrow keys too). `image-stack.js` (`firehorse/image-stack`) adds the tap and the viewer; without it the stack still opens on hover and focus and each card links to its image.

States, on its page at `#state-<key>` with sub-ID `IMS.<key>`: `default`, `hover` (`:hover`), `focus-visible` (`:focus-visible` or `:focus-within`), `disabled` (`:disabled` or `[disabled]` or `[aria-disabled="true"]`), `expanded` (`[open]` or `[aria-expanded="true"]` or `[data-state="open"]`), `rtl` (`[dir="rtl"]` or `:dir(rtl)`).

Layer: composite. Slots: `count` `close` `media` `actions`.

Classes: `fh-image-stack` `fh-image-stack__list` `fh-image-stack__item` `fh-image-stack__shot` `fh-image-stack__open` `fh-image-stack__file` `fh-image-stack__meta` `fh-image-stack__count` `fh-image-stack--bare` `fh-image-viewer` `fh-image-viewer__count` `fh-button` `fh-button--icon` `fh-button--pill` `fh-image-viewer__close` `fh-icon` `fh-image-viewer__prev` `fh-image-viewer__figure` `fh-image-viewer__img` `fh-image-viewer__caption` `fh-image-viewer__file` `fh-image-viewer__meta` `fh-image-viewer__next`

## IMS-1 · Image stack

### IMS-1.1 · Stack

```html
<div class="fh-image-stack" style="max-inline-size: 15rem" data-fh="IMS-1.1"><ul class="fh-image-stack__list" aria-label="3 images"><li class="fh-image-stack__item"><figure class="fh-image-stack__shot"><a class="fh-image-stack__open" href="/img/samples/tml2-actions-dark.webp"><img src="/img/samples/tml2-actions-dark.webp" alt="Screenshot: Actions page, dark mode" width="960" height="600" loading="lazy"></a><figcaption><span class="fh-image-stack__file">actions-dark.webp</span><span class="fh-image-stack__meta">960 × 600 · 52 KB</span><span class="fh-image-stack__meta">Screenshot · Claude · 8:24 PM</span></figcaption></figure></li><li class="fh-image-stack__item"><figure class="fh-image-stack__shot"><a class="fh-image-stack__open" href="/img/samples/tml2-actions-light.webp"><img src="/img/samples/tml2-actions-light.webp" alt="Screenshot: Actions page, light mode" width="960" height="600" loading="lazy"></a><figcaption><span class="fh-image-stack__file">actions-light.webp</span><span class="fh-image-stack__meta">960 × 600 · 54 KB</span><span class="fh-image-stack__meta">Screenshot · Claude · 8:24 PM</span></figcaption></figure></li><li class="fh-image-stack__item"><figure class="fh-image-stack__shot"><a class="fh-image-stack__open" href="/img/samples/ims-forms-dark.webp"><img src="/img/samples/ims-forms-dark.webp" alt="Screenshot: Forms page, dark mode" width="960" height="600" loading="lazy"></a><figcaption><span class="fh-image-stack__file">forms-dark.webp</span><span class="fh-image-stack__meta">960 × 600 · 52 KB</span><span class="fh-image-stack__meta">Screenshot · Grok · 8:19 PM</span></figcaption></figure></li></ul><span class="fh-image-stack__count" aria-hidden="true" data-fh-slot="count">+2</span></div>
```

### IMS-1.2 · Bare

```html
<div class="fh-image-stack fh-image-stack--bare" style="max-inline-size: 15rem" data-fh="IMS-1.2"><ul class="fh-image-stack__list" aria-label="3 images"><li class="fh-image-stack__item"><figure class="fh-image-stack__shot" data-fh-slot="media"><a class="fh-image-stack__open" href="/img/samples/tml2-actions-dark.webp"><img src="/img/samples/tml2-actions-dark.webp" alt="Screenshot: Actions page, dark mode" width="960" height="600" loading="lazy"></a></figure></li><li class="fh-image-stack__item"><figure class="fh-image-stack__shot" data-fh-slot="media"><a class="fh-image-stack__open" href="/img/samples/tml2-actions-light.webp"><img src="/img/samples/tml2-actions-light.webp" alt="Screenshot: Actions page, light mode" width="960" height="600" loading="lazy"></a></figure></li><li class="fh-image-stack__item"><figure class="fh-image-stack__shot" data-fh-slot="media"><a class="fh-image-stack__open" href="/img/samples/ims-forms-dark.webp"><img src="/img/samples/ims-forms-dark.webp" alt="Screenshot: Forms page, dark mode" width="960" height="600" loading="lazy"></a></figure></li></ul><span class="fh-image-stack__count" aria-hidden="true" data-fh-slot="count">+2</span></div>
```

## IMS-2 · Viewer

### IMS-2.1 · Viewer

```html
<dialog class="fh-image-viewer" open aria-label="Image viewer" style="position: static; inset: auto; margin: 0; inline-size: 100%" data-fh="IMS-2.1"><p class="fh-image-viewer__count" data-fh-slot="count">2 / 3</p><button type="button" class="fh-button fh-button--icon fh-button--pill fh-image-viewer__close" aria-label="Close" data-fh="BTN-4" data-fh-slot="close"><i class="fh-icon fh-icon--x" aria-hidden="true"></i></button><button type="button" class="fh-button fh-button--icon fh-button--pill fh-image-viewer__prev" aria-label="Previous image" data-fh="BTN-4" data-fh-slot="actions"><i class="fh-icon fh-icon--chevron-left" aria-hidden="true"></i></button><figure class="fh-image-viewer__figure"><img class="fh-image-viewer__img" src="/img/samples/tml2-actions-light.webp" alt="Screenshot: Actions page, light mode" width="960" height="600" style="max-block-size: 22rem" data-fh-slot="media"><figcaption class="fh-image-viewer__caption"><span class="fh-image-viewer__file">actions-light.webp</span><span class="fh-image-viewer__meta">960 × 600 · 54 KB</span><span class="fh-image-viewer__meta">Screenshot · Claude · 8:24 PM</span></figcaption></figure><button type="button" class="fh-button fh-button--icon fh-button--pill fh-image-viewer__next" aria-label="Next image" data-fh="BTN-4" data-fh-slot="actions"><i class="fh-icon fh-icon--chevron-right" aria-hidden="true"></i></button></dialog>
```
