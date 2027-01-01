"use client";
// Groups: buttons that belong together, photo steps, the photo field, prices and ways to pay, and the richer fields as ready-made code.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button, Icon, Logo, type IconName, type LogoProps, type Tone } from "./index";

type Vars = React.CSSProperties;
const v = (vars: Record<string, string | number>) => vars as Vars;

export function JoinedButtons({ label, children }: { label: string; children: ReactNode }) { return <div className="fh-joined-buttons" role="group" aria-label={label}>{children}</div>; }

export type Access = "none" | "read" | "manage";
const access: { to: Access; word: string; icon: IconName }[] = [{ to: "none", word: "No", icon: "hidden" }, { to: "read", word: "Can read", icon: "eye" }, { to: "manage", word: "Can manage", icon: "pen" }];
export function AccessPicker({ label, name, value, onChange }: { /** What it is about, such as "Calendar". */ label: string; name: string; value: Access; onChange?: (to: Access) => void }) {
  return <fieldset className="fh-access-picker"><legend className="fh-sr-only">{label}</legend>{access.map((a) => <label className="fh-access-picker__item" data-fh-to={a.to} key={a.to} title={a.word}><input type="radio" name={name} value={a.to} defaultChecked={a.to === value} onChange={onChange && (() => onChange(a.to))} /><Icon name={a.icon} /><span className="fh-access-picker__word">{a.word}</span></label>)}</fieldset>;
}

/* ---------- moving through photos ---------- */
type Go = { now: number; of: number; onGo: (n: number) => void; label?: string };
/** Arrows with a dot for each photo; over seven photos, "3 of 12". */
export function PhotoPager({ now, of, onGo, label = "Photos", on }: Go & { on?: "photo" }) {
  const arrow = (d: -1 | 1) => <button className="fh-photo-steps__arrow" type="button" aria-label={d < 0 ? "Photo before" : "Next photo"} disabled={d < 0 ? now === 0 : now === of - 1} onClick={() => onGo(now + d)}><Icon name={d < 0 ? "left" : "right"} /></button>;
  return <nav className="fh-photo-steps" data-fh-on={on} aria-label={label}>{arrow(-1)}{of > 7 ? <span className="fh-photo-steps__at" aria-live="polite">{now + 1} of {of}</span> : <span className="fh-photo-steps__dots">{Array.from({ length: of }, (_, n) => <button className="fh-photo-steps__dot" type="button" key={n} aria-label={`Photo ${n + 1}`} aria-current={n === now || undefined} onClick={() => onGo(n)} />)}</span>}{arrow(1)}</nav>;
}
/** One bar for each photo, filled up to the one in view. */
export function PhotoBars({ now, of, onGo, label = "Photos" }: Go) { return <nav className="fh-photo-steps" data-fh-look="bars" aria-label={label}>{Array.from({ length: of }, (_, n) => <button className="fh-photo-steps__bar" type="button" key={n} aria-label={`Photo ${n + 1}`} aria-current={n === now || undefined} data-fh-seen={n <= now ? "" : undefined} onClick={() => onGo(n)} />)}</nav>; }
export type Shot = { src: string; /** What the photo shows. */ alt: string; name?: string; /** Width over height, such as 1.5. */ shape?: number };
export function PhotoThumbs({ photos, now, onGo, label = "Photos" }: { photos: Shot[]; now: number; onGo: (n: number) => void; label?: string }) {
  const box = useRef<HTMLElement>(null);
  useEffect(() => { const b = box.current, t = b?.children[now] as HTMLElement | undefined; if (b && t) b.scrollTo({ left: t.offsetLeft - b.offsetLeft - b.clientWidth / 2 + t.offsetWidth / 2 }); }, [now]);
  return <nav className="fh-photo-steps" data-fh-look="thumbs" aria-label={label} ref={box}>{photos.map((p, n) => <button className="fh-photo-steps__thumb" type="button" key={p.src + n} aria-label={p.alt} aria-current={n === now || undefined} onClick={() => onGo(n)}><img src={p.src} alt="" /></button>)}</nav>;
}
type Beside = { name: string; href: string; src?: string };
export function PhotoBeside({ before, after, label = "Before and after" }: { before?: Beside; after?: Beside; label?: string }) {
  const one = (b: Beside, next: boolean) => <a className="fh-photo-steps__name" data-fh-to={next ? "next" : undefined} href={b.href}>{b.src && <img src={b.src} alt="" />}<span><small>{next ? "Next" : "Previous"}</small>{b.name}</span></a>;
  return <nav className="fh-photo-steps" data-fh-look="beside" aria-label={label}>{before && one(before, false)}{after && one(after, true)}</nav>;
}

