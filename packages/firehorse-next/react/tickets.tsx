"use client";
// Paper tickets: the torn edge, the row of keys, the seal that says something was checked, and the tickets made from them. The mark, the names and the pictures come from the page: this library is public.
import { useState, type ReactNode } from "react";
import { Avatar, Badge, Button, Icon, type BadgeProps, type IconName, type Person, type Tone } from "./index";
import { BarCode, Etching, type AnyEtching } from "./marks";

/** How a step stands. */
export type KeyState = "done" | "now" | "ahead";
type Art = { __html: string };

/** Where one part tears off. `way="down"` stands between two columns, `children` is the word in the ring. */
export function Tear({ way, look, children }: { way?: "down"; look?: "punched"; children?: ReactNode }) {
  return <span className="fh-tear" data-fh-way={way} data-fh-look={look} aria-hidden="true">{children !== undefined && <span className="fh-tear__ring">{children}</span>}</span>;
}
export type RowKey = { tone: Tone; state: "done" | "part" | "ahead" };
/** The first `n` keys are turned. */
export const keysUpTo = (tones: Tone[], n: number): RowKey[] => tones.map((tone, i) => ({ tone, state: i < n ? "done" : "ahead" }));
export function KeyRow({ keys, end, label }: { keys: RowKey[]; /** The last stop, drawn as a key. */ end?: RowKey; /** "4 of 8 keys turned" */ label: string }) {
  return <span className="fh-key-row" role="img" aria-label={label}>{keys.map((k, n) => <span key={n} className="fh-key-row__key" data-fh-key={k.tone} data-fh-state={k.state}>{n + 1}</span>)}{end && <span className="fh-key-row__key" data-fh-key={end.tone} data-fh-state={end.state}><Icon name="key" /></span>}</span>;
}
/** Only for something that was really checked. */
export function Verified({ label = "Verified" }: { label?: string }) {
  return <svg className="fh-verified" viewBox="0 0 24 24" role="img" aria-label={label}><path d="M12 1.5l2.8 2.1 3.5-.2 1 3.4 2.9 2-1.2 3.2 1.2 3.3-2.9 2-1 3.3-3.5-.2-2.8 2.1-2.8-2.1-3.5.2-1-3.3-2.9-2L3 12 1.800 8.800l2.900-2 1-3.400 3.500.200z" /><path className="fh-verified__check" d="M8 12.200l2.800 2.800L16 9.600" /></svg>;
}
export function VerifiedStrip({ word = "Verified", date, id }: { word?: string; date: string; /** Its last characters are enough. */ id: string }) {
  return <span className="fh-verified-strip"><b><Verified label="" />{word}</b><span>{date}</span><span>{id}</span></span>;
}
const inside = (p: Person & { photo?: string }) => p.photo ? <img src={p.photo} alt="" /> : p.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
/** The large picture does the work, the small one approves it. */
export function FacePair({ agent, person, size, look, status }: { agent: Person; person?: Person; size?: "sm" | "lg"; look?: "round"; status?: "active" | "warning" | "stopped" | "retired" }) {
  return <span className="fh-face-pair" data-fh-size={size} data-fh-look={look} data-fh-presence={status} role="img" aria-label={person ? `${agent.name}, with ${person.name}` : agent.name}><span className="fh-face-pair__big">{inside(agent)}</span>{person && <span className="fh-face-pair__small">{inside(person)}</span>}</span>;
}

/* ---------- the parts every ticket shares ---------- */

