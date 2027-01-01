"use client";
// What a finished piece of work leaves behind: the medal, the certificate and its small sticker, the sign-off, and the climb from level to level.
import { useEffect, useId, useRef, type ReactNode } from "react";
import { ActionRow, Avatar, Icon, type Fact, type IconName, type Person } from "./index";
import { BarCode, Plate, Seal, Signature, SquareCode } from "./marks";
import { CopyButton } from "./tracking";

export type Metal = "platinum" | "rainbow" | "opal" | "gold";
export type Material = "plain" | "blue" | Metal;
type Css = React.CSSProperties;

export type MedalProps = { words: string; metal: Metal; /** A picture set inside it like a watch dial. */ dial?: string; icon?: IconName; size?: "sm" | "lg" };
/** `words` run around the edge; part them with • */
export function Medal({ words, metal, dial, icon = "check", size }: MedalProps) {
  const id = useId();
  return <span className="fh-medal" data-fh-metal={metal} data-fh-size={size} role="img" aria-label={words.replace(/\s*•\s*/g, ", ").replace(/, $/, "")}>
    <i className="fh-medal__whole" /><i className="fh-medal__edge" />{dial && <i className="fh-medal__dial" style={{ "--_dial": `url("${dial}")` } as Css} />}<i className="fh-medal__rose" /><i className="fh-medal__core" />
    <svg viewBox="0 0 240 240" aria-hidden="true"><defs><path id={id} d="M28 120a92 92 0 1 1 184 0a92 92 0 1 1-184 0" /></defs><text textLength="560" lengthAdjust="spacing"><textPath href={`#${id}`}>{words}</textPath></text>{icon === "check" ? <path d="M106 121l10 10 19-21" /> : <g transform="translate(102 102) scale(1.5)"><Icon name={icon} /></g>}</svg>
    <i className="fh-medal__glint" /></span>;
}

export type Stamp = { name: string; on: boolean };
/** Small stamps, one for each time or each part. `linked` joins them with a line. */
export function StampRow({ title, note, stamps, linked, metal = "rainbow" }: { title: string; note: string; stamps: Stamp[]; linked?: boolean; metal?: Metal }) {
  return <div className="fh-stamp-row" data-fh-metal={metal} data-fh-linked={linked ? "" : undefined}><p className="fh-stamp-row__top"><strong>{title}</strong><span>{note}</span></p><ul className="fh-stamp-row__all">{stamps.map((s) => <li key={s.name} data-fh-on={s.on ? "" : undefined}><span className="fh-stamp-row__stamp">{s.on && <Icon name="check" />}</span>{s.name}<span className="fh-sr-only">{s.on ? ", stamped" : ", not yet"}</span></li>)}</ul></div>;
}

const isMetal = (m: Material): m is Metal => m !== "plain" && m !== "blue";
/** Moves the light on a metal piece with the pointer, or with the tilt of a phone. Still when a person asks for less motion. */
function useLight(on: boolean) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current; if (!on || !el) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)"), in01 = (n: number) => Math.min(1, Math.max(0, n)).toFixed(3);
    const set = (x: number, y: number) => { el.style.setProperty("--_lx", in01(x)); el.style.setProperty("--_ly", in01(y)); };
    const move = (e: PointerEvent) => { if (calm.matches || e.pointerType === "touch") return; const r = el.getBoundingClientRect(); el.dataset.fhHeld = ""; set((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
    const rest = () => { delete el.dataset.fhHeld; el.style.removeProperty("--_lx"); el.style.removeProperty("--_ly"); };
    const tilt = (e: DeviceOrientationEvent) => { if (calm.matches || "fhHeld" in el.dataset || e.gamma == null || e.beta == null) return; set(0.5 + e.gamma / 50, 0.5 + (e.beta - 45) / 60); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", rest); addEventListener("deviceorientation", tilt);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", rest); removeEventListener("deviceorientation", tilt); };
  }, [on]);
  return ref;
}

