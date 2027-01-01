"use client";
// Photos: eight ways to lay them out, a solid label, and the one viewer they all open.
import { useEffect, useId, useRef, useState } from "react";
import { ActionRow, Button, Facts, Icon, type Fact } from "./index";
import { PhotoPager, PhotoThumbs, type Shot } from "./fields";
import type { Fill } from "./marks";

type Css = React.CSSProperties;
export type PhotoLabelProps = { title: string; /** A date, a count, a price. */ end?: string; fill?: Fill; look?: "pill" | "foot" };
export function PhotoLabel({ title, end, fill = "red", look = "pill" }: PhotoLabelProps) { return <span className="fh-photo-label" data-fh-fill={fill} data-fh-look={look}><span className="fh-photo-label__title">{title}</span>{end && <span className="fh-photo-label__end">{end}</span>}</span>; }

export type WallPhoto = Shot & {
  /** Who took it. */ by?: string; /** A sentence for the viewer. */ about?: string; facts?: (Fact & { name: string })[]; label?: PhotoLabelProps;
  /** A film: its address and how long it runs. */ video?: { src?: string; time: string }; /** To a page, in place of the viewer. */ href?: string; /** The file to download. */ file?: string;
  state?: "loading" | "failed" | "picked"; onRetry?: () => void;
};
export type WallLook = "set" | "lead" | "grid" | "rows" | "columns" | "strip" | "fan" | "one";
export function PhotoWall({ photos, look = "set", label, onLike }: { photos: WallPhoto[]; look?: WallLook; label: string; onLike?: (photo: WallPhoto, on: boolean) => void }) {
  const [at, setAt] = useState<number | null>(null), [now, setNow] = useState(0), strip = useRef<HTMLUListElement>(null);
  const most = look === "set" ? 4 : look === "lead" ? 5 : photos.length, shown = look === "one" ? photos.slice(now, now + 1) : photos.slice(0, most), rest = photos.length - most;
  const go = (n: number) => { setNow(n); const u = strip.current, el = u?.children[n] as HTMLElement | undefined; if (look === "strip" && u && el) u.scrollTo({ left: el.offsetLeft - u.offsetLeft, behavior: "smooth" }); };
  // swiping moves the dots too
  useEffect(() => {
    const u = strip.current; if (look !== "strip" || !u) return;
    let t: ReturnType<typeof setTimeout>;
    const seen = () => { clearTimeout(t); t = setTimeout(() => { const all = [...u.children] as HTMLElement[], end = u.scrollLeft + u.clientWidth >= u.scrollWidth - 2; setNow(end && u.scrollLeft > 2 ? all.length - 1 : all.reduce((b, e, n) => (Math.abs(e.offsetLeft - u.offsetLeft - u.scrollLeft) < Math.abs(all[b]!.offsetLeft - u.offsetLeft - u.scrollLeft) ? n : b), 0)); }, 90); };
    u.addEventListener("scroll", seen, { passive: true });
    return () => { clearTimeout(t); u.removeEventListener("scroll", seen); };
  }, [look]);
  const tile = (p: WallPhoto, n: number) => {
    const last = look === "set" && rest > 0 && n === most - 1, i = look === "one" ? now : n;
    if (p.state === "loading") return <li className="fh-photo-wall__item" key={p.src + n} data-fh-state="loading" style={{ "--_r": p.shape } as Css}><span className="fh-sr-only">Loading a photo</span></li>;
    if (p.state === "failed") return <li className="fh-photo-wall__item" key={p.src + n} style={{ "--_r": p.shape } as Css}><button type="button" className="fh-photo-wall__none" onClick={p.onRetry}><Icon name="reply" size="lg" /><strong>Photo did not load</strong>Try again</button></li>;
    const inside = <><img src={p.src} alt={last ? "" : p.alt} loading={n > 5 ? "lazy" : undefined} draggable={false} />{p.video && <><span className="fh-photo-wall__play" aria-hidden="true"><Icon name="play" /></span><span className="fh-photo-wall__chip">{p.video.time}</span></>}{p.state === "picked" && <span className="fh-photo-wall__tick"><Icon name="check" /><span className="fh-sr-only">Picked</span></span>}{last ? <span className="fh-photo-wall__more">+{rest + 1}<span className="fh-sr-only"> more photos</span></span> : p.name && !p.label && !p.video && <span className="fh-photo-wall__name" aria-hidden="true">{p.name}</span>}</>;
    return <li className="fh-photo-wall__item" key={p.src + n} data-fh-state={p.state} style={{ "--_r": p.shape, "--_i": n } as Css}>
      {p.href ? <a className="fh-photo-wall__open" href={p.href}>{inside}</a> : <button type="button" className="fh-photo-wall__open" onClick={() => setAt(i)}>{inside}</button>}
      {p.label && (p.label.look === "foot" ? <PhotoLabel {...p.label} /> : <span className="fh-photo-wall__label"><PhotoLabel {...p.label} /></span>)}</li>;
  };
  return <div className="fh-photo-wall__frame">
    <ul className="fh-photo-wall" ref={strip} data-fh-look={look} aria-label={label}>{shown.map(tile)}</ul>
    {look === "lead" && rest > 0 && <div className="fh-photo-wall__all"><Button icon="photo" size="lg" onPress={() => setAt(0)}>{`See all ${photos.length} photos`}</Button></div>}
    {look === "fan" && <span className="fh-photo-wall__chip" data-fh-place="top"><Icon name="photo" size="sm" />{photos.length} photos</span>}
    {look === "strip" && <div className="fh-photo-wall__steps"><PhotoPager now={now} of={photos.length} onGo={go} /></div>}
    {look === "one" && <div className="fh-photo-wall__steps"><PhotoThumbs photos={photos} now={now} onGo={setNow} /></div>}
    {at !== null && <PhotoViewer photos={photos} at={at} open onClose={() => setAt(null)} onLike={onLike} />}
  </div>;
}

