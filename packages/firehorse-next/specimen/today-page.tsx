// Rascode's Today page, built with the Overview layout: no class, no style and no raw markup.
// The names, counts, dates and prices are samples. `media` supplies the pictures, so the library ships none.
import { useState } from "react";
import * as F from "../react/index";
import { Chat, SidePanel, TalkPanel, type Turn } from "../react/interactive";
import { Overview } from "../react/layouts";

export type Media = { rascode: string; reginald: string; eleanor: string; ava: string; maya: string; isla: string; dana: string; billy: string };
export const areas = (current: string): F.RailItem[] => ([["Home", "home"], ["People", "team"], ["Work", "layers"], ["Keys", "key"], ["Agents", "agent"]] as const).map(([name, icon]) => ({ name, icon, href: `#${name.toLowerCase()}`, current: name === current }));
export const settings: F.RailItem[] = [{ name: "Settings", href: "#settings", icon: "settings" }];
export const act = (word: string, about: string, end: F.IconName, onPress?: () => void) => <F.Button look="soft" size="xs" end={end} label={`${word}: ${about}`} onPress={onPress}>{word}</F.Button>;
const nothing = () => {};

export function TodayPage({ media, theme, view }: { media: Media; theme?: "dark" | "light"; view?: F.View }) {
  const rascode = { name: "Rascode", photo: media.rascode }, ava = { name: "Ava", photo: media.ava }, eleanor = { name: "Eleanor", photo: media.eleanor };
  const reginald = { name: "Reginald", photo: media.reginald, status: "active" as const };
  const [over, setOver] = useState<"talk" | "invoices">();
  const [turns, setTurns] = useState<Turn[]>([{ from: "them", text: "Five things need you. The three January invoices are the quickest.", time: "7:02 AM" }]);
  const send = (text: string) => { setTurns([...turns, { from: "me", text, time: "Now" }]); setOver("talk"); };
  const asks = [{ text: "What is due this week?", icon: "calendar" as const, tone: "sky" as const }, { text: "Summarize my inbox", icon: "mail" as const, tone: "violet" as const }];

  return (
    <Overview theme={theme} view={view} home={{ name: "Helm", href: "#home", icon: "hash" }} areas={areas("Home")} settings={settings} trail={[{ name: "Helm", href: "#home" }, { name: "Today" }]}
      me={rascode} account={[{ name: "Your profile", onPress: nothing }, { name: "Sign out", onPress: nothing }]} onFind={nothing} ask={{ agent: reginald, onOpen: () => setOver("talk") }}
      over={<>
        <TalkPanel open={over === "talk"} onClose={() => setOver(undefined)} reading="Today" agent={reginald} me={rascode} turns={turns} onSend={send} onVoice={nothing} />
        <SidePanel open={over === "invoices"} onClose={() => setOver(undefined)} from="Today" title="January invoices" figure="$4,940" badge={<F.Badge tone="amber">Waiting for you</F.Badge>} drawing={{ name: "prices", tone: "green" }} href="#invoices" actions={<><F.Button size="lg" icon="check" onPress={() => setOver(undefined)}>Approve all three</F.Button><F.Button size="lg" look="soft" icon="pen" tone="amber">Change</F.Button></>}>
          <F.CardBlock><F.Facts items={[{ icon: "money", tone: "green", name: "Halden Dental", value: "$3,390" }, { icon: "money", tone: "green", name: "Lumen", value: "$950" }, { icon: "money", tone: "green", name: "Hexwork", value: "$600" }, { icon: "clock", tone: "amber", name: "Goes out", value: "Today, 2:00 PM" }]} /></F.CardBlock>
        </SidePanel></>}
      head={{ title: "Good day, Rascode", photo: media.rascode, sub: "Five things need you. Everything else is running.", actions: <F.Button look="outline" end="mail">Open inbox</F.Button> }}
      first={[
        <F.Card key="needs" id="needs" bar={{ icon: "list", tone: "sky", title: "Needs you", sub: "Five things, oldest from Monday", end: <F.Badge tone="amber">2 late</F.Badge> }} actions={<><F.Button size="lg" icon="check">Clear the easy ones</F.Button><F.Button size="lg" look="soft" icon="clock" tone="sky">Later</F.Button></>}>
          <F.CardBlock><F.List label="Needs you" items={[{ title: "Approve three January invoices", sub: "Reginald sends them at 2:00 PM", icon: "bell", tone: "amber", end: act("Approve", "three January invoices", "check", () => setOver("invoices")) }, { title: "Replace the Anthropic key", sub: "Ended yesterday", icon: "key", tone: "red", end: act("Replace", "the Anthropic key", "open") }, { title: "Answer Dana Reyes", sub: "Asked 2 hours ago", icon: "chat", tone: "violet", end: act("Reply", "Dana Reyes", "reply") }, { title: "Sign the Hexwork contract", sub: "Sent 3 days ago", icon: "file", tone: "sky", end: act("Sign", "the Hexwork contract", "pen") }, { title: "Review the Goals page", sub: "Due yesterday", icon: "target", tone: "green", end: act("Review", "the Goals page", "open") }]} /></F.CardBlock>
        </F.Card>,
        <F.Card key="day" id="day" bar={{ icon: "calendar", tone: "violet", title: "Your day", sub: "Thursday, Dec 31", end: <F.Badge tone="sky">4 left</F.Badge> }} actions={<><F.Button size="lg" icon="plus">Plan the free hour</F.Button><F.Button size="lg" look="soft" icon="calendar" tone="sky">Calendar</F.Button></>}>
          <F.CardBlock><F.Agenda label="Your day" items={[{ time: "9:00 AM", title: "Standup with Reginald", sub: "Agents, 30 min", tone: "green", end: "Done" }, { time: "11:30 AM", title: "Review data pages", sub: "Helm, 1 hour", tone: "sky", end: "Now", now: true }, { time: "2:00 PM", title: "Invoice run", sub: "Reginald runs it", tone: "violet", end: "In 2 hours" }, { time: "3:30 PM", title: "Hexwork kickoff prep", sub: "Clients, 45 min", tone: "amber", end: "In 4 hours" }, { time: "6:00 PM", title: "Wrap up the day", sub: "Helm lists what shipped", tone: "sky", end: "In 6 hours" }]} /></F.CardBlock>
        </F.Card>]}
      leads={[
        { id: "overnight", title: "Agents overnight", sub: "While you slept.", person: [reginald, ava, eleanor], tone: "sky", figure: "12 jobs", progress: { value: 11, max: 12, label: "11 passed, 1 failed" }, label: "11 passed, 1 failed", rows: [{ text: "Projects page", meta: "failed", href: "#projects", action: act("Retry", "Projects page", "reply") }, { text: "Invoice drafts", meta: "6:05 AM", href: "#drafts", action: act("View", "Invoice drafts", "file") }] },
        { id: "money", title: "Money", sub: "Billed in December.", person: reginald, tone: "green", figure: "$1,380 due", progress: { value: 68, label: "68% paid" }, label: "68% paid", rows: [{ text: "Lumen", meta: "in 5 days", href: "#lumen", action: act("Remind", "Lumen", "bell") }, { text: "Halden Dental", meta: "paid", href: "#halden", action: act("Receipt", "Halden Dental", "file") }] },
        { id: "checks", title: "Checks", sub: "Across every site.", person: [reginald, ava], tone: "amber", figure: "33 of 36", progress: { value: 33, max: 36, label: "33 of 36 passed" }, label: "3 need a fix", rows: [{ text: "Open client table", meta: "high", href: "#table", action: act("Fix", "Open client table", "open") }, { text: "Email sender record", meta: "medium", href: "#email", action: act("Fix", "Email sender record", "open") }] },
        { id: "carried", title: "Carried over", sub: "Not finished yesterday.", person: rascode, tone: "violet", figure: "2 left", label: "Oldest is 2 days", rows: [{ text: "Write the call script", meta: "1 day", tick: { label: "Done: write the call script" }, action: act("Today", "write the call script", "plus") }, { text: "Rename the tag chip", meta: "2 days", tick: { label: "Done: rename the tag chip" }, action: act("Today", "rename the tag chip", "plus") }] },
      ]}
      talk={<Chat look="docked" agent={reginald} me={rascode} turns={[]} asks={asks} onSend={send} onVoice={nothing} />}>
      <F.Band framed cols={5} title={<F.SectionTitle count={4} tone="sky">Goals</F.SectionTitle>}>
        <F.GoalCard id="g-helm" title="New Helm shell" sub="Rascode, due Jan 15" icon="flag" tone="green" done={62} note="8 of 13 pages moved" objectives={{ done: 2, of: 5 }} href="#g1" />
        <F.GoalCard id="g-clients" title="Sign three clients" sub="Rascode, due Mar 31" icon="person" tone="sky" done={33} note="1 of 3 clients signed" objectives={{ done: 1, of: 3 }} href="#g2" />
        <F.GoalCard id="g-firehorse" title="Release Firehorse" sub="Firehorse, due Feb 12" icon="box" tone="violet" done={80} note="20 of 25 pieces ready" objectives={{ done: 3, of: 4 }} href="#g3" />
        <F.GoalCard id="g-site" title="Redo the site code" sub="Site, due Apr 30" icon="code" tone="amber" done={10} note="2 of 20 pages redone" objectives={{ done: 0, of: 4 }} href="#g4" />
        <F.State kind="empty" title="One slot open" text="Five goals can run at once" action={<F.Button look="soft" size="sm" icon="plus">New goal</F.Button>} />
      </F.Band>
      <F.Band cols="wide-side">
        <F.Band title={<F.SectionTitle count={5} tone="amber">Week ahead</F.SectionTitle>}><F.WeekChart label="Week ahead" days={[{ day: "Today", date: "31", today: true, items: [{ text: "Invoice run", sub: "2:00 PM", tone: "violet" }, { text: "Kickoff prep", sub: "3:30 PM", tone: "amber" }] }, { day: "Fri", date: "1", items: [], free: "Rest day" }, { day: "Sat", date: "2", items: [{ text: "Agents page", sub: "Due", tone: "sky" }] }, { day: "Sun", date: "3", items: [] }, { day: "Mon", date: "4", items: [{ text: "Hexwork kickoff", sub: "2:00 PM", tone: "green" }] }, { day: "Tue", date: "5", items: [{ text: "Lumen invoice", sub: "Due", tone: "red" }] }]} /></F.Band>
        <F.Band title={<F.SectionTitle id="since" count={3} tone="violet">Since you left</F.SectionTitle>}><F.Card id="since"><F.CardBlock look="plain"><F.Activity label="Since you left" items={[{ who: ava, did: "booked a visit", about: "with Dana Reyes", href: "#a1", icon: "calendar", tone: "sky", detail: "Thursday, Jan 7 at 10:00 AM", time: "9:52 AM" }, { who: reginald, did: "drafted 3 invoices", about: "for Lumen and two more", href: "#a2", icon: "send", tone: "violet", detail: "Ready for your yes", time: "6:05 AM" }, { who: eleanor, did: "finished 3 forms", about: "for Hexwork", href: "#a3", icon: "check", tone: "green", detail: "Two are ready to sign", time: "2:47 AM" }]} /></F.CardBlock></F.Card></F.Band>
      </F.Band>
    </Overview>
  );
}
