"use client";
// What a business looks after: reviews, posts, how it is found, its bills, and the letters and texts it sends.
import type { ReactNode } from "react";
import { ActionRow, Avatar, Badge, Card, CardBlock, Figures, Icon, Notice, Progress, SettingRows, type BadgeProps, type IconName, type Person, type Tone } from "./index";
import { Etching, Rating, type DataDrawingName } from "./marks";

/** Words, a bar and a number, longest first. */
export function BarList({ items, label, tone = "sky", max }: { items: { name: string; sub?: string; value: number; /** In place of the number, such as "$1,240". */ say?: string }[]; label: string; tone?: Tone; /** What a full bar is worth. The longest one, unless you say. */ max?: number }) {
  const top = max ?? Math.max(...items.map((i) => i.value), 1);
  return <ul className="fh-bar-list" aria-label={label}>{items.map((i) => <li key={i.name}><span>{i.name}{i.sub && <small>{i.sub}</small>}</span><Progress value={(i.value / top) * 100} label={`${i.name}, ${i.say ?? i.value}`} tone={tone} /><strong>{i.say ?? i.value.toLocaleString("en-US")}</strong></li>)}</ul>;
}

export type ReviewProps = { id: string; name: string; when: string; stars: number; words: string; /** What the owner said back. */ reply?: string; /** Said when nobody has answered. */ waiting?: string; tone?: Tone; actions?: ReactNode };
export function Review({ id, name, when, stars, words, reply, waiting, tone = "amber", actions }: ReviewProps) {
  return <Card id={id} bar={{ title: name, sub: when, icon: "person", tone, end: <Rating value={stars} /> }} actions={actions}><CardBlock look="bare"><blockquote className="fh-review">“{words}”</blockquote>{reply ? <Notice title="You replied" sub={reply} icon="reply" tone="green" /> : waiting && <Notice title="No reply yet" sub={waiting} icon="clock" tone="amber" />}</CardBlock></Card>;
}
export type PostProps = { id: string; kind: string; icon: IconName; tone?: Tone; when: string; state: string; stateTone?: BadgeProps["tone"]; photo?: { src: string; alt: string }; title: string; text: string; figures?: { value: string; name: string }[]; actions?: ReactNode };
/** One post, as it reads, and how it did. */
export function Post({ id, kind, icon, tone, when, state, stateTone = "green", photo, title, text, figures, actions }: PostProps) {
  return <Card id={id} bar={{ title: kind, sub: when, icon, tone, end: <Badge tone={stateTone}>{state}</Badge> }} actions={actions}><CardBlock look="bare"><div className="fh-post">{photo && <img src={photo.src} alt={photo.alt} />}<strong>{title}</strong><p>{text}</p></div>{figures && <div className="fh-post__did"><Figures items={figures} /></div>}</CardBlock></Card>;
}

type Where = { site: string; path: string; href?: string };
export type SearchPreviewProps = Where & ({ as: "result"; title: string; text: string } | { as: "link"; title: string; text: string; photo?: { src: string; alt: string } } | { as: "answer"; question: string; text: string });
/** How a page looks to people who have not opened it: in a search, as a shared link, or inside an AI answer. */
export function SearchPreview(p: SearchPreviewProps) {
  const where = <p className="fh-search-preview__where"><Icon name="globe" size="sm" /><strong>{p.site}</strong><span>{p.path}</span></p>;
  return <div className="fh-search-preview" data-fh-as={p.as}>{p.as === "answer" ? <><p>Someone asks: {p.question}</p><p className="fh-search-preview__said">{p.text}</p>{where}</> : p.as === "result" ? <>{where}<strong className="fh-search-preview__title">{p.href ? <a href={p.href}>{p.title}</a> : p.title}</strong><p>{p.text}</p></> : <>{p.photo ? <img src={p.photo.src} alt={p.photo.alt} /> : <span className="fh-search-preview__none"><Icon name="photo" />No picture yet</span>}<div><strong className="fh-search-preview__title">{p.title}</strong><p>{p.text}</p>{where}</div></>}</div>;
}

/** The letters a brand is set in, shown in its own words. */
export function TypeSample({ samples }: { samples: { use: string; words: string; size?: "lg" }[] }) {
  return <dl className="fh-type-sample">{samples.map((s) => <div key={s.use} data-fh-size={s.size}><dt>{s.use}</dt><dd>{s.words}</dd></div>)}</dl>;
}

export type FileTileProps = { title: string; sub?: string; href?: string; tone?: Tone; /** Its first page. Without one, a drawn page stands in. */ page?: { src: string; alt: string }; /** Beside the page, on a wide tile. */ drawing?: DataDrawingName; size?: "lg" };
/** A paper: its first page on a quiet color, its name under it. */
export function FileTile({ title, sub, href, tone = "sky", page, drawing, size }: FileTileProps) {
  return <article className="fh-file-tile" data-fh-tone={tone} data-fh-size={size}><div className="fh-file-tile__art">{page ? <img src={page.src} alt={page.alt} /> : <span className="fh-file-tile__page" aria-hidden="true"><i /><i /><i /><i /><i /></span>}{drawing && <Etching name={drawing} />}</div><div className="fh-file-tile__words"><strong>{href ? <a href={href}>{title}</a> : title}</strong>{sub && <span>{sub}</span>}{href && <Icon name="open" size="sm" />}</div></article>;
}

