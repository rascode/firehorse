"use client";
// Pieces that sell, hand over and explain keys: the price ticket, the bay ticket, the contract, sending it to an agent, the key tag, and the ticket that folds as the page scrolls. Marks and names come from the page: this library is public.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Avatar, Badge, Button, Checkbox, Icon, Name, Progress, SegmentedControl, type BadgeProps, type IconName, type Person, type Tone } from "./index";
import { CodeLines } from "./code";
import { VoiceWave } from "./marks";
import { FacePair, Tear, type KeyState } from "./tickets";
import { WhoPicker, type WhoOption } from "./interactive";

const art = (svg: string) => ({ __html: svg });
type Css = React.CSSProperties;

/* ---------- the price ticket ---------- */

export type PricePlan = { name: string; tone: Tone; /** One short line. With `about` it opens the longer words. */ say: string; about?: string; price: string; /** "one time", "first year" */ per: string; /** "Choose Wax" */ action: string; href: string; gets: string[]; /** The one plan that is recommended. */ pick?: boolean };
export type PricingTicketProps = { id: string; label: string; /** svg text in currentColor, above every name. */ mark?: string; plans: PricePlan[];
  /** Who recommends the plan marked `pick`. `talk` opens under the ticket: a Chat with what this page can answer. */ adviser?: { who: Person; words?: [string, string]; talk?: ReactNode };
  /** Under the ticket: a Badge such as "Draft prices", then a line on how prices count. */ note?: ReactNode };
export function PricingTicket({ id, label, mark, plans, adviser, note }: PricingTicketProps) {
  const [open, setOpen] = useState(false), pill = useRef<HTMLButtonElement>(null), close = useRef<HTMLDivElement>(null), name = adviser?.who.name ?? "";
  const show = (on: boolean) => { setOpen(on); requestAnimationFrame(() => (on ? close.current?.querySelector("button") : pill.current)?.focus()); };
  const words = adviser && <><Avatar {...adviser.who} size="3xl" quiet /><span><small>{adviser.words?.[0] ?? "Recommended"}</small>{adviser.words?.[1] ?? `by ${name}`}</span></>;
  const row = plans.findIndex((p) => p.pick), wide = (p: PricePlan, n: number) => row < 0 || Math.floor(n / 3) !== Math.floor(row / 3) || Math.floor(n / 3) * 3 + 3 > plans.length ? 8 : p.pick ? 10 : 7;
  return <div className="fh-pricing-ticket"><ul className="fh-pricing-ticket__plans" aria-label={label} style={{ "--_cols": plans.map((p) => `minmax(0, ${p.pick ? 1.35 : 1}fr)`).join(" ") } as Css}>{plans.map((p, n) => <li key={p.name} style={{ "--_span": wide(p, n) } as Css} className="fh-pricing-ticket__plan" data-fh-paper="" data-fh-key={p.tone} data-fh-pick={p.pick ? "" : undefined}><Tear way="down">{""}</Tear>
    <div className="fh-pricing-ticket__top">{p.pick && adviser && (adviser.talk ? <button type="button" ref={pill} className="fh-pricing-ticket__pick" aria-expanded={open} aria-controls={`${id}-talk`} aria-label={`Recommended by ${name}. Ask about prices`} onClick={() => show(!open)}>{words}<Icon name={open ? "down" : "chat"} /></button> : <p className="fh-pricing-ticket__pick">{words}</p>)}
      {mark && <span className="fh-pricing-ticket__mark" aria-hidden="true" dangerouslySetInnerHTML={art(mark)} />}<h3 className="fh-pricing-ticket__name">{p.name}</h3>
      {p.about ? <details className="fh-pricing-ticket__say fh-pricing-ticket__more"><summary>{p.say}<Icon name="down" /></summary><p>{p.about}</p></details> : <p className="fh-pricing-ticket__say">{p.say}</p>}
      <p className="fh-pricing-ticket__price">{p.price}<small>{p.per}</small></p><a className="fh-pricing-ticket__go" href={p.href}>{p.action}<span><Icon name="open" /></span></a></div>
    <ul className="fh-pricing-ticket__gets" aria-label={`What ${p.name} includes`}>{p.gets.map((g) => <li key={g}>{g}</li>)}</ul></li>)}</ul>
    {note && <div className="fh-pricing-ticket__note">{note}</div>}
    {adviser?.talk && <div className="fh-pricing-ticket__talk" id={`${id}-talk`} hidden={!open} role="group" aria-label={`${name}, about prices`}><div className="fh-pricing-ticket__close" ref={close}><Name title={name} sub="About prices" person={adviser.who} /><Button look="ghost" icon="close" label="Close the talk" onPress={() => show(false)} /></div>{adviser.talk}</div>}</div>;
}

