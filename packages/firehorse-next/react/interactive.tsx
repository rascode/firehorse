"use client";
// The pieces that keep something in mind between presses: the chat, a question and the profile picker.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ActionRow, Avatar, AvatarStack, Button, Chip, Drawing, Facts, Icon, SearchBox, type DrawingName, type Fact, type IconName, type Person, type Tone, type Who } from "./index";

export type Turn = { from: "me" | "them"; text: string; time?: string };
export type ChatProps = {
  /** Always first, in front. Its status is the dot on every photo of the agent. */ agent: Person; me: Person; turns: Turn[]; look?: "window" | "inline" | "docked";
  /** The large words of the opening, under the agent's large photo. Shown until the first turn. */ hello?: string; /** One line under the hello. */ sub?: string;
  /** What the agent is, under the name: "AI agent". */ role?: string; /** The dot in words: "online", "away". */ presence?: string; /** Shown at the right of the head. The page gives it, so server and browser write the same. */ now?: Date | { title: string; sub: string };
  asks?: { text: string; icon?: IconName; tone?: Tone }[]; open?: boolean; /** Three dots while the agent writes. */ writing?: boolean; /** A Notice or a card at the end of the talk. */ after?: ReactNode; /** One small line under the box. */ note?: string;
  /** Turns the message box off, for an agent who is away. */ off?: boolean;
  onSend: (text: string) => void; onVoice?: () => void; /** Puts the three-line mark in the head, which closes the window. */ onClose?: () => void;
};
const FoldMark = () => <svg viewBox="0 0 34 16" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden="true"><path d="M2 2h30M12 8h20M22 14h10" /></svg>;
/** window: the full chat. inline: one line inside a card that opens in place. docked: the message box at the end of a page; sending from it opens the talk. */
export function Chat({ agent, me, turns, look = "window", hello, sub, role, presence, now, asks, open: startsOpen, writing, after, note, off, onSend, onVoice, onClose }: ChatProps) {
  const [open, setOpen] = useState(look === "window" || !!startsOpen);
  const [text, setText] = useState("");
  const log = useRef<HTMLUListElement>(null);
  const box = useId();
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [turns.length, open, writing, after]);
  const send = (words = text) => { if (off || !words.trim()) return; onSend(words.trim()); setText(""); if (look !== "docked") setOpen(true); };
  return (
    <section className="fh-chat" data-fh-look={look} aria-label={`Talk with ${agent.name}`}>
      {open && <div className="fh-chat__head">
        <Avatar {...agent} size="xl" shape="square" quiet />
        <div className="fh-chat__who"><strong>{look === "window" ? agent.name : `Talk with ${agent.name}`}</strong>{(role || presence) && <p>{role && <b>{role}</b>} {presence}</p>}</div>
        {now && <p className="fh-chat__now"><b>{now instanceof Date ? now.toLocaleDateString("en-US", { weekday: "long" }) : now.title}</b><span>{now instanceof Date ? now.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : now.sub}</span></p>}
        {look === "window" && onClose && <button type="button" className="fh-chat__fold" aria-label={`Close the talk with ${agent.name}`} onClick={onClose}><FoldMark /></button>}
        {look === "inline" && <Button look="ghost" size="sm" icon="close" label="Fold the talk" onPress={() => setOpen(false)} />}
      </div>}
      {open && <ul className="fh-chat__log" ref={log} aria-live="polite" tabIndex={0} aria-label="Messages">
        {hello && !turns.length && <li className="fh-chat__opening">{look === "window" && <Avatar {...agent} size="4xl" shape="square" quiet />}<p className="fh-chat__hello">{hello}</p>{sub && <p className="fh-chat__sub">{sub}</p>}</li>}
        {turns.map((t, n) => { const who = t.from === "me" ? me : agent; const face = (t.from === "them" || who.photo) && <Avatar {...who} size="lg" shape="square" />; return <li className="fh-chat__turn" data-from={t.from} key={n}>{t.from === "them" && face}<p className="fh-chat__line">{t.text}</p>{t.from === "me" && face}{t.time && <time>{t.time}</time>}</li>; })}
        {writing && <li className="fh-chat__turn" data-from="them"><Avatar {...agent} size="lg" shape="square" quiet /><p className="fh-chat__writing" role="img" aria-label={`${agent.name} is writing`}><i /><i /><i /></p></li>}
        {after && <li>{after}</li>}
      </ul>}
      {(open || look === "docked") && asks && <div className="fh-chat__asks">{asks.map((a) => <Chip key={a.text} icon={a.icon} tone={a.tone} onPress={() => send(a.text)}>{a.text}</Chip>)}</div>}
      <div className="fh-chat__box">
        {look === "inline" && !open && <button type="button" className="fh-chat__me" aria-label={`Open the talk with ${agent.name}`} onClick={() => setOpen(true)}><Avatar {...agent} size="lg" quiet /></button>}
        <textarea id={box} rows={1} aria-label={`Message ${agent.name}`} placeholder={off ? `${agent.name} is away right now` : `Ask ${agent.name} anything`} disabled={off} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
        {onVoice && <Button look="ghost" size="sm" icon="microphone" label={`Talk to ${agent.name} out loud`} onPress={onVoice} />}
        <Button icon="up" size={look === "window" ? undefined : "sm"} label="Send" disabled={off} onPress={() => send()} />
      </div>
      {note && <p className="fh-chat__note">{note}</p>}
    </section>
  );
}
/** The chat at rest: the agent's photo with its dot, the name and one line. Opens the window; stays in the corner under it. */
export function ChatDock({ agent, words, sub, open, onPress }: { agent: Person; words: string; sub?: string; open?: boolean; onPress: () => void }) {
  return <button type="button" className="fh-chat-dock" aria-expanded={!!open} aria-label={`${open ? "Close" : "Open"} the talk with ${agent.name}`} onClick={onPress}><Avatar {...agent} size="3xl" quiet /><span><b>{words}</b>{sub && <small>{sub}</small>}</span></button>;
}

