"use client";
// The page layouts. A page picks one, fills its named parts with library pieces and stops there: a layout has no part for anything else.
import type { ReactNode } from "react";
import { AppShell, AskButton, Band, EditBanner, FindButton, LeadCard, Loading, PageHeader, PageStack, Rail, State, Tabs, TopBar, type IconName, type LeadCardProps, type Person, type RailItem } from "./index";
import { ProfilePicker } from "./interactive";

/** What stays the same on every page of Helm, or of a client's side. */
export type FrameProps = {
  home: { name: string; href: string; icon: IconName }; areas: RailItem[]; settings?: RailItem[];
  trail: { name: string; href?: string }[]; me: Person; account: { name: string; onPress: () => void }[];
  onFind?: () => void; ask?: { agent: Person; onOpen: () => void };
  /** SidePanel and TalkPanel go here. They open over the page. */ over?: ReactNode;
  theme?: "dark" | "light"; view?: "client";
};
export type PageHead = { title: string; sub?: string; icon?: IconName; photo?: string; badges?: ReactNode; actions?: ReactNode };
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
  return <Frame {...frame} instead={instead}><PageStack><PageHeader {...head} />{tabs && <Tabs label={head.title} items={tabs} />}{opening && <Band framed cols="wide-side">{opening[0]}{opening[1]}</Band>}{first && <Band cols={first.length === 2 ? 2 : undefined}>{first[0]}{first[1]}</Band>}{leads && <LeadRow leads={leads} />}{children}{talk}</PageStack></Frame>;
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