/* ---------- the bay ticket ---------- */

export type BayFact = { title: string; sub: string };
export type Bay = { /** In the ring at the join. */ no: string; icon: IconName; tone: Tone; /** "Source", "Runs on" */ kick: string; title?: string; text?: string; facts?: BayFact[]; used?: { value: number; label: string }; state?: KeyState; /** Close to a limit: the bay turns gold. */ near?: boolean; action?: ReactNode };
/** Who the agent works for, on a small warm-sand touch under the title; picking someone else calls onPick. */
export type BayPrincipal = { label?: string; value: string; options: WhoOption[]; onPick: (value: string) => void; /** Open with the page. */ open?: boolean };
export type BayTicketProps = { id: string; lead: { title: string; text: string; kick?: string; icon?: IconName; tone?: Tone; /** In place of the icon. */ who?: Person & { actsFor?: Person }; state?: string; stateTone?: BadgeProps["tone"]; /** "No. 001 · Dec 2026" */ no?: string; principal?: BayPrincipal }; bays: Bay[]; label?: string;
  /** Show more and Show less: folded, each bay shows only its first fact. "closed" starts folded. */ fold?: "open" | "closed" };
const says = { done: "Done", now: "Here now", ahead: "Not yet" } as const;
export function BayTicket({ id, lead, bays, label = "Bays", fold }: BayTicketProps) {
  const [folded, setFolded] = useState(fold === "closed"), p = lead.principal, picked = p?.options.find((o) => o.value === p.value);
  const title = <>{lead.kick && <p className="fh-bay-ticket__kick">{lead.kick}</p>}<h3 className="fh-bay-ticket__title" id={id}>{lead.title}</h3><p>{lead.text}</p></>;
  const more = fold && <button className="fh-bay-ticket__more" type="button" aria-expanded={!folded} aria-controls={`${id}-bays`} onClick={() => setFolded(!folded)}><Icon name="down" />{folded ? "Show more" : "Show less"}</button>;
  return <article className="fh-bay-ticket" data-fh-paper="" aria-labelledby={id}><div className="fh-bay-ticket__in" data-fh-bays={bays.length} data-fh-fold={folded ? "" : undefined}><div className="fh-bay-ticket__lead" data-fh-tone={lead.tone}>{lead.who ? <div className="fh-bay-ticket__person"><FacePair agent={lead.who} person={lead.who.actsFor} size="lg" status={lead.who.status} /><div>{title}</div></div> : <>{lead.icon && <Icon name={lead.icon} tone={lead.tone} />}{title}</>}{p && picked && <div className="fh-bay-ticket__principal"><WhoPicker label={p.label ?? "Principal"} value={p.value} who={picked.who} options={p.options} open={p.open} onPick={p.onPick} /></div>}{(lead.no || lead.state || more) && <div className="fh-bay-ticket__foot">{more}{lead.no && <span className="fh-bay-ticket__kick">{lead.no}</span>}{lead.state && <Badge tone={lead.stateTone}>{lead.state}</Badge>}</div>}</div>
    <ol className="fh-bay-ticket__bays" id={`${id}-bays`} aria-label={label}>{bays.map((b) => <li key={b.no} className="fh-bay-ticket__bay" data-fh-state={b.state} data-fh-near={b.near ? "" : undefined}><Tear>{b.no}</Tear><Tear way="down">{b.no}</Tear><div className="fh-bay-ticket__head"><Icon name={b.icon} tone={b.tone} /><span className="fh-sr-only">{b.no}. </span>{b.kick}{b.state && <span className="fh-bay-ticket__state">{b.state === "done" && <Icon name="check" />}<span className="fh-sr-only">{says[b.state]}</span></span>}</div>
      {b.used && <Progress value={b.used.value} label={b.used.label} />}{b.title && <strong>{b.title}</strong>}{b.text && <p>{b.text}</p>}{b.facts && <ul className="fh-bay-ticket__facts">{b.facts.map((f) => <li key={f.title}><strong>{f.title}</strong><span>{f.sub}</span></li>)}</ul>}{b.action}</li>)}</ol></div></article>;
}

