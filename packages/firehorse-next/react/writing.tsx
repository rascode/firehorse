"use client";
// The pieces a person writes in: words changed where they stand, the Markdown editor, and remarks.
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";
import { Avatar, Badge, Button, Icon, Remarks, SegmentedControl, type IconName, type Who } from "./index";

/** A press on a button here must not take the cursor out of the words first. */
const hold = { onMouseDown: (e: { preventDefault: () => void }) => e.preventDefault() };

export type EditTextProps = {
  /** What it is, such as "title". */ label: string; value: string; /** Answers true once saved; false keeps the words open. */ onSave: (text: string) => Promise<boolean>;
  /** Shown when there are no words yet, such as "Add a description". Without it the words cannot be empty. */ empty?: string; /** More than one line: Enter starts a new one. */ long?: boolean;
  /** Open for writing with the page. */ open?: boolean; onRemove?: () => void;
};
/** Words a person changes where they stand: double-click with a mouse, tap on a phone, or the pen. Leaving saves; Escape puts them back. */
export function EditText({ label, value, onSave, empty, long, open: startsOpen, onRemove }: EditTextProps) {
  const [shown, setShown] = useState(value), [text, setText] = useState(value), [open, setOpen] = useState(!!startsOpen), [busy, setBusy] = useState(false), [seen, setSeen] = useState(value);
  const box = useRef<HTMLTextAreaElement>(null), pen = useRef<HTMLButtonElement>(null), finger = useRef(false);
  if (seen !== value) { setSeen(value); setShown(value); if (!open) setText(value); }
  useLayoutEffect(() => { const t = box.current; if (open && t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }, [open]);
  const start = () => { setText(shown); setOpen(true); };
  const back = () => { setText(shown); setOpen(false); };
  const save = async (keepFocus?: boolean) => {
    const said = long ? text.trim() : text.replace(/\s+/g, " ").trim();
    if (busy) return;
    if (said === shown || (!said && empty === undefined)) { back(); if (keepFocus) requestAnimationFrame(() => pen.current?.focus()); return; }
    setBusy(true);
    const ok = await onSave(said).catch(() => false);
    setBusy(false);
    if (ok) { setShown(said); setOpen(false); if (keepFocus) requestAnimationFrame(() => pen.current?.focus()); }
  };
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); back(); requestAnimationFrame(() => pen.current?.focus()); }
    if (e.key === "Enter" && !e.nativeEvent.isComposing && (!long || e.metaKey || e.ctrlKey)) { e.preventDefault(); void save(true); }
  };
  if (!open) return (
    <span className="fh-edit-text"><span className="fh-edit-text__words" data-empty={shown ? undefined : ""} onPointerDown={(e: PointerEvent) => { finger.current = e.pointerType !== "mouse"; }} onClick={() => { if (finger.current || !shown) start(); }} onDoubleClick={start}>{shown || empty}</span><button ref={pen} type="button" className="fh-edit-text__pen" aria-label={`Change the ${label}`} onClick={start}><Icon name="pen" size="sm" /></button></span>
  );
  return (
    <span className="fh-edit-text" data-open="" aria-busy={busy} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) void save(); }}>
      <span className="fh-edit-text__box"><span aria-hidden="true">{text || empty}{"\u200b"}</span><textarea ref={box} rows={1} aria-label={label.charAt(0).toUpperCase() + label.slice(1)} placeholder={empty} enterKeyHint={long ? undefined : "done"} value={text} readOnly={busy} onChange={(e) => setText(long ? e.target.value : e.target.value.replace(/\n/g, " "))} onKeyDown={keys} /></span>
      <span className="fh-edit-text__done" {...hold}>{onRemove && <Button look="ghost" size="sm" onPress={onRemove}>Remove</Button>}<Button look="soft" size="sm" icon="check" label={`Save the ${label}`} disabled={busy} onPress={() => void save(true)} /></span>
    </span>
  );
}

