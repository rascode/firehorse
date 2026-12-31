"use client";
// Many of one thing. A page gives the things once, and the piece shows them as a table, cards, lanes or a timeline.
import { Fragment, useState, type ReactNode } from "react";
import { CanDo, MayLines, type May } from "./keys";
import { ActionRow, Avatar, AvatarStack, Badge, Band, Button, Card, CardBlock, Checkbox, Chip, Count, DataLine, Facts, Icon, Logo, Name, Progress, ProgressSteps, SearchBox, SegmentedControl, State, type BadgeProps, type Fact, type IconName, type Tone, type Who } from "./index";

/** A record named in a cell: its photo, mark or icon, then its name, which opens it. */
export type CellLink = { name: string; href?: string; who?: Who; logo?: string; /** A model's or tool's own mark, with nothing behind it. */ mark?: string; icon?: IconName; tone?: Tone; /** Opens outside Helm. */ away?: boolean };
/**
 * What stands in a cell. Words get the icon of their column, so no cell is bare text. Or: words and a quieter word, red when late; who does it;
 * how far along it is, null when nobody measures it; one other record; a few chips; or nothing yet, said quietly.
 */
export type Cell = ReactNode | { main: string; sub?: string; late?: boolean; icon?: IconName; tone?: Tone } | { who: Who | Who[]; sub?: string } | { done: number | null; tone?: Tone } | { /** Used against what may be used: "$17.99 of $50". Without a limit, only what was used and what the missing limit is called. */ used: string; of?: string; percent?: number; none?: string; tone?: Tone } | { to: CellLink } | { /** What it may do, in words. */ may: May[]; none?: string } | { /** What a role can do, with [read] and the like as chips. */ can: string } | { /** Who holds it: the photos, then their names in a few words. */ held: Who[]; none?: string } | { chips: (Omit<CellLink, "who"> & { /** A state: a dot, no icon. */ dot?: BadgeProps["tone"] })[]; none?: string } | { none: string };
export type Item = {
  id: string; title: string; sub?: string; /** The second line is a name from the code, such as a key's. */ code?: boolean; icon?: IconName; tone?: Tone; /** A company mark, in place of the icon. */ logo?: string; href?: string;
  status?: { name: string; tone?: BadgeProps["tone"] }; people?: Who[]; /** Percent. */ done?: number; when?: string; late?: boolean;
  /** For the table: the button at the end of the row, in place of Open. */ end?: ReactNode; /** For the table: what stands under each column. */ cells?: Record<string, Cell>;
  /** For cards. */ facts?: (Fact & { name: string })[]; /** For cards: the big number, and pieces done of all. */ figure?: string; steps?: { done: number; of: number; name: string }; /** For groups and lanes. */ group?: string; lane?: string;
  /** For cards: the page draws its own card from the library, such as AgentRecordCard. */ card?: ReactNode;
  /** For the timeline: the first and last day, counted from 0. */ days?: [number, number]; note?: string;
};
export type Column = { key: string; name: string; kind?: "money" | "num" | "mono" | "muted" | "progress"; /** Stays on a phone. Only the name and the status do otherwise. */ phone?: boolean; /** What this column is about, in front of its words. */ icon?: IconName; tone?: Tone };
export type View = "Table" | "Cards" | "Lanes" | "Timeline";
export type CollectionProps = {
  /** What these are, such as "clients". */ what: string; items: Item[]; columns?: Column[]; lanes?: { name: string; tone: Tone }[]; timeline?: { days: string[] };
  /** The first one opens. */ views: [View, ...View[]]; /** The one that opens, if not the first. With onView, the page keeps it. */ view?: View; onView?: (view: View) => void;
  /** What a group row adds at its end, by group name, such as a sum. */ groups?: Record<string, { column: string; value: string }>;
  /** At the end of the bar, such as the button that adds one. */ end?: ReactNode; filters?: { name: string; onRemove: () => void }[]; onFilter?: () => void; onSearch?: (words: string) => void; onAddTo?: (lane: string) => void;
  /** Buttons for the picked ones. With none, there are no tick boxes. */ picked?: (ids: string[]) => ReactNode; startPicked?: string[];
  page?: { from: number; to: number; of: number; number: number; pages: number; onTurn: (page: number) => void };
  /** Before the search box, such as a switch between two kinds of the same thing. */ start?: ReactNode; /** The status stands last, right before the button. */ statusLast?: boolean; /** Said under the table after the count. */ foot?: string;
  empty: { title: string; text: string; action?: ReactNode };
};
const look = { Table: { icon: "list", tone: "sky" }, Cards: { icon: "box", tone: "green" }, Lanes: { icon: "layers", tone: "violet" }, Timeline: { icon: "calendar", tone: "amber" } } as const;
const MANY = 2;
function cell(c: Cell, at?: Column): ReactNode {
  const own = (icon?: IconName, tone?: Tone) => (icon ?? at?.icon) && <Icon name={(icon ?? at?.icon)!} size="sm" tone={tone ?? at?.tone} />;
  if (typeof c === "string" || typeof c === "number") return c === "" ? null : at?.icon ? <span className="fh-table__said">{own()}{c}</span> : c;
  if (!c || typeof c !== "object") return c as ReactNode;
  if ("none" in c && !("chips" in c) && !("used" in c) && !("may" in c) && !("held" in c)) return <span className="fh-table__said" data-fh-none="">{c.none}</span>;
  if ("main" in c) return <span className="fh-table__said" data-fh-short={c.main.length < 17 ? "" : undefined}>{own(c.icon, c.tone)}{c.main}{c.sub && <small data-fh-late={c.late ? "" : undefined}>{c.sub}</small>}</span>;
  if ("who" in c) return Array.isArray(c.who) ? <AvatarStack people={c.who} shape="square" size="lg" /> : <span className="fh-table__who"><Name title={c.who.name} sub={c.sub ?? (c.who.actsFor && `for ${c.who.actsFor.name}`)} person={c.who} size="sm" /></span>;
  if ("done" in c) return c.done === null ? <span className="fh-table__said" data-fh-none="">Not measured</span> : <span className="fh-table__bar"><Progress value={c.done} label={`${Math.round(c.done)}% done`} tone={c.tone} /><span>{Math.round(c.done)}%</span></span>;
  if ("used" in c) return <span className="fh-table__used"><span><strong>{c.used}</strong>{c.of ? <>of <strong>{c.of}</strong></> : c.none && <small>{c.none}</small>}</span>{c.percent !== undefined && <Progress value={c.percent} label={`${c.used} of ${c.of}`} tone={c.tone ?? "green"} />}</span>;
  if ("may" in c) return <MayLines items={c.may} none={c.none} />;
  if ("can" in c) return <CanDo text={c.can} />;
  if ("held" in c) return c.held.length ? <span className="fh-table__said"><AvatarStack people={c.held} shape="square" size="lg" label="" />{c.held[0]!.name}{c.held.length === 2 ? ` and ${c.held[1]!.name}` : c.held.length > 2 ? ` and ${c.held.length - 1} more` : ""}</span> : <span className="fh-table__said" data-fh-none="">{c.none ?? "Nobody yet"}</span>;
  if ("to" in c) { const t = c.to; return <span className="fh-table__said">{t.who ? <Avatar {...t.who} status={undefined} size="sm" shape="square" quiet /> : t.mark ? <Logo name={t.name} src={t.mark} size="sm" look="mark" quiet /> : t.logo ? <Logo name={t.name} src={t.logo} size="xs" quiet /> : own(t.icon, t.tone)}{t.href ? <a href={t.href} {...(t.away ? { target: "_blank", rel: "noreferrer" } : {})}>{t.name}{t.away && <span className="fh-sr-only"> (opens in a new tab)</span>}</a> : t.name}</span>; }
  if ("chips" in c) {
    if (!c.chips.length) return <span className="fh-table__said" data-fh-none="">{c.none ?? "None"}</span>;
    const shown = c.chips.length > MANY + 1 ? c.chips.slice(0, MANY) : c.chips, rest = c.chips.slice(shown.length);
    return <span className="fh-table__chips">{shown.map((t) => (t.dot ? <Badge key={t.name} tone={t.dot}>{t.name}</Badge> : <Chip key={t.name} look="soft" icon={t.logo ? undefined : t.icon ?? at?.icon} tone={t.tone ?? at?.tone} href={t.href}>{t.name}</Chip>))}{rest.length > 0 && <Count label={rest.map((t) => t.name).join(", ")}>{`+${rest.length}`}</Count>}</span>;
  }
  return c as ReactNode;
}

