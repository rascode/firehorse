"use client";
// What shows real work on a page: panels in solid colors, product screens in frames, a team as a pyramid, what an agent may open, linked tables, the last question, and rows that unfold.
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { Avatar, Chip, Icon, Photo, TitleBar, type IconName, type Person, type Tone, type Who } from "./index";
import { Chat } from "./interactive";
import { AccessPicker, type Access } from "./fields";
import type { Fill } from "./marks";

type Css = React.CSSProperties;
export type TonePanelProps = { id: string; fill: Fill; title: string; text?: ReactNode; /** A Badge above the title. */ badge?: ReactNode; /** A button under the text. */ action?: ReactNode; /** At the right of the title. */ end?: ReactNode; look?: "split" | "stack" | "sunk"; size?: "sm"; /** The ground of what is inside, when it is not a colored piece. */ theme?: "dark" | "light"; /** A large drawing at the left. */ mark?: ReactNode; /** Under what is inside: "Sample records". */ note?: string; span?: number; tall?: number; children?: ReactNode };
export function TonePanel({ id, fill, title, text, badge, action, end, look = "stack", size, theme, mark, note, span, tall, children }: TonePanelProps) {
  const H = size ? "h3" : "h2";
  return <section className="fh-tone-panel" data-fh-fill={fill} data-fh-look={look} data-fh-size={size} aria-labelledby={id} style={{ "--_span": span, "--_tall": tall } as Css}><div className="fh-tone-panel__in">
    {mark && <div className="fh-tone-panel__mark" aria-hidden="true">{mark}</div>}
    <div className="fh-tone-panel__head"><div className="fh-tone-panel__words">{badge}<H className="fh-tone-panel__title" id={id}>{title}</H>{text && <p className="fh-tone-panel__text">{text}</p>}{action}</div>{end}</div>
    {children && <div><div className="fh-tone-panel__thing" data-fh-theme={theme}>{children}</div>{note && <p className="fh-tone-panel__note">{note}</p>}</div>}
  </div></section>;
}
/** TonePanels in twelve columns; each says its `span`. */
export function Mosaic({ children }: { children: ReactNode }) { return <div className="fh-mosaic">{children}</div>; }

export type Screen = { /** What the page shows. */ alt: string } & ({ src: string; children?: undefined; scale?: undefined } | { src?: undefined; /** A live page, drawn small. */ children: ReactNode; /** 0.5 is half size. */ scale: number });
export function ScreenFrame({ kind = "wide", whole, alt, src, children, scale }: Screen & { kind?: "wide" | "phone"; /** Show the foot too, when it does not run off a panel. */ whole?: boolean }) {
  return <figure className="fh-screen-frame" data-fh-kind={kind} data-fh-whole={whole ? "" : undefined}><div className="fh-screen-frame__page" {...(src ? {} : { role: "img", "aria-label": alt })}>{src ? <img src={src} alt={alt} loading="lazy" /> : <div className="fh-screen-frame__live" inert aria-hidden="true" style={{ "--_scale": scale } as Css}>{children}</div>}</div></figure>;
}
/** The same page on a computer, with a phone in front of it. */
export function ScreenPair({ wide, phone }: { wide: Screen; phone: Screen }) { return <div className="fh-screen-frame__pair"><ScreenFrame {...wide} /><ScreenFrame kind="phone" {...phone} /></div>; }