/** Lies over a date in the head of a page: a press opens the calendar of the device, and the day chosen is saved. */
export function FactDate({ label, value, onSave }: { label: string; /** As 2026-12-31, or empty. */ value: string; onSave: (day: string) => void }) {
  const [day, setDay] = useState(value), [seen, setSeen] = useState(value), wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  if (seen !== value) { setSeen(value); setDay(value); }
  useEffect(() => () => clearTimeout(wait.current), []);
  // A calendar reports every day it passes and every digit typed, so it is saved once the person stops.
  const save = (d: string) => { clearTimeout(wait.current); if (d !== value && (!d || d >= "1970")) onSave(d); };
  return <input type="date" aria-label={label} value={day} onClick={(e) => { try { e.currentTarget.showPicker(); } catch { /* the device opens its own */ } }} onChange={(e) => { const d = e.target.value; setDay(d); clearTimeout(wait.current); wait.current = setTimeout(() => save(d), 700); }} onBlur={() => save(day)} />;
}
/** Lies over a fact in the head of a page: a press opens a short list, and the one chosen is saved. */
export function FactChoice({ label, value, options, onSave }: { label: string; value: string; options: { value: string; name: string }[]; onSave: (value: string) => void }) {
  return <select aria-label={label} value={value} onChange={(e) => onSave(e.target.value)}>{options.map((o) => <option key={o.value} value={o.value}>{o.name}</option>)}</select>;
}

