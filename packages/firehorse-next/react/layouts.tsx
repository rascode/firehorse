"use client";
// The page layouts. A page picks one, fills its named parts with library pieces and stops there: a layout has no part for anything else.
import type { ComponentProps, ReactNode } from "react";
import { AppShell, AskButton, Avatar, Badge, Button, Band, DataLine, EditBanner, FindButton, LeadCard, Loading, Notice, PageHeader, type PageHeaderProps, PageStack, Rail, State, Tabs, TopBar, type BadgeProps, type Fact, type IconName, type LeadCardProps, type Person, type RailItem, type Tone } from "./index";
import { ProfilePicker } from "./interactive";
import { Collection, type CollectionProps } from "./collection";
import { Banner, SiteFooter, SiteHeader } from "./website";
import { Markdown } from "./writing";

/** What stays the same on every page of Helm, or of a client's side. */
export type FrameProps = {
  home: { name: string; href: string; icon: IconName }; areas: RailItem[]; settings?: RailItem[];
  trail: { name: string; href?: string }[]; me: Person; account: { name: string; onPress: () => void }[];
  onFind?: () => void; ask?: { agent: Person; onOpen: () => void };
  /** SidePanel and TalkPanel go here. They open over the page. */ over?: ReactNode;
  theme?: "dark" | "light"; view?: "client";
};
export type PageHead = PageHeaderProps;
export type PageTabs = { name: string; href: string; current?: boolean; count?: number }[];
/** One to four, always on one row. */
export type Leads = [LeadCardProps] | [LeadCardProps, LeadCardProps] | [LeadCardProps, LeadCardProps, LeadCardProps] | [LeadCardProps, LeadCardProps, LeadCardProps, LeadCardProps];
/** Stands in for everything under the breadcrumb. */
export type WholePage = { kind: "loading" } | { kind: "empty" | "error"; title: string; text: string; icon?: IconName; action: ReactNode };

function Frame({ home, areas, settings, trail, me, account, onFind, ask, over, theme, view, instead, children }: FrameProps & { instead?: WholePage; children: ReactNode }) {
  const here = trail[trail.length - 1]?.name ?? "the page";
  return (
    <AppShell theme={theme} view={view} rail={<Rail home={home} items={areas} end={settings} />} bar={<TopBar trail={trail} end={<>{onFind && <FindButton onOpen={onFind} />}{ask && <AskButton agent={ask.agent} onOpen={ask.onOpen} />}<ProfilePicker person={me} items={account} /></>} />}>
      {instead?.kind === "loading" ? <Loading shape="page" label={`Opening ${here}`} /> : instead ? <State {...instead} level={1} /> : children}{over}
    </AppShell>
  );
}
const LeadRow = ({ leads, framed }: { leads: Leads; framed?: boolean }) => <Band cols={leads.length === 1 ? undefined : leads.length} framed={framed} phone="swipe">{leads.map((l) => <LeadCard key={l.id} {...l} />)}</Band>;

export type OverviewProps = FrameProps & {
  head: PageHead; tabs?: PageTabs; /** A BandLead with one card beside it: the greeting on a client page. */ opening?: [ReactNode, ReactNode]; /** What needs a person, and what sits beside it. */ first?: [ReactNode] | [ReactNode, ReactNode]; leads?: Leads;
  /** Bands, in the order they matter. */ children?: ReactNode; /** A docked Chat. */ talk?: ReactNode; instead?: WholePage;
};
/** Many things at a glance: Today, an area's front page, the client's Agents page. */
export function Overview({ head, tabs, opening, first, leads, children, talk, instead, ...frame }: OverviewProps) {
  return <Frame {...frame} instead={instead}><PageStack><PageHeader {...head} />{tabs && <Tabs label={head.title} items={tabs} />}{opening && <Band framed cols="wide-side">{opening[0]}{opening[1]}</Band>}{leads && <LeadRow leads={leads} framed />}{first && <Band cols={first.length === 2 ? 2 : undefined}>{first[0]}{first[1]}</Band>}{children}{talk}</PageStack></Frame>;
}

export type RecordProps = FrameProps & {
  head: PageHead; tabs?: PageTabs; leads?: Leads; /** The story: about, work, activity. */ main: ReactNode; /** The facts: details, people, files. */ side: ReactNode;
  /** While a person changes the record, the buttons, tabs and figures step aside; main and side hold cards of fields. */ editing?: { changes: number; onSave: () => void; onCancel: () => void }; instead?: WholePage;
};
/** One thing and everything about it: a client, a person, an agent, a key, an invoice. */
export function Record({ head, tabs, leads, main, side, editing, instead, ...frame }: RecordProps) {
  return (
    <Frame {...frame} instead={instead}>
      <div className="fh-page-detail">
        <div className="fh-page-detail__header"><PageStack>{editing && <EditBanner name={head.title} {...editing} />}<PageHeader {...head} actions={editing ? undefined : head.actions} />{!editing && tabs && <Tabs label={head.title} items={tabs} />}{!editing && leads && <LeadRow leads={leads} framed />}</PageStack></div>
        <div className="fh-page-detail__main">{main}</div><div className="fh-page-detail__aside">{side}</div>
      </div>
    </Frame>
  );
}

