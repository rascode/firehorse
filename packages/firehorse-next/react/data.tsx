"use client";
// Data: the card of a data set, a model or a schema, the pickers, and the sheets that show a model: its fields, its checks, what it links to and what it becomes elsewhere.
import { Fragment, useId, useState, type ReactNode } from "react";
import { ActionRow, Avatar, Badge, Button, Count, Icon, ProgressNote, SearchBox, SegmentedControl, type Fact, type IconName, type Person, type Tone } from "./index";
import { CanDo } from "./keys";
import { Etching, type DataDrawingName } from "./marks";

type Css = React.CSSProperties;

/* ---------- fields ---------- */

/** What a field holds, in our own words. Each has one icon and one color wherever it shows. */
const KINDS = { "short text": ["text", "sky"], "long text": ["list", "sky"], number: ["hash", "amber"], "whole number": ["hash", "amber"], money: ["money", "green"], "yes or no": ["done", "pink"], date: ["calendar", "pink"], choice: ["choice", "amber"], "web name": ["link", "violet"], "web address": ["globe", "violet"], "postal code": ["place", "sky"], place: ["place", "amber"], settings: ["code", undefined], key: ["key", "violet"], image: ["photo", "violet"], record: ["box", "pink"] } as const;
export type FieldKind = keyof typeof KINDS;
/** kind is a word for what it holds; to is the table or data set it points to. */
export type FieldHolds = { kind: FieldKind; to?: undefined; href?: undefined } | { kind?: undefined; to: string; href?: string };
export function TypeTag({ kind, to, href }: FieldHolds) {
  const [icon, tone] = kind ? KINDS[kind] : (["table", undefined] as const);
  return <span className="fh-type-tag" data-fh-tone={tone} data-fh-to={to ? "" : undefined}><Icon name={icon} size="sm" />{to ? <a className="fh-type-tag__to" {...(href ? { href } : {})}>{to}</a> : kind}</span>;
}
export type ModelField = { name: string; icon?: IconName; tone?: Tone; /** A person has to fill it in. */ must?: boolean; /** What it means, for a wide list. */ means?: string } & FieldHolds;
/** Fields, one per line: an icon, the name from the code, and what it holds. */
export function FieldList({ fields, more, label }: { fields: ModelField[]; /** How many stand in the list before the rest waits behind a button. */ more?: number; label?: string }) {
  const [all, setAll] = useState(!more || fields.length <= more + 1), shown = all ? fields : fields.slice(0, more);
  return <><ul className="fh-field-list" aria-label={label} data-fh-wide={fields.some((f) => f.means) ? "" : undefined}>{shown.map((f) => <li key={f.name} data-fh-tone={f.tone ?? (f.kind && KINDS[f.kind][1])}><Icon name={f.icon ?? (f.kind ? KINDS[f.kind][0] : "link")} size="sm" /><code className="fh-field-list__name">{f.name}{f.must && <span className="fh-field-list__must"><span className="fh-sr-only">, needed</span></span>}</code>{f.means && <span className="fh-field-list__means">{f.means}</span>}<TypeTag {...(f.to !== undefined ? { to: f.to, href: f.href } : { kind: f.kind! })} /></li>)}</ul>{!all && <MoreButton count={fields.length - more!} onPress={() => setAll(true)} />}</>;
}
/** Opens the rest of a long list in place. Never for one item. */
export function MoreButton({ count, what, onPress }: { count: number; what?: string; onPress: () => void }) { return <button type="button" className="fh-field-list__more" onClick={onPress}>+{count} {what ?? "more"}<Icon name="down" size="sm" /></button>; }

/* ---------- the card ---------- */