export type PhotoViewerProps = { photos: WallPhoto[]; /** The photo it opens with, counted from 0. */ at?: number; open: boolean; onClose: () => void; onLike?: (photo: WallPhoto, on: boolean) => void; /** In the page, for a sample. */ place?: "here"; /** Starts with the details open. */ details?: boolean };
export function PhotoViewer({ photos, at = 0, open, onClose, onLike, place, details }: PhotoViewerProps) {
  const box = useRef<HTMLDialogElement>(null), stage = useRef<HTMLDivElement>(null), id = useId();
  const [now, setNow] = useState(at), [info, setInfo] = useState(!!details), [zoom, setZoom] = useState(1), [liked, setLiked] = useState<Record<number, boolean>>({}), [off, setOff] = useState({ x: 0, y: 0 }), [drag, setDrag] = useState(0);
  const touch = useRef({ on: new Map<number, { x: number; y: number }>(), from: { x: 0, y: 0 }, off: { x: 0, y: 0 }, gap: 0, zoom: 1, t: 0, moved: false });
  useEffect(() => { const d = box.current; if (!d || place) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open, place]);
  const go = (n: number) => { setNow(Math.max(0, Math.min(photos.length - 1, n))); setZoom(1); setOff({ x: 0, y: 0 }); setDrag(0); };
  const zoomTo = (z: number) => { const k = Math.max(1, Math.min(4, z)); setZoom(k); if (k === 1) setOff({ x: 0, y: 0 }); };
  const p = photos[now]!, like = () => { const on = !liked[now]; setLiked({ ...liked, [now]: on }); onLike?.(p, on); };
  const keys: Record<string, () => void> = { ArrowLeft: () => go(now - 1), ArrowRight: () => go(now + 1), Home: () => go(0), End: () => go(photos.length - 1), "+": () => zoomTo(zoom + 1), "=": () => zoomTo(zoom + 1), "-": () => zoomTo(zoom - 1), i: () => setInfo(!info) };
  const gap = () => { const [a, b] = [...touch.current.on.values()]; return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; };
  const start = () => { const t = touch.current, a = [...t.on.values()][0]; if (a) t.from = { ...a }; t.off = { ...off }; t.gap = gap(); t.zoom = zoom; };
  const hold = {
    onPointerDown: (e: React.PointerEvent) => { if ((e.target as HTMLElement).closest("button, video")) return; stage.current?.setPointerCapture?.(e.pointerId); touch.current.on.set(e.pointerId, { x: e.clientX, y: e.clientY }); touch.current.moved = false; start(); stage.current?.setAttribute("data-fh-held", ""); },
    onPointerMove: (e: React.PointerEvent) => { const t = touch.current; if (!t.on.has(e.pointerId)) return; t.on.set(e.pointerId, { x: e.clientX, y: e.clientY }); const dx = e.clientX - t.from.x, dy = e.clientY - t.from.y; if (Math.abs(dx) + Math.abs(dy) > 6) t.moved = true; if (t.on.size > 1) zoomTo((t.zoom * gap()) / (t.gap || 1)); else if (zoom > 1) setOff({ x: t.off.x + dx, y: t.off.y + dy }); else setDrag(dx); },
    onPointerUp: (e: React.PointerEvent) => { const t = touch.current, f = t.on.get(e.pointerId); if (!f) return; t.on.delete(e.pointerId); if (t.on.size) return start(); stage.current?.removeAttribute("data-fh-held"); const dx = e.clientX - t.from.x, dy = e.clientY - t.from.y; if (zoom === 1) { if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) go(now + (dx < 0 ? 1 : -1)); else if (dy > 110 && !place) onClose(); setDrag(0); } if (!t.moved) { if (e.timeStamp - t.t < 320) { zoomTo(zoom > 1 ? 1 : 2.5); t.t = 0; } else t.t = e.timeStamp; } },
    onPointerCancel: (e: React.PointerEvent) => { touch.current.on.delete(e.pointerId); stage.current?.removeAttribute("data-fh-held"); setDrag(0); },
  };
  const inside = <div className="fh-photo-viewer__in">
    <div className="fh-photo-viewer__bar"><span>{!place && <button type="button" className="fh-photo-viewer__do" aria-label="Close the photos" onClick={onClose}><Icon name="close" /></button>}</span><span role="status">{now + 1} of {photos.length}</span><span><button type="button" className="fh-photo-viewer__do" aria-label={zoom > 1 ? "Zoom out" : "Zoom in"} aria-pressed={zoom > 1} onClick={() => zoomTo(zoom > 1 ? 1 : 2)}><Icon name="search" /></button><button type="button" className="fh-photo-viewer__do" data-fh-tone="pink" aria-label="Like this photo" aria-pressed={!!liked[now]} onClick={like}><Icon name="heart" /></button>{(p.about || p.facts) && <button type="button" className="fh-photo-viewer__do" aria-label="Details" aria-pressed={info} onClick={() => setInfo(!info)}><Icon name="list" /></button>}</span></div>
    <div className="fh-photo-viewer__stage" ref={stage} {...hold}><div className="fh-photo-viewer__track" style={{ transform: `translateX(calc(${-100 * now}% + ${drag}px))` }}>{photos.map((s, n) => <figure className="fh-photo-viewer__slide" key={s.src + n} aria-hidden={n !== now}>{Math.abs(n - now) < 2 && (s.video?.src ? n === now && <video src={s.video.src} poster={s.src} controls playsInline aria-label={s.alt} /> : <img src={s.src} alt={s.alt} draggable={false} style={n === now && zoom > 1 ? { transform: `translate(${off.x}px, ${off.y}px) scale(${zoom})` } : undefined} />)}</figure>)}</div>
      <button type="button" className="fh-photo-viewer__do fh-photo-viewer__turn" aria-label="Photo before" disabled={!now} onClick={() => go(now - 1)}><Icon name="left" /></button><button type="button" className="fh-photo-viewer__do fh-photo-viewer__turn" data-fh-to="next" aria-label="Next photo" disabled={now === photos.length - 1} onClick={() => go(now + 1)}><Icon name="right" /></button></div>
    <div className="fh-photo-viewer__foot">{(p.name || p.by) && <p className="fh-photo-viewer__words">{p.name && <strong>{p.name}</strong>}{p.by && <span>Photo by {p.by}</span>}</p>}{photos.length > 1 && <PhotoThumbs photos={photos} now={now} onGo={go} />}</div>
    {info && (p.about || p.facts) && <aside className="fh-photo-viewer__info" aria-labelledby={id}><h2 className="fh-photo-viewer__title" id={id}>{p.name ?? p.alt}</h2>{p.about && <p className="fh-photo-viewer__about">{p.about}</p>}{p.facts && <Facts items={p.facts} />}<div className="fh-photo-viewer__acts"><ActionRow look="even">{p.file && <Button icon="download" size="lg" href={p.file}>Download</Button>}<Button look="soft" size="lg" icon="link" onPress={() => void navigator.clipboard?.writeText(new URL(p.href ?? p.src, location.href).href)}>Copy link</Button></ActionRow></div></aside>}
  </div>;
  const press = (e: React.KeyboardEvent) => { const k = keys[e.key]; if (k && !(e.target as HTMLElement).closest("video, input, textarea")) { e.preventDefault(); k(); } };
  if (place) return <section className="fh-photo-viewer" data-fh-theme="dark" data-fh-place="here" aria-label="Photos" onKeyDown={press}>{inside}</section>;
  return <dialog className="fh-photo-viewer" data-fh-theme="dark" ref={box} aria-label="Photos" onClose={onClose} onKeyDown={press}>{inside}</dialog>;
}