/* ---------- money ---------- */
export type Party = { role: string; name: string; logo?: string; icon?: IconName; lines: { icon: IconName; tone?: Tone; text: string }[] };
export type InvoiceProps = { from: Party; to: Party; lines: { icon: IconName; tone?: Tone; title: string; sub?: string; count?: string; amount: string }[]; sums: { name: string; note?: string; value: string }[]; due: { name: string; value: string }; note?: { who: Person; text: string } };
/** The inside of a bill: who it is from and for, each line, the sums, and what is due. */
export function InvoiceLines({ from, to, lines, sums, due, note }: InvoiceProps) {
  return <div className="fh-invoice"><div className="fh-invoice__who">{[from, to].map((p) => <div key={p.role}><small>{p.role}</small><strong>{p.logo ? <img src={p.logo} alt="" /> : p.icon && <Icon name={p.icon} size="sm" />}{p.name}</strong>{p.lines.map((l) => <span key={l.text}><Icon name={l.icon} size="sm" tone={l.tone} />{l.text}</span>)}</div>)}</div>
    <div className="fh-invoice__sheet" role="region" aria-label="What is billed" tabIndex={0}><table><thead className="fh-sr-only"><tr><th scope="col">What</th><th scope="col">How many</th><th scope="col">Amount</th></tr></thead><tbody>{lines.map((l) => <tr key={l.title}><th scope="row"><span><Icon name={l.icon} tone={l.tone} /><span>{l.title}{l.sub && <small>{l.sub}</small>}{l.count && <small className="fh-invoice__many" aria-hidden="true">{l.count}</small>}</span></span></th><td>{l.count}</td><td>{l.amount}</td></tr>)}</tbody><tfoot>{sums.map((s) => <tr key={s.name}><th scope="row" colSpan={2}>{s.name}{s.note && <small> {s.note}</small>}</th><td>{s.value}</td></tr>)}<tr className="fh-invoice__due"><th scope="row" colSpan={2}>{due.name}</th><td>{due.value}</td></tr></tfoot></table></div>
    {note && <div className="fh-invoice__note"><Avatar {...note.who} status={undefined} shape="square" size="lg" quiet /><p>{note.text}<strong>{note.who.name}</strong></p></div>}</div>;
}
/** How much of an agreed price has been paid, and whether it is on time. */
export function PaymentProgress({ title = "Payments", paid, of, percent, note, state, stateTone }: { title?: string; paid: string; of: string; percent: number; /** Such as "2 of 3 invoices paid". */ note: string; state: string; stateTone?: BadgeProps["tone"] }) {
  return <div className="fh-payment-progress"><strong>{title}</strong><Badge tone={stateTone}>{state}</Badge><strong>{paid} of {of}</strong><span>{note}</span><Progress value={percent} label={`${paid} of ${of} paid`} tone={stateTone === "red" ? "red" : stateTone === "amber" ? "amber" : "green"} /></div>;
}

/* ---------- letters and texts ---------- */
export type LetterRow = { icon: IconName; tone?: Tone; title: string; sub?: string };
export type LetterProps = { id: string; from: Person; subject: string; when: string; title: string; text: string; rows?: LetterRow[]; /** One button, for the one job this letter has. */ action?: ReactNode; /** Why they get it. */ foot?: string; /** h1 when the letter is the whole page. */ heading?: "h1" };
/** An email as the person gets it: who it is from, one message, one button. */
export function Letter({ id, from, subject, when, title, text, rows, action, foot, heading: H = "h3" as "h1" }: LetterProps) {
  return <article className="fh-letter" aria-labelledby={id}><header><Avatar {...from} status={undefined} shape="square" size="lg" /><div><strong>{subject}</strong><small>{when}</small></div></header><div className="fh-letter__body"><H id={id}>{title}</H><p>{text}</p>{rows && <div className="fh-letter__rows"><SettingRows items={rows} /></div>}{action}{foot && <small>{foot}</small>}</div></article>;
}
/** A text message, and when it went. */
export function TextNote({ from, text, when }: { from: Person; text: string; when: string }) {
  return <figure className="fh-text-note"><Avatar {...from} status={undefined} shape="square" size="lg" /><div><blockquote>{text}</blockquote><figcaption>{when}</figcaption></div></figure>;
}
export type SnagProps = { id: string; title: string; icon: IconName; tone?: Tone; /** Who stays with them: a person, or an agent with its person. */ who?: Person & { actsFor?: Person }; text: string; /** What it means for their money and their work. */ rows: LetterRow[]; /** Two buttons: the quieter way first, the best next step last. */ actions: ReactNode };
/** Something went wrong. It says what happened, what it means, and the next step. */
export function Snag({ id, title, icon, tone = "amber", who, text, rows, actions }: SnagProps) {
  return <article className="fh-snag" aria-labelledby={id}><header><Icon name={icon} tone={tone} size="lg" /><h3 id={id}>{title}</h3>{who && <Avatar {...who} status={undefined} shape="square" />}</header><p>{text}</p><div className="fh-snag__rows"><SettingRows items={rows} /></div><ActionRow look="even">{actions}</ActionRow></article>;
}