export type DataSubject = { name: string; /** The name in the code. */ code: string; kind: "Data set" | "Model" | "Schema"; art: DataDrawingName; icon: IconName; tone: Tone; count: { value: string; of: string }; more?: { value: string; of: string } };
export type DataCardProps = DataSubject & {
  /** tile: for a grid of many. banner: the top of its own page. */ size?: "tile" | "banner";
  href?: string; fields?: ModelField[]; /** Below the fields, such as "6 more fields". */ rest?: string; about?: string;
  /** What kinds of fields it has, for the banner. */ mix?: { name: string; count: number; tone?: Tone }[]; facts?: { name: string; value: string }[]; picked?: boolean; level?: 1 | 2 | 3;
};
const Nums = ({ count, more }: Pick<DataSubject, "count" | "more">) => <p className="fh-data-card__nums">{[count, more].map((n) => n && <span key={n.of}><strong>{n.value}</strong> {n.of}</span>)}</p>;
export function DataCard({ name, code, kind, art, icon, tone, count, more, size, href, fields, rest, about, mix, facts, picked, level = 3 }: DataCardProps) {
  const H = `h${level}` as "h1" | "h2" | "h3", title = <><H className="fh-data-card__name">{href && size !== "banner" ? <a href={href}>{name}</a> : name}</H><code className="fh-data-card__code">{code}</code></>;
  const list = fields && <div className="fh-data-card__list"><FieldList fields={fields} />{rest && <p className="fh-data-card__foot">{rest}{href && <Button look="soft" size="sm" icon="open" label={`Open ${name}`} href={href} />}</p>}</div>;
  return <article className="fh-data-card" data-fh-size={size} data-fh-tone={tone} data-fh-picked={picked ? "" : undefined}>
    <div className="fh-data-card__art"><Icon name={icon} size="lg" /><span className="fh-data-card__kind">{kind}</span><span className="fh-data-card__draw"><Etching name={art} /></span>{size === "banner" && <div className="fh-data-card__title">{title}</div>}</div>
    {size === "banner" ? <><div className="fh-data-card__body">{about && <p className="fh-data-card__about">{about}</p>}<Nums count={count} more={more} />{mix && <FieldMix parts={mix} />}{facts && <dl className="fh-data-card__facts">{facts.map((f) => <div key={f.name}><dt>{f.name}</dt><dd>{f.value}</dd></div>)}</dl>}</div>{list && <div className="fh-data-card__body">{list}</div>}</>
      : <div className="fh-data-card__body">{title}<Nums count={count} more={more} />{list}</div>}
  </article>;
}
/** Which kinds of fields a model has, as one split bar with its words. */
function FieldMix({ parts }: { parts: NonNullable<DataCardProps["mix"]> }) {
  return <div className="fh-data-card__mix"><div aria-hidden="true">{parts.map((p) => <i key={p.name} data-fh-tone={p.tone} style={{ "--_v": p.count } as Css} />)}</div><ul>{parts.map((p) => <li key={p.name} data-fh-tone={p.tone}>{p.count} {p.name}</li>)}</ul></div>;
}
/** The same subject in a sentence or a table cell. */
export function DataChip({ name, icon, tone, count, onRemove }: Pick<DataSubject, "name" | "icon" | "tone"> & { count?: string; onRemove?: () => void }) {
  return <span className="fh-data-chip" data-fh-tone={tone}><Icon name={icon} size="sm" />{name}{count && <code>{count}</code>}{onRemove && <button type="button" aria-label={`Remove ${name}`} onClick={onRemove}><Icon name="close" size="sm" /></button>}</span>;
}
/** The same subject as a row, in a picker, a panel or a phone list. */
export function DataRow({ name, code, art, tone, count, href, picked, onPick }: DataSubject & { href?: string; picked?: boolean; onPick?: () => void }) {
  const inside = <><span className="fh-data-row__art"><Etching name={art} /></span><span className="fh-data-row__words"><strong>{name}</strong><code>{code}</code></span><span className="fh-data-row__count"><strong>{count.value}</strong>{count.of}</span>{onPick && <span className="fh-data-row__tick">{picked && <Icon name="check" size="sm" />}</span>}</>;
  return onPick ? <button type="button" className="fh-data-row" data-fh-tone={tone} aria-pressed={!!picked} onClick={onPick}>{inside}</button> : href ? <a className="fh-data-row" data-fh-tone={tone} href={href}>{inside}</a> : <div className="fh-data-row" data-fh-tone={tone}>{inside}</div>;
}
export type DataPickerProps = { subjects: DataSubject[]; /** Codes of those used lately, first in the list. */ lately?: string[]; picked?: string[]; /** list: pick one. gallery: pick several, then add them. */ look?: "list" | "gallery"; onPick: (codes: string[]) => void; onCancel?: () => void };
const PLACES = [["Data set", "Data sets", "data", "sky"], ["Model", "Models", "box", "green"], ["Schema", "Schemas", "parts", "violet"]] as const;
export function DataPicker({ subjects, lately = [], picked = [], look = "list", onPick, onCancel }: DataPickerProps) {
  const id = useId(), [q, setQ] = useState(""), [kind, setKind] = useState<DataSubject["kind"]>("Data set"), [on, setOn] = useState(picked);
  const found = subjects.filter((s) => s.kind === kind && `${s.name} ${s.code}`.toLowerCase().includes(q.trim().toLowerCase())), mine = subjects.filter((s) => on.includes(s.code));
  const top = <div className="fh-data-picker__top"><SearchBox label="Find a data set, model or field" value={q} onChange={setQ} /><SegmentedControl label="What to look for" name={`${id}-kind`} value={kind} onChange={(k) => setKind(k as DataSubject["kind"])} options={PLACES.map(([value, name, icon, tone]) => ({ value, name, icon, tone }))} /></div>;
  const none = !found.length && <p className="fh-data-picker__none" role="status">Nothing here is called that.</p>;
  if (look === "gallery") return <section className="fh-data-picker" data-fh-look="gallery" aria-label="Pick data">{top}{none}<ul className="fh-data-picker__tiles">{found.map((s) => <li key={s.code}><button type="button" aria-pressed={on.includes(s.code)} aria-label={`${s.name}, ${s.count.value} ${s.count.of}`} onClick={() => setOn(on.includes(s.code) ? on.filter((c) => c !== s.code) : [...on, s.code])}><DataCard {...s} size="tile" picked={on.includes(s.code)} />{on.includes(s.code) && <span className="fh-data-picker__tick"><Icon name="check" size="sm" /></span>}</button></li>)}</ul>
    <footer className="fh-data-picker__foot"><div className="fh-data-picker__chips" role="status">{mine.length > 0 && <Count tone="sky">{mine.length}</Count>}{mine.map((s) => <DataChip key={s.code} {...s} count={undefined} onRemove={() => setOn(on.filter((c) => c !== s.code))} />)}</div>{onCancel && <Button look="soft" icon="close" onPress={onCancel}>Cancel</Button>}<Button icon="plus" disabled={!mine.length} onPress={() => onPick(on)}>{`Add ${mine.length || ""} ${mine.length === 1 ? "item" : "items"}`.replace("  ", " ")}</Button></footer></section>;
  const first = q ? [] : found.filter((s) => lately.includes(s.code)), rest = found.filter((s) => !first.includes(s));
  const rows = (list: DataSubject[]) => <ul className="fh-data-picker__rows">{list.map((s) => <li key={s.code}><DataRow {...s} picked={on.includes(s.code)} onPick={() => { setOn([s.code]); onPick([s.code]); }} /></li>)}</ul>;
  return <section className="fh-data-picker" aria-label="Pick data">{top}{none}{first.length > 0 && <><p className="fh-data-picker__cap">Used lately</p>{rows(first)}<p className="fh-data-picker__cap">All of them</p></>}{rows(rest)}</section>;
}
/** The form field that opens a picker: nothing picked, one, or several. */
export function DataField({ label, id, picked, onOpen, onRemove, open }: { label: string; id: string; picked: DataSubject[]; onOpen: () => void; onRemove?: (code: string) => void; open?: boolean }) {
  const one = picked.length === 1 ? picked[0]! : undefined;
  return <div className="fh-field"><span className="fh-field__label" id={id}>{label}</span><div className="fh-data-field"><button type="button" className="fh-data-field__open" aria-labelledby={id} aria-describedby={`${id}-now`} aria-haspopup="dialog" aria-expanded={!!open} onClick={onOpen} /><span className="fh-data-field__now" id={`${id}-now`}>{one ? <DataRow {...one} count={{ value: "", of: "" }} /> : picked.length ? picked.map((s) => <DataChip key={s.code} {...s} count={undefined} onRemove={onRemove && (() => onRemove(s.code))} />) : <><Icon name="plus" />Pick a data set</>}</span>{picked.length < 2 && <Icon name="down" size="sm" />}</div></div>;
}

