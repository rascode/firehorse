"use client";
// The three parts every website page shares: the header, the opening banner and the footer. Each measures its own width, so a phone needs no second version.
import { useState, type ReactNode } from "react";
import { Button, DataLine, Icon, type Fact, type IconName } from "./index";

type Place = { name: string; href: string };
/** The name, up to four links, a sign in and one main button. */
export function SiteHeader({ name, icon, home, links, signIn, main }: { name: string; icon: IconName; home: string; links: (Place & { current?: boolean })[]; signIn?: Place; main: Place }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="fh-site-header" data-fh-open={open ? "" : undefined} onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
      <div className="fh-site-header__row">
        <a className="fh-site-header__name" href={home}><Icon name={icon} />{name}</a>
        <nav className="fh-site-header__links" aria-label="Main">{links.map((l) => <a className="fh-site-header__link" key={l.href} href={l.href} aria-current={l.current ? "page" : undefined}>{l.name}</a>)}</nav>
        <div className="fh-site-header__do">{signIn && <a className="fh-site-header__quiet" href={signIn.href}>{signIn.name}</a>}<Button size="sm" end="right" href={main.href}>{main.name}</Button><span className="fh-site-header__menu"><Button look="soft" size="sm" icon={open ? "close" : "list"} label={open ? "Close the menu" : "Open the menu"} onPress={() => setOpen(!open)} /></span></div>
      </div>
      {open && <nav className="fh-site-header__open" aria-label="Main, open">{[...links, ...(signIn ? [signIn] : [])].map((l) => <a className="fh-site-header__big" key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.name}<Icon name="right" /></a>)}</nav>}
    </header>
  );
}
/** The top of a page: a large title, one paragraph, up to two buttons and a few facts. `side` holds a Gallery, a Photo or a Chat; without it the words sit in the middle. */
export function Banner({ title, text, main, other, facts, side, below }: { title: string; text: string; main: Place & { icon?: IconName }; other?: Place & { icon?: IconName }; facts?: Fact[]; side?: ReactNode; /** Rises from the bottom of a centered banner. */ below?: ReactNode }) {
  return <section className="fh-banner" data-fh-look={side ? undefined : "center"}><div className="fh-banner__grid"><div className="fh-banner__words"><h1 className="fh-banner__title">{title}</h1><p className="fh-banner__text">{text}</p><div className="fh-banner__do"><Button size="lg" end={main.icon ?? "right"} href={main.href}>{main.name}</Button>{other && <Button size="lg" look="soft" end={other.icon} href={other.href}>{other.name}</Button>}</div>{facts && <div className="fh-banner__facts"><DataLine items={facts} /></div>}</div>{(side ?? below) && <div className="fh-banner__aside">{side ?? below}</div>}</div></section>;
}
/** One last ask, up to three short columns and the small print. */
export function SiteFooter({ name, about, ask, columns, print, social }: { name: string; about: string; ask?: Place & { title: string }; columns: { title: string; links: Place[] }[]; print: string; social?: Place[] }) {
  return <footer className="fh-site-footer"><div className="fh-site-footer__in">{ask && <div className="fh-site-footer__ask"><h2 className="fh-site-footer__title">{ask.title}</h2><Button size="lg" end="right" href={ask.href}>{ask.name}</Button></div>}<div className="fh-site-footer__cols"><div><p className="fh-site-footer__name">{name}</p><p className="fh-site-footer__about">{about}</p></div>{columns.map((c) => <div key={c.title}><h3 className="fh-site-footer__head">{c.title}</h3><ul className="fh-site-footer__list">{c.links.map((l) => <li key={l.href}><a className="fh-site-footer__link" href={l.href}>{l.name}</a></li>)}</ul></div>)}</div><div className="fh-site-footer__end"><span>{print}</span>{social && <nav className="fh-site-footer__social" aria-label="Social">{social.map((s) => <a className="fh-site-footer__link" key={s.href} href={s.href}>{s.name}</a>)}</nav>}</div></div></footer>;
}
