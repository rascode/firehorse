"use client";
// Pieces for the frame and the page editor: the month, the menu down the side, and the frame around a part while a page is changed.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Count, Icon, type IconName } from "./index";

const pad = (n: number) => String(n).padStart(2, "0"), iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const day = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y!, m! - 1, d!); };
const plus = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const months = (d: Date, n: number) => { const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate(); return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last)); };
const MONTHS = Array.from({ length: 12 }, (_, m) => new Date(2026, m, 1).toLocaleDateString("en-US", { month: "long" })), WEEK = Array.from({ length: 7 }, (_, d) => new Date(2026, 1, d + 1).toLocaleDateString("en-US", { weekday: "long" }));
const full = (d: Date) => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
export type CalendarProps = { label: string; /** As 2026-12-31. */ today: string; value?: string; /** The last day, when two are picked. */ until?: string; kind?: "day" | "range"; min?: string; max?: string; /** Days nobody can pick. */ closed?: string[]; onChange?: (value: string, until?: string) => void };
/** A month to pick one day from, or a first and a last day. */
export function Calendar({ label, today, value, until, kind = "day", min, max, closed = [], onChange }: CalendarProps) {
  const id = useId(), grid = useRef<HTMLTableElement>(null), move = useRef(false);
  const [from, setFrom] = useState(value), [to, setTo] = useState(until), [at, setAt] = useState(value ?? today), [said, setSaid] = useState("");
  const d = day(at), first = new Date(d.getFullYear(), d.getMonth(), 1), start = plus(first, -first.getDay()), weeks = Math.ceil((first.getDay() + new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()) / 7);
  const off = (s: string) => (min !== undefined && s < min) || (max !== undefined && s > max) || closed.includes(s);
  useEffect(() => { if (move.current) { move.current = false; grid.current?.querySelector<HTMLElement>('button[tabindex="0"]')?.focus(); } }, [at]);
  const pick = (s: string) => {
    if (off(s)) return setSaid(`${full(day(s))} is not free.`);
    setAt(s);
    if (kind === "day" || !from || to || s < from) { setFrom(s); setTo(undefined); setSaid(kind === "day" ? full(day(s)) : `From ${full(day(s))}. Pick the last day.`); if (kind === "day") onChange?.(s); return; }
    setTo(s); setSaid(`${full(day(from))} to ${full(day(s))}`); onChange?.(from, s);
  };
  const key = (e: React.KeyboardEvent) => {
    const go = { ArrowLeft: plus(d, -1), ArrowRight: plus(d, 1), ArrowUp: plus(d, -7), ArrowDown: plus(d, 7), Home: plus(d, -d.getDay()), End: plus(d, 6 - d.getDay()), PageUp: months(d, e.shiftKey ? -12 : -1), PageDown: months(d, e.shiftKey ? 12 : 1) }[e.key];
    if (go) { e.preventDefault(); move.current = true; setAt(iso(go)); } else if (e.key === "Escape" && kind === "range" && from && !to) { setFrom(undefined); setSaid("Start again."); }
  };
  const turn = (n: number) => setAt(iso(months(d, n))), year = d.getFullYear();
  return <div className="fh-calendar" role="group" aria-label={label}>
    <div className="fh-calendar__head"><button type="button" className="fh-calendar__nav" aria-label="Month before" onClick={() => turn(-1)}><Icon name="left" size="sm" /></button><select className="fh-calendar__select" aria-label="Month" value={d.getMonth()} onChange={(e) => turn(+e.target.value - d.getMonth())}>{MONTHS.map((m, n) => <option key={m} value={n}>{m}</option>)}</select><select className="fh-calendar__select" aria-label="Year" value={year} onChange={(e) => turn((+e.target.value - year) * 12)}>{Array.from({ length: 21 }, (_, n) => day(today).getFullYear() - 10 + n).concat(Math.abs(year - day(today).getFullYear()) > 10 ? [year] : []).map((y) => <option key={y}>{y}</option>)}</select><button type="button" className="fh-calendar__nav" aria-label="Month after" onClick={() => turn(1)}><Icon name="right" size="sm" /></button></div>
    <span className="fh-calendar__title" id={id} aria-live="polite">{`${MONTHS[d.getMonth()]} ${year}`}</span>
    <table className="fh-calendar__grid" role="grid" aria-labelledby={id} ref={grid} onKeyDown={key}><thead><tr>{WEEK.map((w) => <th key={w} scope="col" abbr={w}>{w.slice(0, 2)}</th>)}</tr></thead><tbody>{Array.from({ length: weeks }, (_, w) => <tr key={w}>{WEEK.map((_x, n) => { const c = plus(start, w * 7 + n), s = iso(c), edge = s === from || s === to, mid = from && to && s > from && s < to; return <td key={s} role="gridcell" aria-selected={edge || !!mid} data-range={from && to && from !== to ? (mid ? "middle" : s === from ? "start" : s === to ? "end" : undefined) : undefined}><button type="button" className="fh-calendar__day" tabIndex={s === at ? 0 : -1} aria-label={full(c)} aria-current={s === today ? "date" : undefined} aria-disabled={off(s) || undefined} data-outside={c.getMonth() === d.getMonth() ? undefined : ""} onClick={() => pick(s)}>{c.getDate()}</button></td>; })}</tr>)}</tbody></table>
    <p className="fh-calendar__status" role="status">{said || (from ? (to ? `${full(day(from))} to ${full(day(to))}` : full(day(from))) : "Nothing picked yet")}</p>
  </div>;
}