/* ---------- the sheet ---------- */

export type SheetFigure = { value: string; name: string };
/** One large sheet about one thing: a head with figures, then panels. */
export function Sheet({ title, sub, icon, figures, children, id }: { title: string; sub?: string; icon: IconName; figures?: SheetFigure[]; children: ReactNode; id: string }) {
  return <section className="fh-sheet" aria-labelledby={id}><header className="fh-sheet__top"><Icon name={icon} size="xl" /><div className="fh-sheet__words"><h2 className="fh-sheet__title" id={id}>{title}</h2>{sub && <p>{sub}</p>}</div>{figures && <ul className="fh-sheet__figures">{figures.map((f) => <li key={f.name}><strong>{f.value}</strong>{f.name}</li>)}</ul>}</header>{children}</section>;
}
/** Panels side by side. flow fills the columns from the top, for panels of many heights. */
export function SheetRow({ children, cols = 3, flow, title }: { children: ReactNode; cols?: 1 | 2 | 3 | 4; flow?: boolean; title?: string }) { return <>{title && <h3 className="fh-sheet__cap">{title}</h3>}<div className="fh-sheet__row" data-fh-cols={cols} data-fh-flow={flow ? "" : undefined}>{children}</div></>; }
export function SheetPanel({ title, icon, tone, sub, count, end, children, quiet }: { title: string; icon?: IconName; tone?: Tone; sub?: string; count?: number; end?: ReactNode; children?: ReactNode; /** A small gray title. */ quiet?: boolean }) {
  return <section className="fh-sheet__panel" data-fh-tone={tone}><header className="fh-sheet__head" data-fh-look={quiet ? "quiet" : undefined}>{icon && <Icon name={icon} />}<div className="fh-sheet__words"><h3>{title}</h3>{sub && <p>{sub}</p>}</div>{count !== undefined && <span className="fh-sheet__count">{count}</span>}{end}</header>{children}</section>;
}
export type Relation = { name: string; icon?: IconName; photo?: string; /** How the two read as a sentence, such as "is sold by". */ says?: string; field: string; /** one, or the names of many. */ many?: string[] };
export function RelationList({ items, label }: { items: Relation[]; label: string }) {
  const [open, setOpen] = useState<string>();
  return <ul className="fh-relations" aria-label={label}>{items.map((r) => <li key={r.name}><div className="fh-relations__row">{r.photo ? <img src={r.photo} alt="" /> : <Icon name={r.icon ?? "link"} />}<span className="fh-relations__words"><strong>{r.name}</strong><small data-fh-none={r.says ? undefined : ""}>{r.says ?? "No wording yet"}</small></span><code>{r.field}</code>{r.many ? <button type="button" className="fh-field-list__more" aria-expanded={open === r.name} aria-label={`${r.many.length} items of ${r.name}`} onClick={() => setOpen(open === r.name ? undefined : r.name)}>+{r.many.length} items<Icon name="down" size="sm" /></button> : <code>one</code>}</div>{r.many && open === r.name && <p className="fh-relations__all">{r.many.join(", ")}</p>}</li>)}</ul>;
}