export type PyramidPerson = { name: string; photo: string; sub?: string; href?: string; on?: boolean };
/** The first person stands in the middle, the next ones beside them, and so on to the edges. */
export function PortraitPyramid({ people, label }: { people: PyramidPerson[]; label: string }) {
  const at = people.map((p, n) => ({ p, k: Math.ceil(n / 2), side: n === 0 ? "middle" : n % 2 ? "left" : "right" }));
  const row = [...at.filter((a) => a.side === "left").reverse(), at[0]!, ...at.filter((a) => a.side === "right")];
  return <ul className="fh-pyramid" aria-label={label}>{row.map(({ p, k, side }) => {
    const inside = <><img src={p.photo} alt="" /><span className="fh-pyramid__words"><strong>{p.name}</strong>{p.sub}{p.on && <span className="fh-sr-only">, on shift</span>}</span>{p.on && <span className="fh-pyramid__dot" aria-hidden="true" />}</>;
    return <li className="fh-pyramid__item" key={p.name} data-fh-side={side} style={{ "--_k": k } as Css}>{p.href ? <a className="fh-pyramid__photo" href={p.href}>{inside}</a> : <div className="fh-pyramid__photo">{inside}</div>}</li>;
  })}</ul>;
}
const all = (names: string[]) => names.map((n, i) => <Fragment key={n}>{i > 0 && (i === names.length - 1 ? " and " : ", ")}<strong>{n}</strong></Fragment>);
export type AccessItem = { name: string; icon: IconName; tone?: Tone; value: Access };
export function AccessCard({ id, who, title, sub, items, onChange }: { id: string; who: Who; title: string; sub?: string; items: AccessItem[]; /** Left out, the picks still move, as on a website. */ onChange?: (name: string, value: Access) => void }) {
  const [now, setNow] = useState(() => Object.fromEntries(items.map((i) => [i.name, i.value])) as Record<string, Access>);
  const may = (v: Access) => items.filter((i) => now[i.name] === v).map((i) => i.name), manage = may("manage"), read = may("read");
  return <article className="fh-access-card" aria-labelledby={id}><TitleBar id={id} title={title} sub={sub} person={who} />
    <ul className="fh-access-card__items">{items.map((i) => <li className="fh-access-card__item" key={i.name}><Icon name={i.icon} tone={i.tone} /><span aria-hidden="true">{i.name}</span><AccessPicker label={i.name} name={`${id}-${i.name}`} value={i.value} onChange={(v) => { setNow({ ...now, [i.name]: v }); onChange?.(i.name, v); }} /></li>)}</ul>
    <p className="fh-access-card__said" role="status"><strong>{who.name}</strong> {!manage.length && !read.length ? "cannot open anything." : <>{manage.length > 0 && <>can manage {all(manage)}</>}{manage.length > 0 && read.length > 0 && ", and "}{read.length > 0 && <>can read {all(read)}</>}. Nothing else.</>}</p></article>;
}
export type LinkedCell = string | { who: Person };
export type LinkedTable = { title: string; columns: string[]; rows: LinkedCell[][] };
export function LinkedTables({ from, to, lit, mark, theme }: { /** On a colored panel: light gives white tables. */ theme?: "light" | "dark"; from: LinkedTable; to: LinkedTable; /** The value that is the same in both. */ lit: string; /** Between the tables; a link when left out. */ mark?: ReactNode }) {
  const table = (x: LinkedTable) => <div className="fh-linked-tables__box"><h3 className="fh-linked-tables__title">{x.title}</h3><table className="fh-linked-tables__table" data-fh-theme={theme} aria-label={x.title}><thead><tr>{x.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{x.rows.map((r, n) => <tr key={n}>{r.map((c, i) => <td key={i}>{typeof c !== "string" ? <span className="fh-linked-tables__who"><Avatar {...c.who} status={undefined} shape="square" quiet />{c.who.name}</span> : c === lit ? <span className="fh-linked-tables__lit">{c}</span> : c}</td>)}</tr>)}</tbody></table></div>;
  return <div className="fh-linked-tables">{table(from)}<span className="fh-linked-tables__line" aria-hidden="true">{mark ?? <Icon name="link" />}</span>{table(to)}</div>;
}
export function AskPanel({ id, people, title, text, asks, agent, me = { name: "You" }, onSend }: { id: string; people: { name: string; role: string; photo: string }[]; title: string; text: string; asks: { text: string; icon: IconName; tone?: Tone }[]; agent: Person; me?: Person; onSend: (words: string) => void }) {
  return <section className="fh-ask-panel" aria-labelledby={id}><div className="fh-ask-panel__faces">{people.map((p) => <Photo key={p.name} src={p.photo} alt="" name={p.name} role={p.role} size="fill" />)}</div>
    <div className="fh-ask-panel__words"><h2 className="fh-ask-panel__title" id={id}>{title}</h2><p className="fh-ask-panel__text">{text}</p><div className="fh-ask-panel__asks">{asks.map((a) => <Chip key={a.text} icon={a.icon} tone={a.tone} onPress={() => onSend(a.text)}>{a.text}</Chip>)}</div><div className="fh-ask-panel__box"><Chat look="docked" agent={agent} me={me} turns={[]} onSend={onSend} /></div></div></section>;
}
/** One row whose children open left to right when it scrolls in. `cols` is a grid of columns, such as "1fr 2fr". */
export function UnfoldRow({ cols, children }: { cols?: string; children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const r = row.current;
    if (!r || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (r.getBoundingClientRect().top > innerHeight) r.dataset.fhWait = "";
    const see = new IntersectionObserver(([e]) => { if (!e?.isIntersecting) return; see.disconnect(); delete r.dataset.fhWait; r.dataset.fhPlay = ""; }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    see.observe(r);
    return () => see.disconnect();
  }, []);
  return <div className="fh-unfold__row" ref={row} style={cols ? ({ "--_cols": cols } as Css) : undefined}>{children}</div>;
}
export function Unfold({ children }: { children: ReactNode }) { return <div className="fh-unfold">{children}</div>; }
