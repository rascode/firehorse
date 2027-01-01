// Firehorse pieces as ready-made code. A page names a piece and gives it words and data; it never passes a class or a style.
// Every piece here draws the markup its spec file describes. Interactive pieces live in ./interactive.
import type { ReactNode } from "react";
import { icons, type IconName } from "./icons";
import { drawings, type DrawingName } from "./drawings";

export type { IconName, DrawingName };
export type Tone = "sky" | "green" | "amber" | "violet" | "red" | "pink";
export type Status = "active" | "warning" | "stopped" | "retired";
type Vars = React.CSSProperties;
const v = (vars: Record<string, string | number>) => vars as Vars;
const pct = (n: number) => `${Math.max(0, Math.min(100, n))}%`;

/* ---------- elements ---------- */

export function Icon({ name, size, tone }: { name: IconName; size?: "sm" | "lg" | "xl"; tone?: Tone }) {
  return <svg className="fh-icon" data-fh-size={size} data-fh-tone={tone} viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]} /></svg>;
}

export type ButtonProps = {
  children?: ReactNode; look?: "soft" | "outline" | "ghost" | "pay" | "end"; size?: "xs" | "sm" | "lg" | "xl"; tone?: Tone;
  /** Icon before the words. */ icon?: IconName;
  /** Icon after the words. */ end?: IconName;
  /** Puts the icon after the words in its own segment, behind a fine line. */ go?: IconName;
  /** Spoken name. Required when the button shows only an icon; use it to say which row a "Reply" belongs to. */ label?: string;
  href?: string; onPress?: () => void; submit?: boolean; disabled?: boolean; /** As wide as what holds it. */ wide?: boolean;
};
export function Button({ children, look, size, tone, icon, end, go, label, href, onPress, submit, disabled, wide }: ButtonProps) {
  const inside = <>{icon && <Icon name={icon} />}{children}{end && <Icon name={end} />}{go && <span className="fh-btn__go"><Icon name={go} /></span>}</>;
  const shared = { className: "fh-btn", "data-fh-look": look, "data-fh-size": size, "data-fh-tone": tone, "data-fh-shape": children ? undefined : "round", "data-fh-wide": wide ? "" : undefined, "aria-label": label };
  return href ? <a {...shared} href={href}>{inside}</a> : <button {...shared} type={submit ? "submit" : "button"} onClick={onPress} disabled={disabled}>{inside}</button>;
}

export function Chip({ children, icon, end, tone, href, onPress, look, label }: { children: ReactNode; icon?: IconName; end?: IconName; tone?: Tone; href?: string; onPress?: () => void; look?: "soft"; /** Spoken name, when the words alone do not say what a press does. */ label?: string }) {
  const shared = { className: "fh-chip", "data-fh-tone": tone, "data-fh-look": look, "aria-label": label };
  const inside = <>{icon && <Icon name={icon} />}{children}{end && <Icon name={end} />}</>;
  if (href) return <a {...shared} href={href}>{inside}</a>;
  return onPress ? <button {...shared} type="button" onClick={onPress}>{inside}</button> : <span {...shared}>{inside}</span>;
}

export type Person = { name: string; photo?: string; status?: Status; /** An agent: with no photo of its own it shows the agent icon, never letters. */ agent?: boolean; /** An agent with no photo of its own: the mark of the model it runs on. */ mark?: string };
/** Who does something: a person, or an agent and the person it acts for. */
export type Who = Person & { actsFor?: Person };
const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
export type AvatarProps = Person & {
  size?: "sm" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "head"; shape?: "square";
  /** Small round sign on the corner: what was just done. */ did?: IconName; didTone?: Tone;
  /** Small photo on the corner: the person this agent acts for. */ actsFor?: Person;
  /** True when the name is written right beside it. */ quiet?: boolean;
};
export function Avatar({ name, photo, status, size, shape, did, didTone, actsFor, agent, mark, quiet }: AvatarProps) {
  const said = [name, status, actsFor && `acting for ${actsFor.name}`].filter(Boolean).join(", ");
  return (
    <span className="fh-avatar" data-fh-size={size} data-fh-shape={shape} data-fh-presence={status} data-fh-kind={photo ? undefined : mark ? "mark" : agent ? "agent" : undefined} {...(quiet ? { "aria-hidden": true } : { role: "img", "aria-label": said })}>
      {(photo ?? mark) && <img src={photo ?? mark} alt="" />}{photo || mark ? null : agent ? <Icon name="agent" /> : initials(name)}
      {did && <span className="fh-avatar__mark" data-fh-tone={didTone}><Icon name={did} /></span>}
      {actsFor && <span className="fh-avatar__mark">{actsFor.photo ? <img src={actsFor.photo} alt="" /> : initials(actsFor.name)}</span>}
    </span>
  );
}
export function AvatarStack({ people, label, size, shape, max = 4, did, didTone }: { people: Who[]; label?: string; size?: "sm" | "lg" | "xl" | "head"; shape?: "square"; max?: number; did?: IconName; didTone?: Tone }) {
  // never hide just one person behind a number
  const shown = people.length > max + 1 ? people.slice(0, max) : people;
  return (
    <ul className="fh-avatar-stack" data-fh-size={size} aria-label={label ?? people.map((p) => p.name).join(", ")}>
      {shown.map((p, i) => <li key={p.name}><Avatar {...p} status={undefined} size={size} shape={shape} did={i === shown.length - 1 ? did : undefined} didTone={didTone} /></li>)}
      {people.length > shown.length && <li><span className="fh-avatar-stack__more">+{people.length - shown.length}</span></li>}
    </ul>
  );
}

export type BadgeProps = { children: ReactNode; tone?: Exclude<Tone, "pink">; icon?: IconName; look?: "photo" | "tag" };
export function Badge({ children, tone, icon, look }: BadgeProps) {
  return <span className="fh-badge" data-fh-tone={tone} data-fh-look={look}>{icon ? <Icon name={icon} /> : tone && <span className="fh-badge__dot" />}{children}</span>;
}

const progressTone = (tone?: Tone) => (tone ? v({ "--fh-progress-tone": `var(--fh-color-${tone})` }) : undefined);
export function Progress({ value, max = 100, label, tone }: { value: number; max?: number; label: string; tone?: Tone }) {
  return <progress className="fh-progress" value={value} max={max} aria-label={label} style={progressTone(tone)} />;
}
/** What is used and its limit, side by side and equally large, such as $18.42 spent of $40.00. Always say the period in the words. */
export function Used({ used, usedLabel, limit, limitLabel, value, label, tone }: { used: string; usedLabel: string; limit: string; limitLabel: string; value: number; label: string; tone?: Tone }) {
  return <div className="fh-used"><span className="fh-used__pair"><strong>{used}</strong><strong>{limit}</strong></span><Progress value={value} label={label} tone={tone} /><span className="fh-used__pair"><span>{usedLabel}</span><span>{limitLabel}</span></span></div>;
}
export function ProgressSteps({ done, of, label, tone }: { done: number; of: number; label: string; tone?: Tone }) {
  return <div className="fh-progress-steps" role="img" aria-label={label} style={progressTone(tone)}>{Array.from({ length: of }, (_, i) => <i key={i} data-on={i < done ? "" : undefined} />)}</div>;
}
/** The same, with a name under each piece: what a goal needs before it can start. */
export function NamedSteps({ steps, label, tone }: { steps: { name: string; on: boolean }[]; label: string; tone?: Tone }) {
  return <ol className="fh-progress-steps" aria-label={label} style={progressTone(tone)}>{steps.map((s) => <li key={s.name} data-on={s.on ? "" : undefined}><span>{s.name}<span className="fh-sr-only">{s.on ? ", filled in" : ", missing"}</span></span></li>)}</ol>;
}
/** How far along, small, with words above and below. Two or more parts split the bar: one piece each, filled when done. */
export function ProgressNote({ title, value, note, parts, label, tone }: { /** Above the bar, such as "Progress". */ title: string; value: number; /** Below it, such as "2 of 4 sub actions done". */ note: string; parts?: { name: string; on: boolean }[]; label: string; tone?: Tone }) {
  return <div className="fh-progress-note"><p className="fh-progress-note__line"><span>{title}</span><strong>{Math.round(value)}%</strong></p>{parts && parts.length > 1 ? <div className="fh-progress-steps" role="img" aria-label={`${label}: ${parts.map((p) => `${p.name}, ${p.on ? "done" : "not done"}`).join("; ")}`} style={progressTone(tone)}>{parts.map((p, n) => <i key={n} title={p.name} data-on={p.on ? "" : undefined} />)}</div> : <Progress value={value} label={label} tone={tone} />}<p className="fh-progress-note__line">{note}</p></div>;
}
/** A small ring with one thin line for each step, and a tick once all are done. */
export function StepRing({ done, of, tone }: { done: number; of: number; tone?: Tone }) {
  const n = Math.max(1, of), gap = n > 1 ? 0.21 : 0, at = (a: number) => `${(11 + 10 * Math.sin(a)).toFixed(2)} ${(11 - 10 * Math.cos(a)).toFixed(2)}`, full = of > 0 && done >= of;
  const line = (i: number) => { const a = (2 * Math.PI * i) / n + gap, b = (2 * Math.PI * (i + 1)) / n - gap; return n > 1 ? `M${at(a)}A10 10 0 ${b - a > Math.PI ? 1 : 0} 1 ${at(b)}` : "M11 1a10 10 0 1 1 0 20a10 10 0 1 1 0-20Z"; };
  return <span className="fh-step-ring" role="img" aria-label={of ? `${done} of ${of} steps done` : "No steps yet"} style={progressTone(tone)}><svg viewBox="0 0 22 22" aria-hidden="true">{Array.from({ length: n }, (_, i) => <path key={i} d={line(i)} data-on={i < done ? "" : undefined} />)}</svg>{full && <Icon name="check" />}</span>;
}
export function ProgressRing({ value, label, tone, children, size }: { value: number; label: string; tone?: Tone; children?: ReactNode; size?: "lg" }) {
  const round = 2 * Math.PI * 16;
  return (
    <span className="fh-progress-ring" data-fh-size={size} role="img" aria-label={label} style={progressTone(tone)}>
      <svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16" /><circle cx="18" cy="18" r="16" strokeDasharray={`${(round * value) / 100} ${round}`} /></svg>
      <span>{children ?? `${value}%`}</span>
    </span>
  );
}
export function ProgressUprights({ items, label, tone }: { items: { name: string; value: number }[]; label: string; tone?: Tone }) {
  return <ul className="fh-progress-uprights" aria-label={label} style={progressTone(tone)}>{items.map((i) => <li key={i.name} aria-label={`${i.name}, ${i.value} percent`}><i style={v({ "--_v": pct(i.value) })} /><span>{i.name}</span></li>)}</ul>;
}