export function Collection(p: CollectionProps) {
  const [own, setOwn] = useState<View>(p.view ?? p.views[0]);
  const [words, setWords] = useState("");
  const [on, setOn] = useState<string[]>(p.startPicked ?? []);
  const view = (p.onView && p.view) || own;
  const find = words.trim().toLowerCase();
  const items = p.onSearch || !find ? p.items : p.items.filter((i) => `${i.title} ${i.sub ?? ""} ${i.group ?? ""}`.toLowerCase().includes(find));
  const pick = (ids: string[], yes: boolean) => setOn((was) => (yes ? [...new Set([...was, ...ids])] : was.filter((id) => !ids.includes(id))));
  const shown = { Table: () => <TableView {...p} items={items} on={on} pick={pick} />, Cards: () => <Band cols={items.some((i) => i.card) ? 4 : 3}>{items.map((i) => i.card ? <Fragment key={i.id}>{i.card}</Fragment> : <ItemCard key={i.id} item={i} />)}</Band>, Lanes: () => <LanesView {...p} items={items} />, Timeline: () => <TimelineView {...p} items={items} /> };
  return (
    <section className="fh-collection" data-fh-look={view === "Table" ? undefined : "open"} aria-label={p.what}>
      <div className="fh-collection__bar">{p.start}<SearchBox label={`Search ${p.what}`} onChange={(w) => { setWords(w); p.onSearch?.(w); }} />
        {p.views.length > 1 ? <SegmentedControl label="Show as" name={`view-${p.what}`} value={view} onChange={(v) => { setOwn(v as View); p.onView?.(v as View); }} options={p.views.map((v) => ({ value: v, name: v, ...look[v] }))} /> : <span />}
        {p.filters?.map((f) => <Chip key={f.name} look="soft" onPress={f.onRemove} label={`Remove the filter: ${f.name}`} end="close">{f.name}</Chip>)}{p.onFilter && <Button look="soft" size="xs" end="filter" onPress={p.onFilter}>Filter</Button>}{p.end}</div>
      {p.picked && on.length > 0 && items.length > 0 && view === "Table" && <div className="fh-collection__picked" role="region" aria-label={`${on.length} picked`}><strong aria-live="polite">{on.length} picked</strong>{p.picked(on)}<Button look="soft" size="sm" icon="close" label="Pick none" onPress={() => setOn([])} /></div>}
      {items.length ? (view === "Table" ? <div className="fh-collection__table">{shown.Table()}</div> : shown[view]()) : find ? <State kind="empty" icon="search" title={`Nothing called “${words.trim()}”`} text="Try fewer letters, or another word." /> : <State kind="empty" {...p.empty} />}
      {!p.page && items.length > 0 && view === "Table" && <p className="fh-collection__foot">{items.length === p.items.length ? `${items.length} ${p.what}` : `${items.length} of ${p.items.length} ${p.what}`}{p.foot && `. ${p.foot}`}</p>}
      {p.page && items.length > 0 && <nav className="fh-collection__foot" aria-label={`Pages of ${p.what}`}><span>{p.page.from} to {p.page.to} of {p.page.of} {p.what}</span><span className="fh-collection__pager"><Button look="soft" size="sm" icon="left" label="Previous page" disabled={p.page.number <= 1} onPress={() => p.page!.onTurn(p.page!.number - 1)} />Page {p.page.number} of {p.page.pages}<Button look="soft" size="sm" icon="right" label="Next page" disabled={p.page.number >= p.page.pages} onPress={() => p.page!.onTurn(p.page!.number + 1)} /></span></nav>}
    </section>
  );
}

