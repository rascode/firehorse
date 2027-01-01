"use client";
// Keys, and who may do what. A key is never shown, only covered with dots, until the person who made it asks for it once.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Avatar, AvatarStack, Button, Icon, Logo, SearchBox, SegmentedControl, type IconName, type Tone, type Who } from "./index";

/** One line for each kind of access: "can read Goals and Workouts". */
export type May = { can: "read" | "manage"; what: string[] };
export const inWords = (names: string[]) => (names.length > 3 ? `${names.slice(0, 2).join(", ")} and ${names.length - 2} more` : names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0] ?? "");
export function MayLines({ items, none = "Nothing yet" }: { items: May[]; none?: string }) {
  if (!items.some((i) => i.what.length)) return <span className="fh-may" data-fh-none="">{none}</span>;
  return <span className="fh-may">{items.filter((i) => i.what.length).map((i) => <span key={i.can} title={i.what.length > 3 ? i.what.join(", ") : undefined}><Icon name={i.can === "read" ? "eye" : "pen"} size="sm" tone={i.can === "read" ? "sky" : "amber"} />can {i.can} <b>{inWords(i.what)}</b></span>)}</span>;
}
/** What a role can do: its verbs as chips in the middle of a sentence. In the text, [read], [write], [mutate] and [manage] become chips. */
const VERB = { manage: ["key", "violet"], read: ["eye", "sky"], write: ["plus", "green"], mutate: ["pen", "amber"] } as const;
export function CanDo({ text }: { text: string }) {
  return <span className="fh-can">{text.split(/(\[\w+\])/).filter((t) => t.trim()).map((t, n) => { const verb = t.slice(1, -1) as keyof typeof VERB; return t[0] === "[" && VERB[verb] ? <span className="fh-can__verb" key={n} data-fh-tone={VERB[verb][1]}><Icon name={VERB[verb][0]} size="sm" />{verb}</span> : <span key={n} data-fh-near={/^\s*[,.;]/.test(t) ? "" : undefined}>{t.trim()}</span>; })}</span>;
}
/** One plain sentence that sums up a panel. The words between two stars stand out: "**Reginald** can read **Goals**. Nothing else." */
export function PlainSay({ text, action }: { text: string; action?: ReactNode }) {
  return <p className="fh-say">{text.split("**").map((t, n) => (n % 2 ? <b key={n}>{t}</b> : t))}{action && <> {action}</>}</p>;
}
export type Area = { key: string; name: string; icon: IconName; tone?: Tone; may: "no" | "read" | "manage" };
/** One line for each area, one choice for each line. */
export function GrantPicker({ label, areas, onChange }: { label: string; areas: Area[]; onChange?: (key: string, may: Area["may"]) => void }) {
  const id = useId();
  return <ul className="fh-grants" aria-label={label}>{areas.map((a) => <li key={a.key} data-fh-tone={a.tone}><Icon name={a.icon} /><span className="fh-grants__name">{a.name}</span><SegmentedControl label={a.name} name={`${id}-${a.key}`} value={a.may} onChange={(v) => onChange?.(a.key, v as Area["may"])} options={[{ value: "no", name: "No" }, { value: "read", name: "Can read" }, { value: "manage", name: "Can manage" }]} /></li>)}</ul>;
}

