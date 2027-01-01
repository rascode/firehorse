"use client";
// An agent at work: how it sounds, what a session did, and the personas it works for.
import { useState, type ReactNode } from "react";
import { ActionRow, Avatar, Badge, Count, Facts, Icon, type BadgeProps, type Fact, type IconName, type Person, type Tone } from "./index";
import { VoiceWave } from "./marks";

/** The voice you are setting: play it, and read what it says. */
export function VoiceBar({ name, says, playing, onPlay, actions }: { name: string; /** The line it reads out. */ says: string; playing?: boolean; onPlay?: () => void; actions?: ReactNode }) {
  const [own, setOwn] = useState(false), on = playing ?? own;
  return <div className="fh-voice-bar"><div className="fh-voice-bar__sound"><button type="button" className="fh-voice-bar__play" aria-pressed={on} aria-label={`Play ${name}`} onClick={() => { setOwn(!on); onPlay?.(); }}><Icon name={on ? "pause" : "play"} /></button><VoiceWave live={on} bars={44} /><p><strong>{name}</strong><span>“{says}”</span></p></div>{actions && <ActionRow>{actions}</ActionRow>}</div>;
}

export type DotRow = { name: string; icon: IconName; tone?: Tone; /** Where each one stands, from 0 at the start to 100 at the end. */ at: number[] };
/** The shape of a stretch of time: one dot for each thing, at the time it happened. */
export function DotTimeline({ rows, marks, label }: { rows: DotRow[]; /** Times along the bottom. */ marks: { at: number; name: string }[]; label: string }) {
  return <div className="fh-dot-timeline" role="group" aria-label={label}>
    <ul className="fh-dot-timeline__rows">{rows.map((r) => <li key={r.name} data-fh-tone={r.tone}><Icon name={r.icon} size="sm" /><span>{r.name}</span><span className="fh-dot-timeline__line" aria-hidden="true">{r.at.map((x, n) => <i key={n} style={{ insetInlineStart: `${x}%` }} />)}</span><strong>{r.at.length}</strong></li>)}</ul>
    <div className="fh-dot-timeline__marks">{marks.map((m) => <span key={m.at} style={{ insetInlineStart: `${m.at}%` }} data-fh-end={m.at > 90 ? "" : undefined}>{m.name}</span>)}</div>
  </div>;
}

export type LogLine = {
  time: string; /** Who did it, or a sign when nobody did. */ who?: Person; icon?: IconName; tone?: Tone; /** The first words, said louder. */ lead: string; text?: string;
  /** What they could choose, and what they did choose. */ choices?: { name: string; on?: boolean }[]; /** Their own words. */ quote?: string; /** What came of it. */ links?: { name: string; icon?: IconName; href?: string }[];
};
export type LogPart = { title: string; when: string; lines: LogLine[]; open?: boolean };
/** What happened in a session, in parts that open and close. */
export function SessionLog({ parts, label }: { parts: LogPart[]; label: string }) {
  return <div className="fh-session-log" role="group" aria-label={label}>{parts.map((p) => <details key={p.title} className="fh-session-log__part" open={p.open !== false}>
    <summary><Icon name="right" size="sm" /><strong>{p.title}</strong><span>{p.when}</span></summary>
    <ol>{p.lines.map((l) => <li key={l.time + l.lead} className="fh-session-log__line"><time>{l.time}</time>{l.who ? <Avatar {...l.who} status={undefined} size="sm" shape="square" quiet={l.lead.includes(l.who.name)} /> : <Icon name={l.icon ?? "check"} size="sm" tone={l.tone} />}
      <div><p><strong>{l.lead}</strong>{l.text && ` ${l.text}`}</p>{l.choices && <ul className="fh-session-log__choices">{l.choices.map((c) => <li key={c.name} data-fh-on={c.on ? "" : undefined}>{c.on && <><Icon name="check" size="sm" /><span className="fh-sr-only">Chosen: </span></>}{c.name}</li>)}</ul>}{l.quote && <blockquote>{l.quote}</blockquote>}{l.links && <ul className="fh-session-log__choices">{l.links.map((k) => <li key={k.name} data-fh-on="">{k.icon && <Icon name={k.icon} size="sm" tone="sky" />}{k.href ? <a href={k.href}>{k.name}</a> : k.name}</li>)}</ul>}</div></li>)}</ol>
  </details>)}</div>;
}

export type PersonaProps = { id: string; name: string; photo: { src: string; alt: string }; /** The name used on social networks. */ handle?: { name: string; /** The network's own mark. */ logo?: string; network: string; href?: string }; role: string; bio: string; state?: string; stateTone?: BadgeProps["tone"]; facts: (Fact & { name: string })[]; actions?: ReactNode };
/** One of the faces a person shows the world: its photo, name, words, and the agents and habits that go with it. */
export function Persona({ id, name, photo, handle, role, bio, state, stateTone, facts, actions }: PersonaProps) {
  return <article className="fh-persona" aria-labelledby={id}><img className="fh-persona__photo" src={photo.src} alt={photo.alt} /><div className="fh-persona__words"><header><h3 id={id}>{name}</h3>{handle && <span className="fh-persona__handle">{handle.logo && <img src={handle.logo} alt={handle.network} />}{handle.href ? <a href={handle.href}>{handle.name}</a> : handle.name}</span>}{state && <Badge tone={stateTone}>{state}</Badge>}</header><p className="fh-persona__role">{role}</p><p>{bio}</p>{actions && <ActionRow>{actions}</ActionRow>}</div><div className="fh-persona__facts"><Facts items={facts} /></div></article>;
}

export type SkillGroup = { name: string; sub?: string; icon: IconName; tone?: Tone; count: number; /** The strongest few, by name. */ best: string[] };
/** Skills in their groups, each with its count and the few that matter most. */
export function SkillGroups({ groups, label }: { groups: SkillGroup[]; label: string }) {
  return <ul className="fh-skill-groups" aria-label={label}>{groups.map((g) => <li key={g.name} data-fh-tone={g.tone}><Icon name={g.icon} /><div><p><strong>{g.name}</strong>{g.sub && <span>{g.sub}</span>}</p><ul>{g.best.map((b) => <li key={b}><Badge tone={g.tone === "pink" ? "violet" : g.tone}>{b}</Badge></li>)}</ul></div><Count>{g.count}</Count></li>)}</ul>;
}
/** When something began and ended, on a line everyone in the table shares. */
export function YearsBar({ from, to, first, last, tone }: { from: number; /** Leave it out when it still goes on. */ to?: number; /** The ends of the shared line. */ first: number; last: number; tone?: Tone }) {
  const at = (y: number) => ((y - first) / (last - first)) * 100, end = to ?? last;
  return <span className="fh-years-bar" data-fh-tone={tone}><span className="fh-years-bar__line" aria-hidden="true"><i style={{ insetInlineStart: `${at(from)}%`, inlineSize: `${Math.max(3, at(end) - at(from))}%` }} /></span><span><strong>{from}</strong> {to === undefined ? "to now" : to === from ? "" : `to ${to}`}</span></span>;
}