/* ---------- checks ---------- */

export type Check = { name: string; text: string; icon: IconName; state: "passed" | "part" | "none"; /** The result in a word or two, such as "3 to link". */ word?: string; /** Who ran it, or where it is written. */ by?: { name: string; href?: string; mark?: string; photo?: string; when?: string } };
/** Every check, each with its own color, and who ran it. */
export function CheckBoard({ checks, last, action, id, title }: { checks: Check[]; /** When and by whom it last ran. */ last: ReactNode; action?: ReactNode; id: string; title?: string }) {
  const n = (s: Check["state"]) => checks.filter((c) => c.state === s).length, done = n("passed"), names = { passed: "Passed", part: "Not finished", none: "Not run" } as const, mark = { passed: "check", part: "clock", none: "list" } as const, tone = { passed: "green", part: "amber", none: undefined } as const;
  return <section className="fh-check-board" aria-labelledby={id} style={{ "--_of": checks.length } as Css}>
    <header className="fh-check-board__top"><strong className="fh-check-board__big">{Math.round((done / checks.length) * 100)}%</strong><div><h3 className="fh-check-board__title" id={id}>{title ?? `${done} of ${checks.length} checks passed`}</h3><p>{last}</p></div><ul className="fh-check-board__key">{(["passed", "part", "none"] as const).map((s) => <li key={s} data-fh-state={s}>{names[s]} <b>{n(s)}</b></li>)}</ul>{action}</header>
    <ol className="fh-check-board__bar" aria-hidden="true">{checks.map((c, i) => <li key={c.name} data-fh-state={c.state} style={{ "--_i": i } as Css}><Icon name={c.icon} size="sm" /><span>{c.name}</span></li>)}</ol>
    <ul className="fh-check-board__all">{checks.map((c, i) => <li key={c.name} style={{ "--_i": i } as Css}><Icon name={c.icon} /><div className="fh-check-board__words"><strong>{c.name}</strong><p>{c.text}</p><p className="fh-check-board__by">{c.by ? <>{c.by.photo || c.by.mark ? <img src={c.by.photo ?? c.by.mark} alt="" /> : <Icon name="pen" size="sm" />}{c.by.href ? <a href={c.by.href}>{c.by.name}<Icon name="open" size="sm" /></a> : c.by.name}{c.by.when && <span>{c.by.when}</span>}</> : <><Icon name="off" size="sm" />Nobody has run it yet</>}</p></div><span className="fh-check-board__result" data-fh-tone={tone[c.state]}><Icon name={mark[c.state]} size="sm" />{c.word ?? names[c.state]}</span></li>)}</ul>
  </section>;
}

