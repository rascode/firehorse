"use client";
// Elements with one job each: a name drawn as art, large line drawings, stars, a voice wave, a seal, a signature, a plate, the menu mark, codes to scan, and the small fields and lines.
import { useId, useState, type ReactNode } from "react";
import { Icon, type IconName, type Tone } from "./index";
import { icons } from "./icons";
import { dataDrawings, etchings, type DataDrawingName, type EtchingName } from "./etchings";

export type { DataDrawingName, EtchingName };
/** The twelve solid colors of a card. */
export type Fill = Tone | "blue" | "indigo" | "teal" | "magenta" | "rust" | "ink";
type Vars = React.CSSProperties;
const v = (vars: Record<string, string | number>) => vars as Vars;

/** `art` and `mark` are svg text that draws in currentColor. Keep them with the page: this library is public. */
export type WordmarkProps = { label: string; art: string; mark?: string; /** line: as tall as the words it stands among. */ size?: "line" | "sm" | "lg" | "xl" | "fill"; /** The color of the words, or gold. */ tone?: "amber"; href?: string };
export function Wordmark({ label, art, mark, size, tone, href }: WordmarkProps) {
  const inside = <>{mark && <span className="fh-wordmark__mark" aria-hidden="true" dangerouslySetInnerHTML={{ __html: mark }} />}<span className="fh-wordmark__art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} /></>;
  return href ? <a className="fh-wordmark" data-fh-size={size} data-fh-tone={tone} href={href} aria-label={label}>{inside}</a> : <span className="fh-wordmark" data-fh-size={size} data-fh-tone={tone} role="img" aria-label={label}>{inside}</span>;
}
const hatch = (gap: number) => Array.from({ length: Math.ceil(900 / gap) }, (_, n) => `M-200 ${-300 + n * gap}H500`).join("");
export type AnyEtching = EtchingName | DataDrawingName;
export function Etching({ name, size }: { name: AnyEtching; size?: "sm" }) {
  const id = useId().replace(/[^\w-]/g, "");
  if (name in dataDrawings) { const [lines, outline] = dataDrawings[name as DataDrawingName]; return <svg className="fh-etching" data-fh-kind="data" data-fh-size={size} viewBox="0 0 240 150" aria-hidden="true"><path d={lines} /><path d={outline} /></svg>; }
  return <svg className="fh-etching" data-fh-size={size} viewBox="0 0 300 260" aria-hidden="true" dangerouslySetInnerHTML={{ __html: etchings[name as EtchingName].replaceAll("ETCH", `e${id}`).replace(/HATCH(\d+);/g, (_, g) => hatch(+g)) }} />;
}

