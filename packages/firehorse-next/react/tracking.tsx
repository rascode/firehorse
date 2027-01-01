"use client";
// How far along a piece of work is, told as a ride through a wash, and what proves it: the stations, the small line, the stop list, the countdown and the fingerprint.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ActionRow, Badge, Icon, ProgressRing, type Fact, type IconName, type Tone } from "./index";
import { Plate } from "./marks";
import { carArt, stationArt, sudsArt, type StationArt } from "./stations";

type Css = React.CSSProperties;
export type StopState = "done" | "now" | "next";
const stateWords = { done: "Done", now: "Here now", next: "Ahead" } as const, stateTone = { done: "green", now: "sky", next: undefined } as const;

/** Copies text and says so. `what` is read aloud: "Copy the checksum". */
export function CopyButton({ text, what }: { text: string; what: string }) {
  const [said, setSaid] = useState("Copy");
  const copy = async () => { try { await navigator.clipboard.writeText(text); setSaid("Copied"); } catch { setSaid("Not copied"); } setTimeout(() => setSaid("Copy"), 2000); };
  return <button type="button" className="fh-btn" data-fh-look="soft" data-fh-size="sm" aria-label={`${said} ${what}`} onClick={copy}><Icon name={said === "Copied" ? "check" : "copy"} />{said}</button>;
}

/** A small line with a car on it, for a list, a phone or an email. */
export function TripLine({ value, label }: { /** From 0 to 100. */ value: number; label: string }) {
  return <span className="fh-trip-line" role="img" aria-label={label} style={{ "--_at": `${Math.max(0, Math.min(100, value))}%` } as Css}><svg viewBox="-56 -62 114 64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: carArt }} /></span>;
}

export type Station = { name: string; sub?: string; art: StationArt; state: StopState };
export type StationsProps = {
  /** Where it is, in words, such as "At the brushes". */ title: string; text?: string; stations: Station[]; end?: { name: string; sub?: string };
  /** What rides through. */ plate?: { top: string; word: string }; /** Who works on it and when it was last checked: a Name. */ crew?: ReactNode; level?: 2 | 3; id: string;
};
/** The ride, station by station. On a phone it slides to where the car is. */
export function Stations({ title, text, stations, end, plate, crew, level = 2, id }: StationsProps) {
  const H = `h${level}` as "h2" | "h3", line = useRef<HTMLOListElement>(null), at = stations.findIndex((s) => s.state === "now");
  useEffect(() => { const u = line.current, el = u?.children[at] as HTMLElement | undefined; if (u && el && u.scrollWidth > u.clientWidth) u.scrollLeft = el.offsetLeft - u.offsetLeft - (u.clientWidth - el.offsetWidth) / 2; }, [at]);
  return <section className="fh-stations" aria-labelledby={id}>
    <div className="fh-stations__top"><div><p className="fh-stations__kick">{at < 0 ? "Through the wash" : `Station ${at + 1} of ${stations.length}`}</p><H className="fh-stations__title" id={id}>{title}</H>{text && <p className="fh-stations__text">{text}</p>}</div>{(plate || crew) && <div className="fh-stations__side">{plate && <Plate top={plate.top}>{plate.word}</Plate>}{crew}</div>}</div>
    <ol className="fh-stations__line" ref={line} tabIndex={0} aria-label="Stations">
      {stations.map((s) => <li className="fh-stations__stop" key={s.name} data-fh-state={s.state} aria-current={s.state === "now" ? "step" : undefined}>
        <svg className="fh-stations__art" viewBox="0 40 142 167" aria-hidden="true"><path className="fh-stations__bay" d="M5 206V62q0-20 20-20h92q20 0 20 20V206" /><g dangerouslySetInnerHTML={{ __html: stationArt[s.art] }} />{s.state === "now" && <g className="fh-stations__car" transform="translate(71 205) scale(.94)" dangerouslySetInnerHTML={{ __html: carArt }} />}{s.state === "now" && s.art === "brushes" && <g dangerouslySetInnerHTML={{ __html: sudsArt }} />}</svg>
        <span className="fh-stations__pin">{s.state === "done" && <Icon name="check" />}</span><strong>{s.name}</strong>{s.sub && <small>{s.sub}</small>}<span className="fh-sr-only">{stateWords[s.state]}</span></li>)}
      {end && <li className="fh-stations__stop" data-fh-state={at < 0 ? "done" : "next"} data-fh-kind="end"><svg className="fh-stations__art" viewBox="0 40 142 167" aria-hidden="true"><path d="M71 206V122M71 124h30l-7 10 7 10H71" /></svg><span className="fh-stations__pin" /><strong>{end.name}</strong>{end.sub && <small>{end.sub}</small>}</li>}
    </ol>
  </section>;
}