/* ---------- linked cards and the facet grid ---------- */

export type FieldGroup = { name: string; icon?: IconName; tone?: Tone; about?: string; fields: ModelField[]; open?: boolean };
export type LinkedModel = { name: string; icon: IconName; photo?: string; sub: string; groups: FieldGroup[]; /** How it links to the next one: "sells", "one to many". */ link?: { says: string; how: string }; checked?: { on: boolean[]; words: string } };
/** Models side by side with the words that link them. compact closes every group and shows an icon for each field. */
export function LinkedCards({ models, label, look }: { models: LinkedModel[]; label: string; look?: "compact" }) {
  return <ol className="fh-linked-cards" aria-label={label} data-fh-look={look}>{models.map((m) => <Fragment key={m.name}><li className="fh-linked-cards__card">
    <header className="fh-linked-cards__top">{m.photo ? <img src={m.photo} alt="" /> : <Icon name={m.icon} size="lg" />}<div><h3>{m.name}</h3><p>{m.sub}</p></div></header>
    {m.checked && <div className="fh-linked-cards__checked"><span aria-hidden="true">{m.checked.on.map((on, n) => <i key={n} data-fh-on={on ? "" : undefined} />)}</span>{m.checked.words}</div>}
    {m.groups.map((g) => look === "compact" ? <details className="fh-linked-cards__group" key={g.name} open={g.open}><summary>{g.name} {g.fields.length}<Icon name="right" size="sm" /><span className="fh-linked-cards__bits" aria-hidden="true">{g.fields.map((f) => <span key={f.name} data-fh-tone={f.tone ?? (f.kind && KINDS[f.kind][1])}><Icon name={f.icon ?? (f.kind ? KINDS[f.kind][0] : "link")} size="sm" /></span>)}</span></summary><FieldList fields={g.fields} /></details>
      : <div className="fh-linked-cards__group" key={g.name}><SheetPanel title={g.name} icon={g.icon} tone={g.tone} sub={g.about} count={g.fields.length}><FieldList fields={g.fields} /></SheetPanel></div>)}
  </li>{m.link && <li className="fh-linked-cards__link"><strong>{m.link.says}</strong><span>{m.link.how}</span></li>}</Fragment>)}</ol>;
}
export type Facet = { key: string; name: string; icon: IconName; tone?: Tone };
/** Which records share which parts. Across: what one can do. Down: everything that shares a part. */
export function FacetGrid({ facets, rows, label, first = "Record" }: { facets: Facet[]; rows: { name: string; icon: IconName; href?: string; has: string[]; fields: number }[]; label: string; first?: string }) {
  return <div className="fh-facet-grid" role="region" aria-label={label} tabIndex={0}><table><thead><tr><th scope="col">{first}</th>{facets.map((f) => <th scope="col" key={f.key}>{f.name}</th>)}<th scope="col">Fields</th></tr></thead><tbody>{rows.map((r) => <tr key={r.name}><th scope="row"><span><Icon name={r.icon} size="sm" />{r.href ? <a href={r.href}>{r.name}</a> : r.name}</span></th>{facets.map((f) => <td key={f.key} data-fh-tone={f.tone}>{r.has.includes(f.key) ? <><Icon name={f.icon} /><span className="fh-sr-only">Yes</span></> : <span className="fh-facet-grid__no"><span className="fh-sr-only">No</span></span>}</td>)}<td>{r.fields}</td></tr>)}</tbody></table></div>;
}

