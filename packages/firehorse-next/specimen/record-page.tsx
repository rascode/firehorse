// A client's page in Helm, built with the Record layout: no class, no style and no raw markup. Edit turns the same page into fields.
// The names, counts, dates and prices are samples. `media` supplies the pictures, so the library ships none.
import { useState } from "react";
import * as F from "../react/index";
import { SidePanel, TalkPanel, type Turn } from "../react/interactive";
import { Record, type WholePage } from "../react/layouts";
import { act, areas, settings, type Media } from "./today-page";

const nothing = () => {};
const site = "haldendental.example";

export function RecordPage({ media, theme, edit = false, instead }: { media: Media; theme?: "dark" | "light"; edit?: boolean; instead?: WholePage }) {
  const who = (name: string, photo: string) => ({ name, photo });
  const rascode = who("Rascode", media.rascode), dana = who("Dana Reyes", media.dana), billy = who("Billy", media.billy), maya = who("Maya", media.maya), ava = who("Ava", media.ava), isla = who("Isla", media.isla);
  const reginald = { ...who("Reginald", media.reginald), status: "active" as const };
  const [editing, setEditing] = useState(edit);
  const [over, setOver] = useState<"talk" | "fees">();
  const [turns, setTurns] = useState<Turn[]>([{ from: "me", text: "What does Halden Dental need from me?", time: "8:41 AM" }, { from: "them", text: "Two things. Dana has not confirmed the holiday hours, and Isla’s trial ends tomorrow. Shall I send Dana one text about both?", time: "8:41 AM" }]);

  const story = <>
    <F.Card id="about" bar={{ icon: "file", tone: "green", title: "About", sub: "What every agent and person should know" }}><F.CardBlock look="quote">A four-chair family practice run by Dana Reyes. Most new patients ask about whitening and about insurance. Dana prefers a text over a call, and reads messages before 8:00 AM.</F.CardBlock></F.Card>
    <F.Card id="work" bar={{ icon: "list", tone: "sky", title: "Open work", sub: "Three things, one is due today", end: <F.Badge tone="amber">1 due today</F.Badge> }} actions={<><F.Button size="lg" icon="plus">Add work</F.Button><F.Button size="lg" look="soft" icon="list" tone="sky">See all five</F.Button></>}>
      <F.CardBlock><F.List label="Open work" items={[{ title: "Confirm holiday hours", sub: "Due today, waiting on Dana", icon: "clock", tone: "amber", end: act("Remind", "confirm holiday hours", "send") }, { title: "Check the new fee schedule", sub: "Due Monday, Rascode", icon: "money", tone: "green", end: act("Open", "the new fee schedule", "right", () => setOver("fees")) }, { title: "Decide on Isla after the trial", sub: "Due tomorrow, waiting on Dana", icon: "chat", tone: "violet", end: act("Remind", "decide on Isla", "send") }]} /></F.CardBlock>
    </F.Card>
    <F.Card id="activity" bar={{ icon: "bolt", tone: "amber", title: "Activity", sub: "Newest first", end: <F.Badge tone="green">Up to date</F.Badge> }} actions={<><F.Button size="lg" icon="list">See everything</F.Button><F.Button size="lg" look="soft" icon="pen" tone="amber">Add a note</F.Button></>}>
      <F.CardBlock look="quote"><F.Activity items={[{ who: maya, did: "booked a cleaning", about: "for Priya N.", href: "#a1", icon: "calendar", tone: "sky", detail: "Monday, Jan 4 at 9:30 AM", time: "7:12 AM" }, { who: dana, did: "approved an answer", about: "about Delta Dental", href: "#a2", icon: "check", tone: "green", detail: "Ava uses it from now on", time: "Yesterday" }, { who: rascode, did: "sent the December bill", href: "#a3", icon: "send", tone: "violet", detail: "$3,390, paid the same day", time: "Dec 1" }, { who: billy, did: "changed a house rule", href: "#a4", icon: "pen", tone: "amber", detail: "No texts after 9:00 PM", time: "Nov 30" }]} /></F.CardBlock>
    </F.Card>
  </>;
  const facts = <>
    <F.Card id="details" bar={{ icon: "list", tone: "sky", title: "Details", end: <F.Badge tone="green">Complete</F.Badge> }}><F.CardBlock><F.Facts items={[{ icon: "person", tone: "amber", name: "Owner", value: dana.name }, { icon: "mail", tone: "sky", name: "Email", value: `dana@${site}` }, { icon: "call", tone: "green", name: "Phone", value: "(813) 555-0142" }, { icon: "globe", tone: "violet", name: "Site", value: site }, { icon: "home", tone: "pink", name: "Place", value: "Tampa, FL" }, { icon: "clock", tone: "amber", name: "Hours", value: "8 AM to 5 PM" }, { icon: "calendar", tone: "sky", name: "Client since", value: "Dec 2" }]} /></F.CardBlock></F.Card>
    <F.Card id="people" bar={{ icon: "team", tone: "violet", title: "People", sub: "Who to talk to", count: 3 }}><F.CardBlock><F.List label="People" items={[{ title: dana.name, sub: "Owner, prefers a text", person: dana, end: act("Text", dana.name, "chat") }, { title: "Billy", sub: "Looks after the agents", person: billy, end: act("Ask", "Billy", "chat") }, { title: "Rascode", sub: "Account lead", person: rascode, end: act("Open", "Rascode", "right") }]} /></F.CardBlock></F.Card>
    <F.Card id="files" bar={{ icon: "file", tone: "green", title: "Files", sub: "Newest first", count: 3 }}><F.CardBlock><F.List label="Files" items={[{ title: "Agreement", sub: "Signed Dec 2", icon: "file", tone: "sky", end: act("Open", "Agreement", "right") }, { title: "Fee schedule", sub: "3 pages, Dec 14", icon: "money", tone: "green", end: act("Open", "Fee schedule", "right", () => setOver("fees")) }, { title: "Logo pack", sub: "12 files", icon: "photo", tone: "violet", end: act("Open", "Logo pack", "right") }]} /></F.CardBlock></F.Card>
  </>;
  const words = <>
    <F.Card id="e-about" bar={{ icon: "file", tone: "green", title: "Name and about", sub: "What people and agents read first" }}><F.CardBlock look="plain"><F.Fields><F.TextInput id="name" label="Name" value="Halden Dental" required /><F.TextInput id="line" label="One line" value="Family and cosmetic dentistry in Tampa" /><F.TextInput id="story" label="About" note="Changed" long value="A four-chair family practice run by Dana Reyes. Most new patients ask about whitening and about insurance." /></F.Fields></F.CardBlock></F.Card>
    <F.Card id="e-contact" bar={{ icon: "call", tone: "amber", title: "Contact", sub: "How to reach Halden Dental" }}><F.CardBlock look="plain"><F.Fields><F.Select id="owner" label="Owner" value="dana" dot="amber" options={[{ value: "dana", name: "Dana Reyes" }, { value: "other", name: "Other" }]} /><F.TextInput id="email" label="Email" type="email" value={`dana@${site}`} /><F.TextInput id="phone" label="Phone" type="tel" note="Changed" value="(813) 555-0142" /><F.TextInput id="site" label="Site" value={site} /><F.TextInput id="place" label="Place" value="Tampa, FL" /></F.Fields></F.CardBlock></F.Card>
  </>;
  const picks = <>
    <F.Card id="e-status" bar={{ icon: "list", tone: "sky", title: "Status" }}><F.CardBlock look="plain"><F.Fields><F.Select id="status" label="Status" value="active" dot="green" options={[{ value: "active", name: "Active client" }, { value: "paused", name: "Paused" }, { value: "past", name: "Past client" }]} /><F.Select id="kind" label="Kind" value="dental" dot="sky" options={[{ value: "dental", name: "Dental practice" }, { value: "spa", name: "Med spa" }, { value: "other", name: "Other" }]} /><F.Select id="lead" label="Account lead" value="rascode" dot="violet" options={[{ value: "rascode", name: "Rascode" }, { value: "billy", name: "Billy" }]} /></F.Fields></F.CardBlock></F.Card>
    <F.Card id="e-filled" bar={{ icon: "lock", tone: "violet", title: "Filled in by Helm", sub: "These come from the records and cannot be typed over" }}><F.CardBlock><F.Facts items={[{ icon: "calendar", tone: "sky", name: "Client since", value: "Dec 2" }, { icon: "money", tone: "green", name: "Billed in December", value: "$3,390" }, { icon: "team", tone: "violet", name: "Agents on board", value: 3 }]} /></F.CardBlock></F.Card>
    <F.Card id="e-archive" bar={{ icon: "warning", tone: "red", title: "Archive this client", sub: "Agents stop, and every record stays" }} actions={<F.Button look="soft" size="lg" icon="box" tone="red">Archive Halden Dental</F.Button>} />
  </>;

  return (
    <Record theme={theme} instead={instead} home={{ name: "Helm", href: "#home", icon: "hash" }} areas={areas("People")} settings={settings} trail={[{ name: "Clients", href: "#clients" }, { name: "Halden Dental" }]}
      me={rascode} account={[{ name: "Your profile", onPress: nothing }, { name: "Sign out", onPress: nothing }]} onFind={nothing} ask={{ agent: reginald, onOpen: () => setOver("talk") }}
      over={<>
        <TalkPanel open={over === "talk"} onClose={() => setOver(undefined)} reading="Halden Dental" agent={reginald} me={rascode} turns={turns} onSend={(text) => setTurns([...turns, { from: "me", text, time: "Now" }])} onVoice={nothing} />
        <SidePanel open={over === "fees"} onClose={() => setOver(undefined)} from="Halden Dental" title="Fee schedule" figure="3 pages" badge={<F.Badge tone="green">Approved</F.Badge>} drawing={{ name: "prices", tone: "green" }} href="#fees" actions={<><F.Button size="lg" icon="file">Open the file</F.Button><F.Button size="lg" look="soft" icon="swap" tone="green">Replace</F.Button></>}>
          <F.CardBlock><F.Facts items={[{ icon: "person", tone: "amber", name: "Added by", value: dana.name }, { icon: "calendar", tone: "sky", name: "Updated", value: "Dec 14" }, { icon: "eye", tone: "green", name: "Read by", value: "3 agents" }]} /></F.CardBlock>
          <F.CardBlock look="quote"><F.Activity items={[{ who: ava, did: "read this file", href: "#f1", icon: "eye", tone: "sky", detail: "To answer a price question", time: "7:12 AM" }, { who: dana, did: "approved it", href: "#f2", icon: "check", tone: "green", detail: "Version 3", time: "Dec 14" }]} /></F.CardBlock>
        </SidePanel></>}
      head={{ title: "Halden Dental", sub: "Family and cosmetic dentistry in Tampa. Client since December 2.", icon: "tooth", badges: <><F.Badge tone="green">Active client</F.Badge><F.Badge tone="sky">Dental practice</F.Badge><F.Badge tone="violet">Agent on Board</F.Badge></>, actions: <><F.Button look="soft" go="open" href="#site">Open site</F.Button><F.Button look="soft" go="send">Send an invoice</F.Button><F.Button go="pen" onPress={() => setEditing(true)}>Edit</F.Button></> }}
      tabs={["Overview", "People", "Agents", "Work", "Money", "Files"].map((name) => ({ name, href: `#${name.toLowerCase()}`, current: name === "Overview" }))}
      leads={[
        { id: "money", title: "Money", sub: "Billed in December.", person: rascode, tone: "green", figure: "$3,390", label: "Paid in full", rows: [{ text: "January bill", meta: "Jan 1", href: "#bill", action: act("View", "January bill", "file") }, { text: "Yearly offer", meta: "not sent", href: "#offer", action: act("Send", "yearly offer", "send") }] },
        { id: "open", title: "Work", sub: "Open right now.", person: [rascode, billy], tone: "sky", figure: "3 of 5 done", progress: { value: 3, max: 5, label: "3 of 5 done" }, label: "60% done", rows: [{ text: "Holiday hours", meta: "today", tick: { label: "Done: holiday hours" }, action: act("Finish", "holiday hours", "right") }, { text: "Fee schedule", meta: "Monday", tick: { label: "Done: fee schedule" }, action: act("Open", "fee schedule", "right", () => setOver("fees")) }] },
        { id: "agents", title: "Agents", sub: "On board today.", person: [maya, ava, isla], tone: "violet", figure: "3 agents", label: "One on trial", rows: [{ text: "Isla’s trial", meta: "ends tomorrow", href: "#isla", action: act("Ask", "Isla’s trial", "chat") }, { text: "Ava’s new answer", meta: "waiting", href: "#ava", action: act("Review", "Ava’s new answer", "done") }] },
        { id: "visits", title: "Visits", sub: "Booked by agents.", person: dana, tone: "amber", figure: "96 booked", label: "December", chart: <F.BarChart size="sm" series={3} label="Visits by weekday: Monday 22, Tuesday 18, Wednesday 25, Thursday 19, Friday 12" bars={([["M", 22], ["T", 18], ["W", 25], ["T", 19], ["F", 12]] as const).map(([name, value]) => ({ name, value }))} />, rows: [{ text: "Report", meta: "Dec 31", href: "#report", action: act("Open", "visits report", "right") }, { text: "Next review", meta: "Jan 7", href: "#review", action: act("Move", "next review", "clock") }] },
      ]}
      editing={editing ? { changes: 2, onSave: () => setEditing(false), onCancel: () => setEditing(false) } : undefined}
      main={editing ? words : story} side={editing ? picks : facts} />
  );
}