/* ---------- the photo field ---------- */
export type FieldPhoto = { id: string; src: string; alt: string; /** 0 to 100 while it is on its way. */ percent?: number };
export function PhotoField({ label, id, photos = [], most = 12, limit = "10 MB each", optional, problem, note, look, onAdd, onRemove }: { label: string; id: string; photos?: FieldPhoto[]; most?: number; limit?: string; optional?: boolean; /** Names the file and says what to do. */ problem?: { title: string; text: string }; /** Under the photos, such as "Today at 6:16 AM". */ note?: string; look?: "line"; onAdd?: (files: File[]) => void; onRemove?: (id: string) => void }) {
  const [over, setOver] = useState(0), busy = photos.find((p) => p.percent !== undefined && p.percent < 100), full = photos.length >= most;
  const add = (list?: FileList | null) => { const files = [...(list ?? [])]; if (files.length) onAdd?.(files); };
  const pick = (words: string, icon: IconName, camera?: boolean, main?: boolean, small?: boolean) => <span className={`fh-photo-field__pick${camera ? " fh-photo-field__camera" : ""}`}><Fake icon={icon} main={main} small={small}>{words}</Fake><input type="file" accept="image/*" multiple={!camera && most > 1} capture={camera ? "environment" : undefined} id={camera ? undefined : id} aria-label={`${words}: ${label}`} onChange={(e) => { add(e.target.files); e.target.value = ""; }} /></span>;
  const shot = (p: FieldPhoto) => <li className="fh-photo-field__shot" key={p.id} data-fh-busy={p === busy ? "" : undefined}><img src={p.src} alt={p.alt} />{p === busy && <progress className="fh-progress" max={100} value={p.percent} aria-label={`Adding, ${p.percent}%`} />}<button className="fh-photo-field__off" type="button" aria-label={p === busy ? "Stop adding" : `Remove: ${p.alt}`} onClick={() => onRemove?.(p.id)}><Icon name="close" size="sm" /></button></li>;
  const many = photos.length === 1 ? "1 photo added" : `${photos.length} photos added`;
  const say = problem ? <div className="fh-photo-field__say" role="alert"><Icon name="warning" tone="red" /><span>{problem.title}<small>{problem.text}</small></span></div>
    : photos.length > 0 && <div className="fh-photo-field__say" role="status"><Icon name={busy ? "clock" : "done"} tone={busy ? "sky" : "green"} /><span>{busy ? `Adding, ${busy.percent}%` : many}{(busy || note) && <small>{busy ? "You can go on. The photo follows" : note}</small>}</span>{photos.length === 1 && !busy && !full && look !== "line" && pick("Add another", "plus", false, false, true)}</div>;
  return (
    <div className="fh-photo-field" data-fh-look={look} role="group" aria-labelledby={`${id}-name`} onPaste={(e) => add(e.clipboardData.files)}>
      <span className="fh-photo-field__top"><span id={`${id}-name`}>{label}</span>{optional && <small>You can leave this empty</small>}</span>
      <div className="fh-photo-field__well" data-fh-over={over || undefined} onDragEnter={(e) => setOver(e.dataTransfer.items.length || 1)} onDragOver={(e) => e.preventDefault()} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(0); }} onDrop={(e) => { e.preventDefault(); setOver(0); add(e.dataTransfer.files); }}>
        {look === "line" ? <>{photos[0] ? <div className="fh-photo-field__shot"><img src={photos[0].src} alt={photos[0].alt} /></div> : <Icon name="photo" size="lg" tone="sky" />}{say || <div className="fh-photo-field__say"><span><b>Add a photo</b><small>Drop, paste or choose</small></span></div>}{pick(photos[0] ? "Change" : "Choose", photos[0] ? "swap" : "photo", false, false, true)}{photos[0] && <Button look="soft" size="sm" icon="close" label={`Remove: ${photos[0].alt}`} onPress={() => onRemove?.(photos[0]!.id)} />}</>
          : photos.length ? <><ul className="fh-photo-field__shots" data-fh-one={photos.length === 1 ? "" : undefined} aria-label="Photos added">{photos.map(shot)}{photos.length > 1 && !full && <li className="fh-photo-field__more"><Icon name="plus" />Add<span className="fh-photo-field__pick" style={{ position: "absolute", inset: 0 }}><input type="file" accept="image/*" multiple aria-label={`Add more: ${label}`} onChange={(e) => { add(e.target.files); e.target.value = ""; }} /></span></li>}</ul>{say}</>
            : <><div className="fh-photo-field__ask"><Icon name={over ? "plus" : "photo"} size="lg" tone="sky" /><b>{over ? "Let go to add it" : "Drop a photo here"}</b><span>{over ? (over === 1 ? "1 photo" : `${over} photos`) : `Or paste one. ${most > 1 ? `Up to ${most}, ` : ""}${limit}`}</span></div>{say}<div className="fh-photo-field__do">{pick("Take a photo", "photo", true, true)}{pick("Choose a photo", "photo")}</div></>}
      </div>
    </div>
  );
}
/** Looks like a button; the file input above it is what a person presses. */
function Fake({ icon, main, small, children }: { icon: IconName; main?: boolean; small?: boolean; children: string }) { return <span className="fh-btn" data-fh-look={main ? undefined : "soft"} data-fh-size={small ? "sm" : undefined} aria-hidden="true"><Icon name={icon} />{children}</span>; }