export type Code = { /** Three or four letters. */ code: string; name?: string };
export type TicketFact = { name: string; icon?: IconName; value: ReactNode; valueIcon?: IconName };
type Base = { id: string; tone: Tone; /** svg text that draws in currentColor, kept with the page. */ mark?: string; level?: 2 | 3 };
const Mark = ({ svg }: { svg?: string }) => svg ? <span className="fh-ticket__mark" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg } as Art} /> : null;
const Kick = ({ lines }: { lines: string[] }) => <p className="fh-ticket__kick">{lines.map((l) => <span key={l}>{l}</span>)}</p>;
function Route({ from, to, words = ["From", "To"] }: { from: Code; to: Code; words?: [string, string] }) {
  const end = (w: string, c: Code) => <div><span className="fh-ticket__label">{w}</span><strong className="fh-ticket__code">{c.code}</strong>{c.name && <span className="fh-ticket__full">{c.name}</span>}</div>;
  return <div className="fh-ticket__route">{end(words[0], from)}<Icon name="arrow" />{end(words[1], to)}</div>;
}
const TicketFacts = ({ items }: { items: TicketFact[] }) => <dl className="fh-ticket__facts">{items.map((f) => <div key={f.name}><dt>{f.icon && <Icon name={f.icon} />}{f.name}</dt><dd>{f.valueIcon && <Icon name={f.valueIcon} />}{f.value}</dd></div>)}</dl>;
const Bars = ({ value, size }: { value: string; size?: "lg" }) => <BarCode value={value} look="bare" size={size} />;
function Ref({ value }: { value: string }) {
  const [said, setSaid] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(value); setSaid(true); setTimeout(() => setSaid(false), 2500); } catch { /* the words stay on the ticket */ } };
  return <button type="button" className="fh-ticket__ref" aria-label={`Copy ${value}`} onClick={copy}>{value}<Icon name={said ? "check" : "copy"} /><span className="fh-sr-only" role="status">{said ? "Copied" : ""}</span></button>;
}
function Opens({ id, open, onPress, label, solid }: { id: string; open: boolean; onPress: () => void; label: string; solid?: boolean }) {
  return <button type="button" className="fh-ticket__go" data-fh-look={solid ? "solid" : undefined} aria-expanded={open} aria-controls={id} aria-label={label} onClick={onPress}><Icon name="up" /></button>;
}

/* ---------- the tickets ---------- */