export type CertificateProps = {
  material: Material; /** Who gives it. */ maker: string; /** What it covers, as a plate. */ plate?: { top: string; word: string };
  name: string; line?: string; sealWords: string; icon?: IconName; dial?: string;
  /** Two facts side by side. */ facts?: { name: string; value: string }[]; covers?: { icon: IconName; text: string }[]; /** A StampRow. */ stamps?: ReactNode;
  signed?: { by: string; picture: string }; code: string; square?: { path: string; size: number; label: string }; proof?: { name: string; value: string; code?: boolean }[];
  /** At the foot, such as what comes with it. */ foot?: { icon: IconName; title: string; text: string };
  /** sm: the sticker for the windshield. */ size?: "sm"; level?: 2 | 3;
};
export function Certificate({ material, maker, plate, name, line, sealWords, icon, dial, facts, covers, stamps, signed, code, square, proof, foot, size, level = 3 }: CertificateProps) {
  const metal = isMetal(material), ref = useLight(metal), H = `h${level}` as "h2" | "h3";
  const seal = metal ? <Medal words={sealWords} metal={material} dial={dial} icon={icon} size={size} /> : <Seal words={sealWords} state={material === "plain" ? "waiting" : "done"} tone="sky" icon={icon ?? (material === "plain" ? "drop" : "sparkle")} size={size} />;
  const ring = material === "opal" && <span className="fh-certificate__ring" aria-hidden="true">{[0, 1, 2].map((n) => <i key={n}><span /></i>)}</span>;
  if (size === "sm") return <article ref={ref} className="fh-certificate" data-fh-material={material} data-fh-size="sm" data-fh-theme={metal ? "dark" : undefined}>{metal && <i className="fh-certificate__net" />}{ring}
    <div className="fh-certificate__seal">{seal}</div><div className="fh-certificate__name"><H>{name}</H>{line && <p>{line}</p>}{facts?.slice(0, 1).map((f) => <p className="fh-certificate__fact" key={f.name}><span>{f.name}</span><strong>{f.value}</strong></p>)}</div><BarCode value={code} /></article>;
  return <article ref={ref} className="fh-certificate" data-fh-material={material} data-fh-theme={metal ? "dark" : undefined}>{metal && <i className="fh-certificate__net" />}{ring}
    <header className="fh-certificate__top"><strong>{maker}</strong>{plate && <Plate top={plate.top} look="line">{plate.word}</Plate>}</header>
    <div className="fh-certificate__seal">{seal}</div><div className="fh-certificate__name"><H>{name}</H>{line && <p>{line}</p>}</div>
    {facts && <dl className="fh-certificate__facts">{facts.map((f) => <div key={f.name}><dt>{f.name}</dt><dd>{f.value}</dd></div>)}</dl>}
    {covers && <ul className="fh-certificate__covers">{covers.map((c) => <li key={c.text}><Icon name={c.icon} />{c.text}</li>)}</ul>}
    {stamps}
    {signed && <div className="fh-certificate__signed"><img src={signed.picture} alt={`Signed by ${signed.by}`} /><small>Signed by {signed.by}</small></div>}
    <i className="fh-certificate__rule" />
    {(square || proof) && <div className="fh-certificate__proof">{square && <SquareCode {...square} />}{proof && <dl>{proof.map((p) => <div key={p.name}><dt>{p.name}</dt><dd>{p.code ? <code>{p.value}</code> : p.value}</dd></div>)}</dl>}</div>}
    <BarCode value={code} />
    {foot && <div className="fh-certificate__foot"><Icon name={foot.icon} size="lg" /><p><strong>{foot.title}</strong>{foot.text}</p></div>}
  </article>;
}