/* ---------- handing over ---------- */

export type DataContractProps = { id: string; title: string; /** "Sealed by the owner, Jan 1, 2027" */ sealed: string; /** A Seal or a Medal. */ seal: ReactNode; number: { name: string; value: string }; facts: { name: string; value: string; sub: string }[];
  /** Two keys, like a vault. */ keys?: { title: string; text: string; person: string; agent: string }; jobs: { name: string; /** One key or both. */ both?: boolean }[];
  /** The same contract for agents, one string a line. */ file: { name: string; text: string; lines: string[] }; view?: "people" | "agents" };
export function DataContract({ id, title, sealed, seal, number, facts, keys, jobs, file, view = "people" }: DataContractProps) {
  const [at, setAt] = useState<string>(view), group = useId();
  return <article className="fh-data-contract" aria-labelledby={id}><SegmentedControl label="Read it as" name={group} value={at} onChange={setAt} options={[{ value: "people", name: "For people", icon: "person" }, { value: "agents", name: "For agents", icon: "agent" }]} />
    <div className="fh-data-contract__top"><span className="fh-data-contract__seal">{seal}</span><div className="fh-data-contract__name"><h3 id={id}>{title}</h3><p>{sealed}</p></div><p className="fh-data-contract__no">{number.name}<strong>{number.value}</strong></p></div>
    <dl className="fh-data-contract__facts">{facts.map((f) => <div key={f.name}><dt>{f.name}</dt><dd>{f.value}<small>{f.sub}</small></dd></div>)}</dl>
    {at === "people" ? <div className="fh-data-contract__part">{keys && <><h4>{keys.title}</h4><p>{keys.text}</p><div className="fh-data-contract__keys"><div className="fh-data-contract__key"><Icon name="key" /><div><strong>Key 1, the person</strong><small>{keys.person}</small></div></div><span className="fh-data-contract__lock"><Icon name="lock" /></span><div className="fh-data-contract__key"><Icon name="key" /><div><strong>Key 2, the agent</strong><small>{keys.agent}</small></div></div></div></>}
      <ul className="fh-data-contract__jobs" aria-label="Which jobs need which keys">{jobs.map((j) => <li key={j.name}>{j.name}<strong><Icon name="key" />{j.both && <Icon name="key" />}{j.both ? "Both keys" : "One key"}</strong></li>)}</ul></div>
      : <div className="fh-data-contract__part"><h4>{file.name}</h4><p>{file.text}</p><CodeLines language="json" label={file.name} lines={file.lines} /></div>}</article>;
}
export type SendItem = { value: string; name: string; text: string; on?: boolean; /** Cannot go yet; text says why. */ off?: boolean };
export type SendWay = { value: string; name: string; /** What happens when it goes this way. */ text: string };
export function SendToAgent({ id, title, text, to, role, items, ways, onSend }: { id: string; title: string; text: string; to: Person; role: string; items: SendItem[]; ways: SendWay[]; onSend: (what: string[], way: string) => void }) {
  const [on, setOn] = useState(items.filter((i) => i.on && !i.off).map((i) => i.value)), [way, setWay] = useState(ways[0]!.value), [sent, setSent] = useState(false), group = useId();
  return <form className="fh-send-to-agent" aria-labelledby={id} onSubmit={(e) => { e.preventDefault(); onSend(on, way); setSent(true); }}><div className="fh-send-to-agent__top"><div><h3 className="fh-send-to-agent__title" id={id}>{title}</h3><p>{text}</p></div><div className="fh-send-to-agent__to"><small>To</small><Name title={to.name} sub={role} person={to} /></div></div>
    <ul>{items.map((i) => <li key={i.value} className="fh-send-to-agent__item">{i.off ? <strong><Icon name="lock" />{i.name}</strong> : <Checkbox label={i.name} on={i.on} onChange={(x) => { setSent(false); setOn((o) => x ? [...o, i.value] : o.filter((v) => v !== i.value)); }} />}<small>{i.text}</small></li>)}</ul>
    <SegmentedControl label="How it reaches the agent" showLabel name={group} value={way} onChange={(w) => { setSent(false); setWay(w); }} options={ways.map(({ value, name }) => ({ value, name }))} />
    <div className="fh-send-to-agent__foot"><p role="status">{sent ? `Sent to ${to.name}. You can take it back at any time.` : ways.find((w) => w.value === way)?.text}</p><Button submit end={sent ? "check" : "open"} disabled={!on.length || sent}>{sent ? "Sent" : `Send to ${to.name}`}</Button></div></form>;
}
/** A picture of a key, not a key: `number` is dots and its last four characters. */
export function KeyTag({ label, top, stamp, letters, name, number, facts }: { label: string; top: string; stamp: string; letters: string; name: string; number: string; /** Left and right, for the line above the number and the one below. */ facts: [[string, string], [string, string]] }) {
  const row = ([a, b]: [string, string]) => <div className="fh-key-tag__row"><span>{a}</span><span>{b}</span></div>;
  return <div className="fh-key-tag" role="img" aria-label={label}><span className="fh-key-tag__plate" /><span className="fh-key-tag__plate" /><span className="fh-key-tag__plate" /><span className="fh-key-tag__plug"><i /><i /><i /></span><div className="fh-key-tag__face"><div className="fh-key-tag__top"><span>{top}</span><span className="fh-key-tag__stamp">{stamp}</span></div><div className="fh-key-tag__mid"><b>{letters}</b>{name}</div><div className="fh-key-tag__foot">{row(facts[0])}<b>{number}</b>{row(facts[1])}</div></div></div>;
}

