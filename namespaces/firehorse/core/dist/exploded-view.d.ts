/** Wires every exploded view on the page (delegated, so views added later work too). Runs on import. */
export function initExplodedView(): void;
/** Selects a layer by index (0 at the top) or by its data-layer name; returns the index, or -1. */
export function selectLayer(view: Element, which: number | string, options?: { focus?: boolean }): number;
/** The selected layer's index in a view (0 at the top), or -1. */
export function selectedLayer(view: Element): number;
export default initExplodedView;