/** The glass of a car, with its stickers on it. On a phone the glass goes and the stickers stay. */
export function Windshield({ children, label }: { children: ReactNode; label: string }) {
  return <section className="fh-windshield" aria-label={label}><svg viewBox="0 0 1520 420" preserveAspectRatio="none" aria-hidden="true"><path d="M150 14Q760-8 1370 14Q1408 16 1424 50L1508 372Q1514 402 1480 404Q760 432 40 404Q6 402 12 372L96 50Q112 16 150 14z" /><path d="M168 34Q760 12 1352 34Q1386 36 1398 62L1476 360Q1480 382 1456 384Q760 410 64 384Q40 382 44 360L122 62Q134 36 168 34z" /><path d="M690 24v34q0 16 18 16h104q18 0 18-16V24" /></svg><div className="fh-windshield__all">{children}</div></section>;
}

export type ClimbStep = { name: string; price: string; note?: string; material: Material | "empty" | "later" };
/** What each step costs when everything already paid counts. */
export function Climb({ steps, label }: { steps: ClimbStep[]; label: string }) {
  return <ol className="fh-climb" aria-label={label}>{steps.map((s) => <li className="fh-climb__step" key={s.name} data-fh-material={s.material}><i className="fh-climb__dot" /><span className="fh-climb__name">{s.name}</span><strong className="fh-climb__price">{s.price}</strong>{s.note && <span className="fh-climb__note">{s.note}</span>}</li>)}</ol>;
}

export type SignOffProps = {
  title: string; who: Person; /** Waiting for the name, or signed. */ signed?: { picture: string; note?: string; on: string; iso?: string };
  sealWords: string; counts: Fact[]; /** The one-minute card that says what is signed. */ brief: { title: string; onOpen: () => void };
  checksum: { value: string; from: string }; actions?: ReactNode; id: string;
};
export function SignOff({ title, who, signed, sealWords, counts, brief, checksum, actions, id }: SignOffProps) {
  const short = `${checksum.value.slice(0, 8)} … ${checksum.value.slice(-8)}`;
  return <article className="fh-sign-off" aria-labelledby={id} data-fh-signed={signed ? "" : undefined}>
    <div className="fh-sign-off__who"><Avatar {...who} status={undefined} size="3xl" shape="square" quiet /><div><p className="fh-sign-off__kick">{signed ? "Signed off" : "Your sign-off"}</p><h3 className="fh-sign-off__title" id={id}>{title}</h3></div></div>
    <div className="fh-sign-off__seal"><Seal words={sealWords} state={signed ? "done" : "waiting"} icon={signed ? "check" : "pen"} /></div>
    <ul className="fh-sign-off__counts">{counts.map((c, n) => <li key={n}><Icon name={c.icon} size="sm" /><strong>{c.value}</strong> {c.name}</li>)}</ul>
    <div className="fh-sign-off__line"><Signature name={who.name} picture={signed?.picture} note={signed?.note} /></div>
    <div className="fh-sign-off__rows">
      <div className="fh-sign-off__row"><button type="button" className="fh-sign-off__open" onClick={brief.onOpen}><Icon name="book" /><b>Brief</b><span>{brief.title}</span><Icon name="open" size="sm" /></button><span className="fh-sign-off__state" data-fh-tone={signed ? "green" : "amber"}><Icon name={signed ? "check" : "clock"} size="sm" />{signed ? "Approved" : "Waiting for you"}</span></div>
      <div className="fh-sign-off__row"><details><summary className="fh-sign-off__open"><Icon name="hash" /><b>Checksum</b><code>{short}</code><Icon name="right" size="sm" /></summary><dl><dt>SHA-256</dt><dd><code>{checksum.value}</code></dd><dt>Taken from</dt><dd><code>{checksum.from}</code></dd></dl></details><CopyButton text={checksum.value} what="the checksum" /></div>
      <div className="fh-sign-off__row"><span className="fh-sign-off__open"><Icon name="clock" /><b>Date stamp</b>{signed ? <time dateTime={signed.iso}><code>{signed.on}</code></time> : <span className="fh-sign-off__none">Set the moment you sign</span>}</span>{signed && <CopyButton text={signed.iso ?? signed.on} what="the date stamp" />}</div>
    </div>
    {actions && <ActionRow>{actions}</ActionRow>}
  </article>;
}