/* ---------- Markdown: what a reader sees ---------- */
/** Words inside a line: code first, then links, bold, italic. Only web, email, page and in-page links become links. */
function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\[[^\]]+\]\((?:(?:https?|mailto):[^)\s]+|\/[^)\s]*|#[^)\s]*)\)|\*\*.+?\*\*|\*[^*\s][^*]*\*|https?:\/\/[^\s)]+[^\s).,;:!?])/).map((p, n) => {
    if (n % 2 === 0) return p;
    if (p[0] === "`") return <code key={n}>{p.slice(1, -1)}</code>;
    const link = p.match(/^\[(.+)\]\((.+)\)$/);
    if (link) return <a key={n} href={link[2]}>{link[1]}</a>;
    if (p.startsWith("**")) return <b key={n}>{inline(p.slice(2, -2))}</b>;
    if (p[0] === "*") return <i key={n}>{p.slice(1, -1)}</i>;
    return <a key={n} href={p}>{p}</a>;
  });
}
const BLOCK = /^(#{1,3} |```|> |\s*[-*] |\s*\d+\. |\|)/, ITEM = /^\s*(?:[-*]|\d+\.) /;
const cells = (r: string) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
function blocks(src: string, onTick?: (n: number) => void, tags: readonly ["h2" | "h3", "h2" | "h4", "h3" | "h5"] = ["h3", "h4", "h5"]): ReactNode[] {
  const lines = src.split(/\r?\n/), out: ReactNode[] = [];
  let i = 0, tick = 0;
  const take = (yes: (l: string) => boolean) => { const b: string[] = []; while (i < lines.length && yes(lines[i]!)) b.push(lines[i++]!); return b; };
  while (i < lines.length) {
    const l = lines[i]!, key = i, head = l.match(/^(#{1,3}) (.*)/);
    if (!l.trim()) { i++; continue; }
    if (head) { const H = tags[head[1]!.length - 1]!; out.push(<H key={key}>{inline(head[2]!)}</H>); i++; continue; }
    if (l.startsWith("```")) { i++; const b = take((x) => !x.startsWith("```")); i++; out.push(<pre key={key} tabIndex={0}><code>{b.join("\n")}</code></pre>); continue; }
    if (l.startsWith("> ")) { out.push(<blockquote key={key}>{inline(take((x) => x.startsWith("> ")).map((x) => x.slice(2)).join(" "))}</blockquote>); continue; }
    if (l.startsWith("|")) {
      const [top, ...rest] = take((x) => x.startsWith("|")).map(cells), body = rest.filter((r) => !r.every((c) => /^:?-+:?$/.test(c)));
      out.push(<div key={key} role="region" aria-label="Table" tabIndex={0}><table><thead><tr>{top!.map((c, n) => <th key={n} scope="col">{inline(c)}</th>)}</tr></thead><tbody>{body.map((r, n) => <tr key={n}>{r.map((c, m) => <td key={m}>{inline(c)}</td>)}</tr>)}</tbody></table></div>); continue;
    }
    if (ITEM.test(l)) {
      const L = /^\s*\d/.test(l) ? "ol" : "ul", same = L === "ol" ? /^\s*\d+\. / : /^\s*[-*] /, items = take((x) => same.test(x)).map((x) => x.replace(same, ""));
      out.push(<L key={key}>{items.map((x, n) => {
        const t = x.match(/^\[([ xX])\] ?(.*)/); if (!t) return <li key={n}>{inline(x)}</li>;
        const at = tick++, on = t[1] !== " ";
        return <li key={n} data-task={on ? "done" : ""}><label><input type="checkbox" checked={on} readOnly={!onTick} disabled={!onTick} onChange={() => onTick?.(at)} /><span>{inline(t[2]!)}</span></label></li>;
      })}</L>); continue;
    }
    const p = [lines[i++]!, ...take((x) => !!x.trim() && !BLOCK.test(x))];
    out.push(<p key={key}>{p.map((x, n) => <Fragment key={n}>{n > 0 && <br />}{inline(x)}</Fragment>)}</p>);
  }
  return out;
}
/** Markdown as a reader sees it: headings, bold, lists, boxes to tick, quotes, tables, links and code. */
export function Markdown({ text, onTick, look }: { text: string; /** An article: larger words, and headings that come right under the page's title. */ look?: "article"; /** The number of the box that was pressed, from 0. Without it the boxes only show. */ onTick?: (n: number) => void }) {
  return <div className="fh-markdown" data-fh-look={look}>{blocks(text, onTick, look ? ["h2", "h2", "h3"] : undefined)}</div>;
}
const tickAt = (text: string, at: number) => { let n = -1; return text.replace(/^(\s*[-*] \[)([ xX])(\])/gm, (m, a: string, x: string, z: string) => (++n === at ? a + (x === " " ? "x" : " ") + z : m)); };

/* ---------- Markdown: where a person writes it ---------- */
/** The words as typed, with the marks dimmed. Every letter keeps its place, because this lies under the box a person types in. */
function painted(src: string): ReactNode[] {
  let fence = false;
  return src.split("\n").map((l, n) => {
    const end = "\n";
    if (l.startsWith("```")) { fence = !fence; return <i key={n}>{l}{end}</i>; }
    if (fence) return <span key={n} data-code="">{l}{end}</span>;
    const m = l.match(/^(#{1,3} |> |\s*[-*] \[[ xX]\] |\s*[-*] |\s*\d+\. )?(.*)$/)!, head = m[1]?.[0] === "#";
    const words = m[2]!.split(/(`[^`]+`|\[[^\]]+\]\([^)]*\)|\*\*.+?\*\*)/).map((p, k) => {
      if (k % 2 === 0) return p;
      if (p[0] === "`") return <span key={k} data-code="">{p}</span>;
      if (p[0] === "[") { const cut = p.indexOf("]("); return <Fragment key={k}><i>[</i><span data-link="">{p.slice(1, cut)}</span><i>{p.slice(cut)}</i></Fragment>; }
      return <Fragment key={k}><i>**</i><b>{p.slice(2, -2)}</b><i>**</i></Fragment>;
    });
    return <Fragment key={n}>{m[1] && <i>{m[1]}</i>}{head ? <b>{words}</b> : words}{end}</Fragment>;
  });
}
type Tool = { name: string; icon: IconName; key?: string; around?: [string, string, string]; front?: string; block?: string };
const TOOLS: Tool[] = [
  { name: "Heading", icon: "heading", front: "## " }, { name: "Bold", icon: "bold", key: "b", around: ["**", "**", "bold words"] }, { name: "Italic", icon: "italic", key: "i", around: ["*", "*", "slanted words"] }, { name: "Link", icon: "link", key: "k", around: ["[", "](https://)", "link words"] },
  { name: "List", icon: "list", front: "- " }, { name: "Checklist", icon: "checklist", front: "- [ ] " }, { name: "Quote", icon: "quote", front: "> " }, { name: "Code", icon: "code", around: ["`", "`", "code"] }, { name: "Table", icon: "table", block: "| Name | Value |\n| --- | --- |\n| First | 1 |" },
];
const SHORT = ["Bold", "Italic", "Link", "Checklist"];
/** Puts words in the way typing does, so Undo on the keyboard still works. */
function put(t: HTMLTextAreaElement, a: number, b: number, words: string, from: number, to: number) {
  t.focus({ preventScroll: true }); t.setSelectionRange(a, b);
  const typed = words ? document.execCommand("insertText", false, words) : document.execCommand("delete");
  if (!typed) { t.setRangeText(words, a, b, "end"); t.dispatchEvent(new Event("input", { bubbles: true })); }
  t.setSelectionRange(from, to);
}
function use(t: HTMLTextAreaElement, tool: Tool) {
  const a = t.selectionStart, b = t.selectionEnd, all = t.value;
  if (tool.around) { const [x, y, w] = tool.around, s = all.slice(a, b) || w; put(t, a, b, x + s + y, a + x.length, a + x.length + s.length); }
  else if (tool.front) { const f = tool.front, s = all.lastIndexOf("\n", a - 1) + 1, lines = all.slice(s, b).split("\n"), has = lines.every((l) => l.startsWith(f)), n = lines.map((l) => (has ? l.slice(f.length) : f + l.replace(/^(#{1,3} |> |[-*] \[[ xX]\] |[-*] )/, ""))).join("\n"); put(t, s, b, n, s + n.length, s + n.length); }
  else { const n = (a && all[a - 1] !== "\n" ? "\n\n" : "") + tool.block + "\n"; put(t, a, b, n, a + n.length, a + n.length); }
}
function typing(e: KeyboardEvent<HTMLTextAreaElement>) {
  const t = e.currentTarget, tool = (e.metaKey || e.ctrlKey) && !e.shiftKey ? TOOLS.find((x) => x.key === e.key.toLowerCase()) : undefined;
  if (tool) { e.preventDefault(); use(t, tool); return; }
  if (e.key !== "Enter" || e.shiftKey || e.metaKey || e.ctrlKey || e.nativeEvent.isComposing || t.selectionStart !== t.selectionEnd) return;
  // Enter in a list starts the next line of it; on an empty line it ends the list.
  const at = t.selectionStart, s = t.value.lastIndexOf("\n", at - 1) + 1, m = t.value.slice(s, at).match(/^(\s*)([-*]|\d+\.) (\[[ xX]\] )?(.*)$/);
  if (!m) return;
  e.preventDefault();
  if (!m[4]) return put(t, s, at, "", s, s);
  const next = `\n${m[1]}${/\d/.test(m[2]!) ? `${parseInt(m[2]!, 10) + 1}.` : m[2]} ${m[3] ? "[ ] " : ""}`;
  put(t, at, at, next, at + next.length, at + next.length);
}
function Tools({ box, only }: { box: RefObject<HTMLTextAreaElement | null>; only?: string[] }) {
  return <div className="fh-markdown-editor__tools" role="group" aria-label="Style the words" {...hold}>{TOOLS.filter((t) => !only || only.includes(t.name)).map((t) => <button key={t.name} type="button" aria-label={t.name} title={t.key ? `${t.name} (⌘${t.key.toUpperCase()})` : t.name} onClick={() => { if (box.current) use(box.current, t); }}><Icon name={t.icon} size="sm" /></button>)}</div>;
}
function Paper({ box, label, hint, text, onText, onKey }: { box: RefObject<HTMLTextAreaElement | null>; label: string; hint?: string; text: string; onText: (text: string) => void; onKey?: (e: KeyboardEvent<HTMLTextAreaElement>) => void }) {
  return <div className="fh-markdown-editor__paper"><pre aria-hidden="true">{"\u200b"}{painted(text)}</pre><textarea ref={box} rows={1} aria-label={label} placeholder={hint} value={text} onChange={(e) => onText(e.target.value)} onKeyDown={(e) => { onKey?.(e); if (!e.defaultPrevented) typing(e); }} /></div>;
}
const wordCount = (s: string) => { const n = (s.replace(/\[[xX ]\]|[#>|`*[\]-]/g, " ").match(/\S+/g) ?? []).length; return `${n.toLocaleString("en-US")} ${n === 1 ? "word" : "words"}`; };
const STATE = { saved: { name: "Saved", tone: "green" }, typing: { name: "Not saved yet", tone: "amber" }, saving: { name: "Saving", tone: "amber" }, failed: { name: "Not saved", tone: "red" } } as const;

/** A page of prose a person writes in place, in Markdown. It saves by itself: a moment after the last word, and on leaving. */
export function MarkdownEditor({ name, icon = "markdown", value: given, hint, onSave }: { name: string; icon?: IconName; value: string; /** In the empty page, such as "Write down what matters here". */ hint?: string; onSave: (text: string) => Promise<boolean> }) {
  const value = given.replace(/\r\n/g, "\n"); // a form sends its lines that way
  const [text, setText] = useState(value), [side, setSide] = useState<"write" | "both" | "read">(value ? "read" : "write"), [jump, setJump] = useState(0), [state, setState] = useState<keyof typeof STATE>("saved"), [seen, setSeen] = useState(value);
  const box = useRef<HTMLTextAreaElement>(null), now = useRef(value), kept = useRef(value), busy = useRef(false), wait = useRef<ReturnType<typeof setTimeout>>(undefined), finger = useRef(false), id = useId();
  if (seen !== value) { setSeen(value); if (state === "saved" && text.trim() !== value) setText(value); }
  useEffect(() => { if (now.current === kept.current) now.current = kept.current = value; }, [value]);
  const save = async () => {
    clearTimeout(wait.current);
    if (busy.current || now.current === kept.current) return;
    busy.current = true; setState("saving");
    const sent = now.current, ok = await onSave(sent).catch(() => false);
    busy.current = false;
    if (ok) kept.current = sent;
    setState(!ok ? "failed" : now.current === sent ? "saved" : "typing");
    if (ok && now.current !== sent) wait.current = setTimeout(() => void save(), 1200);
  };
  const change = (t: string) => { now.current = t; setText(t); setState("typing"); clearTimeout(wait.current); wait.current = setTimeout(() => void save(), 1200); };
  useEffect(() => { const warn = (e: BeforeUnloadEvent) => { if (now.current !== kept.current) e.preventDefault(); }; window.addEventListener("beforeunload", warn); return () => { window.removeEventListener("beforeunload", warn); clearTimeout(wait.current); }; }, []);
  useLayoutEffect(() => { if (jump) { const t = box.current; t?.focus({ preventScroll: true }); t?.setSelectionRange(t.value.length, t.value.length); } }, [jump]);
  const write = () => { setSide("write"); setJump((n) => n + 1); };
  const read = () => { void save(); if (now.current.trim()) { setSide("read"); setJump(0); } };
  return (
    <section className="fh-markdown-editor" data-fh-side={side} aria-label={name} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) void save(); }}>
      <div className="fh-markdown-editor__bar"><h3 className="fh-markdown-editor__name"><Icon name={icon} tone="pink" />{name}</h3>{side !== "read" && <Tools box={box} />}<SegmentedControl key={`${side}-${jump}`} label={`How to see ${name}`} name={id} value={side} options={[{ value: "write", name: "Write" }, { value: "both", name: "Both" }, { value: "read", name: "Read" }]} onChange={(v) => { if (v === "write") write(); else setSide(v as typeof side); }} /></div>
      <div className="fh-markdown-editor__sides">
        {side !== "read" && <Paper box={box} label={name} hint={hint} text={text} onText={change} onKey={(e) => { if (e.key === "Escape" || (e.key === "Enter" && (e.metaKey || e.ctrlKey))) { e.preventDefault(); read(); } }} />}
        {side !== "write" && <div className="fh-markdown-editor__read" onPointerDown={(e) => { finger.current = e.pointerType !== "mouse"; }} onDoubleClick={write} onClick={(e) => { if (finger.current && side === "read" && !(e.target as HTMLElement).closest("a, label, pre")) write(); }}>{text.trim() ? <Markdown text={text} onTick={(n) => change(tickAt(now.current, n))} /> : <p>Nothing written yet.</p>}</div>}
      </div>
      <div className="fh-markdown-editor__foot"><span role="status">{(text || state !== "saved") && <Badge tone={STATE[state].tone}>{STATE[state].name}</Badge>}</span>{text && <span>{wordCount(text)}</span>}{state === "failed" && <Button size="sm" look="soft" onPress={() => void save()}>Try again</Button>}{side === "read" ? <Button size="sm" look="soft" icon="pen" onPress={write}>Write</Button> : <span {...hold}><Button size="sm" icon="check" disabled={!text.trim()} onPress={read}>Done</Button></span>}</div>
    </section>
  );
}

/** One line that grows as a person writes a remark, with the few tools a remark needs. */
function RemarkBox({ label, start = "", send, onSend, onCancel, onRemove }: { label: string; start?: string; send: string; onSend: (text: string) => Promise<boolean>; onCancel?: () => void; onRemove?: () => void }) {
  const [text, setText] = useState(start.replace(/\r\n/g, "\n")), [busy, setBusy] = useState(false), box = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => { if (onCancel) { const t = box.current; t?.focus(); t?.setSelectionRange(t.value.length, t.value.length); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const go = async () => { if (!text.trim() || busy) return; setBusy(true); const ok = await onSend(text.trim()).catch(() => false); setBusy(false); if (ok) setText(""); };
  return (
    <div className="fh-markdown-editor" data-fh-size="sm" data-written={text ? "" : undefined}>
      <Paper box={box} label={label} hint={label} text={text} onText={setText} onKey={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void go(); } if (e.key === "Escape" && onCancel) { e.preventDefault(); onCancel(); } }} />
      <div className="fh-markdown-editor__foot"><Tools box={box} only={SHORT} />{onRemove && <Button size="sm" look="ghost" onPress={onRemove}>Remove</Button>}{onCancel && <Button size="sm" look="soft" onPress={onCancel}>Cancel</Button>}<span {...hold}><Button size="sm" icon="up" disabled={busy || !text.trim()} onPress={() => void go()}>{send}</Button></span></div>
    </div>
  );
}
export type ThreadRemark = { id: string; who: Who; text: string; time: string };
/** Remarks from the first to the newest, with the box for the next one at the end. Each can be corrected or removed where it stands. */
export function RemarkThread({ label, items, me, onAdd, onChange, onRemove, show = 5 }: { label: string; items: ThreadRemark[]; me: Who; onAdd: (text: string) => Promise<boolean>; onChange: (id: string, text: string) => Promise<boolean>; onRemove: (id: string) => void; /** The newest few; the rest open with a press. */ show?: number }) {
  const [all, setAll] = useState(false), [open, setOpen] = useState<string>(), hidden = all || items.length <= show + 1 ? 0 : items.length - show;
  return (
    <div className="fh-remark-thread">
      {hidden > 0 && <Button look="soft" size="sm" icon="up" onPress={() => setAll(true)}>{`Show ${hidden} earlier`}</Button>}
      {items.length > 0 && <Remarks label={label} items={items.slice(hidden).map((r) => (r.id === open
        ? { who: r.who, time: r.time, text: <RemarkBox label="Change the remark" start={r.text} send="Save" onCancel={() => setOpen(undefined)} onRemove={() => { setOpen(undefined); onRemove(r.id); }} onSend={async (t) => { const ok = t === r.text || (await onChange(r.id, t)); if (ok) setOpen(undefined); return ok; }} /> }
        : { who: r.who, time: r.time, text: <Markdown text={r.text} />, end: <Button look="ghost" size="sm" icon="pen" label={`Change the remark from ${r.time}`} onPress={() => setOpen(r.id)} /> }))} />}
      <div className="fh-remark-thread__new"><Avatar {...me} status={undefined} size="xl" shape="square" quiet /><RemarkBox label="Write a remark" send="Send" onSend={onAdd} /></div>
    </div>
  );
}