/** A key that was just made. Dots until Show is pressed; the page forgets it when the panel closes. */
export function CoveredKey({ label, start, secret }: { label: string; /** The part every key begins with, such as "rascode_". */ start: string; secret: string }) {
  const [on, setOn] = useState(false);
  return <div className="fh-key"><span className="fh-key__label">{label}</span><div className="fh-key__line"><code>{on ? secret : <>{start}<i aria-hidden="true">{"•".repeat(12)}</i><span className="fh-sr-only">, the rest is covered</span></>}</code><Button look="soft" icon="eye" onPress={() => setOn(!on)}>{on ? "Hide" : "Show"}</Button></div></div>;
}
/** The name of a key, each part in its own color with what the part is under it. */
export function KeyName({ label, parts }: { label: string; parts: { text: string; is: string; tone?: Tone }[] }) {
  return <div className="fh-key"><span className="fh-key__label">{label}</span><dl className="fh-key__name">{parts.map((p, n) => <div key={n} data-fh-tone={p.tone}><dt>{p.is}</dt><dd>{p.text}{n < parts.length - 1 && <i>{n ? "_" : "__"}</i>}</dd></div>)}</dl></div>;
}
/** One large field at the top of a panel: what it is for, or a key to paste. secret: what is typed stays covered. */
export function PanelField({ label, id, value, hint, secret, onChange }: { label: string; id: string; value?: string; hint?: string; secret?: boolean; onChange?: (value: string) => void }) {
  return <div className="fh-key"><label className="fh-key__label" htmlFor={id}>{label}</label><div className="fh-key__line"><input className="fh-key__input" id={id} name={id} type={secret ? "password" : "text"} autoComplete={secret ? "new-password" : "off"} spellCheck={false} defaultValue={value} placeholder={hint} onChange={(e) => onChange?.(e.target.value)} />{secret && <Icon name="lock" />}</div></div>;
}