/* ---------- what it becomes elsewhere ---------- */

export type Way = "out" | "both" | "in";
const WAYS = { out: ["right", "sky", "goes out"], both: ["swap", "violet", "goes both ways"], in: ["left", "green", "comes in"] } as const;
const WayMark = ({ way }: { way: Way }) => <span className="fh-connector__way" data-fh-tone={WAYS[way][1]}><Icon name={WAYS[way][0]} size="sm" /><span className="fh-sr-only">{WAYS[way][2]}</span></span>;
export type Connector = { name: string; /** The company's mark. */ mark?: string; tone: Tone; state: string; pairs: { ours: string; icon: IconName; way: Way; theirs: string; theirIcon: IconName }[] };
export type FieldMatch = { field: string; icon: IconName; tone?: Tone; /** One for each connector, in order. */ to: ({ name: string; note?: string; way: Way } | null)[] };
/** What our records become in each outside system, and which fields go across. Ours always stands first. */
export function ConnectorView({ connectors, fields, title, id }: { connectors: Connector[]; fields: FieldMatch[]; title: string; id: string }) {
  const sum = (c: number, w: Way) => fields.filter((f) => f.to[c]?.way === w).length, sums = (c: number) => <span className="fh-connector__sums">{(["out", "both", "in"] as const).map((w) => sum(c, w) > 0 && <span key={w}><WayMark way={w} />{sum(c, w)}</span>)}</span>;
  return <section className="fh-connector" aria-labelledby={id}>
    <ul className="fh-connector__all">{connectors.map((c, n) => { const on = fields.filter((f) => f.to[n]).length; return <li className="fh-connector__one" key={c.name} data-fh-tone={c.tone}><header>{c.mark ? <img src={c.mark} alt="" /> : <Icon name="plug" />}<div><h3>{c.name}</h3><p>{c.state}</p></div></header><ul className="fh-connector__pairs">{c.pairs.map((p) => <li key={p.ours}><Icon name={p.icon} size="sm" />{p.ours}<WayMark way={p.way} /><Icon name={p.theirIcon} size="sm" /><strong>{p.theirs}</strong></li>)}</ul><p className="fh-connector__sum">{on} of {fields.length} fields match{sums(n)}</p><progress className="fh-progress" value={on} max={fields.length} aria-label={`${on} of ${fields.length} fields match`} style={{ "--fh-progress-tone": "var(--fh-tone)" } as Css} /></li>; })}</ul>
    <div className="fh-connector__table" role="region" aria-labelledby={id} tabIndex={0}><h3 id={id}>{title}</h3><table><thead><tr><th scope="col">Our field</th>{connectors.map((c) => <th scope="col" key={c.name}>{c.name}</th>)}</tr></thead><tbody>{fields.map((f) => <tr key={f.field} data-fh-tone={f.tone}><th scope="row"><Icon name={f.icon} size="sm" /><code>{f.field}</code></th>{f.to.map((t, n) => <td key={n}>{t ? <span className="fh-connector__match"><WayMark way={t.way} /><span><code>{t.name}</code>{t.note && <small>{t.note}</small>}</span></span> : <span className="fh-connector__no">No match</span>}</td>)}</tr>)}</tbody></table>
      <ul className="fh-connector__key">{(["out", "both", "in"] as const).map((w) => <li key={w}><WayMark way={w} />{{ out: "Out only: we send it", both: "Both: a change on either side reaches the other", in: "In only: we read it" }[w]}</li>)}</ul></div>
  </section>;
}

/* ---------- operations ---------- */