const starPath = "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9-4.3-4.1 5.9-.8z";
export function Rating({ value, showValue, size }: { value: number; showValue?: boolean; size?: "lg" }) {
  return <span className="fh-rating" data-fh-size={size} role="img" aria-label={`${value} out of 5 stars`}><span className="fh-rating__stars" aria-hidden="true">{[0, 1, 2, 3, 4].map((n) => <span className="fh-rating__star" key={n} style={v({ "--_on": `${Math.max(0, Math.min(1, value - n)) * 100}%` })}><svg viewBox="0 0 24 24"><path d={starPath} /></svg><svg viewBox="0 0 24 24"><path d={starPath} /></svg></span>)}</span>{showValue && <span aria-hidden="true">{value} of 5</span>}</span>;
}
const tones: Tone[] = ["sky", "violet", "pink", "amber", "green"];
/** Bars that stand for a voice. `live` while someone speaks. */
export function VoiceWave({ live, label, bars = 44, size, tone }: { live?: boolean; label?: string; bars?: number; size?: "sm"; /** One color in place of five. */ tone?: Tone }) {
  const tall = (n: number) => Math.round(12 + 88 * Math.abs(Math.sin(n * 0.37) * Math.sin(n * 1.9 + 1)) * Math.sin((Math.PI * (n + 0.5)) / bars));
  return <span className="fh-voice-wave" data-fh-live={live ? "" : undefined} data-fh-size={size} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>{Array.from({ length: bars }, (_, n) => <i key={n} data-fh-tone={tone ?? tones[Math.floor((n / bars) * tones.length)]} style={v({ "--_v": `${tall(n)}%`, "--_d": `${-((n * 137) % 900)}ms` })} />)}</span>;
}
/** `words` run around the edge; part them with • */
export function Seal({ words, state = "done", tone = "green", icon = "check", size, picture }: { words: string; state?: "done" | "waiting"; tone?: Tone; icon?: IconName; size?: "xs" | "sm" | "lg"; /** A picture of a seal in metal, kept with the page. */ picture?: string }) {
  const id = useId(), wavy = Array.from({ length: 145 }, (_, n) => { const a = (n / 144) * 2 * Math.PI, r = 113 + 3.5 * Math.cos(a * 24); return `${n ? "L" : "M"}${(120 + r * Math.cos(a)).toFixed(1)} ${(120 + r * Math.sin(a)).toFixed(1)}`; }).join("") + "Z";
  const name = words.replace(/\s*•\s*/g, ", ").replace(/, $/, "");
  if (picture) return <span className="fh-seal" data-fh-size={size}><img src={picture} alt={name} /></span>;
  return (
    <span className="fh-seal" data-fh-state={state} data-fh-tone={tone} data-fh-size={size} role="img" aria-label={name}>
      <svg viewBox="0 0 240 240" aria-hidden="true">
        {size !== "xs" && <><path d={wavy} strokeDasharray={state === "waiting" ? "3 4" : undefined} strokeWidth={1.4} /><circle cx="120" cy="120" r="106" /><circle cx="120" cy="120" r="82" /><g opacity=".7" strokeWidth=".6">{Array.from({ length: 20 }, (_, n) => <ellipse key={n} cx="120" cy="120" rx="80" ry="30" transform={`rotate(${n * 9} 120 120)`} />)}</g><path id={id} d="M120 120m-90 0a90 90 0 1 1 180 0a90 90 0 1 1 -180 0" stroke="none" /><text className="fh-seal__words" textLength="552" lengthAdjust="spacing"><textPath href={`#${id}`}>{words}</textPath></text></>}
        <circle className="fh-seal__core" cx="120" cy="120" r={size === "xs" ? 110 : 33} /><g className="fh-seal__sign" transform={size === "xs" ? "translate(36 36) scale(7)" : "translate(96 96) scale(2)"}><path d={icons[icon]} /></g>
      </svg>
    </span>
  );
}

/** With no picture the line is empty and says "Sign here". `ink` white turns dark on a light page. */
export function Signature({ name, picture, note, ink = "white" }: { name: string; picture?: string; note?: string; ink?: "white" | "color" }) {
  return <figure className="fh-signature"><div className="fh-signature__line">{picture ? <img src={picture} alt={`Signed by ${name}`} data-fh-ink={ink} /> : "Sign here"}</div><figcaption className="fh-signature__name">{name}{note && `, ${note}`}</figcaption></figure>;
}
/** line: both on one line, for the corner of a certificate. */
export function Plate({ top, children, look }: { top?: string; children: string; look?: "line" }) { return <span className="fh-plate" data-fh-look={look}>{top && <span className="fh-plate__top">{top}</span>}<span className="fh-plate__word">{children}</span></span>; }
export function MenuMark({ open, onPress, controls }: { open: boolean; onPress: () => void; controls?: string }) {
  return <button className="fh-menu-mark" type="button" aria-expanded={open} aria-controls={controls} aria-label={open ? "Close the menu" : "Open the menu"} onClick={onPress}><svg viewBox="0 0 28 16" aria-hidden="true"><line x1="2" y1="2" x2="26" y2="2" /><line x1="8" y1="8" x2="26" y2="8" /><line x1="2" y1="14" x2={open ? 26 : 18} y2="14" /></svg></button>;
}