/* ---------- money and choices ---------- */
export type PriceLineProps = { price: string; period?: string; note?: string; size?: "lg" | "xl" };
export function PriceLine({ price, period, note, size }: PriceLineProps) { return <p className="fh-price-line" data-fh-size={size}><strong className="fh-price-line__price">{price}</strong>{(period || note) && <span className="fh-price-line__words"> {period}{note && <small>{note}</small>}</span>}</p>; }
export type ChoiceRow = { value: string; title: string; sub?: string; logos?: LogoProps[]; /** A price, at the end of the row. */ end?: string; /** Shown below while this one is chosen. */ panel?: ReactNode };
export function ChoiceRows({ label, name, value, options, onChange, quiet }: { label: string; name: string; value: string; options: ChoiceRow[]; onChange?: (value: string) => void; /** True when a title right above asks the same. */ quiet?: boolean }) {
  const [now, setNow] = useState(value);
  return <fieldset className="fh-pay-ways"><legend className={quiet ? "fh-sr-only" : "fh-pay-ways__legend"}>{label}</legend>{options.map((o) => <div key={o.value}><label className="fh-pay-ways__row"><input type="radio" name={name} value={o.value} checked={o.value === now} onChange={() => { setNow(o.value); onChange?.(o.value); }} /><span className="fh-pay-ways__words">{o.title}{o.sub && <small>{o.sub}</small>}</span>{o.logos && <span className="fh-pay-ways__logos">{o.logos.map((l) => <Logo key={l.name} {...l} size={l.size ?? "sm"} />)}</span>}{o.end && <span className="fh-pay-ways__end">{o.end}</span>}</label>{o.panel && o.value === now && <div className="fh-pay-ways__panel">{o.panel}</div>}</div>)}</fieldset>;
}
export type SliderRow = { icon: IconName; tone?: Tone; title: string; id: string; value: number; min?: number; max?: number; step?: number; /** After the number, such as "%". */ unit?: string; /** Words in place of the number. */ say?: (n: number) => string; ends?: [string, string]; onChange?: (n: number) => void };
export function SliderRows({ items }: { items: SliderRow[] }) { return <ul className="fh-slider-rows">{items.map((i) => <Slider key={i.id} {...i} />)}</ul>; }
function Slider({ icon, tone = "sky", title, id, value, min = 0, max = 100, step, unit = "", say, ends, onChange }: SliderRow) {
  const [now, setNow] = useState(value), words = say ? say(now) : `${now}${unit}`;
  return <li className="fh-slider-row" data-fh-tone={tone}><Icon name={icon} /><label className="fh-slider-row__name" htmlFor={id}>{title}</label><output className="fh-slider-row__value" htmlFor={id}>{words}</output><input className="fh-range" type="range" id={id} name={id} min={min} max={max} step={step} defaultValue={value} aria-valuetext={words} style={v({ "--_at": `${((now - min) / (max - min)) * 100}%` })} onChange={(e) => { setNow(+e.target.value); onChange?.(+e.target.value); }} />{ends && <span className="fh-slider-row__ends" aria-hidden="true"><span>{ends[0]}</span><span>{ends[1]}</span></span>}</li>;
}