export type NextThing = { icon: IconName; tone?: Tone; title: string; sub?: string; action: ReactNode };
/** What moves the work on, at most three, each with the button that does it. */
export function NextThings({ title, items, id }: { title: string; items: NextThing[]; id: string }) {
  return <section className="fh-next-things" aria-labelledby={id}><h2 className="fh-next-things__title" id={id}>{title}</h2><ul className="fh-next-things__all">{items.map((i) => <li key={i.title} data-fh-tone={i.tone}><Icon name={i.icon} /><span className="fh-next-things__words"><strong>{i.title}</strong>{i.sub && <small>{i.sub}</small>}</span>{i.action}</li>)}</ul></section>;
}

export type StopPart = { icon: IconName; tone: Tone; name: string; text: string; /** How it stands: the small piece in the line above is filled, half filled or empty. */ state: "done" | "part" | "none"; word: string; /** Who did it, or where it is written. */ by?: Fact; action?: ReactNode };
export type Stop = {
  name: string; sub: string; icon: IconName; state: StopState; /** How it came out, such as "2 of 5 clean". */ result?: string; parts?: StopPart[];
  /** Words that were changed, from their old place to ours. */ swaps?: { from: string; old: string; to: string; now: string }[]; note?: ReactNode; open?: boolean;
};
/** Every stop, one under the other. A stop opens to show its parts. */
export function StopList({ stops, label }: { stops: Stop[]; label: string }) {
  return <ol className="fh-stop-list" aria-label={label}>{stops.map((s, n) => <li className="fh-stop-list__stop" key={s.name} data-fh-state={s.state} aria-current={s.state === "now" ? "step" : undefined}><details open={s.open}>
    <summary className="fh-stop-list__row"><span className="fh-stop-list__pin" aria-hidden="true">{s.state === "done" ? <Icon name="check" /> : n + 1}</span><Icon name={s.icon} size="lg" /><span className="fh-stop-list__words"><strong>{s.name}</strong><small>{s.sub}</small></span>
      {s.parts && <span className="fh-stop-list__bits" aria-hidden="true">{s.parts.map((p) => <i key={p.name} data-fh-tone={p.tone} data-fh-state={p.state} />)}</span>}<span className="fh-stop-list__result">{s.result}</span><Badge tone={stateTone[s.state]}>{stateWords[s.state]}</Badge><Icon name="down" size="sm" /></summary>
    <div className="fh-stop-list__in">
      {s.swaps && <ul className="fh-stop-list__swaps" aria-label="Words that changed">{s.swaps.map((w) => <li key={w.old}><span><small>{w.from}</small><s>{w.old}</s></span><Icon name="right" size="sm" /><span><small>{w.to}</small><strong>{w.now}</strong></span></li>)}</ul>}
      {s.parts && <ul className="fh-stop-list__parts">{s.parts.map((p) => <li key={p.name} data-fh-tone={p.tone}><Icon name={p.icon} /><span className="fh-stop-list__words"><strong>{p.name}</strong><small>{p.text}</small></span><span className="fh-stop-list__end">{p.by && <span className="fh-stop-list__by">{p.by.logo ? <img src={p.by.logo} alt="" /> : <Icon name={p.by.icon} size="sm" />}{p.by.value}</span>}<Badge tone={p.state === "done" ? "green" : p.state === "part" ? "amber" : undefined}>{p.word}</Badge>{p.action}</span></li>)}</ul>}
      {s.note && <p className="fh-stop-list__note">{s.note}</p>}
    </div></details></li>)}</ol>;
}