export function TextInput({ label, icon, note, error, id, name, type = "text", value, placeholder, required, size, long, onChange }: { label: string; /** What the field is, at a glance. */ icon?: IconName; id: string; note?: string; error?: string; name?: string; type?: "text" | "email" | "tel" | "url" | "password" | "date" | "time" | "number"; value?: string; placeholder?: string; required?: boolean; size?: "sm" | "lg"; long?: boolean; onChange?: (value: string) => void }) {
  const said = [note && `${id}-note`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const shared = { className: "fh-input", id, name: name ?? id, defaultValue: value, placeholder, required, "data-fh-size": size, "aria-describedby": said, "aria-invalid": error ? true : undefined, onChange: onChange && ((e: { target: { value: string } }) => onChange(e.target.value)) };
  return (
    <div className="fh-field">
      <label className="fh-field__label" htmlFor={id}>{icon && <Icon name={icon} size="sm" />}{label}</label>
      {note && <span className="fh-field__note" id={`${id}-note`}>{note}</span>}
      {long ? <textarea {...shared} /> : <input {...shared} type={type} />}
      {error && <p className="fh-error" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  );
}

/** A choice from a fixed list. `dot` is the color of the picked state. */
export function Select({ label, icon, note, id, value, options, dot, onChange }: { label: string; icon?: IconName; id: string; note?: string; value: string; options: { value: string; name: string }[]; dot?: Tone; onChange?: (value: string) => void }) {
  return (
    <div className="fh-field">
      <label className="fh-field__label" htmlFor={id}>{icon && <Icon name={icon} size="sm" />}{label}</label>
      {note && <span className="fh-field__note" id={`${id}-note`}>{note}</span>}
      <span className="fh-select" data-fh-lead={dot && "dot"}>{dot && <span className="fh-select__lead" aria-hidden="true"><span className="fh-select__dot" style={v({ "--fh-choice-dot": `var(--fh-color-${dot})` })} /></span>}
        <select className="fh-input" id={id} name={id} defaultValue={value} aria-describedby={note && `${id}-note`} onChange={onChange && ((e) => onChange(e.target.value))}>{options.map((o) => <option key={o.value} value={o.value}>{o.name}</option>)}</select></span>
    </div>
  );
}
/** Fields under one another. With `onSubmit` they are one form: Enter sends it, and a browser can fill in a saved password. */
export function Fields({ children, onSubmit }: { children: ReactNode; onSubmit?: () => void }) { return onSubmit ? <form className="fh-field-stack" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>{children}<button type="submit" hidden tabIndex={-1} /></form> : <div className="fh-field-stack">{children}</div>; }
/** Gray shapes in place of what is on its way. `label` says what is loading. */
export function Loading({ label, shape, rows = 3 }: { label: string; shape: "page" | "list" | "figure"; rows?: number }) {
  const bar = (n: number, kind?: string) => <span className="fh-skeleton" data-fh-shape={kind} key={n} />;
  const row = (n: number) => <span className="fh-loading__row" key={n}>{bar(0, "tile")}<span className="fh-loading__words">{bar(1)}{bar(2)}</span></span>;
  return <div className="fh-loading" data-fh-look={shape} role="status" aria-label={label}>{shape === "list" ? Array.from({ length: rows }, (_, n) => row(n)) : shape === "figure" ? <>{bar(0)}{bar(1)}</> : <>{row(0)}{bar(1, "block")}{bar(2, "block")}{bar(3, "block")}</>}</div>;
}

export function SectionTitle({ children, count, tone, statusKey, level = 2, size, id }: { children: ReactNode; /** A number, or words such as "4 of 5". */ count?: number | string; tone?: Tone; /** Names what each status dot means, once per section. */ statusKey?: { status: Status; name: string }[]; level?: 2 | 3; size?: "sm"; id?: string }) {
  const H = `h${level}` as "h2" | "h3";
  return (
    <H className="fh-section-title" id={id} data-fh-size={size} style={tone ? v({ "--fh-section-tone": `var(--fh-color-${tone})` }) : undefined}>
      {children}
      {statusKey && <span className="fh-section-title__key">{statusKey.map((k) => <StatusWord key={k.name} status={k.status}>{k.name}</StatusWord>)}</span>}
      {count !== undefined && <span className="fh-section-title__count">{count}</span>}
    </H>
  );
}
function StatusWord({ status, children }: { status: Status; children: ReactNode }) {
  return <span className="fh-status-word" data-fh-status={status}>{children}</span>;
}

export function Link({ children, href, look, newTab, onPress }: { children: ReactNode; href?: string; look?: "plain" | "quiet"; newTab?: boolean; onPress?: () => void }) {
  const inside = <>{children}{look === "quiet" && <Icon name="open" />}</>;
  if (!href) return <button type="button" className="fh-link" data-fh-look="quiet" onClick={onPress}>{inside}</button>;
  return <a className="fh-link" data-fh-look={look} href={href} {...(newTab ? { target: "_blank", rel: "noreferrer", "data-fh-external": "" } : {})}>{inside}{newTab && <span className="fh-sr-only"> (opens in a new tab)</span>}</a>;
}
export function Switch({ label, on, name, onChange, showLabel }: { label: string; on?: boolean; name?: string; onChange?: (on: boolean) => void; showLabel?: boolean }) {
  return <label className="fh-switch"><input type="checkbox" role="switch" name={name} defaultChecked={on} onChange={onChange && ((e) => onChange(e.target.checked))} /><span className="fh-switch__track" /><span className={showLabel ? "fh-switch__label" : "fh-sr-only"}>{label}</span></label>;
}
export function Checkbox({ label, on, name, value, shape, showLabel = true, onChange }: { label: string; on?: boolean; name?: string; value?: string; shape?: "round"; showLabel?: boolean; onChange?: (on: boolean) => void }) {
  return <label className="fh-checkbox" data-fh-shape={shape}><input type="checkbox" name={name} value={value} defaultChecked={on} onChange={onChange && ((e) => onChange(e.target.checked))} /><span className={showLabel ? undefined : "fh-sr-only"}>{label}</span></label>;
}
/** `color` is the name of a color setting, such as "color-sky" or "share-1". */
export function Swatch({ name, value, note, color }: { name: string; value: string; note?: string; color: string }) {
  return <figure className="fh-swatch" style={v({ "--fh-swatch-color": `var(--fh-${color})` })}><span className="fh-swatch__chip" aria-hidden="true" /><figcaption><span className="fh-swatch__name">{name}</span> <span className="fh-swatch__value">{value}</span>{note && <> <span className="fh-swatch__note">{note}</span></>}</figcaption></figure>;
}
export type LogoProps = { name: string; src: string; size?: "sm" | "xs" | "lg"; shape?: "round"; look?: "mark"; quiet?: boolean };
export function Logo({ name, src, size, shape, look, quiet }: LogoProps) {
  return <span className="fh-logo" data-fh-size={size} data-fh-shape={shape} data-fh-look={look}><img src={src} alt={quiet ? "" : name} /></span>;
}
export function Count({ children, on, tone, label }: { children: number | string; on?: boolean; tone?: Tone; label?: string }) {
  return <span className="fh-count" data-fh-on={on ? "" : undefined} data-fh-tone={tone}>{children}{label && <span className="fh-sr-only"> {label}</span>}</span>;
}
export function Photo({ src, alt, name, role, badges, state, stateTone, size, heading }: { src: string; alt: string; name?: string; role?: string; badges?: { text: string; icon?: IconName; tone?: BadgeProps["tone"] }[]; state?: string; stateTone?: BadgeProps["tone"]; size?: "sm" | "fill"; heading?: { level: 2 | 3; id?: string } }) {
  const H = heading ? (`h${heading.level}` as "h2" | "h3") : "p";
  return (
    <div className="fh-photo" data-fh-size={size}>
      <img src={src} alt={alt} />
      {state && <span className="fh-photo__state"><Badge look="photo" tone={stateTone}>{state}</Badge></span>}
      {name && <div className="fh-photo__words"><H className="fh-photo__name" id={heading?.id}>{name}</H>{role && <span>{role}</span>}{badges && <span className="fh-photo__chips">{badges.map((b) => <Badge key={b.text} look="photo" icon={b.icon} tone={b.tone}>{b.text}</Badge>)}</span>}</div>}
    </div>
  );
}
export function Drawing({ name, tone, label, labelIcon, size }: { name: DrawingName; tone?: Tone; label?: string; labelIcon?: IconName; /** fill: a large picture in place of a photo. sm: the mark of a small card, with nothing behind it. */ size?: "fill" | "sm" }) {
  return <span className="fh-drawing" data-fh-tone={tone} data-fh-size={size}><svg viewBox="0 0 220 170" aria-hidden="true" dangerouslySetInnerHTML={{ __html: drawings[name] }} />{label && <span className="fh-drawing__label"><Badge icon={labelIcon} tone={tone === "pink" ? undefined : tone}>{label}</Badge></span>}</span>;
}

/* ---------- groups ---------- */

export function SegmentedControl({ label, name, options, value, onChange, showLabel, look }: { /** Larger, with the chosen one in white. bright: on a colored panel. open: on a dark header, with nothing behind the others. */ look?: "bright" | "open"; label: string; name: string; options: { value: string; name: string; icon?: IconName; tone?: Tone }[]; value: string; onChange?: (value: string) => void; showLabel?: boolean }) {
  return (
    <fieldset className="fh-segmented" data-fh-look={look}><legend className={showLabel ? "fh-segmented__legend" : "fh-sr-only"}>{label}</legend>
      <div className="fh-segmented__items">{options.map((o) => <label key={o.value} className="fh-segmented__item"><input type="radio" name={name} value={o.value} defaultChecked={o.value === value} onChange={onChange && (() => onChange(o.value))} /><span className="fh-segmented__face" data-fh-tone={o.tone}>{o.icon && <Icon name={o.icon} size="sm" />}{o.name}</span></label>)}</div>
    </fieldset>
  );
}
export type ActivityItem = { who: Person; did: string; about?: string; href?: string; icon: IconName; tone?: Tone; detail?: string; time: string };
export function Activity({ items, label = "Activity" }: { items: ActivityItem[]; label?: string }) {
  return (
    <ol className="fh-entry-list" aria-label={label}>{items.map((i, n) => (
      <li className="fh-entry" key={n}>
        <div className="fh-entry__mark"><Avatar {...i.who} status={undefined} size="xl" shape="square" did={i.icon} didTone={i.tone} quiet /></div>
        <div className="fh-entry__body"><p className="fh-entry__line"><b>{i.who.name}</b> {i.href ? <Link look="quiet" href={i.href}>{i.did}</Link> : i.did}{i.about && ` ${i.about}`}</p><p className="fh-entry__foot"><span>{i.detail}</span><time>{i.time}</time></p></div>
      </li>))}</ol>
  );
}
export type Remark = { who: Person; /** Plain words, or a Markdown piece. */ text: ReactNode; time: string; /** At the end of its line, such as a pen. */ end?: ReactNode };
/** What people wrote about one thing, each with a photo, a name and when. */
export function Remarks({ items, label }: { items: Remark[]; label: string }) {
  return <ol className="fh-remarks" aria-label={label}>{items.map((r, n) => <li className="fh-remarks__one" key={n}><Avatar {...r.who} status={undefined} size="xl" shape="square" quiet /><div className="fh-remarks__words"><p className="fh-remarks__by"><strong>{r.who.name}</strong><time>{r.time}</time>{r.end}</p><div className="fh-remarks__text">{r.text}</div></div></li>)}</ol>;
}
export function SearchBox({ label, name = "q", value, onChange }: { label: string; name?: string; value?: string; onChange?: (text: string) => void }) {
  return <span className="fh-search"><Icon name="search" /><input type="search" name={name} aria-label={label} placeholder={label} defaultValue={value} onChange={onChange && ((e) => onChange(e.target.value))} /></span>;
}
export function Name({ title, sub, person, logo, icon, iconTone, href, size, code, badge }: { title: string; sub?: string; /** The second line is a name from the code. */ code?: boolean; person?: Omit<AvatarProps, "name">; logo?: Omit<LogoProps, "name">; icon?: IconName; iconTone?: Tone; href?: string; size?: "sm"; /** A word on its state, under the name. */ badge?: ReactNode }) {
  const inside = <>{person && <Avatar shape="square" size={size ? undefined : "lg"} {...person} name={title} quiet />}{logo && <Logo {...logo} name={title} quiet />}{icon && <Icon size="lg" name={icon} tone={iconTone} />}<span className="fh-name__words"><span className="fh-name__title">{title}</span>{sub && <span className="fh-name__sub" data-fh-code={code ? "" : undefined}>{sub}</span>}{badge && <span className="fh-name__badge">{badge}</span>}</span></>;
  return href ? <a className="fh-name" data-fh-size={size} href={href}>{inside}</a> : <span className="fh-name" data-fh-size={size}>{inside}</span>;
}
export type Fact = { /** A company mark, in place of the icon. */ logo?: string; icon: IconName; tone?: Tone; name?: string; value: ReactNode };
export function DataLine({ items }: { items: Fact[] }) {
  return <ul className="fh-data-line">{items.map((i, n) => <li key={n} data-fh-tone={i.tone}><Icon name={i.icon} />{i.name && <span className="fh-sr-only">{i.name}: </span>}{i.value}</li>)}</ul>;
}
export function Facts({ items, plain }: { items: (Fact & { name: string })[]; /** The value says enough by itself, such as "Claude Opus": its name is only read aloud. */ plain?: boolean }) {
  return <ul className="fh-facts" data-fh-look={plain ? "plain" : undefined}>{items.map((i) => <li key={i.name} data-fh-tone={i.tone}>{i.logo ? <Logo name={i.name} src={i.logo} size="sm" look="mark" quiet /> : <Icon name={i.icon} />}<span className={plain ? "fh-sr-only" : "fh-facts__name"}>{i.name}</span><span className="fh-facts__value">{i.value}</span></li>)}</ul>;
}
export function SettingRows({ items, size, cols }: { /** Side by side on a wide page, for a long list of short facts. */ cols?: 4; items: { icon: IconName; tone?: Tone; title: string; sub?: string; end?: ReactNode; /** What it is set to. With onPress the row opens it. */ value?: string; onPress?: () => void; /** A setting this service does not have: it stays in view, steps back and says why. */ off?: string }[]; size?: "sm" }) {
  return <ul className="fh-rows" data-fh-size={size} data-fh-cols={cols}>{items.map((i) => <li className="fh-rows__row" key={i.title} data-fh-tone={i.tone} data-fh-off={i.off ? "" : undefined}><Icon name={i.icon} /><span className="fh-rows__words"><span className="fh-rows__title">{i.title}</span>{i.sub && <span className="fh-rows__sub">{i.sub}</span>}</span>{i.off ? <span className="fh-rows__end">{i.off}</span> : i.onPress ? <button type="button" className="fh-rows__go" aria-label={`Change ${i.title}${i.value ? `, now ${i.value}` : ""}`} onClick={i.onPress}>{i.value}<Icon name="right" size="sm" /></button> : (i.end || i.value) && <span className="fh-rows__end">{i.value}{i.end}</span>}</li>)}</ul>;
}
export type TitleBarProps = { title: string; /** Who it is about, in place of the icon: an agent with the person it works for. */ person?: Who; sub?: string; icon?: IconName; tone?: Tone; logo?: Omit<LogoProps, "name">; count?: number; end?: ReactNode; level?: 2 | 3; id?: string };
export function TitleBar({ person, title, sub, icon, tone, logo, count, end, level = 3, id }: TitleBarProps) {
  const H = `h${level}` as "h2" | "h3";
  return <div className="fh-title-bar">{person && <Avatar {...person} status={undefined} shape="square" size="lg" quiet />}{icon && <Icon size="lg" name={icon} tone={tone} />}{logo && <Logo {...logo} name={title} quiet />}<div className="fh-title-bar__words"><H className="fh-title-bar__title" id={id}>{title}{count !== undefined && <Count>{count}</Count>}</H>{sub && <p className="fh-title-bar__sub">{sub}</p>}</div>{end && <div className="fh-title-bar__end">{end}</div>}</div>;
}
export function ShareBar({ parts, label }: { parts: { name: string; share: number; value: string; sub?: string; person?: Person }[]; label: string }) {
  return (
    <div className="fh-share"><div className="fh-share__bar" role="img" aria-label={label}>{parts.map((p) => <i key={p.name} style={v({ "--_v": p.share })} hidden={!p.share} />)}</div>
      <ul className="fh-share__key">{parts.map((p) => <li key={p.name} data-off={p.share ? undefined : ""}>{p.person && <Avatar {...p.person} status={undefined} shape="square" size="lg" quiet />}<span className="fh-share__words"><span>{p.name}</span>{p.sub && <span className="fh-share__sub">{p.sub}</span>}</span><span className="fh-share__value">{p.value}</span></li>)}</ul></div>
  );
}
/** fill: the first button takes the room that is left. even: all the same width. */
export function ActionRow({ children, look, label = "Actions" }: { children: ReactNode; look?: "fill" | "even"; label?: string }) {
  return <div className="fh-actions" data-fh-look={look} role="group" aria-label={label}>{children}</div>;
}
export function Notice({ title, sub, icon, tone = "green", action }: { title: string; sub?: string; icon: IconName; tone?: Tone; action?: ReactNode }) {
  return <div className="fh-actions" data-fh-look="notice" data-fh-tone={tone}><Icon name={icon} /><span className="fh-actions__words"><span className="fh-actions__title">{title}</span>{sub && <span className="fh-actions__sub">{sub}</span>}</span>{action}</div>;
}

/* ---------- components ---------- */

/** The day, one line for each thing in it. */
export function Agenda({ items, label }: { items: { time: string; title: string; sub?: string; tone?: Tone; end?: string; now?: boolean }[]; label: string }) {
  return <ol className="fh-agenda" aria-label={label}>{items.map((i) => <li className="fh-agenda__item" key={i.time + i.title} data-fh-tone={i.tone} aria-current={i.now ? "time" : undefined}><time className="fh-agenda__time">{i.time}</time><span className="fh-agenda__words"><strong>{i.title}</strong>{i.sub && <small>{i.sub}</small>}</span>{i.end && <span className="fh-agenda__end">{i.end}</span>}</li>)}</ol>;
}
/** A goal: how far along it is, and its objectives as steps. */
export type Due = { main: string; sub?: string; late?: boolean };
export type RungStep = { id: string; title: string; sub: string; href: string; done: number; of: number; finished?: boolean; who?: Who; due?: Due; status: { name: string; tone?: BadgeProps["tone"] } };
export type Rung = { id: string; title: string; sub?: string; icon?: IconName; tone?: Tone; /** Percent; null when it is not measured. */ done: number | null; who?: Who; due?: Due; status: { name: string; tone?: BadgeProps["tone"] }; /** Its own page. */ href?: string; steps: RungStep[]; add?: { name: string; note: string; onPress?: () => void }; open?: boolean };
const DueWords = ({ due }: { due?: Due }) => <span className="fh-ladder__due">{due?.main ?? "No date"}{due?.sub && <small data-fh-late={due.late ? "" : undefined}>{due.sub}</small>}</span>;
/** Objectives one under another; each opens to its actions, and people, dates and states stand in shared columns. */
export function Ladder({ title, count, note, rungs }: { title: string; count?: number; note?: string; rungs: Rung[] }) {
  return (
    <section className="fh-ladder" aria-label={title}><h3 className="fh-ladder__head">{title}{count !== undefined && <Count>{count}</Count>}{note && <small>{note}</small>}</h3>
      {rungs.map((r) => (
        <details className="fh-ladder__rung" key={r.id} open={r.open} data-fh-tone={r.tone}>
          <summary className="fh-ladder__row"><Icon name={r.icon ?? "target"} size="lg" tone={r.tone} /><span className="fh-ladder__words"><strong>{r.title}</strong>{r.sub && <small>{r.sub}</small>}</span>
            <span className="fh-ladder__bar">{r.done === null ? <span>Not measured</span> : <><Progress value={r.done} label={`${r.title}, ${Math.round(r.done)}% done`} tone={r.tone} /><span>{Math.round(r.done)}%</span></>}</span>
            <span className="fh-ladder__who">{r.who && <Avatar {...r.who} size="lg" shape="square" />}</span><DueWords due={r.due} /><span className="fh-ladder__state"><Badge tone={r.status.tone}>{r.status.name}</Badge></span><Icon name="down" /></summary>
          {r.steps.length > 0 && <ul className="fh-ladder__steps">{r.steps.map((s) => (
            <li key={s.id}><a className="fh-ladder__row fh-ladder__step" href={s.href} data-fh-state={s.finished ? "done" : undefined}><span className="fh-ladder__ring"><StepRing done={s.finished ? Math.max(1, s.of) : s.done} of={s.finished ? Math.max(1, s.of) : s.of} tone={r.tone} /></span><span className="fh-ladder__words"><strong>{s.title}</strong><small>{s.sub}</small></span>
              <span className="fh-ladder__who">{s.who && <Avatar {...s.who} size="lg" shape="square" />}</span><DueWords due={s.due} /><span className="fh-ladder__state"><Badge tone={s.status.tone}>{s.status.name}</Badge></span><Icon name="open" /></a></li>))}</ul>}
          {(r.add || r.href) && <div className="fh-ladder__foot">{r.add && <Button look="soft" size="sm" icon="plus" disabled={!r.add.onPress} onPress={r.add.onPress}>{r.add.name}</Button>}{r.href && <Button look="ghost" size="sm" end="open" href={r.href} label={`Open ${r.title}`}>Open</Button>}{r.add?.note}</div>}
        </details>))}
    </section>
  );
}
export function GoalCard({ id, title, sub, icon, tone, done, note, objectives, href }: { id: string; title: string; sub: string; icon: IconName; tone: Tone; done: number; note: string; objectives: { done: number; of: number }; href?: string }) {
  const said = objectives.of ? `${objectives.done} of ${objectives.of} objectives` : "No objectives yet";
  return <article className="fh-card" data-fh-version="goal" aria-labelledby={id}><div className="fh-card__bar"><TitleBar id={id} title={title} sub={sub} icon={icon} tone={tone} end={href && <Button look="ghost" size="xs" icon="open" href={href} label={`Open ${title}`} />} /></div><div className="fh-card__body"><p className="fh-card__figure">{done}%</p><p className="fh-card__sub">{note}</p><div className="fh-card__under"><ProgressSteps done={objectives.done} of={objectives.of || 1} label={objectives.of ? `${said} done` : said} tone={tone} /></div><p className="fh-card__sub">{said}</p></div></article>;
}

export type LeadRow = { text: string; meta?: string; /** The date has passed. */ late?: boolean; /** Who does it, as a small photo before the words. */ who?: Who; /** A plain icon or a company mark before the words, when nobody is behind the row. */ icon?: IconName; tone?: Tone; logo?: string; href?: string; action?: ReactNode; tick?: { label: string; onChange?: (on: boolean) => void } };
export type LeadCardProps = {
  id: string; title: string; sub?: string; /** One photo, or a few overlapping: who is behind the figure. */ person?: Who | Who[]; /** A plain icon in the card's color, when nobody is behind the figure. */ icon?: IconName; tone?: "sky" | "green" | "amber" | "violet";
  /** Text, or what stands in its place while it loads or when it is not known. A zero is an answer: write "0". */ figure: string | "loading" | { unknown: string };
  label?: string; progress?: { value: number; max?: number; label: string }; chart?: ReactNode; rows?: LeadRow[];
};
export const CardRows = ({ rows }: { rows: LeadRow[] }) => <ul className="fh-card__rows">{rows.map((r, n) => <li className="fh-card__row" key={`${n}-${r.text}`}>{r.tick && <Checkbox label={r.tick.label} shape="round" showLabel={false} onChange={r.tick.onChange} />}{r.who && <Avatar {...r.who} status={undefined} size="sm" shape="square" />}{r.logo ? <Logo name={r.text} src={r.logo} size="xs" quiet /> : r.icon && <Icon name={r.icon} tone={r.tone} />}{r.href ? <a className="fh-card__row-text" href={r.href}>{r.text}</a> : <span className="fh-card__row-text">{r.text}</span>}{r.meta && <span className="fh-card__row-meta" data-fh-late={r.late ? "" : undefined}>{r.meta}</span>}{r.action}</li>)}</ul>;
export function LeadCard({ id, title, sub, person, icon, tone, figure, label, progress, chart, rows }: LeadCardProps) {
  return (
    <article className="fh-card" data-fh-tone={tone} aria-labelledby={id}>
      <div className="fh-card__body">
        <h3 className="fh-card__title" id={id}>{Array.isArray(person) ? <AvatarStack people={person} shape="square" /> : person ? <Avatar {...person} status={undefined} shape="square" /> : icon ? <Icon name={icon} size="lg" tone={tone} /> : <span className="fh-card__dot" aria-hidden="true" />}{title}</h3>
        {sub && <p className="fh-card__sub">{sub}</p>}
        {figure === "loading" ? <Loading shape="figure" label={`Loading ${title}`} /> : typeof figure === "string" ? <p className="fh-card__figure">{figure}</p> : <p className="fh-card__unknown"><Icon name="warning" tone="red" />{figure.unknown}</p>}
        {progress && <progress className="fh-progress" value={progress.value} max={progress.max ?? 100} aria-label={progress.label} />}
        {label && <p className="fh-card__label">{label}</p>}
        {chart && <div className="fh-card__aside">{chart}</div>}
      </div>
      {rows && <CardRows rows={rows} />}
    </article>
  );
}
/** The rich card. Blocks sit in order between the title bar (or the photo) and the action row. */
export function Card({ id, bar, photo, sum, size, children, actions }: { id: string; bar?: Omit<TitleBarProps, "id">; photo?: { src: string; name: string; role?: string; state?: string; stateTone?: BadgeProps["tone"] }; sum?: { label: string; value: string; aside?: ReactNode }; size?: "lg"; children?: ReactNode; actions?: ReactNode }) {
  return (
    <article className="fh-card" data-fh-size={size} aria-labelledby={id}>
      {photo && <div className="fh-card__block" data-fh-look="flush"><Photo src={photo.src} alt="" name={photo.name} role={photo.role} state={photo.state} stateTone={photo.stateTone} size="sm" heading={{ level: 3, id }} /></div>}
      {bar && <div className="fh-card__bar"><TitleBar {...bar} id={id} /></div>}
      {sum && <div className="fh-card__sum"><div>{sum.label}<strong>{sum.value}</strong></div>{sum.aside && <div>{sum.aside}</div>}</div>}
      {children}
      {actions && <div className="fh-card__acts"><ActionRow look="fill">{actions}</ActionRow></div>}
    </article>
  );
}
/** gray: the inset block. flush: the same with no padding, for a chart. quote: a sentence. plain: no block at all. bare: the room of a block for pieces that bring their own, such as an invoice. */
export function CardBlock({ children, look = "gray" }: { children: ReactNode; look?: "gray" | "flush" | "quote" | "plain" | "bare" }) {
  return look === "plain" ? <div className="fh-card__plain">{children}</div> : <div className="fh-card__block" data-fh-look={look === "gray" ? undefined : look}>{children}</div>;
}
export type AgentCardProps = {
  id: string; name: string; role: string; /** Without one, the name stands beside the agent's letters. */ photo?: string; /** Left out for an agent nobody has hired yet. */ status?: Status; shift?: string; onBoard?: string;
  chat?: ReactNode; next?: { title: string; sub?: string; icon: IconName; tone?: Tone; actions: ReactNode };
  facts: (Fact & { name: string })[]; /** Left out for a person who may not see money. */ price?: string; period?: string; renews?: ReactNode; trial?: { day: number; of: number; label: string }; actions?: ReactNode;
  /** An agent for sale: one line on its job over the facts, then the price in a block of its own, ending in a few short notes. */ offer?: { job: string; notes?: Fact[] };
};
const statusTone = { active: "green", warning: "amber", stopped: "red", retired: undefined } as const;
export function AgentCard({ id, name, role, photo, status, shift, onBoard, chat, next, facts, price, period, renews, trial, actions, offer }: AgentCardProps) {
  const tone = status && statusTone[status];
  return (
    <article className="fh-card" data-fh-version="portrait" aria-labelledby={id}>
      {photo ? <Photo src={photo} alt="" name={name} heading={{ level: 3, id }} state={shift} stateTone={tone} badges={[{ text: role, tone }, ...(onBoard ? [{ text: onBoard, icon: "calendar" as const }] : [])]} />
        : <TitleBar title={name} sub={onBoard ? `${role}, ${onBoard}` : role} icon="agent" tone="violet" id={id} end={shift && <Badge tone={tone}>{shift}</Badge>} />}
      {chat && <div className="fh-card__block">{chat}</div>}
      {next && <div className="fh-card__block"><div className="fh-card__stack"><Name title={next.title} sub={next.sub} icon={next.icon} iconTone={next.tone} size="sm" /><ActionRow look="even">{next.actions}</ActionRow></div></div>}
      {offer ? <>
        <div className="fh-card__body"><h4 className="fh-card__group"><Icon name="bolt" tone="violet" />The job</h4><p className="fh-card__job">{offer.job}</p><Facts items={facts} /></div>
        <div className="fh-card__body" data-fh-place="foot"><h4 className="fh-card__group"><Icon name="money" tone="green" />The price</h4>
          <p className="fh-card__cost"><span className="fh-card__price">{price}</span><span className="fh-card__period">{period}</span></p>
          {actions && <ActionRow look="even">{actions}</ActionRow>}
          {offer.notes && <div className="fh-card__notes"><DataLine items={offer.notes} /></div>}</div>
      </> : <div className="fh-card__body"><Facts items={facts} />
        {price && <p className="fh-card__footer"><span className="fh-card__price">{price}</span><span className="fh-card__period">{period}</span></p>}
        {trial && <div className="fh-card__under"><ProgressSteps done={trial.day} of={trial.of} label={trial.label} tone="amber" /></div>}
        {renews && <div className="fh-card__under">{renews}</div>}
        {actions && <div className="fh-card__under"><ActionRow look="even">{actions}</ActionRow></div>}</div>}
    </article>
  );
}
/** The picture at the top of an agent: its photo, or its drawing when it has none. */
export type AgentPicture = { photo: string } | { drawing: DrawingName; tone?: Tone };
const picture = (p: AgentPicture, block: string) => ("photo" in p ? <img className={block} src={p.photo} alt="" /> : <span className={block}><Drawing name={p.drawing} tone={p.tone} size="fill" /></span>);
export type AgentFacts = (Fact & { name: string })[];
/** What an agent has used against what it may use. A budget always says its period and when it starts over. */
export type AgentSpending = { title: string; spent: string; of?: string; percent?: number; note: string; tone?: Tone; foot?: Fact[] };
/** One agent of the team, in Helm: who it is and what it runs on, then titled groups of facts, then its spending. */
export function AgentRecordCard({ id, name, role, href, picture: top, who, status, runs, groups, spending }: { id: string; name: string; role: string; href?: string; picture: AgentPicture; /** Its photo or its model's mark, with the dot that says if it is here. */ who: Omit<AvatarProps, "name">; status: { name: string; tone?: BadgeProps["tone"] }; /** The model and where it runs. */ runs: AgentFacts; groups: { title: string; icon: IconName; tone?: Tone; facts: AgentFacts }[]; spending?: AgentSpending }) {
  const title = (t: string, icon: IconName, tone?: Tone) => <h4 className="fh-card__group"><Icon name={icon} tone={tone} />{t}</h4>;
  return (
    <article className="fh-card" data-fh-version="portrait" aria-labelledby={id}>
      {picture(top, "fh-card__media")}
      <div className="fh-card__body"><div className="fh-card__person"><Avatar size="3xl" shape="square" {...who} name={name} quiet /><div><h3 className="fh-card__name" id={id}>{href ? <a href={href}>{name}</a> : name}</h3><p className="fh-card__sub">{role}</p></div><Badge tone={status.tone}>{status.name}</Badge></div><Facts items={runs} plain /></div>
      {groups.map((g) => <div className="fh-card__body" key={g.title}>{title(g.title, g.icon, g.tone)}<Facts items={g.facts} /></div>)}
      {spending && <div className="fh-card__body" data-fh-place="foot">{title(spending.title, "money", "green")}
        <p className="fh-card__spent"><strong>{spending.spent}</strong>{spending.of && <>of <strong>{spending.of}</strong></>}{spending.percent !== undefined && <span>{Math.round(spending.percent)}%</span>}</p>
        {spending.percent !== undefined && <Progress value={spending.percent} label={`${spending.spent} of ${spending.of}`} tone={spending.tone ?? "green"} />}
        <p className="fh-card__note"><Icon name="calendar" size="sm" />{spending.note}</p>
        {spending.foot && <div className="fh-card__edge"><DataLine items={spending.foot} /></div>}</div>}
    </article>
  );
}
/** One thing that happened, or one person who matters here: a small drawing or a wide photo, what it is, and two rows that act. */
export function MomentCard({ id, photo, drawing, tone, badge, kind, title, text, rows }: { id: string; photo?: string; drawing?: DrawingName; tone?: Tone; badge?: ReactNode; kind: string; title: string; text?: string; rows: LeadRow[] }) {
  return (
    <article className="fh-card" data-fh-version="moment" aria-labelledby={id}>
      {photo && <div className="fh-card__wide"><img src={photo} alt="" />{badge}</div>}
      <div className="fh-card__body">{!photo && <div className="fh-card__headline">{drawing && <Drawing name={drawing} tone={tone} size="sm" />}{badge}</div>}<p className="fh-card__kind">{kind}</p><h3 className="fh-card__title" id={id}>{title}</h3>{text && <p className="fh-card__sub">{text}</p>}</div>
      <CardRows rows={rows} />
    </article>
  );
}
/** Something for sale with a face: a large photo, what it does, its price and two rows. */
export function OfferCard({ id, photo, state, stateTone, title, text, price, period, href, rows }: { id: string; photo: string; /** On the photo, such as "On the shelf". */ state?: string; stateTone?: BadgeProps["tone"]; title: string; text: string; price: string; period: string; href?: string; rows: LeadRow[] }) {
  return (
    <article className="fh-card" data-fh-version="moment" aria-labelledby={id}>
      <div className="fh-card__wide" data-fh-tall=""><img src={photo} alt="" />{state && <Badge look="photo" tone={stateTone}>{state}</Badge>}</div>
      <div className="fh-card__body"><h3 className="fh-card__title" id={id}>{href ? <a href={href}>{title}</a> : title}</h3><p className="fh-card__sub">{text}</p><p className="fh-card__cost"><span className="fh-card__price">{price}</span><span className="fh-card__period">{period}</span></p></div>
      <CardRows rows={rows} />
    </article>
  );
}
export function AddCard({ id, title, text, people, facts, action }: { id: string; title: string; text: string; people?: Person[]; facts?: (Fact & { name: string })[]; action: ReactNode }) {
  return (
    <article className="fh-card" data-fh-version="add" aria-labelledby={id}>
      {people && <Gallery look="stack" label="Examples" items={people.map((p) => ({ src: p.photo ?? "", alt: p.name }))} ring="page" />}
      <h3 className="fh-card__title" id={id}>{title}</h3><p className="fh-card__sub">{text}</p>
      <div className="fh-card__footer">{facts && <Facts items={facts} />}<ActionRow look="fill">{action}</ActionRow></div>
    </article>
  );
}

export type ListItem = { title: string; sub?: string; href?: string; person?: Who; /** A round box to tick, in place of an icon. A ticked line steps back. */ tick?: { label: string; on?: boolean; onChange?: (on: boolean) => void }; icon?: IconName; tone?: Tone; end?: ReactNode; /** In place of the plain title: an EditText with the same words. */ heading?: ReactNode };
export function List({ items, label }: { items: ListItem[]; label: string }) {
  return <ul className="fh-list" aria-label={label}>{items.map((i, n) => <li className="fh-list__row" key={`${i.title}-${n}-${i.tick?.on}`} data-fh-state={i.tick?.on ? "done" : undefined}>{i.tick && <Checkbox label={i.tick.label} on={i.tick.on} shape="round" showLabel={false} onChange={i.tick.onChange} />}{i.person && <Avatar {...i.person} size="xl" shape="square" quiet />}{i.icon && <Icon size="lg" name={i.icon} tone={i.tone} />}<span className="fh-list__text">{i.href ? <a className="fh-list__title" href={i.href}>{i.title}</a> : <span className="fh-list__title">{i.heading ?? i.title}</span>}{i.sub && <span className="fh-list__sub">{i.sub}</span>}</span>{i.end}</li>)}</ul>;
}
/** Names an icon button, explains a word, or says why a button cannot be pressed yet. Never for something a person must read. */
export function Hint({ id, title, text, press, children }: { id: string; title?: string; text: string; /** The key that does the same. */ press?: string; /** A Button with the same name, or the word itself. */ children: ReactNode }) {
  return <span className="fh-hint">{typeof children === "string" ? <button type="button" className="fh-hint__word" aria-describedby={id}>{children}</button> : children}<span className="fh-hint__words" role="tooltip" id={id}>{title && <b>{title}</b>}{text}{press && <kbd>{press}</kbd>}</span></span>;
}
export type Choice = { value: string; name: string; sub?: string; person?: Who; dot?: Tone; /** In rows, what it costs: "$1,495". */ price?: string };
/** Pick one of a few. rows: one under another with a photo and a second line, for people and agents. */
export function Choices({ label, icon, titled, name, options, value, look, onChange }: { label: string; icon?: IconName; /** Shows the label over rows too, as in a form. */ titled?: boolean; name: string; options: Choice[]; value?: string; look?: "rows"; onChange?: (value: string) => void }) {
  const input = (o: Choice) => <input type="radio" name={name} value={o.value} defaultChecked={o.value === value} onChange={onChange && (() => onChange(o.value))} />;
  return (
    <fieldset className="fh-choice-group"><legend className={look && !titled ? "fh-sr-only" : "fh-choice-group__legend"}>{icon && <Icon name={icon} size="sm" />}{label}</legend>
      {look === "rows" ? <ul className="fh-list" data-fh-look="card">{options.map((o) => <li className="fh-list__row" key={o.value}>{o.person ? <Avatar {...o.person} status={undefined} size="xl" shape="square" quiet /> : null}<span className="fh-list__text"><span className="fh-list__title">{o.name}</span>{o.sub && <span className="fh-list__sub">{o.sub}</span>}</span>{o.price && <span className="fh-list__price">{o.price}</span>}<label className="fh-checkbox fh-list__pick" data-fh-shape="round">{input(o)}<span className="fh-sr-only">{o.name}</span></label></li>)}</ul>
        : <div className="fh-choice-group__items">{options.map((o) => <label className="fh-choice" key={o.value}>{input(o)}<span className="fh-choice__face">{o.dot && <span className="fh-choice__dot" style={v({ "--fh-choice-dot": `var(--fh-color-${o.dot})` })} />}{o.name}</span></label>)}</div>}
    </fieldset>
  );
}
export type RailItem = { name: string; href: string; icon: IconName; current?: boolean };
export function Rail({ home, items, end }: { home: { name: string; href: string; icon: IconName }; items: RailItem[]; end?: RailItem[] }) {
  const row = (i: RailItem) => <li key={i.href}><a className="fh-rail__item" href={i.href} aria-label={i.name} title={i.name} aria-current={i.current ? "page" : undefined}><Icon name={i.icon} size="lg" /></a></li>;
  return <nav className="fh-rail" aria-label="Areas"><a className="fh-rail__brand" href={home.href} aria-label={home.name}><Icon name={home.icon} size="lg" /></a><ul className="fh-rail__list">{items.map(row)}</ul>{end && <ul className="fh-rail__list fh-rail__list--end">{end.map(row)}</ul>}</nav>;
}
export function Tabs({ label, items }: { label: string; items: { name: string; href: string; current?: boolean; count?: number }[] }) {
  return <nav className="fh-tabs" aria-label={label}><ul className="fh-tabs__list">{items.map((i) => <li key={i.href}><a className="fh-tabs__tab" href={i.href} aria-current={i.current ? "page" : undefined}>{i.name}{i.count !== undefined && <Count on={i.current}>{i.count}</Count>}</a></li>)}</ul></nav>;
}
/** How far along one thing is, such as a data set: Drafted, Reviewed, Signed off, Built, Live. */
export function Stages({ label, stages }: { label: string; stages: { name: string; sub?: string; state: "done" | "now" | "next" }[] }) {
  return <ol className="fh-stages" aria-label={label} tabIndex={0}>{stages.map((s) => <li className="fh-stages__stage" key={s.name} data-fh-state={s.state} aria-current={s.state === "now" ? "step" : undefined}><Icon name={s.state === "done" ? "done" : s.state === "now" ? "clock" : "more"} /><strong>{s.name}</strong><span>{s.sub ?? (s.state === "done" ? "Done" : s.state === "now" ? "Now" : "Not yet")}</span></li>)}</ol>;
}
export function Flow({ label, steps }: { label: string; steps: { kind: string; title: string; sub?: string; tone?: "sky" | "violet" | "green" | "amber" }[] }) {
  return <ol className="fh-flow" aria-label={label}>{steps.map((s) => <li className="fh-flow__step" key={s.title} data-fh-tone={s.tone}><p className="fh-flow__kind">{s.kind}</p><p className="fh-flow__title">{s.title}</p>{s.sub && <p className="fh-flow__sub">{s.sub}</p>}</li>)}</ol>;
}
export function SetupSteps({ label, steps }: { label: string; steps: { title: string; sub?: string; state: "done" | "now" | "next"; end?: ReactNode }[] }) {
  return <ol className="fh-setup" aria-label={label}>{steps.map((s, n) => <li className="fh-setup__step" key={s.title} data-fh-state={s.state} aria-current={s.state === "now" ? "step" : undefined}><span className="fh-setup__mark">{s.state === "done" && <Icon name="check" />}<span className="fh-sr-only">{s.state === "done" ? "Done" : s.state === "now" ? "Now" : `Step ${n + 1}`}</span></span><span className="fh-setup__words">{s.title}{s.sub && <small>{s.sub}</small>}</span>{s.end}</li>)}</ol>;
}
export function Gallery({ items, label, look, add, ring }: { items: { src: string; alt: string; href?: string; name?: string; sub?: string; status?: Status }[]; label: string; look?: "carousel" | "stack"; add?: { title: string; sub?: string; href: string }; /** What the stack sits on, so the gap between photos matches it. */ ring?: "card" | "page" }) {
  return (
    <ul className="fh-gallery" aria-label={label} data-fh-look={look} data-fh-on={ring} tabIndex={look === "carousel" ? 0 : undefined} style={ring === "page" ? v({ "--fh-gallery-ring": "var(--fh-color-bg)" }) : undefined}>
      {items.map((i) => {
        const inside = <><img src={i.src} alt={i.name ? "" : i.alt} />{i.name && <span className="fh-gallery__words"><span className="fh-gallery__name">{i.name}</span>{i.sub && <small>{i.sub}</small>}</span>}</>;
        return <li className="fh-gallery__item" key={i.src + i.alt}><a {...(i.href ? { href: i.href } : {})}>{inside}</a>{i.status && <span className="fh-gallery__state" data-fh-presence={i.status} role="img" aria-label={i.status} />}</li>;
      })}
      {add && <li className="fh-gallery__item" data-fh-kind="add"><a href={add.href}><Icon name="plus" size="lg" />{add.title}{add.sub && <small>{add.sub}</small>}</a></li>}
    </ul>
  );
}
export function State({ kind, title, text, action, icon, level, line }: { /** On one line, for a part of a page with nothing in it yet. */ line?: boolean; kind: "empty" | "loading" | "error"; title: string; text?: string; action?: ReactNode; icon?: IconName; /** Set when it stands in for the whole page, so the page still has a title. */ level?: 1 }) {
  const H = level ? "h1" : "p";
  return <div className="fh-state" data-fh-kind={kind} data-fh-look={line ? "line" : undefined} role={kind === "error" ? "alert" : "status"}>{kind === "loading" ? <span className="fh-spinner" aria-hidden="true" /> : <Icon size={line ? "lg" : "xl"} name={icon ?? (kind === "error" ? "warning" : "plus")} tone={kind === "error" ? "red" : undefined} />}<H className="fh-state__title">{title}</H>{text && <p className="fh-state__text">{text}</p>}{action}</div>;
}

const chartTone = (n?: 1 | 2 | 3 | 4 | 5) => (n ? v({ "--fh-chart-tone": `var(--fh-chart-${n})` }) : undefined);
export function BarChart({ bars, label, series, size }: { bars: { name: string; value: number }[]; label: string; series?: 1 | 2 | 3 | 4 | 5; size?: "sm" | "lg" }) {
  const top = Math.max(...bars.map((b) => b.value), 1);
  return <div className="fh-chart" data-fh-size={size} role="img" aria-label={label} style={chartTone(series)}><ul className="fh-chart__bars" aria-hidden="true">{bars.map((b, n) => <li key={n}><i style={v({ "--_v": pct((b.value / top) * 100) })} /><span>{b.name}</span></li>)}</ul></div>;
}
/** The points sit an equal step apart, from the lowest value to the highest. */
export function LineChart({ points, label, series, size, axis }: { points: number[]; label: string; series?: 1 | 2 | 3 | 4 | 5; size?: "sm" | "lg"; axis?: string[] }) {
  const lo = Math.min(...points), span = Math.max(...points) - lo || 1;
  const xy = points.map((p, i) => [(i / Math.max(points.length - 1, 1)) * 100, 88 - ((p - lo) / span) * 78] as const);
  const line = xy.map(([x, y], i) => { if (!i) return `M${x} ${y.toFixed(1)}`; const px = xy[i - 1]![0], py = xy[i - 1]![1], m = (px + x) / 2; return `C${m.toFixed(1)} ${py.toFixed(1)} ${m.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`; }).join("");
  return <div className="fh-chart" data-fh-size={size} role="img" aria-label={label} style={chartTone(series)}><svg className="fh-chart__line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path data-area="" d={`${line}V100H0Z`} /><path d={line} /></svg>{axis && <span className="fh-chart__axis" aria-hidden="true">{axis.map((a) => <span key={a}>{a}</span>)}</span>}</div>;
}
export function Figures({ items }: { items: { value: string; name: string }[] }) {
  return <dl className="fh-chart__figures">{items.map((i) => <div key={i.name}><dt>{i.name}</dt><dd>{i.value}</dd></div>)}</dl>;
}
/** One row per agent, one bar per hour. `open` is the first and last open hour, as 8 and 17. */
export function DayChart({ rows, open }: { rows: { who: Person; tone: Tone; hours: number[]; total: string }[]; open: [number, number] }) {
  const top = Math.max(...rows.flatMap((r) => r.hours), 1);
  return (
    <><ul className="fh-day" aria-label="Conversations by hour">{rows.map((r) => <li className="fh-day__row" key={r.who.name} data-fh-tone={r.tone}><Name title={r.who.name} person={{ photo: r.who.photo }} size="sm" /><span className="fh-day__bars" role="img" aria-label={`${r.who.name}: busiest at ${r.hours.indexOf(Math.max(...r.hours))}:00, ${Math.max(...r.hours)} conversations`}>{r.hours.map((h, i) => <i key={i} style={v({ "--_v": pct((h / top) * 100) })} data-off={h ? undefined : ""} data-open={i >= open[0] && i < open[1] ? "" : undefined} />)}</span><span className="fh-day__total">{r.total}</span></li>)}
      <li className="fh-day__axis" aria-hidden="true"><span><i>12 AM</i><i>6 AM</i><i>Noon</i><i>6 PM</i><i>12 AM</i></span></li></ul>
      <p className="fh-day__key"><span><i data-open="" />While you are open</span><span><i />While you are closed</span></p></>
  );
}
export function WeekChart({ days, label }: { days: { day: string; date: string; today?: boolean; /** Said when the day is empty. */ free?: string; items: { text: string; sub?: string; tone?: Tone }[] }[]; label: string }) {
  return <ol className="fh-week" aria-label={label} style={v({ "--fh-week-days": days.length })}>{days.map((d) => <li className="fh-week__day" key={d.date} aria-current={d.today ? "date" : undefined}><span className="fh-week__date"><span>{d.day}</span><strong>{d.date}</strong></span>{d.items.map((i) => <span className="fh-week__item" key={i.text} data-fh-tone={i.tone}>{i.text}{i.sub && <small>{i.sub}</small>}</span>)}{!d.items.length && <span className="fh-week__free">{d.free ?? "Nothing planned"}</span>}</li>)}</ol>;
}
export function Permissions({ rules, look, label }: { rules: { title: string; sub?: string; icon: IconName; tone?: Tone; end?: ReactNode }[]; look?: "stack"; label: string }) {
  return <ul className="fh-permissions" data-fh-look={look} aria-label={label}>{rules.map((r) => <li className="fh-permissions__rule" key={r.title}><Icon size="lg" name={r.icon} tone={r.tone} /><span className="fh-permissions__words">{r.title}{r.sub && <small>{r.sub}</small>}</span>{r.end}</li>)}</ul>;
}
export type Lane = { way: "in" | "out"; what: string; off?: string };
export type ConnectionRow = { id: string; name: string; sub: string; logo?: string; icon?: IconName; tone?: Tone; state?: string; /** Green unless the system is off or needs someone; null is gray. */ stateTone?: BadgeProps["tone"] | null; source?: { name: string; logo?: string; icon?: IconName }; lanes: Lane[]; action?: ReactNode };
export function Connections({ rows, agents, label, side, chooses }: { rows: ConnectionRow[]; agents: Person[]; label: string; side?: { title: string; text?: string; faces: Person[]; children?: ReactNode }; /** Name of the group when picking a row opens its details below. */ chooses?: { name: string; value: string; onChange?: (id: string) => void } }) {
  return (
    <div className="fh-connections"><ul className="fh-connections__list" aria-label={label}>{rows.map((r) => {
      const from = r.source ?? { name: r.name, logo: r.logo, icon: r.icon };
      const system = from.logo ? <Logo name={from.name} src={from.logo} shape="round" /> : <Icon name={from.icon ?? "file"} />;
      return (
        <li className="fh-connections__row" key={r.id}>
          {chooses && <input type="radio" name={chooses.name} value={r.id} defaultChecked={chooses.value === r.id} aria-label={r.name} onChange={() => chooses.onChange?.(r.id)} />}
          <Name title={r.name} sub={r.sub} logo={r.logo ? { src: r.logo, size: "lg" } : undefined} icon={r.logo ? undefined : r.icon} iconTone={r.tone} badge={r.state && <Badge tone={r.stateTone === null ? undefined : r.stateTone ?? "green"}>{r.state}</Badge>} />
          <div className="fh-connections__lanes">{r.lanes.map((l) => {
            const crew = <AvatarStack people={agents} size="lg" did={l.off ? undefined : l.way === "in" ? "eye" : "pen"} didTone={l.way === "in" ? "green" : "sky"} />;
            return <div className="fh-connections__lane" key={l.way} data-fh-tone={l.way === "in" ? "green" : "sky"} data-fh-state={l.off ? "off" : undefined}>{l.way === "in" ? system : crew}<span className="fh-connections__way" data-quiet={r.lanes.length === 1 ? "" : undefined}>{l.way === "in" ? "Comes in" : "Goes out"}</span><span className="fh-connections__what">{l.what}</span><span className="fh-connections__dots" aria-hidden="true" />{l.off ? <Badge icon="lock">{l.off}</Badge> : <span className="fh-connections__go" aria-hidden="true"><Icon name="arrow" /></span>}{l.way === "in" ? crew : system}</div>;
          })}</div>
          {r.action}
        </li>);
    })}</ul>
    {side && <aside className="fh-connections__side"><div className="fh-connections__faces" data-fh-look={rows.reduce((n, r) => n + r.lanes.length, 0) > 11 ? "column" : undefined}>{side.faces.map((f) => <img key={f.name} src={f.photo} alt={f.name} />)}</div><h3 className="fh-connections__title">{side.title}</h3>{side.children}</aside>}</div>
  );
}
export function SideNote({ children }: { children: ReactNode }) { return <p className="fh-connections__note">{children}</p>; }
export function LogoRow({ label, logos }: { label: string; logos: { name: string; src: string }[] }) {
  return <div className="fh-connections__logos"><span>{label}</span>{logos.map((l) => <Logo key={l.name} name={l.name} src={l.src} size="xs" />)}</div>;
}
export function CoverCard({ title, href, drawing, tone, kind, kindIcon, facts, people, when }: { title: string; href?: string; drawing: DrawingName; tone?: Tone; kind: string; kindIcon?: IconName; facts?: Fact[]; people?: Person[]; when?: Fact }) {
  return <article className="fh-cover"><div className="fh-cover__art"><Drawing name={drawing} tone={tone} label={kind} labelIcon={kindIcon} /></div><div className="fh-cover__body"><h3 className="fh-cover__title">{href ? <a href={href}>{title}</a> : title}</h3>{facts && <DataLine items={facts} />}{(people || when) && <div className="fh-cover__foot">{people && <AvatarStack people={people} shape="square" />}{when && <DataLine items={[when]} />}</div>}</div></article>;
}

/* ---------- sections ---------- */

/** Which look a page wears: "client" for pages a client sees (no label is in capitals); "rascode" for Rascode's own look (soft grays, near black, tones as accents, warm sand in small touches), with theme="light". */
export type View = "client" | "rascode";
/** The frame around every page. `view="client"` is for pages a client sees: no label is in capitals. */
export function AppShell({ rail, bar, children, aside, theme, view }: { rail: ReactNode; bar: ReactNode; children: ReactNode; aside?: ReactNode; theme?: "dark" | "light"; view?: View }) {
  return <div className="fh-app-shell" data-fh-theme={theme} data-fh-view={view}><a className="fh-app-shell__skip" href="#main">Skip to content</a><div className="fh-app-shell__side">{rail}</div><header className="fh-app-shell__bar">{bar}</header><main className="fh-app-shell__main" id="main" tabIndex={-1}>{children}</main>{aside && <div className="fh-app-shell__aside">{aside}</div>}</div>;
}
/** Opens the search that covers all of Helm. */
export function FindButton({ onOpen }: { onOpen: () => void }) { return <button type="button" className="fh-top-bar__find" aria-label="Find anything" onClick={onOpen}><Icon name="search" /><span>Find anything</span></button>; }
/** Opens the talk with the agent who can see this page. */
export function AskButton({ agent, onOpen }: { agent: Person; onOpen: () => void }) { return <button type="button" className="fh-top-bar__ask" aria-label={`Ask ${agent.name}`} onClick={onOpen}><Avatar {...agent} quiet /><span>Ask {agent.name}</span></button>; }
export function TopBar({ trail, end }: { trail: { name: string; href?: string }[]; end?: ReactNode }) {
  return <div className="fh-top-bar"><nav className="fh-top-bar__trail" aria-label="Breadcrumb"><ol>{trail.map((t) => <li key={t.name}>{t.href ? <a href={t.href}>{t.name}</a> : <span aria-current="page">{t.name}</span>}</li>)}</ol></nav>{end && <div className="fh-top-bar__end">{end}</div>}</div>;
}
/** A fact in the head of a detail page. With onPress it opens where a person changes it. */
export type HeadFact = { icon: IconName; tone?: Tone; name: string; value: string; note?: string; late?: boolean; onPress?: () => void; /** A FactDate or FactChoice laid over it, so a press changes it on the spot. */ edit?: ReactNode };
export type PageHeaderProps = {
  title: string; sub?: string; icon?: IconName; photo?: string; badges?: ReactNode; actions?: ReactNode;
  /** A detail page puts all of it in the head, in place of cards: what it is, its facts, how far along, and who has it. */
  about?: ReactNode; facts?: HeadFact[]; progress?: ReactNode;
  /** In place of the plain title: an EditText with the same words. */ heading?: ReactNode;
  /** Who works on it, large, in place of the icon. */ faces?: Who[]; /** Who does it, first on the line of facts: a WhoPicker, with words above and below. */ doer?: { title: string; pick: ReactNode; note?: string };
  /** An agent's own page: a large picture, then who it is, then what it runs on, as three blocks on one gray. `about` is what it does. */
  agent?: { picture: AgentPicture; who: Omit<AvatarProps, "name">; /** Chips, or the box where a person asks it something. */ foot?: ReactNode; runs: { title: string; icon: IconName; tone?: Tone; logo?: string; sub?: Fact[]; facts: AgentFacts } };
};
export function PageHeader({ title, sub, icon, photo, badges, actions, about, facts, progress, heading, faces, doer, agent }: PageHeaderProps) {
  if (agent) return (
    <header className="fh-page-header" data-fh-look="agent">{picture(agent.picture, "fh-page-header__picture")}
      <div className="fh-page-header__block"><div className="fh-page-header__top"><Avatar size="head" shape="square" {...agent.who} name={title} quiet /><div className="fh-page-header__main"><h1 className="fh-page-header__title">{heading ?? title}</h1>{sub && <p className="fh-page-header__sub">{sub}</p>}</div>{badges && <div className="fh-page-header__meta">{badges}</div>}</div>
        {about && <div className="fh-page-header__about">{about}</div>}{agent.foot && <div className="fh-page-header__foot">{agent.foot}</div>}{actions && <div className="fh-page-header__side"><ActionRow>{actions}</ActionRow></div>}</div>
      <div className="fh-page-header__block"><TitleBar title={agent.runs.title} {...(agent.runs.logo ? { logo: { src: agent.runs.logo, size: "sm" as const, look: "mark" as const } } : { icon: agent.runs.icon, tone: agent.runs.tone })} level={2} />{agent.runs.sub && <div className="fh-page-header__home"><DataLine items={agent.runs.sub} /></div>}<Facts items={agent.runs.facts} /></div>
    </header>
  );
  const detail = about !== undefined || facts || progress || faces || doer;
  return (
    <header className="fh-page-header" data-fh-look={detail ? "detail" : undefined}>{faces ? <div className="fh-page-header__faces"><AvatarStack people={faces} size="head" shape="square" /></div> : (icon || photo) && <span className="fh-page-header__icon" aria-hidden="true">{photo ? <img src={photo} alt="" /> : <Icon name={icon!} />}</span>}<div className="fh-page-header__main"><h1 className="fh-page-header__title">{heading ?? title}</h1>{sub && <p className="fh-page-header__sub">{sub}</p>}</div>
      {actions && <div className="fh-page-header__side"><ActionRow>{actions}</ActionRow></div>}{badges && <div className="fh-page-header__meta">{badges}</div>}
      {about && <div className="fh-page-header__about">{about}</div>}
      {(doer || progress || facts) && <div className="fh-page-header__facts">
        {doer && <div className="fh-page-header__people"><small>{doer.title}</small>{doer.pick}<small>{doer.note ?? "\u00a0"}</small></div>}
        {progress && <div className="fh-page-header__progress">{progress}</div>}
        {facts && <ul>{facts.map((f) => { const inside = <><small>{f.name}</small><strong><Icon name={f.icon} tone={f.tone} />{f.value}</strong><em data-fh-late={f.late ? "" : undefined}>{f.note ?? "\u00a0"}</em></>; return <li key={f.name}>{f.onPress ? <button type="button" onClick={f.onPress} aria-label={`Change ${f.name.toLowerCase()}: ${[f.value, f.note].filter(Boolean).join(", ")}`}>{inside}</button> : <span>{inside}{f.edit}</span>}</li>; })}</ul>}
      </div>}
    </header>
  );
}
/** The bands of a page, one under another, with the same gap everywhere. The page layouts use it. */
export function PageStack({ children }: { children: ReactNode }) { return <div className="fh-page-stack">{children}</div>; }
/** One titled part of a page. `framed` puts cards that belong together on one gray. */
export function Band({ title, intro, cols, framed, bar, phone, children }: { title?: ReactNode; intro?: { title: string; text: ReactNode }; cols?: 2 | 3 | 4 | 5 | "wide-side" | /** A person first, as wide as the picture above, then four. */ "agent"; framed?: boolean; bar?: ReactNode; /** On a phone the cards lie side by side and a thumb moves them. */ phone?: "swipe"; children: ReactNode }) {
  const items = <div className="fh-band__items" data-fh-cols={cols} data-fh-phone={phone} {...(phone ? { role: "group", "aria-label": "Key figures", tabIndex: 0 } : {})}>{children}</div>;
  return <section className="fh-band">{intro && <div className="fh-band__intro"><h2>{intro.title}</h2><p>{intro.text}</p></div>}{title}{framed ? <div className="fh-band__frame">{bar && <div className="fh-band__bar">{bar}</div>}{items}</div> : items}</section>;
}
export function BandLead({ title, text, picture, actions }: { title: string; text: ReactNode; picture?: ReactNode; actions?: ReactNode }) {
  return <div className="fh-band__lead">{picture}<h2>{title}</h2><p>{text}</p>{actions && <ActionRow>{actions}</ActionRow>}</div>;
}
/** Sits on top of a page while a person changes it. */
export function EditBanner({ name, changes, onSave, onCancel }: { name: string; changes: number; onSave: () => void; onCancel: () => void }) {
  return <div className="fh-edit-banner" role="region" aria-label={`Editing ${name}`}><p className="fh-edit-banner__text"><span className="fh-edit-banner__mode">Editing</span><span>{changes ? <><strong>{changes === 1 ? "1 change" : `${changes} changes`}</strong> to {name}. Nobody sees {changes === 1 ? "it" : "them"} until you save.</> : `No changes to ${name} yet.`}</span></p><div className="fh-edit-banner__actions"><Button look="soft" size="sm" onPress={onCancel}>Cancel</Button><Button size="sm" end="done" disabled={!changes} onPress={onSave}>Save</Button></div></div>;
}

/* ---------- the parts of a full-height tool ---------- */

/** The parts of what is being made, in order. */
export function Outline({ items }: { items: { name: string; icon: IconName; href: string; current?: boolean; onPick?: () => void }[] }) {
  return <nav className="fh-part-tray" aria-label="Outline"><p className="fh-part-tray__title">Outline <span>{items.length}</span></p><ul className="fh-part-tray__outline">{items.map((i) => <li key={i.href}><a className="fh-part-tray__link" href={i.href} aria-current={i.current ? "true" : undefined} onClick={i.onPick}><Icon name={i.icon} />{i.name}</a></li>)}</ul></nav>;
}
/** What can be added. */
export function PartTray({ title = "Add a part", parts, onAdd }: { title?: string; parts: { name: string; icon: IconName; tone?: Tone }[]; onAdd: (name: string) => void }) {
  return <div className="fh-part-tray" role="group" aria-label={title}><p className="fh-part-tray__title">{title}</p><div className="fh-part-tray__parts">{parts.map((p) => <button type="button" className="fh-part-tray__part" key={p.name} aria-label={`Add ${p.name}`} onClick={() => onAdd(p.name)}><Icon size="lg" name={p.icon} tone={p.tone} />{p.name}</button>)}</div></div>;
}
export type PaperPart = { id: string; kind: "Opening" | "Words" | "Quote"; title?: string; text: string } | { id: string; kind: "Chart"; title?: string; chart: ReactNode };
/** What is being written, as it will read. The picked part has a ring and says what it is. */
export function Paper({ parts, picked }: { parts: PaperPart[]; picked?: string }) {
  return <article className="fh-paper">{parts.map((p) => { const H = p.kind === "Opening" ? "h1" : "h2"; return <section className="fh-paper__part" id={p.id} key={p.id} data-fh-state={p.id === picked ? "picked" : undefined} aria-label={p.id === picked ? `Picked: ${p.kind}` : undefined}>{p.id === picked && <span className="fh-paper__tag">{p.kind}</span>}{p.title && <H>{p.title}</H>}{p.kind === "Chart" ? <div className="fh-paper__chart">{p.chart}</div> : p.kind === "Quote" ? <blockquote>{p.text}</blockquote> : <p>{p.text}</p>}</section>; })}</article>;
}