/* ---------- richer fields ---------- */
/** Type a word and press Enter. Every change is spoken. */
export function TagField({ label, id, value, onChange }: { label: string; id: string; value: string[]; onChange?: (tags: string[]) => void }) {
  const [tags, setTags] = useState(value), [said, setSaid] = useState(""), box = useRef<HTMLDivElement>(null);
  const set = (next: string[], words: string) => { setTags(next); onChange?.(next); setSaid(`${words}, ${next.length === 1 ? "1 tag" : `${next.length} tags`}`); };
  return <div className="fh-field"><span className="fh-field__label" id={id}>{label}</span><div className="fh-tag-field" role="group" aria-labelledby={id} ref={box}><ul className="fh-tag-field__list">{tags.map((t, n) => <li key={t}><span className="fh-chip">{t}<button className="fh-chip__remove" type="button" aria-label={`Remove ${t}`} onClick={() => { set(tags.filter((x) => x !== t), `${t} removed`); requestAnimationFrame(() => { const all = box.current?.querySelectorAll<HTMLElement>(".fh-chip__remove"); (all?.[Math.min(n, all.length - 1)] ?? box.current?.querySelector<HTMLElement>("input"))?.focus(); }); }} /></span></li>)}<li><label className="fh-tag-field__add"><span className="fh-tag-field__plus" aria-hidden="true" /><input className="fh-tag-field__input" placeholder="Add tag" aria-label={`Add to ${label}`} onKeyDown={(e) => { if (e.key !== "Enter" && e.key !== ",") return; e.preventDefault(); const t = e.currentTarget.value.trim(); e.currentTarget.value = ""; if (t && !tags.includes(t)) set([...tags, t], `${t} added`); }} /></label></li></ul><p className="fh-tag-field__status" role="status">{said}</p></div></div>;
}
/** A long list, found by typing. */
export function Combobox({ label, id, options, value, note, onChange }: { label: string; id: string; options: { value: string; name: string }[]; value?: string; note?: string; onChange?: (value: string) => void }) {
  const [picked, setPicked] = useState(value), nameOf = (x?: string) => options.find((o) => o.value === x)?.name ?? "";
  const [text, setText] = useState(nameOf(value)), [open, setOpen] = useState(false), [at, setAt] = useState(0);
  const shown = text && text !== nameOf(picked) ? options.filter((o) => o.name.toLowerCase().includes(text.toLowerCase())) : options;
  const choose = (o?: { value: string; name: string }) => { if (!o) return; setPicked(o.value); setText(o.name); setOpen(false); onChange?.(o.value); };
  const key = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); setAt(open ? (at + (e.key === "ArrowDown" ? 1 : shown.length - 1)) % Math.max(1, shown.length) : 0); }
    else if (e.key === "Enter" && open) { e.preventDefault(); choose(shown[at]); }
    else if (e.key === "Escape") { if (open) setOpen(false); else { setText(""); setPicked(undefined); } }
  };
  return <div className="fh-field"><label className="fh-field__label" htmlFor={id}>{label}</label>{note && <span className="fh-field__note" id={`${id}-note`}>{note}</span>}<div className="fh-combobox" data-ready="" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) { setOpen(false); setText(nameOf(picked)); } }}><input className="fh-input" id={id} role="combobox" aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={open && shown[at] ? `${id}-${at}` : undefined} autoComplete="off" value={text} onClick={() => setOpen(true)} onChange={(e) => { setText(e.target.value); setOpen(true); setAt(0); }} onKeyDown={key} /><ul className="fh-combobox__list" role="listbox" id={`${id}-list`} aria-label={label}>{shown.map((o, n) => <li className="fh-combobox__option" role="option" key={o.value} id={`${id}-${n}`} aria-selected={o.value === picked} data-active={n === at ? "true" : undefined} onMouseEnter={() => setAt(n)} onMouseDown={(e) => { e.preventDefault(); choose(o); }}>{o.name}</li>)}</ul>{open && <p className="fh-combobox__status" role="status">{shown.length === 1 ? "1 result" : `${shown.length} results`}</p>}</div></div>;
}
/** A day, a day with a time, or a first and last day. The browser's own input keeps the value; a small calendar is added beside it. */
export function DateField({ label, id, kind = "day", value, until, onChange }: { label: string | [string, string]; id: string; kind?: "day" | "time" | "range"; value?: string; until?: string; onChange?: (value: string, until?: string) => void }) {
  const box = useRef<HTMLDivElement>(null), names = Array.isArray(label) ? label : [label, "Until"];
  useEffect(() => { const el = box.current; if (el && !el.dataset.ready) import("../src/component/calendar.js").then((m) => { if (!el.dataset.ready) new m.DatePicker(el); }); }, []);
  // the calendar writes into the inputs itself, so this listens to the page's own change event
  useEffect(() => { const el = box.current, said = () => onChange?.(el?.querySelector<HTMLInputElement>(`#${CSS.escape(id)}`)?.value ?? "", el?.querySelector<HTMLInputElement>(`#${CSS.escape(id)}-until`)?.value); el?.addEventListener("change", said); return () => el?.removeEventListener("change", said); });
  const one = (n: 0 | 1) => <div className="fh-field"><label className="fh-field__label" htmlFor={n ? `${id}-until` : id}>{names[n]}</label><input className="fh-input" type={kind === "time" ? "datetime-local" : "date"} id={n ? `${id}-until` : id} name={n ? `${id}-until` : id} defaultValue={n ? until : value} /></div>;
  return <div className="fh-datepicker" data-mode={kind === "day" ? "single" : kind === "time" ? "datetime" : "range"} ref={box}>{one(0)}{kind === "range" && one(1)}</div>;
}
export function Upload({ label, id, accept, note, onChange }: { label: string; id: string; accept?: string; note?: string; onChange?: (files: File[]) => void }) {
  const [names, setNames] = useState<string[]>([]), [over, setOver] = useState(false);
  return <div className="fh-field"><span className="fh-field__label" id={`${id}-label`}>{label}</span>{note && <span className="fh-field__note">{note}</span>}<div className="fh-upload" data-ready=""><label className="fh-upload__zone" data-dragging={over ? "" : undefined} onDragEnter={() => setOver(true)} onDragLeave={() => setOver(false)} onDrop={() => setOver(false)}><input className="fh-upload__input" type="file" id={id} accept={accept} aria-labelledby={`${id}-label`} aria-describedby={`${id}-name`} onChange={(e) => { const f = [...(e.target.files ?? [])]; setNames(f.map((x) => x.name)); onChange?.(f); }} /><span className="fh-upload__prompt">Drop a file or <strong>browse</strong></span></label><p className="fh-upload__name" id={`${id}-name`} aria-live="polite">{names.join(", ") || "No file chosen"}</p></div></div>;
}
/** A field with a fixed word before or after it, such as $ or "per month". */
export function InputGroup({ label, id, before, after, value, type = "text", note, onChange }: { label: string; id: string; before?: string; after?: string; value?: string; type?: "text" | "number" | "url"; note?: string; onChange?: (value: string) => void }) {
  return <div className="fh-field"><label className="fh-field__label" htmlFor={id} id={`${id}-label`}>{label}</label>{note && <span className="fh-field__note" id={`${id}-note`}>{note}</span>}<div className="fh-input-group" role="group" aria-labelledby={`${id}-label`}>{before && <span className="fh-input-group__addon">{before}</span>}<input className="fh-input" id={id} name={id} type={type} defaultValue={value} aria-describedby={note && `${id}-note`} onChange={onChange && ((e) => onChange(e.target.value))} />{after && <span className="fh-input-group__addon">{after}</span>}</div></div>;
}
/** A part of a form with its own title. `pair` puts two fields side by side. */
export function FormSection({ title, note, hint, children }: { title: string; note?: string; hint?: string; children: ReactNode }) { const id = useId(); return <section className="fh-form-section" aria-labelledby={id}><header className="fh-form-section__head"><h3 className="fh-form-section__title" id={id}>{title}</h3>{note && <span className="fh-form-section__note">{note}</span>}</header>{children}{hint && <p className="fh-form-section__hint">{hint}</p>}</section>; }
export function FieldPair({ children }: { children: ReactNode }) { return <div className="fh-form-section__row">{children}</div>; }
/** A few lines of code with a copy button. `name` says what it is. */
export function CodeBox({ name, code }: { name: string; code: string }) {
  const id = useId(), [said, setSaid] = useState(""), pre = useRef<HTMLPreElement>(null);
  const copy = async () => { try { await navigator.clipboard.writeText(code); setSaid("Copied"); } catch { const s = getSelection(); if (pre.current && s) s.selectAllChildren(pre.current); setSaid("Press Ctrl+C or Cmd+C"); } setTimeout(() => setSaid(""), 2500); };
  return <figure className="fh-code-box" data-ready=""><figcaption className="fh-code-box__bar"><span className="fh-code-box__label" id={id}>{name}</span><span className="fh-code-box__status" role="status">{said}</span><Button look="soft" size="sm" icon="copy" onPress={copy} label={`Copy: ${name}`}>Copy</Button></figcaption><pre className="fh-code-box__code" tabIndex={0} role="region" aria-labelledby={id} ref={pre}><code>{code}</code></pre></figure>;
}
export type FilterLine = { field: string; how: string; value: string };
/** Lines of "field, how, value". A person adds and removes them. */
export function FilterRows({ fields, hows, lines, onChange }: { fields: string[]; hows: string[]; lines: FilterLine[]; onChange?: (lines: FilterLine[]) => void }) {
  const [all, setAll] = useState(lines.map((l, n) => ({ ...l, n }))), [said, setSaid] = useState(""), next = useRef(lines.length), box = useRef<HTMLDivElement>(null);
  const set = (a: typeof all) => { setAll(a); onChange?.(a.map(({ n: _n, ...l }) => l)); };
  const edit = (n: number, part: Partial<FilterLine>) => set(all.map((l) => (l.n === n ? { ...l, ...part } : l)));
  return <div data-fh-rows="" data-ready="" ref={box}>{all.map((l, i) => <div className="fh-filter-row" role="group" aria-label={`Filter ${i + 1}`} key={l.n}><select className="fh-input" aria-label="Field" defaultValue={l.field} onChange={(e) => edit(l.n, { field: e.target.value })}>{fields.map((f) => <option key={f}>{f}</option>)}</select><select className="fh-input" aria-label="How" defaultValue={l.how} onChange={(e) => edit(l.n, { how: e.target.value })}>{hows.map((h) => <option key={h}>{h}</option>)}</select><input className="fh-input" aria-label="Value" defaultValue={l.value} onChange={(e) => edit(l.n, { value: e.target.value })} /><Button look="ghost" size="sm" icon="close" label={`Remove filter ${i + 1}`} onPress={() => { set(all.filter((x) => x.n !== l.n)); setSaid(`Filter ${i + 1} removed, ${all.length - 1} left`); requestAnimationFrame(() => box.current?.querySelectorAll<HTMLElement>("select, [data-fh-add-row] , button")[0]?.focus()); }} /></div>)}<Button look="soft" size="sm" icon="plus" onPress={() => { set([...all, { field: fields[0] ?? "", how: hows[0] ?? "", value: "", n: next.current++ }]); setSaid("Filter added"); }}>Add filter</Button><p className="fh-filter-row__status" role="status">{said}</p></div>;
}