export type CountdownProps = { /** When it ends. */ ends: string; /** The same, for a machine: the clock counts down to it. */ iso?: string; /** Minutes left, where the clock should stand still. */ left?: number; /** Minutes in all. */ of: number; note?: string; actions?: ReactNode; /** One line, for the top of a phone. */ look?: "line"; onEnd?: () => void };
/** Time that is left, as a ring. It turns amber for the last five minutes. */
export function Countdown({ ends, iso, left, of, note, actions, look, onEnd }: CountdownProps) {
  const [now, setNow] = useState(left ?? of), done = useRef(onEnd); done.current = onEnd;
  useEffect(() => {
    if (left !== undefined) { setNow(left); return; } if (!iso) return;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => { const ms = Date.parse(iso) - Date.now(); setNow(Math.max(0, Math.ceil(ms / 60000))); if (ms > 0) t = setTimeout(tick, Math.min(ms, ms % 60000 || 60000) + 50); else done.current?.(); };
    tick(); return () => clearTimeout(t);
  }, [iso, left]);
  const tone: Tone = now <= 5 ? "amber" : "sky", words = now === 1 ? "1 minute left" : `${now} minutes left`;
  const alarm = <span className="fh-sr-only" role="status">{now === 5 || now === 1 || now === 0 ? words : ""}</span>;
  if (look === "line") return <p className="fh-countdown" data-fh-look="line"><Icon name="clock" size="sm" tone={tone} /><strong>{now} min left</strong><span>Ends at {ends}</span>{alarm}</p>;
  return <div className="fh-countdown"><ProgressRing size="lg" value={(now / of) * 100} tone={tone} label={`${words} of ${of}`}><strong className="fh-countdown__big">{now} min</strong><small>left of {of}</small></ProgressRing><div className="fh-countdown__words"><p className="fh-countdown__ends">{now ? "Ends" : "Ended"} at {ends}</p>{note && <p>{note}</p>}{actions && <ActionRow label="The time">{actions}</ActionRow>}</div>{alarm}</div>;
}

/** A place for the reader's own words inside a sentence. */
export function Blank({ children }: { children: string }) { return <span className="fh-prompt-show__blank">{children}</span>; }
/** Words shown large on a shared screen for a guest to copy. sm: the same as a block in a card. */
export function PromptShow({ children, person, note, size }: { children: ReactNode; /** An Avatar. */ person?: ReactNode; note?: string; size?: "sm" }) {
  return <div className="fh-prompt-show" data-fh-size={size}>{person}<p className="fh-prompt-show__words">{children}</p>{note && <p className="fh-prompt-show__note">{note}</p>}</div>;
}

export type FingerprintProps = { kick?: string; title: string; /** Left out while it is not checked. */ match?: boolean; items: { name: string; text?: string; print: string }[]; id: string };
/** A sentence and the fingerprint made from it, for a person to check in any other tool. */
export function Fingerprint({ kick, title, match, items, id }: FingerprintProps) {
  return <article className="fh-fingerprint" aria-labelledby={id}><header className="fh-fingerprint__top"><div>{kick && <p className="fh-fingerprint__kick">{kick}</p>}<h3 className="fh-fingerprint__title" id={id}>{title}</h3></div>{match !== undefined && <Badge tone={match ? "green" : "red"}>{match ? "Checked" : "Does not match"}</Badge>}</header>
    {items.map((i) => <div className="fh-fingerprint__one" key={i.name}><p className="fh-fingerprint__name">{i.name}</p>{i.text && <p className="fh-fingerprint__text">{i.text}</p>}<div className="fh-fingerprint__row"><code>{i.print}</code><CopyButton text={i.print} what={`the fingerprint of ${i.name.toLowerCase()}`} /></div></div>)}</article>;
}