export type TicketEvent = { who: Person; /** Who the work was done for. */ by: Person; did: string; date: string; time: string };
export type KeyTicketProps = Base & {
  /** "Key 3" */ step: string; state: KeyState; /** Said at the corner when it is not done: "Here now", "Ahead". */ stateWord?: string;
  from: Code; to: Code; title: string; text: string;
  /** What proves it: a checksum with its last four characters. Never a real key. */ proof?: { name: string; value: string };
  keys: ReactNode;
  crew: { agent: Person; person: Person; verified?: boolean; /** What it ran on, in plain words. */ runs?: { icon: IconName; name: string }; ref?: string; when: string; note?: string };
  /** What happened at this step, newest last. The arrow opens it. */ activity?: TicketEvent[]; open?: boolean;
  foot: { date: string; words: string }; /** What the bars hold. */ bars: string;
  /** The last ticket of a stack: the person who seals it, with a badge at the corner of the picture. */ cover?: { photo: string; name: string; words: string; badge?: ReactNode };
};
export function KeyTicket({ id, tone, mark, level = 3, step, state, stateWord, from, to, title, text, proof, keys, crew, activity, open, foot, bars, cover }: KeyTicketProps) {
  const H = `h${level}` as "h2" | "h3", [on, setOn] = useState(!!open);
  const top = <div className="fh-ticket__top"><Mark svg={mark} /><Kick lines={[step]} /><div className="fh-ticket__side">{state === "done" ? <Verified label="Done and verified" /> : <span className="fh-ticket__state">{stateWord ?? (state === "now" ? "Here now" : "Ahead")}</span>}</div></div>;
  return <article className="fh-ticket" data-fh-paper="" data-fh-kind="key" data-fh-key={tone} data-fh-state={state} data-fh-cover={cover ? "" : undefined} aria-labelledby={id}>
    {cover && <><div className="fh-ticket__lid">{top}</div><Tear look="punched" /></>}
    <div className="fh-ticket__main">{!cover && top}
      <Route from={from} to={to} />
      <div className="fh-ticket__what"><H className="fh-ticket__title" id={id}><Icon name="key" />{title}</H><Bars value={bars} />{proof && <p className="fh-ticket__sum"><b>{proof.name}</b> {proof.value}</p>}<p>{text}</p></div>
      {keys}
      {cover && <div className="fh-ticket__sealer"><img src={cover.photo} alt="" />{cover.badge && <span className="fh-ticket__badge">{cover.badge}</span>}<strong>{cover.name}</strong><span className="fh-ticket__label">{cover.words}</span></div>}
      <div className="fh-ticket__who"><FacePair agent={crew.agent} person={crew.person} /><div className="fh-ticket__by"><strong>{crew.agent.name}{crew.verified && <Verified />}</strong><span className="fh-ticket__run">{crew.runs && <><Icon name={crew.runs.icon} />{crew.runs.name}</>}{crew.ref && <Ref value={crew.ref} />}<span>{crew.when}</span></span>{crew.note && <span>{crew.note}</span>}</div>{activity && <Opens id={`${id}-log`} open={on} onPress={() => setOn(!on)} label={`Activity on ${title}`} />}</div>
      {activity && <div className="fh-ticket__open" id={`${id}-log`} hidden={!on}><p>Activity</p><table className="fh-ticket__log" aria-label={`Activity on ${title}`}><thead><tr><th scope="col">Who</th><th scope="col">For</th><th scope="col">What happened</th><th scope="col">When</th></tr></thead><tbody>{activity.map((a) => <tr key={a.date + a.time + a.did}><td><span className="fh-ticket__face"><Avatar {...a.who} status={undefined} quiet />{a.who.name}</span></td><td><span className="fh-ticket__face"><Avatar {...a.by} status={undefined} quiet />{a.by.name}</span></td><td>{a.did}</td><td><time>{a.date} <b>{a.time}</b></time></td></tr>)}</tbody></table></div>}
    </div>
    <div className="fh-ticket__band"><Bars value={bars} /><span>{foot.date}</span><span>{foot.words}</span></div>
  </article>;
}
export type WashPassProps = Base & { /** Two lines: whose it is and what it is. */ kick: [string, string]; no: string; bars: string; from: Code; to: Code; facts: TicketFact[]; /** "Key 4 of 8" */ count: string; foot: string[]; /** Whose work it is. */ owner: string; title: string };
/** The whole trip on one ticket. On a phone it stands up by itself. */
export function WashPass({ id, tone, mark, level = 3, kick, no, bars, from, to, facts, count, foot, owner, title }: WashPassProps) {
  const H = `h${level}` as "h2" | "h3";
  return <article className="fh-ticket" data-fh-paper="" data-fh-kind="pass" data-fh-key={tone} aria-labelledby={id}><div className="fh-ticket__main"><H className="fh-sr-only" id={id}>{title}</H><div className="fh-ticket__top"><Mark svg={mark} /><Kick lines={kick} /><div className="fh-ticket__side"><i />{no}<Bars value={bars} /></div></div><Route from={from} to={to} /><TicketFacts items={facts} /><p className="fh-ticket__count">{count}</p></div><div className="fh-ticket__band"><Bars value={bars} size="lg" />{foot.map((f) => <span key={f}>{f}</span>)}<span>{owner}</span></div></article>;
}
type PassBase = Base & { kick: [string, string]; /** "Agent 01" */ no: string; who: Person; person?: Person; status?: "active" | "warning" | "stopped" | "retired"; verified?: boolean; bars: string; role: string; does: string; facts: TicketFact[]; keys: ReactNode };
export type AgentPassProps = PassBase & { serial?: string; foot: { name: string; value: string; note: string } };
/** Who works on it: one for each agent and one for the person who approves. */
export function AgentPass({ id, tone, mark, level = 3, kick, no, who, person, status, verified, bars, serial, role, does, facts, keys, foot }: AgentPassProps) {
  const H = `h${level}` as "h2" | "h3";
  return <article className="fh-ticket" data-fh-paper="" data-fh-kind="agent" data-fh-key={tone} aria-labelledby={id}><div className="fh-ticket__main"><div className="fh-ticket__top"><Mark svg={mark} /><Kick lines={kick} /><div className="fh-ticket__side"><i />{no}<b>{who.name}</b></div></div>
    <div className="fh-ticket__person"><FacePair agent={who} person={person} size="lg" status={status} /><div className="fh-ticket__names"><H id={id}>{who.name}{verified && <Verified />}</H><Bars value={bars} size="lg" />{serial && <span className="fh-ticket__label">{serial}</span>}<strong>{role}</strong><span className="fh-ticket__label">{does}</span></div></div><TicketFacts items={facts} />{keys}</div>
    <div className="fh-ticket__band"><Bars value={bars} /><span className="fh-ticket__stub"><b>{foot.name}</b>{foot.value}<small>{foot.note}</small></span></div></article>;
}
export type AgentRecordProps = PassBase & { /** Above the name: "Agent" or "Person". */ kind: string; /** Opens in place from the arrow. */ more?: TicketFact[]; open?: boolean; foot: { date: string; words: string } };
export function AgentRecord({ id, tone, mark, level = 3, kick, no, kind, who, person, status, verified, bars, role, does, facts, keys, more, open, foot }: AgentRecordProps) {
  const H = `h${level}` as "h2" | "h3", [on, setOn] = useState(!!open);
  return <article className="fh-ticket" data-fh-paper="" data-fh-kind="record" data-fh-key={tone} aria-labelledby={id}><div className="fh-ticket__main"><div className="fh-ticket__top"><Mark svg={mark} /><Kick lines={kick} /><div className="fh-ticket__side"><i />{no}</div></div>
    <div className="fh-ticket__person"><FacePair agent={who} person={person} size="lg" status={status} /><div className="fh-ticket__names"><span className="fh-ticket__label">{kind}</span><H id={id}>{who.name}{verified && <Verified />}</H><Bars value={bars} /><strong>{role}</strong><span className="fh-ticket__label">{does}</span></div></div><TicketFacts items={facts} />
    <div className="fh-ticket__row">{keys}{more && <Opens solid id={`${id}-more`} open={on} onPress={() => setOn(!on)} label={`More on ${who.name}`} />}</div>{more && <div className="fh-ticket__open" id={`${id}-more`} hidden={!on}><TicketFacts items={more} /></div>}</div>
    <div className="fh-ticket__band"><Bars value={bars} /><span>{foot.date}</span><span>{foot.words}</span></div></article>;
}

