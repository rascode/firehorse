"use client";
// The pieces that keep something in mind between presses: the chat, a question and the profile picker.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ActionRow, Avatar, AvatarStack, Button, Chip, Drawing, Facts, Icon, SearchBox, type DrawingName, type Fact, type IconName, type Person, type Tone, type Who } from "./index";
import { VoiceWave } from "./marks";

export type Turn = { from: "me" | "them"; text: string; time?: string };
export type ChatAgent = Person & { role?: string; /** "on shift" */ presence?: string };
export type ChatProps = {
  /** Always first, in front. Its status is the dot on every photo of the agent. */ agent: Person; me: Person; turns: Turn[]; look?: "window" | "inline" | "docked";
  /** The large words of the opening, under the agent's large photo. Shown until the first turn. */ hello?: string; /** One line under the hello. */ sub?: string; /** photo: the agent's photo fills the top, edge to edge. */ opening?: "photo";
  /** What the agent is, under the name: "AI agent". */ role?: string; /** The dot in words: "online", "away". */ presence?: string; /** Shown at the right of the head. The page gives it, so server and browser write the same. */ now?: Date | { title: string; sub: string };
  asks?: { text: string; icon?: IconName; tone?: Tone }[]; open?: boolean; /** Three dots while the agent writes. */ writing?: boolean; /** A Notice or a card at the end of the talk. */ after?: ReactNode; /** One small line under the box. */ note?: string;
  /** Turns the message box off, for an agent who is away. */ off?: boolean; /** Everyone you can talk to: the name then opens the list. */ agents?: ChatAgent[]; onPick?: (name: string) => void;
  /** What the plus adds: a photo, a file. */ adds?: { text: string; icon: IconName; tone?: Tone; onPress: () => void }[]; /** Along the foot, such as "All chats". */ links?: { text: string; href: string }[];
  onSend: (text: string) => void; onVoice?: () => void; /** Puts the three-line mark in the head, which closes the window. */ onClose?: () => void; /** In place of the mark, on a full screen: an arrow that folds and an X that ends. */ onFold?: () => void;
};
const FoldMark = ({ up }: { up?: boolean }) => <svg viewBox="0 0 34 16" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden="true"><path d="M2 2h30" /><path d="M12 8h20" /><path d="M22 14h10" />{up && <path d="M17 16V1M10.5 7.5L17 1l6.5 6.5" />}</svg>;
/** A button and the small list it opens. Escape, a press beside it and a choice all close it. */
function Opens({ block, button, label, place, children }: { block: string; button: (open: boolean, press: () => void, id: string) => ReactNode; label: string; place?: "under"; children: (shut: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false), id = useId(), root = useRef<HTMLDivElement>(null);
  const shut = () => { setOpen(false); root.current?.querySelector("button")?.focus(); };
  useEffect(() => { if (!open) return; const out = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener("pointerdown", out); return () => document.removeEventListener("pointerdown", out); }, [open]);
  return <div className={block} ref={root} onKeyDown={(e) => { if (e.key === "Escape" && open) { e.preventDefault(); e.stopPropagation(); shut(); } }}>{button(open, () => setOpen(!open), id)}<ul className="fh-chat__menu" data-fh-place={place} id={id} hidden={!open} aria-label={label}>{children(shut)}</ul></div>;
}
function ChatWho({ agent, role, presence, agents, onPick, plain }: Pick<ChatProps, "agent" | "role" | "presence" | "agents" | "onPick"> & { plain?: string }) {
  return <div className="fh-chat__who">{agents ? <Opens block="fh-chat__pick" label="Talk with" place="under" button={(open, press, id) => <button type="button" className="fh-chat__name" aria-expanded={open} aria-controls={id} onClick={press}>{agent.name}<Icon name="down" /></button>}>{(shut) => agents.map((a) => <li key={a.name}><button type="button" className="fh-chat__choice" aria-pressed={a.name === agent.name} onClick={() => { shut(); if (a.name !== agent.name) onPick?.(a.name); }}><Avatar name={a.name} photo={a.photo} status={a.status} agent size="xl" shape="square" quiet /><span>{a.name}<small>{[a.role, a.presence].filter(Boolean).join(", ")}</small></span>{a.name === agent.name && <Icon name="check" />}</button></li>)}</Opens> : <strong>{plain ?? agent.name}</strong>}{(role || presence) && <p>{role && <b>{role}</b>} {presence}</p>}</div>;
}
const ChatLinks = ({ links }: { links: { text: string; href: string }[] }) => <nav className="fh-chat__links" aria-label="More talks">{links.map((l) => <a key={l.text} href={l.href}>{l.text}<Icon name="open" /></a>)}</nav>;
/** window: the full chat. inline: one line inside a card that opens in place. docked: the message box at the end of a page; sending from it opens the talk. */
export function Chat({ agent, me, turns, look = "window", hello, sub, opening, role, presence, now, asks, open: startsOpen, writing, after, note, off, agents, onPick, adds, links, onSend, onVoice, onClose, onFold }: ChatProps) {
  const [open, setOpen] = useState(look === "window" || !!startsOpen);
  const [text, setText] = useState("");
  const log = useRef<HTMLUListElement>(null);
  const box = useId();
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [turns.length, open, writing, after]);
  const send = (words = text) => { if (off || !words.trim()) return; onSend(words.trim()); setText(""); if (look !== "docked") setOpen(true); };
  const scene = look === "window" && opening === "photo" && !turns.length && agent.photo;
  return (
    <section className="fh-chat" data-fh-look={look} data-fh-opening={scene ? "photo" : undefined} aria-label={`Talk with ${agent.name}`}>
      {scene && <div className="fh-chat__scene"><img src={scene} alt="" /></div>}
      {open && <div className="fh-chat__head">
        <Avatar {...agent} size="xl" shape="square" quiet />
        <ChatWho agent={agent} role={role} presence={presence} agents={look === "window" ? agents : undefined} onPick={onPick} plain={look === "window" ? undefined : `Talk with ${agent.name}`} />
        {now && !onFold && <p className="fh-chat__now"><b>{now instanceof Date ? now.toLocaleDateString("en-US", { weekday: "long" }) : now.title}</b><span>{now instanceof Date ? now.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : now.sub}</span></p>}
        {onFold && <button type="button" className="fh-chat__up" aria-label="Fold the talk" onClick={onFold}><Icon name="down" size="lg" /></button>}
        {onFold && onClose && <button type="button" className="fh-chat__up" aria-label="End the talk" onClick={onClose}><Icon name="close" size="lg" /></button>}
        {look === "window" && onClose && !onFold && <button type="button" className="fh-chat__fold" aria-label={`Close the talk with ${agent.name}`} onClick={onClose}><FoldMark /></button>}
        {look === "inline" && <Button look="ghost" size="sm" icon="close" label="Fold the talk" onPress={() => setOpen(false)} />}
      </div>}
      {open && <ul className="fh-chat__log" ref={log} aria-live="polite" tabIndex={0} aria-label="Messages">
        {hello && !turns.length && <li className="fh-chat__opening">{look === "window" && !scene && <Avatar {...agent} size="4xl" shape="square" quiet />}{scene && me.photo ? <div className="fh-chat__both"><p className="fh-chat__hello">{hello}</p><Avatar {...me} size="4xl" shape="square" quiet /></div> : <p className="fh-chat__hello">{hello}</p>}{sub && <p className="fh-chat__sub">{sub}</p>}</li>}
        {turns.map((t, n) => { const who = t.from === "me" ? me : agent; const face = (t.from === "them" || who.photo) && <Avatar {...who} size="lg" shape="square" />; return <li className="fh-chat__turn" data-from={t.from} key={n}>{t.from === "them" && face}<p className="fh-chat__line">{t.text}</p>{t.from === "me" && face}{t.time && <time>{t.time}</time>}</li>; })}
        {writing && <li className="fh-chat__turn" data-from="them"><Avatar {...agent} size="lg" shape="square" quiet /><p className="fh-chat__writing" role="img" aria-label={`${agent.name} is writing`}><i /><i /><i /></p></li>}
        {after && <li>{after}</li>}
      </ul>}
      {(open || look === "docked") && asks && asks.length > 0 && <div className="fh-chat__asks">{asks.map((a) => <Chip key={a.text} icon={a.icon} tone={a.tone} onPress={() => send(a.text)}>{a.text}</Chip>)}</div>}
      <div className="fh-chat__box">
        {look === "inline" && !open && <button type="button" className="fh-chat__me" aria-label={`Open the talk with ${agent.name}`} onClick={() => setOpen(true)}><Avatar {...agent} size="lg" quiet /></button>}
        <textarea id={box} rows={1} aria-label={`Message ${agent.name}`} placeholder={off ? `${agent.name} is away right now` : `Ask ${agent.name} anything`} disabled={off} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
        {adds && <Opens block="fh-chat__plus" label="Add" button={(_, press) => <Button look="ghost" size="sm" icon="plus" label="Add to the message" onPress={press} />}>{(shut) => adds.map((a) => <li key={a.text}><button type="button" className="fh-chat__choice" onClick={() => { shut(); a.onPress(); }}><Icon name={a.icon} tone={a.tone} />{a.text}</button></li>)}</Opens>}
        {onVoice && <Button look="ghost" size="sm" icon="microphone" label={`Talk to ${agent.name} out loud`} onPress={onVoice} />}
        <Button icon="up" size={look === "window" ? undefined : "sm"} label="Send" disabled={off} onPress={() => send()} />
      </div>
      {note && <p className="fh-chat__note">{note}</p>}
      {links && open && <ChatLinks links={links} />}
    </section>
  );
}
/** The chat folded to its head. With `listening` it shows your voice and your words as they come. */
export function ChatBar({ agent, role, presence, agents, onPick, links, listening, onVoice, onOpen, onEnd, onMute, onType }: Pick<ChatProps, "agent" | "role" | "presence" | "agents" | "onPick" | "links"> & { listening?: { words: string; time: string; muted?: boolean }; onVoice: () => void; onOpen: () => void; onEnd?: () => void; onMute?: () => void; onType?: () => void }) {
  return (
    <section className="fh-chat" data-fh-look="bar" aria-label={`Talk with ${agent.name}`}>
      <div className="fh-chat__head"><Avatar {...agent} size="xl" shape="square" quiet /><ChatWho agent={agent} role={role} presence={listening ? "is listening" : presence} agents={agents} onPick={onPick} />
        <button type="button" className="fh-chat__voice" aria-pressed={!!listening} aria-label={`Talk to ${agent.name} out loud`} onClick={onVoice}><Icon name="voice" size="lg" /></button><button type="button" className="fh-chat__up" aria-label={`Open the talk with ${agent.name}`} onClick={onOpen}><Icon name="up" size="lg" /></button></div>
      {listening ? <div className="fh-chat__live"><VoiceWave live={!listening.muted} bars={44} /><p className="fh-chat__said" aria-live="polite">{listening.words}</p>
        <div className="fh-chat__keys"><span>{onMute && <Button look="soft" icon="microphone" label={listening.muted ? "Turn the microphone on" : "Turn the microphone off"} onPress={onMute} />}{onType && <Button look="soft" icon="text" label="Type instead" onPress={onType} />}</span>{listening.time}<span>{onEnd && <Button look="soft" icon="close" tone="red" onPress={onEnd}>End</Button>}</span></div></div> : links && <ChatLinks links={links} />}
    </section>
  );
}
/** The chat at rest: the agent's photo with its dot, the name and one line. Opens the window; stays in the corner under it. */
export function ChatDock({ agent, people, words, sub, open, mark, size, onPress }: { agent: Person; /** More faces behind the agent's. */ people?: Person[]; /** Left out, only the photos show. */ words?: ReactNode; sub?: ReactNode; open?: boolean; /** Ends in the three-line mark. */ mark?: boolean; size?: "lg"; onPress: (from: DOMRect) => void }) {
  return <button type="button" className="fh-chat-dock" data-fh-size={size} aria-expanded={!!open} aria-label={`${open ? "Close" : "Open"} the talk with ${agent.name}`} onClick={(e) => onPress(e.currentTarget.getBoundingClientRect())}>{people ? <span className="fh-chat-dock__faces">{[agent, ...people].map((p) => <Avatar key={p.name} {...p} size="3xl" quiet />)}</span> : <Avatar {...agent} size="3xl" quiet />}{words && <span className="fh-chat-dock__say">{typeof words === "string" ? <b>{words}</b> : <span className="fh-chat-dock__words">{words}</span>}{sub && <small>{sub}</small>}</span>}{mark && <span className="fh-chat-dock__mark"><FoldMark up /></span>}</button>;
}
/** Two people in one bubble, and what you can ask them. Pressing it opens the talk. */
export function TalkPhotos({ people, words, mark, label, onPress }: { people: [Person, Person]; words: string; /** A wordmark under the words. */ mark?: ReactNode; /** All of it in words, for a screen reader. */ label: string; onPress: (from: DOMRect) => void }) {
  return <button type="button" className="fh-talk-photos" aria-label={label} onClick={(e) => onPress(e.currentTarget.getBoundingClientRect())}>{people.map((p) => <span className="fh-talk-photos__face" key={p.name}><img src={p.photo} alt="" /></span>)}<span className="fh-talk-photos__say" data-fh-theme="dark">{words}{mark}</span></button>;
}
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches, unfold = "cubic-bezier(.16,1,.3,1)";
const small = () => innerWidth <= 760 || (innerHeight <= 520 && matchMedia("(pointer: coarse)").matches);
/** The talk over a website page. Wide: it grows from what was pressed. On a phone: the whole screen, and it folds into a bar that keeps the talk. */
export function TalkRoom({ children, folded = "Tap to carry on", onEnd, theme, ...chat }: { /** dark over a light page, as in Helm. */ theme?: "dark" | "light"; /** What opens it: a ChatDock, TalkPhotos or a button. */ children: (open: (from: DOMRect) => void) => ReactNode; /** On the bar at the bottom. */ folded?: string; /** X ends the talk: clear the turns here. */ onEnd?: () => void } & Omit<ChatProps, "look" | "open" | "onClose" | "onFold">) {
  const [is, setIs] = useState<"shut" | "open" | "full" | "folded">("shut");
  const box = useRef<HTMLDialogElement>(null), from = useRef<DOMRect | null>(null), back = useRef<HTMLElement | null>(null);
  const open = (rect: DOMRect) => { from.current = rect; back.current = document.activeElement as HTMLElement; setIs(small() ? "full" : "open"); };
  useEffect(() => {
    const d = box.current, r = from.current;
    if (!d || (is !== "open" && is !== "full") || d.open) return;
    if (is === "full") { d.showModal(); document.documentElement.style.overflow = "hidden"; } else {
      d.show();
      const w = d.offsetWidth, h = d.offsetHeight, keep = (v: number, most: number) => Math.max(16, Math.min(v, most - 16));
      if (r) { d.style.left = `${keep(r.left + w > innerWidth - 16 ? r.right - w : r.left, innerWidth - w)}px`; d.style.top = `${keep(r.top + r.height / 2 - h / 2, innerHeight - h)}px`; }
    }
    if (r && !still()) { const b = d.getBoundingClientRect(), cut = [r.top - b.top, b.right - r.right, b.bottom - r.bottom, r.left - b.left].map((v) => `${Math.max(0, v)}px`).join(" "); d.animate([{ clipPath: `inset(${cut} round 30px)` }, { clipPath: "inset(0 0 0 0 round 24px)" }], { duration: 480, easing: unfold }); }
    return undefined;
  }, [is]);
  // the keyboard of a phone makes the room smaller, not hidden
  useEffect(() => {
    const d = box.current, v = window.visualViewport;
    if (is !== "full" || !d || !v) return;
    const fit = () => { if (v.scale < 1.05) { d.style.setProperty("--_room", `${v.height}px`); d.style.setProperty("--_roomtop", `${v.offsetTop}px`); } };
    fit(); v.addEventListener("resize", fit); v.addEventListener("scroll", fit);
    return () => { v.removeEventListener("resize", fit); v.removeEventListener("scroll", fit); document.documentElement.style.overflow = ""; };
  }, [is]);
  const leave = async (to: "shut" | "folded", at = 0) => {
    const d = box.current;
    if (d?.open) { if (is === "full" && !still()) await d.animate([{ transform: `translateY(${at}px)` }, { transform: `translateY(${innerHeight}px)` }], { duration: 260, easing: "cubic-bezier(.5,0,.8,.4)" }).finished.catch(() => {}); d.style.transform = ""; d.close(); }
    setIs(to); if (to === "shut") back.current?.focus?.();
  };
  const end = () => { void leave("shut"); onEnd?.(); };
  // a swipe down from the head, or from the talk once it is scrolled to its top
  const drag = useRef<{ y: number; x: number; t: number; by: number } | null>(null);
  const swipe = is === "full" ? {
    onTouchStart: (e: React.TouchEvent) => { const el = e.target as HTMLElement, log = el.closest("ul[aria-live]"); drag.current = e.touches.length === 1 && !el.closest("textarea") && (!log || log.scrollTop <= 0) ? { y: e.touches[0]!.clientY, x: e.touches[0]!.clientX, t: e.timeStamp, by: 0 } : null; },
    onTouchMove: (e: React.TouchEvent) => { const g = drag.current, d = box.current; if (!g || !d) return; const by = e.touches[0]!.clientY - g.y; if (!g.by && (by < 8 || Math.abs(e.touches[0]!.clientX - g.x) > by)) { if (by < -4) drag.current = null; return; } g.by = Math.max(1, by); d.style.transform = `translateY(${g.by}px)`; },
    onTouchEnd: (e: React.TouchEvent) => { const g = drag.current, d = box.current; drag.current = null; if (!g?.by || !d) return; if (g.by > 130 || (g.by > 40 && g.by / (e.timeStamp - g.t) > 0.6)) void leave("folded", g.by); else { d.style.transform = ""; if (!still()) d.animate([{ transform: `translateY(${g.by}px)` }, { transform: "none" }], { duration: 320, easing: unfold }); } },
  } : {};
  return <>{children(open)}
    <dialog className="fh-talk-room" data-fh-theme={theme} ref={box} data-fh-full={is === "full" ? "" : undefined} aria-label={`Talk with ${chat.agent.name}`} onCancel={(e) => { e.preventDefault(); void leave("folded"); }} onKeyDown={(e) => { if (e.key === "Escape" && is === "open") void leave("shut"); }} {...swipe}>
      {is === "full" && <span className="fh-talk-room__grip" aria-hidden="true" />}{(is === "open" || is === "full") && <Chat {...chat} look="window" onClose={is === "full" ? end : () => void leave("shut")} onFold={is === "full" ? () => void leave("folded") : undefined} />}
    </dialog>
    {is === "folded" && <div className="fh-talk-room__bar" data-fh-theme={theme} role="group" aria-label={`The talk with ${chat.agent.name}`}><button type="button" className="fh-talk-room__carry" onClick={(e) => open(e.currentTarget.parentElement!.getBoundingClientRect())}><Avatar {...chat.agent} size="3xl" quiet /><span>{chat.agent.name}<small>{folded}</small></span><Icon name="up" size="lg" /></button><button type="button" className="fh-talk-room__end" aria-label="End the talk" onClick={end}><Icon name="close" /></button></div>}
  </>;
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