export type PickOption = { value: string; name: string; sub?: string; /** Options with the same words stand together under them. */ group?: string; who?: Who; icon?: IconName; tone?: Tone; mark?: string };
export type PickRow = {
  id: string; icon: IconName; tone?: Tone; name: string; value: string; /** A quieter word, such as "in 3 months". */ sub?: string; late?: boolean; who?: Who[]; code?: boolean;
  /** Opens a list. */ options?: PickOption[]; picked?: string[]; /** A press adds or takes away, and the list stays open. */ many?: boolean; /** Such as "Find an app". */ find?: string;
  /** Opens a month instead, as 2027-03-31, with a few quick picks. */ day?: { value: string; quick: { name: string; value: string }[]; none?: string };
  /** At the foot of what opens. */ note?: string; onPick?: (value: string) => void;
};
/** The settings of a panel, one under another. A row that can change opens its list or its month right under itself. */
export function PickRows({ label, rows }: { label: string; rows: PickRow[] }) {
  const [open, setOpen] = useState<string | null>(null), root = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!open) return;
    root.current?.querySelector(".fh-pick__box")?.scrollIntoView({ block: "nearest" });
    const away = (e: MouseEvent) => { if (!(e.target as Element).closest?.(".fh-pick__box, .fh-pick__button")) setOpen(null); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(null); root.current?.querySelector<HTMLElement>(`[data-fh-row="${open}"]`)?.focus(); } };
    document.addEventListener("click", away); document.addEventListener("keydown", key, true);
    return () => { document.removeEventListener("click", away); document.removeEventListener("keydown", key, true); };
  }, [open]);
  const back = (id: string) => { setOpen(null); root.current?.querySelector<HTMLElement>(`[data-fh-row="${id}"]`)?.focus(); };
  return (
    <ul className="fh-pick" aria-label={label} ref={root}>{rows.map((r) => {
      const is = open === r.id, opens = !!(r.options || r.day) && !!r.onPick;
      const words = <><Icon name={r.icon} tone={r.tone} /><span className="fh-pick__name">{r.name}</span><span className="fh-pick__value">{r.who && (r.who.length > 1 ? <AvatarStack people={r.who} size="lg" shape="square" label="" /> : r.who[0] && <Avatar {...r.who[0]} status={undefined} size="lg" shape="square" quiet />)}{r.code ? <code>{r.value}</code> : <strong>{r.value}</strong>}{r.sub && <small data-fh-late={r.late ? "" : undefined}>{r.sub}</small>}</span></>;
      return <li key={r.id} data-fh-open={is ? "" : undefined}>{opens ? <button className="fh-pick__button" type="button" data-fh-row={r.id} aria-expanded={is} onClick={() => setOpen(is ? null : r.id)}>{words}<Icon name={is ? "down" : "right"} size="sm" /></button> : <div className="fh-pick__button">{words}</div>}
        {is && <div className="fh-pick__box" role="group" aria-label={r.name}>{r.day ? <MonthPick {...r.day} note={r.note} onPick={(v) => { r.onPick!(v); back(r.id); }} /> : <PickList row={r} onPick={(v) => { r.onPick!(v); if (!r.many) back(r.id); }} onDone={() => back(r.id)} />}</div>}</li>;
    })}</ul>
  );
}
function PickList({ row, onPick, onDone }: { row: PickRow; onPick: (value: string) => void; onDone: () => void }) {
  const [words, setWords] = useState("");
  const find = words.trim().toLowerCase(), shown = row.options!.filter((o) => `${o.name} ${o.sub ?? ""}`.toLowerCase().includes(find)), groups = [...new Set(shown.map((o) => o.group ?? ""))];
  return <>{row.find && <SearchBox label={row.find} value={words} onChange={setWords} />}
    <div className="fh-pick__list">{groups.map((g) => <div key={g}>{g && <p className="fh-pick__group">{g}</p>}{shown.filter((o) => (o.group ?? "") === g).map((o) => { const on = row.picked?.includes(o.value); return <button className="fh-pick__option" type="button" key={o.value} aria-pressed={!!on} onClick={() => onPick(o.value)}>{o.who ? <Avatar {...o.who} status={undefined} size="xl" shape="square" quiet /> : o.mark ? <Logo name={o.name} src={o.mark} size="sm" look="mark" quiet /> : o.icon && <Icon name={o.icon} tone={o.tone} />}<span className="fh-pick__words">{o.name}{o.sub && <small>{o.sub}</small>}</span>{on && <Icon name="check" />}</button>; })}</div>)}{!shown.length && <p className="fh-pick__group">Nothing called “{words.trim()}”</p>}</div>
    {(row.note || row.many) && <div className="fh-pick__foot"><span>{row.note ?? `${row.picked?.length ?? 0} picked`}</span>{row.many && <Button look="soft" icon="check" onPress={onDone}>Done</Button>}</div>}</>;
}
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const noon = (day: string) => new Date(`${day}T12:00:00`);
function MonthPick({ value, quick, none, note, onPick }: NonNullable<PickRow["day"]> & { note?: string; onPick: (value: string) => void }) {
  const [at, setAt] = useState(() => { const d = value ? noon(value) : new Date(); return new Date(d.getFullYear(), d.getMonth(), 1, 12); });
  const today = iso(new Date()), first = new Date(at.getFullYear(), at.getMonth(), 1 - at.getDay(), 12), turn = (by: number) => setAt(new Date(at.getFullYear(), at.getMonth() + by, 1, 12));
  const weeks = Math.ceil((at.getDay() + new Date(at.getFullYear(), at.getMonth() + 1, 0).getDate()) / 7);
  return <div><div className="fh-pick__quick">{quick.map((q) => <Button key={q.name} look={q.value === value ? undefined : "soft"} onPress={() => onPick(q.value)}>{q.name}</Button>)}</div>
    <div className="fh-pick__turn"><Button look="ghost" size="sm" icon="left" label="The month before" onPress={() => turn(-1)} /><strong aria-live="polite">{at.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</strong><Button look="ghost" size="sm" icon="right" label="The month after" onPress={() => turn(1)} /></div>
    <div className="fh-pick__days">{["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => <span key={d} aria-hidden="true">{d}</span>)}{Array.from({ length: weeks * 7 }, (_, n) => { const d = new Date(first.getFullYear(), first.getMonth(), first.getDate() + n, 12), day = iso(d); return <button key={day} type="button" data-fh-out={d.getMonth() === at.getMonth() ? undefined : ""} aria-pressed={day === value} disabled={day <= today} aria-label={d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} onClick={() => onPick(day)}>{d.getDate()}</button>; })}</div>
    {(note || none) && <div className="fh-pick__foot"><span>{note}</span>{none && <Button look="soft" icon="close" onPress={() => onPick("")}>{none}</Button>}</div>}</div>;
}
