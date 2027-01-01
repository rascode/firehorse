"use client";
// Code, in one look: a file, a change, a call and its answer, a run, a problem, a manifest, and a list of files.
import { useId, useRef, useState, type ReactNode } from "react";
import { ActionRow, Button, Icon, SegmentedControl, TitleBar, type IconName, type Tone } from "./index";
import { TypeTag, type FieldHolds } from "./data";

export type CodeLanguage = "ts" | "json" | "yaml" | "shell" | "text";
type Bit = "key" | "text" | "number" | "yes" | "word" | "note";
const WORDS = /^(async|await|const|let|var|function|return|try|catch|if|else|for|of|in|new|export|import|from|interface|type|class|extends|this|default|throw|while|switch|case)$/;
const SPLIT = /(\/\/.*$|#\s.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\$[A-Z_]+\b|[A-Za-z_][\w-]*|\d+(?:\.\d+)?)/;
/** Gives the parts of one line their colors. A small reader, not a full one: what it can not name stays plain. */
function paint(line: string, language: CodeLanguage): ReactNode[] {
  if (language === "text") return [line];
  const parts = line.split(SPLIT);
  return parts.map((p, n) => {
    if (n % 2 === 0 || !p) return p;
    const next = parts[n + 1] ?? "", key = /^\s*:/.test(next);
    let c: Bit | undefined;
    if (/^(\/\/|#\s)/.test(p)) c = "note"; else if (/^["'`]/.test(p)) c = language === "json" && key ? "key" : "text"; else if (/^\d/.test(p)) c = "number"; else if (/^(true|false|null|undefined)$/.test(p)) c = "yes";
    else if (language === "ts" && WORDS.test(p)) c = "word"; else if (language === "ts" && /^\s*\(/.test(next)) c = "key"; else if (language === "yaml" && key) c = "key"; else if (language === "shell" && (p[0] === "$" || key)) c = p[0] === "$" ? "text" : "key";
    return c ? <span key={n} data-fh-code={c}>{p}</span> : p;
  });
}
export type CodeLine = string | { text: string; /** Its own number, where lines are left out. */ n?: number; /** picked: worth a look. added and removed: a change. wrong: has a problem. */ mark?: "picked" | "added" | "removed" | "wrong"; /** The word that is wrong. */ word?: string };
const MARKS = { picked: "", added: "+", removed: "-", wrong: "" } as const, SAYS = { picked: "Picked out: ", added: "Added: ", removed: "Removed: ", wrong: "Problem: " } as const;
/** Lines of code on their own block. */
export function CodeLines({ lines, language = "ts", numbers = true, from = 1, label, most }: { lines: CodeLine[]; language?: CodeLanguage; numbers?: boolean; from?: number; label: string; /** How many show before the rest waits behind a button. */ most?: number }) {
  const shown = most ? lines.slice(0, most) : lines;
  return <pre className="fh-code-lines" data-fh-numbers={numbers ? "" : undefined} tabIndex={0} role="region" aria-label={label}><code>{shown.map((l, n) => {
    const o = typeof l === "string" ? { text: l } : l, at = o.n ?? from + n, bad = o.word ? o.text.split(o.word) : undefined;
    return <span className="fh-code-lines__line" key={n} data-fh-mark={o.mark}>{numbers && <span className="fh-code-lines__n" aria-hidden="true">{at}{o.mark && MARKS[o.mark] && <b>{MARKS[o.mark]}</b>}</span>}{o.mark && <span className="fh-sr-only">{SAYS[o.mark]}</span>}{bad ? <>{paint(bad[0]!, language)}<u>{o.word}</u>{paint(bad.slice(1).join(o.word!), language)}</> : paint(o.text, language)}{"\n"}</span>;
  })}</code></pre>;
}
/** Words of code inside a sentence. */
export function CodeWord({ children }: { children: string }) { return <code className="fh-code-lines__word">{children}</code>; }

export type CodeView = { key: string; name: string; icon?: IconName; tone?: Tone; body: ReactNode; /** What Copy copies on this view. */ copy?: string };
export type CodeCardProps = {
  id: string; title: string; sub?: string; icon?: IconName; tone?: Tone; badge?: ReactNode;
  /** One view, or two to switch between. */ views: CodeView[];
  /** What is wrong, in words. */ problem?: ReactNode; foot?: { icon?: IconName; text: ReactNode; end?: ReactNode }; actions?: ReactNode;
};
export function CodeCard({ id, title, sub, icon = "code", tone = "sky", badge, views, problem, foot, actions }: CodeCardProps) {
  const name = useId(), [at, setAt] = useState(views[0]!.key), [said, setSaid] = useState("Copy"), box = useRef<HTMLDivElement>(null), view = views.find((v) => v.key === at) ?? views[0]!;
  const copy = async () => { const text = view.copy ?? ""; try { await navigator.clipboard.writeText(text); setSaid("Copied"); } catch { const s = getSelection(), p = box.current?.querySelector("pre"); if (s && p) s.selectAllChildren(p); setSaid("Press Ctrl+C or Cmd+C"); } setTimeout(() => setSaid("Copy"), 2500); };
  return <article className="fh-code-card" aria-labelledby={id}><div className="fh-code-card__top"><TitleBar id={id} title={title} sub={sub} icon={icon} tone={tone} end={<>{badge}{views.length > 1 && <SegmentedControl label={`How to see ${title}`} name={name} value={at} onChange={setAt} options={views.map((v) => ({ value: v.key, name: v.name, icon: v.icon, tone: v.tone }))} />}{view.copy !== undefined && <Button look="soft" size="sm" icon={said === "Copied" ? "check" : "copy"} label={said === "Copy" ? `Copy ${title}` : said} onPress={copy} />}</>} /></div>
    <span className="fh-sr-only" role="status">{said === "Copy" ? "" : said}</span><div className="fh-code-card__body" ref={box}>{view.body}</div>
    {problem && <p className="fh-code-card__problem"><Icon name="warning" size="sm" tone="red" /><span>{problem}</span></p>}{foot && <p className="fh-code-card__foot">{foot.icon && <Icon name={foot.icon} size="sm" />}<span>{foot.text}</span>{foot.end}</p>}{actions && <div className="fh-code-card__acts"><ActionRow look="fill">{actions}</ActionRow></div>}</article>;
}
/** A long file: the first lines, then the rest on a press. */
export function LongFile({ lines, first = 8, ...card }: Omit<CodeCardProps, "views" | "actions"> & { lines: string[]; first?: number; language?: CodeLanguage }) {
  const [all, setAll] = useState(false), { language, ...rest } = card;
  return <CodeCard {...rest} views={[{ key: "file", name: "File", copy: lines.join("\n"), body: <CodeLines lines={lines} language={language} label={card.title} most={all ? undefined : first} /> }]} actions={lines.length > first + 1 && <Button look="soft" icon="sort" onPress={() => setAll(!all)}>{all ? "Show fewer lines" : `Show ${lines.length - first} more lines`}</Button>} />;
}
export type RunLine = { name: string; state: "passed" | "failed" | "running"; time?: string };
/** A command and what it said. */
export function RunLines({ command, lines, sum }: { command: string; lines: RunLine[]; sum?: string }) {
  return <div className="fh-code-lines" data-fh-look="run"><p><span aria-hidden="true">$ </span>{command}</p><ul>{lines.map((l) => <li key={l.name} data-fh-state={l.state}>{l.state === "running" ? <span className="fh-spinner" aria-hidden="true" /> : <Icon name={l.state === "passed" ? "check" : "close"} size="sm" />}<span>{l.name}<span className="fh-sr-only">, {l.state}</span></span><span>{l.time}</span></li>)}</ul>{sum && <p>{sum}</p>}</div>;
}

export type ManifestRow = { name: string; icon: IconName; tone?: Tone; must?: boolean; /** What stands at the right: what it holds, a word, or small pictures. */ holds?: FieldHolds; word?: string; pictures?: { icon: IconName; tone?: Tone; name: string }[]; rows?: ManifestRow[]; /** Its place in the file. */ path?: string; open?: boolean };
/** A file as rows a person can read. A row with more inside opens. */
export function ManifestRows({ rows, label, onPick, picked }: { rows: ManifestRow[]; label: string; onPick?: (path: string) => void; picked?: string }) {
  const [now, setNow] = useState(picked);
  const end = (r: ManifestRow) => <span className="fh-manifest__end">{r.holds && <TypeTag {...r.holds} />}{r.word}{r.pictures && <span className="fh-manifest__pictures">{r.pictures.map((p) => <span key={p.name} data-fh-tone={p.tone}><Icon name={p.icon} size="sm" /><span className="fh-sr-only">{p.name} </span></span>)}</span>}</span>;
  const list = (all: ManifestRow[], at: string): ReactNode => <ul aria-label={at ? undefined : label}>{all.map((r) => { const path = r.path ?? (at ? `${at}.${r.name}` : r.name), head = <><Icon name={r.icon} size="sm" /><span className="fh-manifest__name">{r.name}{r.must && <span className="fh-field-list__must"><span className="fh-sr-only">, needed</span></span>}{r.rows && <small>{r.rows.length}</small>}</span></>;
    return <li key={r.name} data-fh-tone={r.tone}>{r.rows ? <details open={r.open}><summary className="fh-manifest__row">{head}<Icon name="right" size="sm" />{end(r)}</summary>{list(r.rows, path)}</details> : <button type="button" className="fh-manifest__row" aria-pressed={now === path} onClick={() => { setNow(path); onPick?.(path); }}>{head}{end(r)}</button>}</li>; })}</ul>;
  return <div className="fh-manifest">{list(rows, "")}</div>;
}
/** The card for a manifest: rows, or the file itself. */
export function Manifest({ id, title, sub, rows, file, language = "json", picked, sum, folded }: { id: string; title: string; sub: string; rows: ManifestRow[]; file: string; language?: CodeLanguage; picked?: string; /** In place of the path, such as "8 fields, 7 facets". */ sum?: string; folded?: boolean }) {
  const [path, setPath] = useState(picked), lines = file.split("\n"), last = path?.split(".").filter((p) => p !== "type").pop();
  return <CodeCard id={id} title={title} sub={sub} tone="violet" views={[{ key: "rows", name: "Rows", icon: "list", tone: "sky", copy: file, body: <ManifestRows rows={folded ? rows.map((r) => ({ ...r, open: false })) : rows} label={title} picked={path} onPick={setPath} /> }, { key: "file", name: language.toUpperCase(), icon: "code", tone: "violet", copy: file, body: <CodeLines lines={lines.map((t) => (last && new RegExp(`^\\s*"?${last}"?\\s*:`).test(t) ? { text: t, mark: "picked" as const } : t))} language={language} label={`${title}, the file`} /> }]} foot={{ icon: path ? "place" : undefined, text: path ? <code>{path}</code> : sum, end: path ? <span>{lines.length} lines</span> : undefined }} />;
}
export type FileItem = { name: string; icon?: IconName; tone?: Tone; added?: number; removed?: number; href?: string; onOpen?: () => void };
export function FileList({ files, label }: { files: FileItem[]; label: string }) {
  return <ul className="fh-file-list" aria-label={label}>{files.map((f) => { const inside = <><Icon name={f.icon ?? "file"} size="sm" tone={f.tone} /><span className="fh-file-list__name">{f.name}</span>{f.added !== undefined && <span className="fh-file-list__plus">+{f.added}<span className="fh-sr-only"> lines added</span></span>}{f.removed !== undefined && <span className="fh-file-list__minus">-{f.removed}<span className="fh-sr-only"> lines removed</span></span>}<Icon name="right" size="sm" /></>; return <li key={f.name}>{f.href ? <a className="fh-file-list__row" href={f.href}>{inside}</a> : <button type="button" className="fh-file-list__row" onClick={f.onOpen}>{inside}</button>}</li>; })}</ul>;
}