const c39 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%*", c39bits = [52, 289, 97, 352, 49, 304, 112, 37, 292, 100, 265, 73, 328, 25, 280, 88, 13, 268, 76, 28, 259, 67, 322, 19, 274, 82, 7, 262, 70, 22, 385, 193, 448, 145, 400, 208, 133, 388, 196, 168, 162, 138, 42, 148];
/** Real Code 39 bars for capital letters, numbers and - . $ / + % */
export function BarCode({ value, label, look, size }: { value: string; label?: string; /** Only the bars, on a ticket. */ look?: "bare"; size?: "lg" }) {
  let x = 0, d = "";
  for (const ch of `*${value.toUpperCase()}*`) { const bits = c39bits[c39.indexOf(ch)]; if (bits === undefined) continue; for (let n = 0; n < 9; n++) { const w = (bits >> (8 - n)) & 1 ? 3 : 1; if (n % 2 === 0) d += `M${x} 0h${w}v40h-${w}z`; x += w; } x += 1; }
  return <span className="fh-bar-code" data-fh-look={look} data-fh-size={size} role="img" aria-label={label ?? `Bar code, ${value}`}><svg viewBox={`0 0 ${x - 1} 40`} preserveAspectRatio="none" aria-hidden="true"><path d={d} /></svg>{look !== "bare" && <span aria-hidden="true">{value}</span>}</span>;
}
/** `path` holds the dark squares on a grid of `size` units. */
export function SquareCode({ path, size, label }: { path: string; size: number; label: string }) { return <span className="fh-bar-code" data-fh-shape="square" role="img" aria-label={label}><svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true"><path d={path} /></svg></span>; }

/* ---------- the small fields and lines ---------- */

/** A slider. What it is set to stands beside the name, so it is never only a position. */
export function Range({ label, id, min = 0, max = 100, step, value, unit = "", ends, onChange }: { label: string; id: string; min?: number; max?: number; step?: number; value: number; /** After the number, such as "%" or " minutes". */ unit?: string; /** Words under the two ends. */ ends?: [string, string]; onChange?: (value: number) => void }) {
  const [now, setNow] = useState(value);
  return <div className="fh-field"><label className="fh-field__label" htmlFor={id}>{label}</label><output className="fh-field__note" htmlFor={id} id={`${id}-note`}>{now}{unit}{ends && `, from ${ends[0].toLowerCase()} to ${ends[1].toLowerCase()}`}</output><input className="fh-range" type="range" id={id} name={id} min={min} max={max} step={step} defaultValue={value} aria-describedby={`${id}-note`} onChange={(e) => { setNow(+e.target.value); onChange?.(+e.target.value); }} /></div>;
}
type Small = { label: string; id: string; note?: string; value?: string; onChange?: (value: string) => void };
function SmallInput({ label, id, note, value, onChange, kind, ...rest }: Small & { kind: "number" | "time" | "duration" } & Omit<React.InputHTMLAttributes<HTMLInputElement>, keyof Small>) {
  return <div className="fh-field"><label className="fh-field__label" htmlFor={id}>{label}</label>{note && <span className="fh-field__note" id={`${id}-note`}>{note}</span>}<input {...rest} className={`fh-input fh-input--${kind}`} id={id} name={id} defaultValue={value} aria-describedby={note && `${id}-note`} onChange={onChange && ((e) => onChange(e.target.value))} /></div>;
}
export function NumberInput({ min, max, step, ...p }: Small & { min?: number; max?: number; step?: number }) { return <SmallInput {...p} kind="number" type="number" inputMode="decimal" min={min} max={max} step={step} />; }
export function TimeInput(p: Small) { return <SmallInput {...p} kind="time" type="time" />; }
export function DurationInput(p: Small) { return <SmallInput {...p} note={p.note ?? "Such as 1h 30m"} kind="duration" type="text" pattern="(\d+h)?\s?(\d+m)?" placeholder="1h 30m" />; }
export function Divider() { return <hr className="fh-divider" />; }
/** One or two words right above a title. */
export function Eyebrow({ children }: { children: string }) { return <p className="fh-eyebrow">{children}</p>; }
/** Something extra that opens. Never hide what a person must read to finish. */
export function Details({ label, children, open }: { label: string; children: ReactNode; open?: boolean }) { return <details className="fh-details" open={open}><summary>{label}</summary><div className="fh-details__body">{children}</div></details>; }
export function Alert({ title, children, tone, look, onClose }: { title?: string; children: ReactNode; tone?: Exclude<Tone, "violet" | "pink">; look?: "note"; onClose?: () => void }) {
  return <div className="fh-alert" data-fh-tone={tone} data-fh-look={look} role={tone === "red" || tone === "amber" ? "alert" : "status"}>{title && look !== "note" && <p className="fh-alert__title">{title}</p>}<p>{title && look === "note" && <><b className="fh-alert__title">{title}</b> </>}{children}</p>{onClose && <button className="fh-alert__close" type="button" aria-label="Dismiss" onClick={onClose} />}</div>;
}