/* ---------- small cards ---------- */

export function BeforeAfter({ before, after }: { before: string; after: string }) { return <dl className="fh-before-after"><div><dt>Before</dt><dd>{before}</dd></div><div><dt>After</dt><dd>{after}</dd></div></dl>; }
/** Talking out loud. `words` is what was heard so far. */
export function JustTalk({ name, words, time, muted, onMute, onType, onEnd }: { name: string; words: string; /** "0:12" */ time: string; muted?: boolean; onMute: () => void; onType: () => void; onEnd: () => void }) {
  return <div className="fh-just-talk" role="group" aria-label={`Talking with ${name}`}><VoiceWave live={!muted} tone="sky" bars={40} /><p aria-live="polite">{words}</p><div className="fh-just-talk__foot"><Button look="soft" size="sm" icon="microphone" onPress={onMute}>{muted ? "Unmute" : "Mute"}</Button><Button look="soft" size="sm" icon="text" onPress={onType}>Type instead</Button><time>{time}</time><Button size="sm" onPress={onEnd}>End</Button></div></div>;
}
export function MarkCard({ id, mark, badge, title, text, people }: { id: string; /** svg text in currentColor. */ mark: string; badge?: ReactNode; title: string; text: string; people: { who?: Person; /** When nobody has a picture yet. */ icon?: IconName; name: string; sub: string; state: string; stateTone?: BadgeProps["tone"] }[] }) {
  return <article className="fh-mark-card" aria-labelledby={id}><div className="fh-mark-card__in"><div className="fh-mark-card__art" aria-hidden="true" dangerouslySetInnerHTML={art(mark)} /><div className="fh-mark-card__words">{badge}<h3 className="fh-mark-card__title" id={id}>{title}</h3><p>{text}</p><ul>{people.map((p) => <li key={p.name}><Name title={p.name} sub={p.sub} person={p.who} icon={p.who ? undefined : p.icon} /><Badge tone={p.stateTone}>{p.state}</Badge></li>)}</ul></div></div></article>;
}