export type Choice = { value: string; title: string; sub?: string; recommended?: boolean };
/** One press picks. "Other" is always the last choice and opens a box to write in; the piece adds it, so no page can leave it out. */
export function QuestionCard({ asks, answers, question, choices, onAnswer }: { asks: Person; answers: Person; question: string; choices: Choice[]; onAnswer: (value: string, words?: string) => void }) {
  const name = useId();
  const [picked, setPicked] = useState<string>();
  const [words, setWords] = useState("");
  const [sent, setSent] = useState(false);
  const first = choices.find((c) => c.recommended)?.value; // at most one is recommended
  return (
    <fieldset className="fh-question" data-fh-state={(picked && picked !== "other") || sent ? "answered" : undefined}>
      <legend className="fh-sr-only">{question}</legend>
      <div className="fh-question__who"><Avatar {...asks} status={undefined} shape="square" size="lg" /><Icon name="swap" /><Avatar {...answers} status={undefined} shape="square" size="lg" /></div>
      <p className="fh-question__ask" aria-hidden="true">{question}</p>
      <ul className="fh-question__choices">
        {[...choices, { value: "other", title: "Other", sub: "Write your own answer" } as Choice].map((c) => <li key={c.value}><label className="fh-question__choice"><input type="radio" name={name} value={c.value} checked={picked === c.value} onChange={() => { setPicked(c.value); setSent(false); if (c.value !== "other") onAnswer(c.value); }} /><span className="fh-question__words">{c.title}{c.sub && <small>{c.sub}</small>}</span>{c.value === first && <Recommended />}</label></li>)}
      </ul>
      <div className="fh-question__other"><div className="fh-chat__box"><textarea rows={1} aria-label="Your answer" placeholder="Write your answer" value={words} onChange={(e) => { setWords(e.target.value); setSent(false); }} /><Button icon="up" size="sm" label="Send" onPress={() => { if (words.trim()) { onAnswer("other", words.trim()); setSent(true); } }} /></div></div>
    </fieldset>
  );
}
const Recommended = () => <span className="fh-badge" data-fh-tone="sky">Recommended</span>;

export function ProfilePicker({ person, items }: { person: Person; items: { name: string; onPress: () => void }[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    document.addEventListener("click", away); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("click", away); document.removeEventListener("keydown", key); };
  }, [open]);
  return (
    <div className="fh-profile-picker" ref={root}>
      <button className="fh-profile-picker__button" type="button" ref={button} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}><Avatar {...person} quiet /><span>{person.name}</span><Icon name="down" size="sm" /></button>
      <ul className="fh-profile-picker__list" id={id} hidden={!open}>{items.map((i) => <li key={i.name}><button className="fh-profile-picker__item" type="button" onClick={() => { setOpen(false); i.onPress(); }}>{i.name}</button></li>)}</ul>
    </div>
  );
}

/** One line at the end of a list that adds to it: type, then Enter or the button. It empties once onAdd answers true. */
export function AddLine({ label, button, disabled, note, onAdd }: { label: string; /** The word on the button, such as "Add". */ button: string; disabled?: boolean; /** Under it, such as why it is closed. */ note?: string; onAdd: (text: string) => Promise<boolean> }) {
  const [text, setText] = useState(""), [busy, setBusy] = useState(false), id = useId();
  const add = async () => { const said = text.trim(); if (!said || busy) return; setBusy(true); try { if (await onAdd(said)) setText(""); } finally { setBusy(false); } };
  return (
    <form className="fh-add-line" onSubmit={(e) => { e.preventDefault(); void add(); }}>
      <span className="fh-add-line__box"><Icon name="plus" /><input aria-label={label} placeholder={label} value={text} disabled={disabled} aria-describedby={note ? id : undefined} onChange={(e) => setText(e.target.value)} /><button type="submit" disabled={disabled || busy || !text.trim()}>{button}</button></span>
      {note && <p className="fh-add-line__note" id={id}>{note}</p>}
    </form>
  );
}