export type SidebarGroup = { title?: string; links: { name: string; href: string; icon?: IconName; current?: boolean; count?: number }[] };
/** The menu down the side with its words, for places with more than a handful of pages. */
export function Sidebar({ brand, groups, label = "Main", foot }: { brand?: ReactNode; groups: SidebarGroup[]; label?: string; foot?: ReactNode }) {
  const id = useId();
  return <nav className="fh-sidebar" aria-label={label}>{brand && <p className="fh-sidebar__brand">{brand}</p>}{groups.map((g, n) => <div className="fh-sidebar__group" key={g.title ?? n}>{g.title && <p className="fh-sidebar__title" id={`${id}-${n}`}>{g.title}</p>}<ul className="fh-sidebar__list" aria-labelledby={g.title ? `${id}-${n}` : undefined}>{g.links.map((l) => <li key={l.href}><a className="fh-sidebar__link" href={l.href} aria-current={l.current ? "page" : undefined}>{l.icon && <Icon name={l.icon} size="sm" />}<span>{l.name}</span>{l.count !== undefined && <Count on={l.current}>{l.count}</Count>}</a></li>)}</ul></div>)}{foot && <div className="fh-sidebar__foot">{foot}</div>}</nav>;
}

export type PartFrameProps = { id: string; name: string; state?: "selected" | "hidden"; onHide?: () => void; onSettings?: () => void; /** Arrow keys on the handle move the part: -1 up, 1 down. */ onMove?: (by: -1 | 1) => void; children?: ReactNode };
/** Goes around each part of a page while the page is changed. */
export function PartFrame({ id, name, state, onHide, onSettings, onMove, children }: PartFrameProps) {
  const hidden = state === "hidden";
  return <section className="fh-part-frame" aria-labelledby={id} data-fh-state={state}><div className="fh-part-frame__bar"><button type="button" className="fh-part-frame__tool" aria-label={`Move ${name}. Press the up or down arrow.`} onKeyDown={(e) => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); onMove?.(e.key === "ArrowUp" ? -1 : 1); } }}><Icon name="grip" /></button><h3 className="fh-part-frame__title" id={id}>{name}</h3><button type="button" className="fh-part-frame__tool" aria-pressed={hidden} aria-label={`Hide ${name}`} onClick={onHide}><Icon name={hidden ? "hidden" : "eye"} /></button><button type="button" className="fh-part-frame__tool" aria-label={`Settings for ${name}`} onClick={onSettings}><Icon name="settings" /></button></div>{hidden ? "Hidden. Nobody sees this part until it is shown again." : children}</section>;
}
/** Marks where a part lands when it is let go. */
export function DropLine({ children }: { children: string }) { return <div className="fh-part-frame__drop"><span>{children}</span></div>; }
