/*!
 * Firehorse exploded view — dist/exploded-view.js · MIT
 * ---------------------------------------------------------------
 * Optional. The exploded view (XPL, src/components/content/exploded-view.css)
 * draws its selected layer from the callout marked aria-pressed="true", with
 * CSS alone. This script adds:
 *
 *   - Click to select: a click on a layer's callout or on its plate selects
 *     that layer (the callout goes aria-pressed="true", every other callout in
 *     the view "false"). Selecting the layer already selected does nothing, so
 *     its sweep and line play once.
 *   - Keys: on a callout, Arrow Up / Arrow Down select the layer above or
 *     below and move focus with it; Home and End go to the top and the bottom.
 *
 *   import "@rascode/firehorse/exploded-view";
 *   import { initExplodedView, selectLayer, selectedLayer } from "@rascode/firehorse/exploded-view";
 *
 * "fh:layer-select" fires on the view (detail: { index, layer }), where layer is
 * the li's data-layer ("tokens", "classes", "markup", "anatomy", "rendered")
 * and index counts from the top, 0-based. Delegated, so views added later work.
 */

const VIEW = ".fh-exploded";
const LAYER = ".fh-exploded__layer";
const CALLOUT = ".fh-exploded__callout";
const doc = typeof document === "undefined" ? null : document;
let wired = false;

const layersOf = (view) => [...view.querySelectorAll(`:scope ${LAYER}`)].filter((li) => li.closest(VIEW) === view);
const calloutOf = (li) => li.querySelector(`:scope > ${CALLOUT}`);

/** The selected layer's index in a view (0 at the top), or -1. */
export function selectedLayer(view) {
  return layersOf(view).findIndex((li) => calloutOf(li)?.getAttribute("aria-pressed") === "true");
}

/** Selects a layer by index (0 at the top) or by its data-layer name. Returns the index, or -1. */
export function selectLayer(view, which, { focus = false } = {}) {
  const layers = layersOf(view);
  const index = typeof which === "number" ? which : layers.findIndex((li) => li.dataset.layer === which);
  const li = layers[index];
  if (!li) return -1;
  const target = calloutOf(li);
  if (focus) target?.focus();
  if (target?.getAttribute("aria-pressed") === "true") return index;
  for (const other of layers) calloutOf(other)?.setAttribute("aria-pressed", String(other === li));
  view.dispatchEvent(new CustomEvent("fh:layer-select", { bubbles: true, detail: { index, layer: li.dataset.layer ?? "" } }));
  return index;
}

const onClick = (e) => {
  const hit = e.target.closest?.(`${CALLOUT}, .fh-exploded__plate`);
  const view = hit?.closest(VIEW);
  if (!view) return;
  const li = hit.closest(LAYER);
  if (e.target.closest("a[href], input, select, textarea") && !hit.matches(CALLOUT)) return; // a live link in the rendered plate keeps working
  selectLayer(view, layersOf(view).indexOf(li));
};

const onKey = (e) => {
  const callout = e.target.closest?.(CALLOUT);
  const view = callout?.closest(VIEW);
  if (!view) return;
  const layers = layersOf(view);
  const at = layers.indexOf(callout.closest(LAYER));
  const to = { ArrowUp: at - 1, ArrowDown: at + 1, Home: 0, End: layers.length - 1 }[e.key];
  if (to === undefined || to < 0 || to >= layers.length) return;
  e.preventDefault();
  selectLayer(view, to, { focus: true });
};

/** Wires every exploded view on the page (delegated, so views added later work too). Runs on import. */
export function initExplodedView() {
  if (!doc || wired) return;
  wired = true;
  doc.addEventListener("click", onClick);
  doc.addEventListener("keydown", onKey);
}

initExplodedView();
export default initExplodedView;