export type Operation = { name: string; sub?: string; icon: IconName; /** With [read], [write], [mutate] or [manage]. */ needs: string; tool?: { name: string; note?: string }; calls?: { verb: "GET" | "POST" | "PATCH" | "DELETE"; path: string }[]; /** What happens when an agent asks. */ ask: { how: "runs" } | { how: "waits" | "said-yes"; who: Person; note?: string } | { how: "none" }; today: { state: "works" | "part" | "planned"; words?: string } };
export function Operations({ items, label }: { items: Operation[]; label: string }) {
  return <div className="fh-operations" role="region" aria-label={label} tabIndex={0}><table><thead><tr>{["Operation", "Needs permission to", "Agent tool", "API", "When an agent asks", "Today"].map((h) => <th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{items.map((o) => <tr key={o.name}>
    <th scope="row"><span className="fh-operations__name"><Icon name={o.icon} size="sm" /><span>{o.name}{o.sub && <small>{o.sub}</small>}</span></span></th><td><CanDo text={o.needs} /></td>
    <td>{o.tool ? <><code>{o.tool.name}</code>{o.tool.note && <small>{o.tool.note}</small>}</> : <span className="fh-operations__none">None yet</span>}</td>
    <td>{o.calls ? <ul className="fh-operations__calls" data-fh-many={o.calls.length > 1 ? "" : undefined}>{o.calls.map((c) => <li key={c.verb + c.path}><b data-fh-verb={c.verb}>{c.verb}</b><code>{c.path}</code></li>)}</ul> : <span className="fh-operations__none">None yet</span>}</td>
    <td>{o.ask.how === "runs" ? <span className="fh-operations__ask" data-fh-tone="green"><Icon name="bolt" size="sm" />Runs right away</span> : o.ask.how === "none" ? <span className="fh-operations__ask"><Icon name="off" size="sm" />Cannot reach it</span> : <span className="fh-operations__ask"><Avatar {...o.ask.who} status={undefined} shape="square" quiet />{o.ask.how === "waits" ? "Waits for a yes" : "Said yes"}<span className="fh-operations__yes" data-fh-on={o.ask.how === "said-yes" ? "" : undefined}><Icon name="check" size="sm" /></span></span>}</td>
    <td><Badge tone={o.today.state === "works" ? "green" : o.today.state === "part" ? "amber" : undefined}>{o.today.words ?? { works: "Works", part: "In part", planned: "Planned" }[o.today.state]}</Badge></td></tr>)}</tbody></table></div>;
}

/* ---------- the brief ---------- */

export type BriefPoint = { icon: IconName; title: string; text?: string; /** At its end, such as a Badge. */ end?: ReactNode };
export type BriefPart = { title: string; sub?: string; icon: IconName; tone?: Tone; /** Side by side: 1 to 4. */ cols?: 1 | 2 | 3 | 4; points?: BriefPoint[]; /** A table or anything else from the library, in place of points. */ body?: ReactNode; /** Half the width, beside the next half. */ half?: boolean };
export type BriefProps = { title: string; text: string; icon?: IconName; facts?: (Fact & { name: string })[]; /** Ready or not, first of all. */ ready: { yes: boolean; title: string; text: string; percent: number }; parts: BriefPart[]; actions: ReactNode; /** To the whole plan. */ full?: ReactNode; id: string };
/** One minute of reading before a person says yes: ready or not, what it is, what happens if you sign, what could go wrong. */
export function Brief({ title, text, icon = "book", facts, ready, parts, actions, full, id }: BriefProps) {
  return <article className="fh-brief" aria-labelledby={id}><header className="fh-brief__top"><Icon name={icon} size="xl" tone="sky" /><div><h2 className="fh-brief__title" id={id}>{title}</h2><p>{text}</p></div>{facts && <dl>{facts.map((f) => <div key={f.name}><dt><Icon name={f.icon} size="sm" />{f.name}</dt><dd>{f.value}</dd></div>)}</dl>}</header>
    <section className="fh-brief__ready" data-fh-tone={ready.yes ? "green" : "amber"}><Icon name={ready.yes ? "check" : "flag"} size="lg" /><div><h3>{ready.title}</h3><p>{ready.text}</p></div><ProgressNote title="Ready" value={ready.percent} note="" label={ready.title} tone={ready.yes ? "green" : "amber"} /></section>
    <div className="fh-brief__parts">{parts.map((p) => <section className="fh-brief__part" key={p.title} data-fh-half={p.half ? "" : undefined}><header data-fh-tone={p.tone}><Icon name={p.icon} /><div><h3>{p.title}</h3>{p.sub && <p>{p.sub}</p>}</div></header>{p.points && <ul className="fh-brief__points" data-fh-cols={p.cols}>{p.points.map((o) => <li key={o.title}><Icon name={o.icon} size="sm" /><div><strong>{o.title}</strong>{o.text && <p>{o.text}</p>}</div>{o.end}</li>)}</ul>}{p.body}</section>)}</div>
    <footer className="fh-brief__foot"><ActionRow>{actions}</ActionRow>{full}</footer></article>;
}