/* ---------- the ticket that folds ---------- */

export type FoldStop = { /** "Key 1" */ step: string; name: string };
export type FoldTicketProps = { label: string; stops: FoldStop[]; last: FoldStop; /** How many stops are finished: only those fold. */ done: number; /** The last one is closed too, so the ticket ends in gold. */ sealed?: boolean; minted: FoldStop & { /** svg text in currentColor. */ mark?: string }; /** Hold one frame, from 0, in place of following the scroll. */ at?: number; /** Show a button that turns a small click on. */ sound?: boolean; /** What slides in once it is gold, such as a MintCard. */ children?: ReactNode };
export function FoldTicket({ label, stops, last, done, sealed, minted, at, sound, children }: FoldTicketProps) {
  const most = Math.min(done, stops.length), frames = most + (sealed && most === stops.length ? 1 : 0), box = useRef<HTMLDivElement>(null), stay = useRef<HTMLDivElement>(null), [now, setNow] = useState(at ?? 0), [loud, setLoud] = useState(false), was = useRef(0), ear = useRef<AudioContext | null>(null);
  const frame = Math.min(at ?? now, frames), gold = frame > stops.length;
  useEffect(() => {
    if (at !== undefined) return;
    let ask = 0;
    const look = () => { ask = 0; const o = box.current?.getBoundingClientRect(); if (!o || !stay.current) return; const top = parseFloat(getComputedStyle(stay.current).top) || 0, /* the same 9rem a step as in the css, so a card that slides in never moves the steps */ way = frames * 9 * parseFloat(getComputedStyle(document.documentElement).fontSize); setNow(way > 0 ? Math.round(Math.max(0, Math.min(1, (top - o.top) / way)) * frames) : 0); };
    const on = () => { ask ||= requestAnimationFrame(look); };
    look(); document.addEventListener("scroll", on, { passive: true, capture: true }); addEventListener("resize", on);
    return () => { cancelAnimationFrame(ask); document.removeEventListener("scroll", on, { capture: true }); removeEventListener("resize", on); };
  }, [at, frames]);
  useEffect(() => {
    const c = ear.current; if (loud && c && frame > was.current) { const o = c.createOscillator(), g = c.createGain(); o.type = "square"; o.frequency.setValueAtTime(1400, c.currentTime); o.frequency.exponentialRampToValueAtTime(240, c.currentTime + 0.03); g.gain.setValueAtTime(0.06, c.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.05); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 0.06); }
    was.current = frame;
  }, [frame, loud]);
  useEffect(() => () => { void ear.current?.close(); }, []);
  const stop = (s: FoldStop, n: number, end?: boolean) => { const folded = n < frame; return <li key={s.step} className="fh-fold-ticket__stop" data-fh-folded={folded ? "" : undefined} data-fh-now={n === frame && !end ? "" : undefined} data-fh-last={end ? "" : undefined}><span className="fh-fold-ticket__words"><small>{s.step}</small><strong>{s.name}</strong>{folded && <span className="fh-sr-only">, locked</span>}</span><Icon name="lock" /></li>; };
  return <div className="fh-fold-ticket" ref={box} data-fh-follow={at === undefined ? "" : undefined} style={{ "--_steps": frames } as Css}><div className="fh-fold-ticket__stay" ref={stay}>
    {gold ? <div className="fh-fold-ticket__gold">{minted.mark && <span aria-hidden="true" dangerouslySetInnerHTML={art(minted.mark)} />}<span><small>{minted.step}</small><strong>{minted.name}</strong></span></div> : <ol className="fh-fold-ticket__stops" aria-label={label}>{stops.map((s, n) => stop(s, n))}{stop(last, stops.length, true)}</ol>}
    {sound && <span className="fh-fold-ticket__sound"><Button look="ghost" size="sm" icon="voice" onPress={() => { ear.current ??= new AudioContext(); void ear.current.resume(); setLoud(!loud); }}>{loud ? "Sound is on" : "Sound is off"}</Button></span>}
    {gold && children && <div className="fh-fold-ticket__after">{children}</div>}</div></div>;
}
export function MintCard({ id, mark, kind, title, text, facts }: { id: string; /** svg text in currentColor. */ mark: string; /** "Certificate of minting" */ kind: string; title: string; text: string; facts: { name: string; value: string }[] }) {
  return <article className="fh-mint-card" aria-labelledby={id}><span className="fh-mint-card__mark" aria-hidden="true" dangerouslySetInnerHTML={art(mark)} /><div className="fh-mint-card__words"><p className="fh-mint-card__kind">{kind}</p><h3 className="fh-mint-card__title" id={id}>{title}</h3><p>{text}</p></div><dl className="fh-mint-card__facts">{facts.map((f) => <div key={f.name}><dt>{f.name}</dt><dd>{f.value}</dd></div>)}</dl></article>;
}

