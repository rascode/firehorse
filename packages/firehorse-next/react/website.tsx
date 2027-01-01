"use client";
// The parts website pages share: the header, the opening banner, a section with its title, questions that open and the footer. Each measures its own width, so a phone needs no second version.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Avatar, Badge, Button, DataLine, Icon, Photo, SegmentedControl, type Fact, type IconName, type Person, type Tone } from "./index";
import { JoinedButtons } from "./fields";
import { MenuMark } from "./marks";

type Place = { name: string; href: string };
export type SiteHeaderProps = { /** Said aloud when there is a logo. */ name: string; icon?: IconName; /** A Wordmark, in place of the icon and the name. */ logo?: ReactNode; home: string; links?: (Place & { current?: boolean })[]; signIn?: Place; main?: Place;
  /** joined: the main button and the menu share one pill, and the menu opens on a computer too. quiet: the name and one way to ask for help, while a person pays or signs up. */ look?: "joined" | "quiet"; /** In the joined menu, when it holds more than the links. */ menu?: Place[]; /** quiet: a ChatDock at the right. */ help?: ReactNode };
/** The name, up to five links, a sign in and one main button. */
export function SiteHeader({ name, icon, logo, home, links = [], signIn, main, look, menu, help }: SiteHeaderProps) {
  const [open, setOpen] = useState(false), all = useRef<HTMLElement>(null), more = menu ?? [...links, ...(signIn ? [signIn] : [])];
  useEffect(() => {
    if (!open || look !== "joined") return;
    const away = (e: PointerEvent) => { if (!all.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open, look]);
  return (
    <header className="fh-site-header" ref={all} data-fh-look={look} data-fh-open={open ? "" : undefined} onKeyDown={(e) => { if (e.key === "Escape") { setOpen(false); all.current?.querySelector<HTMLElement>("button[aria-expanded]")?.focus(); } }}>
      <div className="fh-site-header__row">
        <a className="fh-site-header__name" href={home} aria-label={logo ? name : undefined}>{logo ?? <>{icon && <Icon name={icon} />}{name}</>}</a>
        {look !== "quiet" && <nav className="fh-site-header__links" aria-label="Main">{links.map((l) => <a className="fh-site-header__link" key={l.href} href={l.href} aria-current={l.current ? "page" : undefined}>{l.name}</a>)}</nav>}
        <div className="fh-site-header__do">{look === "quiet" ? help : look === "joined" ? <JoinedButtons label="Main actions">{main && <Button go="up" href={main.href}>{main.name}</Button>}<MenuMark open={open} onPress={() => setOpen(!open)} /></JoinedButtons>
          : <>{signIn && <a className="fh-site-header__quiet" href={signIn.href}>{signIn.name}</a>}{main && <Button size="sm" end="right" href={main.href}>{main.name}</Button>}<span className="fh-site-header__menu"><Button look="soft" size="sm" icon={open ? "close" : "list"} label={open ? "Close the menu" : "Open the menu"} onPress={() => setOpen(!open)} /></span></>}</div>
      </div>
      {open && <nav className="fh-site-header__open" aria-label="Main, open">{more.map((l) => <a className="fh-site-header__big" key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.name}<Icon name="right" /></a>)}</nav>}
    </header>
  );
}
/** people stand side by side with `title`, one line for each of them, under their photos. `talk` is a Chat, `more` a LeadCard and a Card. */
export type BannerScene = { people: [ScenePerson, ScenePerson]; title: [string, string]; text: string[]; talk: ReactNode; more: ReactNode };
type ScenePerson = { src: string; name: string; role: string; /** "On shift" */ state?: string };
/** The top of a page: a large title, one paragraph, up to two buttons and a few facts. `side` holds a Gallery, a Photo, a Chat, or a Photo and a Chat together; without it the words sit in the middle. */
export function Banner({ title, text, main, other, facts, side, below, scene, done, note, sideSize, head }: { title: string; text: string; /** Left out when the button is in the card at the side. */ main?: Place & { icon?: IconName }; other?: Place & { icon?: IconName }; facts?: Fact[]; side?: ReactNode; /** Rises from the bottom of a centered banner. */ below?: ReactNode; /** In place of side and below: two people, the talk between them, and what the talk is about. */ scene?: BannerScene; /** A green check above the title: the payment went through. */ done?: boolean; /** Small print under the words: "No account needed." */ note?: string; /** card: the side is one card or one photo as wide as a card. */ sideSize?: "card"; /** split, with no side: the title at the left and its line at the right. */ head?: "split" }) {
  if (scene) return (
    <section className="fh-banner" data-fh-look="scene"><div className="fh-banner__grid">
      <div className="fh-banner__words"><h1 className="fh-banner__title">{title}</h1><div className="fh-banner__lead"><p className="fh-banner__text">{text}</p><div className="fh-banner__do">{main && <Button size="lg" end={main.icon ?? "right"} href={main.href}>{main.name}</Button>}{other && <Button size="lg" look="soft" end={other.icon} href={other.href}>{other.name}</Button>}</div></div></div>
      <div className="fh-banner__scene">
        <div className="fh-banner__who"><div className="fh-banner__pair">{scene.people.map((p) => <Photo key={p.name} src={p.src} alt="" name={p.name} role={p.role} state={p.state} stateTone="green" size="fill" />)}</div>
          <div className="fh-banner__say"><h2 className="fh-banner__say-title">{scene.title.map((t) => <span key={t}>{t}</span>)}</h2>{scene.text.map((t) => <p className="fh-banner__say-text" key={t}>{t}</p>)}{facts && <div className="fh-banner__facts"><DataLine items={facts} /></div>}</div></div>
        {scene.talk}<div className="fh-banner__more">{scene.more}</div>
      </div>
    </div></section>
  );
  return <section className="fh-banner" data-fh-look={side ? undefined : head ?? "center"} data-fh-size={sideSize}><div className="fh-banner__grid"><div className="fh-banner__words">{done && <span className="fh-banner__done"><Icon name="check" /></span>}<h1 className="fh-banner__title">{title}</h1><p className="fh-banner__text">{text}</p>{note && <p className="fh-banner__note">{note}</p>}{(main || other) && <div className="fh-banner__do">{main && <Button size="lg" end={main.icon ?? "right"} href={main.href}>{main.name}</Button>}{other && <Button size="lg" look="soft" end={other.icon} href={other.href}>{other.name}</Button>}</div>}{facts && <div className="fh-banner__facts"><DataLine items={facts} /></div>}</div>{(side ?? below) && <div className="fh-banner__aside">{side ?? below}</div>}</div></section>;
}
/** A name as large as a headline at the left, what it promises at the right, and the talk tucked behind the first screen. The name is the h1. */
export function NameOpening({ name, title, text, main, talk, photos, children }: { /** A Wordmark, size="fill". */ name: ReactNode; title: string; text: string; main: Place; /** A large ChatDock beside the button. */ talk?: ReactNode; /** TalkPhotos. */ photos?: ReactNode; /** An AccountHeader and an Unfold with screens of the product. */ children?: ReactNode }) {
  return <section className="fh-name-opening"><div className="fh-name-opening__top"><h1 className="fh-name-opening__name">{name}</h1><div className="fh-name-opening__words"><h2 className="fh-name-opening__title">{title}</h2><p className="fh-name-opening__text">{text}</p><div className="fh-name-opening__do"><Button size="xl" go="up" href={main.href}>{main.name}</Button>{talk}</div></div>{photos && <div className="fh-name-opening__photos">{photos}</div>}</div>{children && <div className="fh-name-opening__show" data-fh-theme="dark">{children}</div>}</section>;
}
/** Whose screens these are: the business, its state, its owner, and which part shows. */
export function AccountHeader({ id, icon, logo, look, title, text, chips, link, owner, role, tabs, tab, onTab }: { id: string; /** When there is no logo. */ icon?: IconName; /** A picture of its real logo. */ logo?: string; /** stack: its state, owner and button one under another, all the same width. */ look?: "stack"; title: string; text: string; chips?: { name: string; tone: Exclude<Tone, "pink"> }[]; link?: Place; owner?: Person; /** "Owner" */ role?: string; tabs?: { value: string; name: string; icon: IconName }[]; tab?: string; onTab?: (value: string) => void }) {
  return <header className="fh-account-header" data-fh-look={look} data-fh-theme="dark"><div className="fh-account-header__who">{logo ? <img className="fh-account-header__logo" src={logo} alt="" /> : icon && <span className="fh-account-header__icon"><Icon name={icon} /></span>}<div><h2 className="fh-account-header__title" id={id}>{title}</h2><p className="fh-account-header__text">{text}</p></div></div>
    {chips && <div className="fh-account-header__chips">{chips.map((c) => <Badge key={c.name} tone={c.tone}>{c.name}</Badge>)}</div>}
    {(link || owner) && <div className="fh-account-header__side">{link && <a className="fh-account-header__link" href={link.href}>{link.name}<Icon name="open" /></a>}{owner && <span className="fh-account-header__owner"><Avatar {...owner} size="lg" quiet /><span><strong>{owner.name}</strong>{role && <small>{role}</small>}</span></span>}</div>}
    {tabs && <div className="fh-account-header__tabs"><SegmentedControl look="open" label={`Parts of ${title}`} name={`${id}-part`} value={tab ?? tabs[0]!.value} options={tabs} onChange={onTab} /></div>}</header>;
}
/** One part of a page: a large title, one plain line, and at the right a control for what is below. `cols` lays cards side by side. A line break in the title starts a new line. */
export function SiteSection({ id, title, text, end, cols, head, ground, children }: { id: string; title?: string; text?: string; end?: ReactNode; cols?: 2 | 3 | 4 | 6 | /** The last question beside a card. */ "ending"; /** split: the largest title at the left and its line at the right. center: both in the middle. */ head?: "split" | "center"; /** A dark part across the page. */ ground?: "dark"; children?: ReactNode }) {
  return <section className="fh-site-section" id={id} data-fh-head={head} data-fh-look={ground ? "slab" : undefined} data-fh-theme={ground} aria-labelledby={title ? `${id}-title` : undefined}>{title && <div className="fh-site-section__head"><div className="fh-site-section__words"><h2 className="fh-site-section__title" id={`${id}-title`}>{title}</h2>{text && <p className="fh-site-section__text">{text}</p>}</div>{end && <div className="fh-site-section__end">{end}</div>}</div>}{children && (cols ? <div className="fh-site-section__items" data-fh-cols={cols}>{children}</div> : children)}</section>;
}
/** One row for each question. The first one is open; each opens and closes by itself. */
export function Questions({ items, title, id }: { /** Makes it a card of its own, with a large title: beside an AskPanel. */ title?: string; /** Names that card. */ id?: string; items: { icon: IconName; tone?: Tone; question: string; answer: ReactNode }[] }) {
  const rows = items.map((q, n) => <details className="fh-questions__row" key={q.question} open={n === 0}><summary className="fh-questions__ask"><Icon name={q.icon} size="lg" tone={q.tone} /><h3 className="fh-questions__words">{q.question}</h3><Icon name="right" /></summary><div className="fh-questions__answer">{q.answer}</div></details>);
  return title ? <section className="fh-questions" data-fh-look="card" aria-labelledby={id}><h2 className="fh-questions__title" id={id}>{title}</h2>{rows}</section> : <div className="fh-questions">{rows}</div>;
}
/** One last ask, up to three short columns and the small print. */
export type SiteFooterProps = { name: string; about?: string; ask?: Place & { title: string }; columns?: { title: string; links: Place[] }[]; print: string; social?: Place[]; /** slab: a dark block with round corners. quiet: one line, while a person pays or signs up. */ look?: "slab" | "quiet"; /** slab: a Wordmark in place of the name. */ logo?: ReactNode; /** slab: whose work this is, a Wordmark with its mark, beside the small print. */ maker?: ReactNode };
export function SiteFooter({ name, about, ask, columns = [], print, social, look, logo, maker }: SiteFooterProps) {
  const small = social && <nav className="fh-site-footer__social" aria-label={look === "quiet" ? "Small print" : "Social"}>{social.map((s) => <a className="fh-site-footer__link" key={s.href} href={s.href}>{s.name}</a>)}</nav>;
  if (look === "quiet") return <footer className="fh-site-footer" data-fh-look="quiet"><div className="fh-site-footer__in"><div className="fh-site-footer__end"><span className="fh-site-footer__safe"><Icon name="lock" />{print}</span>{small}</div></div></footer>;
  return <footer className="fh-site-footer" data-fh-look={look} data-fh-theme={look === "slab" ? "dark" : undefined}><div className="fh-site-footer__in">{ask && <div className="fh-site-footer__ask"><h2 className="fh-site-footer__title">{ask.title}</h2><Button size="lg" end="right" href={ask.href}>{ask.name}</Button></div>}<div className="fh-site-footer__cols"><div>{logo ?? <p className="fh-site-footer__name">{name}</p>}{about && <p className="fh-site-footer__about">{about}</p>}</div>{columns.map((c) => <div key={c.title}><h3 className="fh-site-footer__head">{c.title}</h3><ul className="fh-site-footer__list">{c.links.map((l) => <li key={l.href}><a className="fh-site-footer__link" href={l.href}>{l.name}</a></li>)}</ul></div>)}</div><div className="fh-site-footer__end">{maker}<span>{print}</span>{small}</div></div></footer>;
}