export type WhoOption = { value: string; who: Who; sub?: string };
/** Who does something: the photo and name of the one who has it, which opens people first, then agents. */
export function WhoPicker({ label, value, who, options, none, busy, open: startsOpen, after, onPick }: { label: string; /** The person it is done for. Their photo stands first on the button, then the one who does it; the label moves to whatever holds the picker, such as the head of a page. */ after?: Who; value: string; /** Who has it now, as shown on the button. */ who: Who; options: WhoOption[]; /** Words for naming nobody. */ none?: string; busy?: boolean; /** Open with the page. */ open?: boolean; onPick: (value: string) => void }) {
  const [open, setOpen] = useState(!!startsOpen), [words, setWords] = useState("");
  const root = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), id = useId();
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    document.addEventListener("click", away); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("click", away); document.removeEventListener("keydown", key); };
  }, [open]);
  const find = words.trim().toLowerCase(), shown = options.filter((o) => o.who.name.toLowerCase().includes(find));
  const pick = (v: string) => { setOpen(false); setWords(""); button.current?.focus(); if (v !== value) onPick(v); };
  const row = (v: string, name: string, face: ReactNode, sub?: string) => <li key={v || "none"}><button className="fh-who-picker__option" type="button" aria-pressed={v === value} onClick={() => pick(v)}>{face}<span className="fh-who-picker__words">{name}{sub && <small>{sub}</small>}</span>{v === value && <Icon name="check" />}</button></li>;
  const group = (name: string, list: WhoOption[]) => list.length > 0 && <li key={name}><p className="fh-who-picker__group">{name}</p><ul>{list.map((o) => row(o.value, o.who.name, <Avatar {...o.who} size="lg" shape="square" quiet />, o.sub))}</ul></li>;
  return (
    <div className="fh-who-picker" data-fh-look={after ? "pair" : undefined} ref={root}>
      <button className="fh-who-picker__button" type="button" ref={button} aria-expanded={open} aria-controls={id} disabled={busy} onClick={() => setOpen(!open)}>{after ? <AvatarStack people={after.name === who.name ? [who] : [after, { ...who, actsFor: undefined }]} size="xl" shape="square" /> : <Avatar {...who} status={undefined} size="lg" shape="square" quiet />}<span className="fh-who-picker__words">{after ? <span className="fh-sr-only">{label}: </span> : <small>{label}</small>}{who.name}</span><Icon name="down" /></button>
      <div className="fh-who-picker__box" id={id} hidden={!open} role="group" aria-label={label}>
        {options.length > 6 && <SearchBox label="Find a person or agent" value={words} onChange={setWords} />}
        <ul className="fh-who-picker__list">{group("People", shown.filter((o) => !o.who.agent))}{group("Agents", shown.filter((o) => o.who.agent))}{none && !find && row("", none, <Icon name="person" size="xl" />)}{find && !shown.length && <li><p className="fh-who-picker__group">Nobody called “{words.trim()}”</p></li>}</ul>
      </div>
    </div>
  );
}