/* ---------- parts of a website ---------- */

export function PointIntro({ id, mark, kick, title, text, points }: { id: string; /** A Wordmark, or svg text in currentColor. */ mark?: ReactNode; kick: string; title: string; /** One or two paragraphs. */ text: string[]; points: { title: string; text: string }[] }) {
  return <section className="fh-point-intro" aria-labelledby={id}><div className="fh-point-intro__in"><div className="fh-point-intro__words"><p className="fh-point-intro__kick">{typeof mark === "string" ? <span aria-hidden="true" dangerouslySetInnerHTML={art(mark)} /> : mark}{kick}</p><h2 className="fh-point-intro__title" id={id}>{title}</h2>{text.map((t) => <p key={t}>{t}</p>)}</div><ul className="fh-point-intro__points">{points.map((p) => <li key={p.title}><strong>{p.title}</strong>{p.text}</li>)}</ul></div></section>;
}
export type RulePlace = "left-top" | "left-middle" | "left-bottom" | "right-top" | "right-middle" | "right-bottom" | "top";
export type AirRule = { /** Where it floats, which also says how near it is. */ at: RulePlace; no: string; title: string; text: string; /** Where the rule comes from. */ source: string; /** Shown after a press. */ more?: string };
export type RulePin = { /** Percent of the picture, from its top left. */ x: number; y: number; title: string; text: string };
/** `children` is the picture: a ScreenFrame or a card with sample data. */
export function RulesAround({ id, title, mark, rules, pins, children }: { id: string; title: ReactNode; /** Before each number: a Wordmark, size="line". */ mark?: ReactNode; rules: AirRule[]; pins: RulePin[]; children: ReactNode }) {
  const [open, setOpen] = useState("");
  return <section className="fh-rules-around" aria-labelledby={id}><h2 className="fh-rules-around__title" id={id}>{title}</h2><div className="fh-rules-around__sky"><div className="fh-rules-around__shot">{children}{pins.map((p, n) => <span key={p.title} className="fh-rules-around__dot" style={{ "--_x": `${p.x}%`, "--_y": `${p.y}%` } as Css} aria-hidden="true">{n + 1}</span>)}</div>
    <ol className="fh-rules-around__pins" aria-label="What the rules shaped">{pins.map((p) => <li key={p.title} className="fh-rules-around__pin"><strong>{p.title}</strong>{p.text}</li>)}</ol>
    <ul className="fh-rules-around__rules" aria-label="Rules">{rules.map((r) => { const on = open === r.no; return <li key={r.no} className="fh-rules-around__rule" data-fh-at={r.at}><button type="button" className="fh-rules-around__card" aria-expanded={r.more ? on : undefined} onClick={() => setOpen(on ? "" : r.no)}><small>{mark}{r.no}</small><strong>{r.title}</strong><span>{r.text}</span>{on && r.more && <span className="fh-rules-around__more">{r.more}</span>}<em>{r.source}</em></button></li>; })}</ul></div></section>;
}
