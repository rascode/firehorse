// The parts every website page shares. The names and facts are samples.
import { useState } from "react";
import * as F from "../react/index";
import { Chat, type Turn } from "../react/interactive";
import { Banner, Questions, SiteFooter, SiteHeader, SiteSection } from "../react/website";
import type { Media } from "./today-page";

export function WebsiteParts({ media }: { media: Media }) {
  return <>
    <SiteHeader name="Agent on Board" icon="hash" home="#home" links={[{ name: "Agents", href: "#agents", current: true }, { name: "Pricing", href: "#pricing" }, { name: "How it works", href: "#how" }, { name: "Questions", href: "#questions" }]} signIn={{ name: "Sign in", href: "#sign-in" }} main={{ name: "Start free", href: "#start" }} />
    <main>
      <Banner title="Someone always answers" text="Agents that pick up the phone, reply on your website and book the visit, day and night. You stay in charge of what they say." main={{ name: "Start free", href: "#start" }} other={{ name: "Meet the agents", href: "#agents", icon: "team" }}
        facts={[{ icon: "card", tone: "violet", value: "No card needed" }, { icon: "clock", tone: "green", value: "Live within 48 hours" }]} side={<F.Gallery look="stack" ring="page" label="The agents" items={[{ src: media.maya, alt: "Maya", href: "#maya" }, { src: media.ava, alt: "Ava", href: "#ava" }, { src: media.isla, alt: "Isla", href: "#isla" }]} />} />
      <Shelf media={media} />
      <SiteSection id="promises" title="What every agent promises" text="The same for all of them." cols={3}>
        <F.Card id="promise-there" bar={{ icon: "clock", tone: "green", title: "Always there", sub: "Day, night and holidays" }}><F.CardBlock><F.SettingRows items={[{ icon: "bolt", tone: "violet", title: "Replies in seconds", sub: "To every message and call" }, { icon: "reply", tone: "amber", title: "Follows up", sub: "When a good lead goes quiet" }]} /></F.CardBlock></F.Card>
        <F.Card id="promise-lines" bar={{ icon: "lock", tone: "amber", title: "Stays inside the lines", sub: "You draw them" }}><F.CardBlock><F.SettingRows items={[{ icon: "file", tone: "sky", title: "Uses only your facts", sub: "Never makes one up" }, { icon: "person", tone: "amber", title: "Passes hard questions on", sub: "To a person, with the whole talk" }]} /></F.CardBlock></F.Card>
        <F.Card id="promise-open" bar={{ icon: "eye", tone: "sky", title: "Hides nothing", sub: "You can check everything" }}><F.CardBlock><F.SettingRows items={[{ icon: "chat", tone: "violet", title: "Every talk is kept", sub: "Your team can read them all" }, { icon: "key", tone: "green", title: "Only the access it needs", sub: "Nothing else is open to it" }]} /></F.CardBlock></F.Card>
      </SiteSection>
      <SiteSection id="questions" title="Good questions" text="Short answers."><Questions items={[
          { icon: "clock", tone: "amber", question: "What happens in the free trial?", answer: "Three days on your own channels, with your own leads. The three days start when the agent goes live, not when you sign up. No card is needed." },
          { icon: "money", tone: "green", question: "Why do prices differ?", answer: "Each price follows the job. An agent that greets, asks and books costs the least." },
          { icon: "person", tone: "amber", question: "What if a talk needs a person?", answer: "The agent hands it over at once, with the whole talk attached, so nobody has to ask twice." }]} /></SiteSection>
    </main>
    <SiteFooter name="Agent on Board" about="Agents for small businesses, looked after by people in Tampa." ask={{ title: "Put someone on your front desk tonight", name: "Start free", href: "#start" }} columns={[{ title: "Agents", links: [{ name: "Maya, calls", href: "#maya" }, { name: "Ava, website", href: "#ava" }, { name: "Isla, consults", href: "#isla" }] }, { title: "Help", links: [{ name: "How it works", href: "#how" }, { name: "Talk to a person", href: "#talk" }] }, { title: "Company", links: [{ name: "About", href: "#about" }, { name: "Privacy", href: "#privacy" }] }]} print="© 2026 Agent on Board" social={[{ name: "Instagram", href: "#ig" }]} />
  </>;
}

const shelf: { key: "maya" | "ava" | "isla"; name: string; role: string; job: string; kind: string; who: F.Fact & { name: string }; channels: number; month: number }[] = [
  { key: "ava", name: "Ava", role: "Lead Capture Agent", job: "Answers new leads and books the meeting", kind: "any", who: { icon: "team", tone: "violet", name: "For", value: "Every business" }, channels: 5, month: 1495 },
  { key: "maya", name: "Maya", role: "Dental Front Desk Agent", job: "Books patients, recalls and open chairs", kind: "health", who: { icon: "tooth", tone: "sky", name: "For", value: "Dental practices" }, channels: 4, month: 1895 },
  { key: "isla", name: "Isla", role: "Med Spa Agent", job: "Books treatments and fills open times", kind: "health", who: { icon: "spark", tone: "pink", name: "For", value: "Med spas and wellness" }, channels: 4, month: 1595 },
];
/** The kind of business and the way of paying change every card at once. */
function Shelf({ media }: { media: Media }) {
  const [kind, setKind] = useState("all"), [pay, setPay] = useState("month");
  return (
    <SiteSection id="agents" title="Pick your agent" text="Each price covers the job, the channels and the upkeep." cols={3}
      end={<><F.SegmentedControl label="Kind of business" name="kind" value={kind} onChange={setKind} options={[{ value: "all", name: "All 3", icon: "list", tone: "sky" }, { value: "health", name: "Health 2", icon: "heart", tone: "green" }]} /><F.SegmentedControl label="How you pay" name="pay" value={pay} onChange={setPay} options={[{ value: "month", name: "Monthly", icon: "calendar", tone: "sky" }, { value: "year", name: "Yearly", icon: "tag", tone: "green" }]} /></>}>
      {shelf.filter((a) => kind === "all" || a.kind === kind).map((a) => (
        <F.AgentCard key={a.key} id={`shelf-${a.key}`} name={a.name} role={a.role} photo={media[a.key]} chat={<Talk name={a.name} photo={media[a.key]} />}
          facts={[a.who, { icon: "globe", tone: "sky", name: "Answers on", value: `${a.channels} channels` }, { icon: "clock", tone: "amber", name: "Live within", value: "48 hours" }]}
          price={`$${(pay === "month" ? a.month : a.month * 10).toLocaleString("en-US")}`} period={pay === "month" ? "a month" : "a year, two months free"} offer={{ job: a.job, notes: [{ icon: "calendar", value: "3 days free" }, { icon: "card", value: "No card" }] }}
          actions={<><F.Button size="sm" end="open" href={`#${a.key}`}>Meet {a.name}</F.Button><F.Button size="sm" look="outline" end="right" href="#start" label={`Try ${a.name} free`}>Try free</F.Button></>} />))}
    </SiteSection>
  );
}
function Talk({ name, photo }: { name: string; photo: string }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  return <Chat look="inline" agent={{ name, photo, status: "active" }} me={{ name: "You" }} turns={turns} onVoice={() => {}} onSend={(text) => setTurns([...turns, { from: "me", text, time: "Now" }])} />;
}