/** A short table inside a card: no search, no views. It goes in a CardBlock with the flush look. */
export function CardTable({ first, ...p }: Pick<CollectionProps, "what" | "items" | "columns" | "groups"> & { /** Heading of the first column. */ first: string }) { return <TableView {...p} first={first} on={[]} pick={() => {}} />; }

/** A card that holds one short table, or says why there is nothing in it. The count stands beside the title. */
export function TableCard({ id, icon, tone, title, sub, none, end, actions, ...table }: Parameters<typeof CardTable>[0] & { id: string; icon: IconName; tone: Tone; title: string; sub?: string; /** What stands there when the table is empty. */ none: { title: string; text: string }; end?: ReactNode; actions?: ReactNode }) {
  return (
    <Card id={id} bar={{ icon, tone, title, sub, count: table.items.length, end }} actions={actions}>
      {table.items.length ? <CardBlock look="flush"><CardTable {...table} /></CardBlock> : <CardBlock look="flush"><State kind="empty" line icon={icon} title={none.title} text={none.text} /></CardBlock>}
    </Card>
  );
}

const right = (kind: Column["kind"]) => (kind === "money" || kind === "num" ? kind : undefined);
function TableView({ what, first = "Name", items, columns = [], groups, picked, statusLast, on, pick }: Pick<CollectionProps, "what" | "items" | "columns" | "groups" | "picked" | "statusLast"> & { first?: string; on: string[]; pick: (ids: string[], yes: boolean) => void }) {
  const names = [...new Set(items.map((i) => i.group ?? ""))];
  const status = items.some((i) => i.status), opens = items.some((i) => i.href || i.end), /* With no link on the name, the button is the only way in, so a phone keeps it. */ ends = items.some((i) => i.end && !i.href), all = items.every((i) => on.includes(i.id));
  const wide = 1 + (picked ? 1 : 0) + (status && !statusLast ? 1 : 0);
  return (
    <div className="fh-table__wrap" data-fh-look="plain" tabIndex={0} role="region" aria-label={`Table of ${what}`}><table className="fh-table">
      <thead><tr>{picked && <th scope="col"><Checkbox key={String(all)} label={`Pick all ${what}`} showLabel={false} on={all} onChange={(yes) => pick(items.map((i) => i.id), yes)} /></th>}<th scope="col">{first}</th>{status && !statusLast && <th scope="col">Status</th>}{columns.map((c) => <th scope="col" key={c.key} data-fh-kind={right(c.kind)} data-fh-phone={c.phone ? undefined : "hide"}>{c.name}</th>)}{status && statusLast && <th scope="col">Status</th>}{opens && <th scope="col" className="fh-table__open" data-fh-phone={ends ? undefined : "hide"}><span className="fh-sr-only">Open</span></th>}</tr></thead>
      {names.map((g) => <tbody key={g}>
        {g && <tr className="fh-table__group"><th scope="rowgroup" colSpan={wide}>{g} <span className="fh-table__rel">{items.filter((i) => i.group === g).length}</span></th>{columns.map((c) => <td key={c.key} className="fh-table__cell" data-fh-kind={c.kind} data-fh-phone={c.phone ? undefined : "hide"}>{groups?.[g]?.column === c.key && groups[g]!.value}</td>)}{status && statusLast && <td className="fh-table__cell" />}{opens && <td data-fh-phone={ends ? undefined : "hide"} />}</tr>}
        {items.filter((i) => (i.group ?? "") === g).map((i) => { const is = on.includes(i.id); return (
          <tr className="fh-table__row" key={i.id} data-fh-state={is ? "picked" : undefined}>{picked && <td className="fh-table__cell"><Checkbox key={String(is)} label={`Pick ${i.title}`} showLabel={false} on={is} onChange={(yes) => pick([i.id], yes)} /></td>}
            <th scope="row"><Name title={i.title} sub={i.sub} code={i.code} icon={i.icon} iconTone={i.tone} logo={i.logo ? { src: i.logo } : undefined} person={i.icon || i.logo ? undefined : i.people?.[0]} size="sm" href={i.href} /></th>{status && !statusLast && <td className="fh-table__cell">{i.status && <Badge tone={i.status.tone}>{i.status.name}</Badge>}</td>}
            {columns.map((c) => <td className="fh-table__cell" key={c.key} data-fh-kind={c.kind} data-fh-phone={c.phone ? undefined : "hide"}>{cell(i.cells?.[c.key], c)}</td>)}{status && statusLast && <td className="fh-table__cell">{i.status && <Badge tone={i.status.tone}>{i.status.name}</Badge>}</td>}
            {opens && <td className="fh-table__cell" data-fh-kind="action" data-fh-phone={ends ? "keep" : undefined}>{i.end ?? (i.href && <Button look="soft" size="xs" end="right" href={i.href} label={`Open ${i.title}`}>Open</Button>)}</td>}</tr>); })}</tbody>)}
    </table></div>
  );
}
const ItemCard = ({ item: i }: { item: Item }) => (
  <Card id={`card-${i.id}`} bar={{ title: i.title, sub: i.sub, icon: i.icon, tone: i.tone, logo: i.logo ? { src: i.logo } : undefined, end: i.status && <Badge tone={i.status.tone}>{i.status.name}</Badge> }} sum={i.figure ? { label: i.steps ? (i.steps.of ? `${i.steps.done} of ${i.steps.of} ${i.steps.name}` : `No ${i.steps.name} yet`) : "", value: i.figure, aside: i.people && <AvatarStack people={i.people} size="xl" shape="square" /> } : undefined} actions={i.href && <Button look="soft" size="lg" end="right" href={i.href} label={`Open ${i.title}`}>Open</Button>}>
    {i.steps && i.steps.of > 0 && <CardBlock look="plain"><ProgressSteps done={i.steps.done} of={i.steps.of} label={`${i.steps.done} of ${i.steps.of} ${i.steps.name}`} tone={i.tone} /></CardBlock>}
    {i.facts && <CardBlock><Facts items={i.facts} /></CardBlock>}
    {!i.figure && (i.people || i.done !== undefined) && <CardBlock look="plain"><ActionRow look="fill" label={`${i.title}, so far`}>{i.done !== undefined && <Progress value={i.done} label={`${i.done}% done`} tone="sky" />}{i.people && <AvatarStack people={i.people} shape="square" />}</ActionRow></CardBlock>}
  </Card>
);
function LanesView({ items, lanes = [], onAddTo }: CollectionProps) {
  return (
    <div className="fh-lanes" style={{ "--fh-lanes": lanes.length } as React.CSSProperties} tabIndex={0} role="group" aria-label="Lanes">{lanes.map((l) => { const own = items.filter((i) => i.lane === l.name); return (
      <section className="fh-lanes__lane" key={l.name} aria-label={l.name} data-fh-tone={l.tone}><h2 className="fh-lanes__head">{l.name}<Count>{own.length}</Count>{onAddTo && <Button look="ghost" size="sm" icon="plus" label={`Add to ${l.name}`} onPress={() => onAddTo(l.name)} />}</h2>
        {own.length ? <ul className="fh-lanes__list">{own.map((i) => <li className="fh-lanes__item" key={i.id}><Name title={i.title} sub={i.sub} icon={i.icon} iconTone={i.tone} size="sm" href={i.href} />{i.done !== undefined && <Progress value={i.done} label={`${i.done}% done`} tone={i.tone} />}<span className="fh-lanes__foot">{i.people ? <AvatarStack people={i.people} shape="square" /> : <span />}{i.when && <DataLine items={[{ icon: "calendar", tone: i.late ? "red" : i.tone, name: "When", value: i.when }]} />}</span></li>)}</ul> : <p className="fh-lanes__none">Nothing here</p>}</section>); })}</div>
  );
}
function TimelineView({ items, timeline }: CollectionProps) {
  const days = timeline?.days ?? [];
  return (
    <div className="fh-timeline" style={{ "--fh-timeline-days": days.length } as React.CSSProperties} tabIndex={0} role="group" aria-label={`From ${days[0]} to ${days[days.length - 1]}`}><div className="fh-timeline__days" aria-hidden="true">{days.map((d, n) => <span key={d} data-fh-today={n ? undefined : ""}>{d}</span>)}</div>
      <ul className="fh-timeline__list">{items.filter((i) => i.days).map((i) => <li className="fh-timeline__row" key={i.id}><Name title={i.title} sub={i.sub} person={i.people?.[0]} size="sm" href={i.href} /><span className="fh-timeline__span" data-fh-tone={i.tone} style={{ gridColumn: `${i.days![0] + 2} / ${i.days![1] + 3}` }}><span className="fh-sr-only">{days[i.days![0]]} to {days[i.days![1]]}: </span>{i.note ?? i.when}</span></li>)}</ul></div>
  );
}