/** Opens over the page: Escape, the close button and a press beside it all close it, and focus goes back to what opened it. */
function Over({ open, onClose, name, talk, children }: { open: boolean; onClose: () => void; name: string; talk?: boolean; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = box.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return <dialog className="fh-sidecar-panel" data-fh-look={talk ? "talk" : "over"} ref={box} aria-label={name} onClose={onClose} onClick={(e) => { if (e.target === box.current) onClose(); }}>{children}</dialog>;
}
export type SidePanelProps = {
  open: boolean; onClose: () => void; /** Where this belongs, such as "Halden Dental". */ from: string; title: string; /** One sentence under the title. */ sub?: string; figure?: string; /** Before the title, plain. */ icon?: IconName; tone?: Tone; badge?: ReactNode;
  /** The full page, when there is one. */ href?: string; drawing?: { name: DrawingName; tone?: Tone }; children: ReactNode; actions?: ReactNode;
};
export function SidePanel({ open, onClose, from, title, sub, figure, icon, tone, badge, href, drawing, children, actions }: SidePanelProps) {
  return (
    <Over open={open} onClose={onClose} name={title}>
      <header className="fh-sidecar-panel__head"><span className="fh-sidecar-panel__trail">{from} / {title}</span><span className="fh-sidecar-panel__actions">{href && <Button look="soft" size="sm" icon="open" href={href} label={`Open the full page: ${title}`} />}<Button look="soft" size="sm" icon="close" label={`Close ${title}`} onPress={onClose} /></span></header>
      <div className="fh-sidecar-panel__body">{drawing && <div className="fh-sidecar-panel__art"><Drawing name={drawing.name} tone={drawing.tone} /></div>}<div className="fh-sidecar-panel__sum">{icon && <Icon name={icon} size="lg" tone={tone} />}<h2 className="fh-sidecar-panel__title">{figure && <small>{title}</small>}{figure ?? title}{sub && <small>{sub}</small>}</h2>{badge}</div>{children}</div>
      {actions && <footer className="fh-sidecar-panel__foot"><ActionRow look="fill">{actions}</ActionRow></footer>}
    </Over>
  );
}
/** The talk with an agent, over the page it is about. */
export function TalkPanel({ open, onClose, reading, ...chat }: { open: boolean; onClose: () => void; /** The page the agent can see. */ reading: string } & Omit<ChatProps, "look" | "open">) {
  return <Over open={open} onClose={onClose} name={`Talk with ${chat.agent.name}`} talk><header className="fh-sidecar-panel__head"><span className="fh-sidecar-panel__trail">Reading: {reading}</span><Button look="soft" size="sm" icon="close" label="Close the talk" onPress={onClose} /></header><Chat {...chat} look="window" /></Over>;
}

/** One question in the middle of the page, before something that others see or that ends something. The title asks and the button answers with the same verb. */
export function ConfirmBox({ open, onNo, onYes, icon, tone = "sky", title, text, facts, no, yes, ends }: { open: boolean; onNo: () => void; onYes: () => void; icon: IconName; tone?: Tone; title: string; text: string; /** What it is about, up to three. */ facts?: (Fact & { name: string })[]; no: string; yes: string; /** Something stops or goes away: the button is red, and the safe answer is picked first. */ ends?: boolean }) {
  const box = useRef<HTMLDialogElement>(null), id = useId();
  useEffect(() => { const d = box.current; if (!d) return; if (open && !d.open) { d.showModal(); d.querySelector<HTMLElement>(`[data-fh-first] ${ends ? "button:first-child" : "button:last-child"}`)?.focus(); } if (!open && d.open) d.close(); }, [open, ends]);
  return <dialog className="fh-confirm" role="alertdialog" ref={box} data-fh-tone={ends ? "red" : tone} aria-labelledby={`${id}-t`} aria-describedby={`${id}-s`} onClose={onNo}><header className="fh-confirm__head"><Icon name={icon} /><h2 className="fh-confirm__title" id={`${id}-t`}>{title}</h2><p className="fh-confirm__text" id={`${id}-s`}>{text}</p></header>{facts && <div className="fh-confirm__facts"><Facts items={facts} /></div>}<footer className="fh-confirm__do" data-fh-first=""><Button look="soft" onPress={onNo}>{no}</Button><Button look={ends ? "end" : undefined} onPress={onYes}>{yes}</Button></footer></dialog>;
}
/** Says what just happened, bottom left, one at a time. The ring is the time left to undo. Pass a new `id` for each message. */
export function UndoMessage({ id, icon, tone = "green", text, sub, undo, again, seconds = 10, onGone, place = "page" }: { id: string; icon: IconName; tone?: Tone; text: string; sub?: string; undo?: () => void; /** For a red one. */ again?: () => void; seconds?: number; onGone: () => void; place?: "page" | "here" }) {
  const gone = useRef(onGone); gone.current = onGone;
  const [held, setHeld] = useState(false);
  // It stays while a person points at it or is on its button, and a failure stays until it is closed.
  useEffect(() => { if (held || tone === "red") return; const t = setTimeout(() => gone.current(), seconds * 1000); return () => clearTimeout(t); }, [id, held, seconds, tone]);
  return <div key={id} className="fh-said" role={tone === "red" ? "alert" : "status"} data-fh-tone={tone} data-fh-place={place === "page" ? "page" : undefined} style={{ "--fh-said-time": `${seconds}s` } as React.CSSProperties} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}><Icon name={icon} /><span className="fh-said__words">{text}{sub && <small>{sub}</small>}</span>{undo && <button type="button" className="fh-said__undo" onClick={undo}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" /><circle cx="10" cy="10" r="7.5" /></svg>Undo</button>}{again && <Button look="soft" icon="reply" onPress={again}>Try again</Button>}<Button look="ghost" size="sm" icon="close" label="Close" onPress={onGone} /></div>;
}