export type SplitStop = { /** "Key 1" */ step: string; /** In the ring and on the strip: "1" and "K1". */ no: string; code: string; name: string; text: string; art: AnyEtching; points: string[]; tone: Tone; state: KeyState; agent: Person; person: Person; /** "with Jordan", "Starts 03 Jan" */ note: string; date: string; bars: string };
/** Every step as one long ticket. It scrolls sideways in its own box. */
export function SplitTicket({ label, stops, words = { now: "Now", ahead: "Ahead" } }: { label: string; stops: SplitStop[]; words?: { now: string; ahead: string } }) {
  return <div className="fh-split-ticket" data-fh-paper="" role="group" aria-label={label} tabIndex={0}><ol className="fh-split-ticket__stops">{stops.map((s) => <li key={s.step} className="fh-split-ticket__stop" data-fh-key={s.tone} data-fh-state={s.state}><Tear way="down">{/^\d+$/.test(s.no) ? s.no : <Icon name="key" />}</Tear>
    <div className="fh-split-ticket__top"><Icon name="key" />{s.step}{s.state !== "done" && <span data-fh-now={s.state === "now" ? "" : undefined}>{s.state === "now" ? words.now : words.ahead}</span>}</div>
    <div className="fh-split-ticket__name"><strong>{s.name}</strong><span className="fh-split-ticket__tick" data-fh-done={s.state === "done" ? "" : undefined}>{s.state === "done" && <><Icon name="check" /><span className="fh-sr-only">Done</span></>}</span></div>
    <p className="fh-split-ticket__say">{s.text}</p><div className="fh-split-ticket__art"><Etching name={s.art} /></div><ul className="fh-split-ticket__points">{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
    <div className="fh-split-ticket__who"><FacePair agent={s.agent} person={s.person} size="sm" status={s.state === "ahead" ? "retired" : "active"} /><span><strong>{s.agent.name}</strong>{s.note}</span></div>
    <div className="fh-split-ticket__foot"><Bars value={s.bars} /><div className="fh-split-ticket__band"><b>{s.code}</b><span>{s.date}</span></div></div></li>)}</ol></div>;
}
export type StackStop = { no: number; name: string; text: string; tone: Tone; agent: Person; person: Person };
/** `children` is the ticket in front: a KeyTicket with cover. */
export function TicketStack({ label, stops, look, children }: { label: string; stops: StackStop[]; look?: "sideways"; children: ReactNode }) {
  return <div className="fh-ticket-stack"><div className="fh-ticket-stack__in" data-fh-look={look}><ol className="fh-ticket-stack__edges" aria-label={label}>{stops.map((s) => <li key={s.no} className="fh-ticket-stack__edge" data-fh-key={s.tone}><span className="fh-ticket-stack__no">{s.no}</span><FacePair look="round" agent={s.agent} person={s.person} /><strong>{s.name}</strong><small>{s.text}</small></li>)}</ol>{children}</div></div>;
}
/** The whole trip on one line. `at` is where the work is, from 0. */
export function TicketLine({ label, steps, at }: { label: string; steps: string[]; at?: number }) {
  return <ol className="fh-ticket-line" aria-label={label} tabIndex={0}>{steps.map((s, n) => <li key={s} className="fh-ticket-line__step" data-fh-now={n === at ? "" : undefined}>{s}{n === at && <span className="fh-sr-only">, here now</span>}</li>)}</ol>;
}

/* ---------- lending keys ---------- */

export type RingApp = { name: string; tone: Tone; logo?: string; /** "1 key" */ keys: string };
export function KeyRing({ id, title, text, apps, points, level = 2 }: { id: string; title: string; text: string; apps: RingApp[]; points?: { title: string; text: string; tone: Tone }[]; level?: 2 | 3 }) {
  const H = `h${level}` as "h2" | "h3";
  return <section className="fh-key-ring" aria-labelledby={id}><div className="fh-key-ring__top"><ul className="fh-key-ring__apps">{apps.map((a) => <li key={a.name} className="fh-key-ring__app" data-fh-key={a.tone}><span className="fh-key-ring__tile" data-fh-logo={a.logo ? "" : undefined} aria-hidden="true">{a.logo ? <img src={a.logo} alt="" /> : a.name[0]}<Icon name="key" /></span><strong>{a.name}</strong><small>{a.keys}</small></li>)}</ul><div className="fh-key-ring__words"><H className="fh-key-ring__title" id={id}>{title}</H><p>{text}</p></div></div>
    {points && <ul className="fh-key-ring__points">{points.map((p) => <li key={p.title} data-fh-key={p.tone}><strong>{p.title}</strong>{p.text}</li>)}</ul>}</section>;
}
export type PassKey = { name: string; text: string; tone: Tone; /** Not on this pass; text says why. */ off?: boolean };
export function JobPass({ id, kind = "Job pass", title, left, leftTone = "amber", starts, ends, may, keys, used, actions, onChange }: { id: string; kind?: string; title: string; /** "Ends in 12 days" */ left?: string; leftTone?: BadgeProps["tone"]; starts: string; ends: string; /** "read and write" */ may: string; keys: PassKey[]; used?: ReactNode; /** Retire, then Refresh. */ actions?: ReactNode; /** Left out, the rows still change, as on a website. */ onChange?: (name: string, lent: boolean) => void }) {
  const [back, setBack] = useState<string[]>([]);
  return <article className="fh-job-pass" aria-labelledby={id}><div className="fh-job-pass__top"><p className="fh-job-pass__kind">{kind}</p><h3 className="fh-job-pass__title"><span id={id}>{title}</span>{left && <Badge tone={leftTone}>{left}</Badge>}</h3><p className="fh-job-pass__dates"><span>Starts <b>{starts}</b></span><span>Ends <b>{ends}</b></span><span>Can <b>{may}</b></span></p></div>
    <ul className="fh-job-pass__keys">{keys.map((k) => { const gone = back.includes(k.name); return <li key={k.name} className="fh-job-pass__key" data-fh-tone={k.tone} data-fh-off={k.off || gone ? "" : undefined}><Icon name="key" /><div><strong>{k.name}</strong><small role={gone ? "status" : undefined}>{gone ? "Taken back. This job can no longer open it." : k.text}</small></div>{!k.off && <Button look="soft" size="sm" label={gone ? `Lend ${k.name} again` : `Take back ${k.name}`} onPress={() => { setBack(gone ? back.filter((b) => b !== k.name) : [...back, k.name]); onChange?.(k.name, gone); }}>{gone ? "Lend again" : "Take back"}</Button>}</li>; })}</ul>
    {(used || actions) && <div className="fh-job-pass__foot"><span>{used}</span>{actions && <div>{actions}</div>}</div>}</article>;
}