export type ListProps = FrameProps & Omit<CollectionProps, "view"> & { /** Which view is open, when the page keeps it. */ show?: CollectionProps["view"]; head: PageHead; /** Saved ways to look at the list, with a count each. */ tabs?: PageTabs; leads?: Leads; /** How the last press went, or something the whole list needs. */ note?: { icon: IconName; tone?: Tone; title: string; sub?: string; action?: ReactNode }; instead?: WholePage };
/** Many of one thing: clients, goals, keys, work. The page gives the things once; a person picks table, cards, lanes or timeline. */
export function ListPage({ head, tabs, leads, note, instead, home, areas, settings, trail, me, account, onFind, ask, over, theme, view, show, ...list }: ListProps) {
  return <Frame {...{ home, areas, settings, trail, me, account, onFind, ask, over, theme, view, instead }}><PageStack><PageHeader {...head} />{tabs && <Tabs label={head.title} items={tabs} />}{leads && <LeadRow leads={leads} framed />}{note && <Notice {...note} />}<Collection {...list} view={show} /></PageStack></Frame>;
}

export type WorkspaceProps = FrameProps & {
  title: string; sub?: string; back: { name: string; href: string }; state?: { name: string; tone?: BadgeProps["tone"] }; actions: ReactNode;
  /** Outline and PartTray. */ tray?: ReactNode; /** What is being made. */ children: ReactNode; /** Settings for the picked part. */ inspector?: ReactNode; instead?: WholePage;
};
/** A full-height tool: writing, drawing a page, the store's studio. */
export function Workspace({ title, sub, back, state, actions, tray, children, inspector, instead, ...frame }: WorkspaceProps) {
  return (
    <Frame {...frame} instead={instead}>
      <div className="fh-page-editor">
        <header className="fh-page-editor__toolbar"><Button look="soft" size="sm" icon="left" href={back.href} label={`Back to ${back.name}`} /><h1 className="fh-page-editor__title">{title}{sub && <small>{sub}</small>}</h1>{state && <Badge tone={state.tone}>{state.name}</Badge>}<div className="fh-page-editor__do">{actions}</div></header>
        <div className="fh-page-editor__canvas">{children}</div>{tray && <div className="fh-page-editor__tray">{tray}</div>}{inspector && <aside className="fh-page-editor__inspector" aria-label="Settings">{inspector}</aside>}
      </div>
    </Frame>
  );
}

export type FocusProps = { theme?: "dark" | "light"; view?: "client"; /** A photo, a few photos or one icon. */ mark?: ReactNode; title: string; text: string; /** Buttons, one field, or a short list to pick from. */ children: ReactNode; foot?: string; step?: { now: number; of: number } };
/** One thing in the middle and nothing else to press: sign in, a first visit, an address that is not a page. */
export function Focus({ theme, view, mark, title, text, children, foot, step }: FocusProps) {
  return <main className="fh-page-empty" data-fh-theme={theme} data-fh-view={view}><div className="fh-page-empty__body">{mark}<h1 className="fh-page-empty__title">{title}</h1><p className="fh-page-empty__text">{text}</p><div className="fh-page-empty__do">{children}</div></div><footer className="fh-page-empty__foot">{step ? <span className="fh-page-empty__steps" role="img" aria-label={`Step ${step.now} of ${step.of}`}>{Array.from({ length: step.of }, (_, n) => <i key={n} data-fh-on={n < step.now ? "" : undefined} />)}</span> : foot}</footer></main>;
}

/** What stays the same on every page of a website. */
export type SiteFrameProps = { theme?: "dark" | "light"; header: ComponentProps<typeof SiteHeader>; footer: ComponentProps<typeof SiteFooter>; /** A ChatDock, or the talk it opens. It stays in the corner. */ talk?: ReactNode };
function Site({ theme, header, footer, talk, children }: SiteFrameProps & { children: ReactNode }) {
  return <div className="fh-page-site" data-fh-theme={theme} data-fh-view="client"><a className="fh-page-site__skip" href="#main">Skip to content</a><SiteHeader {...header} /><main className="fh-page-site__main" id="main" tabIndex={-1}>{children}</main><SiteFooter {...footer} />{talk && <div className="fh-page-site__talk">{talk}</div>}</div>;
}
export type SitePageProps = SiteFrameProps & { opening: ComponentProps<typeof Banner>; /** SiteSections, in the order they matter. */ children?: ReactNode };
/** A website page that explains or sells: home, services, one service, agents, about, questions, contact. */
export function SitePage({ opening, children, ...frame }: SitePageProps) {
  return <Site {...frame}><Banner {...opening} />{children}</Site>;
}
export type ReadingPageProps = SiteFrameProps & { title: string; /** One or two sentences under the title. */ text?: string; /** Where this page belongs: "Articles". */ back?: { name: string; href: string }; writer?: Person; /** The date, and how long it takes to read. */ facts?: Fact[]; /** The words, as Markdown. */ words: string; /** What to read or do next: a Card, or a few CoverCards. */ next?: ReactNode };
/** A page people read from top to bottom: an article, privacy, terms, refunds. */
export function ReadingPage({ title, text, back, writer, facts, words, next, ...frame }: ReadingPageProps) {
  return (
    <Site {...frame}>
      <article className="fh-page-reading" aria-labelledby="reading-title">
        <header className="fh-page-reading__head">{back && <Button look="soft" size="sm" icon="left" href={back.href}>{back.name}</Button>}<h1 className="fh-page-reading__title" id="reading-title">{title}</h1>{text && <p className="fh-page-reading__text">{text}</p>}
          {(writer || facts) && <div className="fh-page-reading__by">{writer && <span className="fh-page-reading__writer"><Avatar {...writer} size="lg" shape="square" quiet />{writer.name}</span>}{facts && <DataLine items={facts} />}</div>}</header>
        <Markdown look="article" text={words} />
        {next && <footer className="fh-page-reading__next">{next}</footer>}
      </article>
    </Site>
  );
}
