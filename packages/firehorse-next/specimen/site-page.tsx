// Two website pages, built with the SitePage and ReadingPage layouts: no class, no style and no raw markup.
// The words are samples. `media` supplies the pictures, so the library ships none.
import { useState, type ComponentProps } from "react";
import * as F from "../react/index";
import { Chat, type Turn } from "../react/interactive";
import { ReadingPage, SitePage, type SiteFrameProps } from "../react/layouts";
import { Questions, SiteSection } from "../react/website";
import type { Media } from "./today-page";

const frame = (current: string): Pick<SiteFrameProps, "header" | "footer"> => ({
  header: { name: "Rascode", icon: "hash", home: "#home", links: [{ name: "Services", href: "#services" }, { name: "Agents", href: "#agents" }, { name: "Articles", href: "#articles" }, { name: "About", href: "#about" }].map((l) => ({ ...l, current: l.name === current })), main: { name: "Book a call", href: "#book" } },
  footer: { name: "Rascode", about: "Data, automation and agents for small businesses.", ask: { title: "Tell us what slows you down", name: "Book a call", href: "#book" }, print: "© 2026 Rascode",
    columns: [{ title: "Work", links: [{ name: "Services", href: "#services" }, { name: "Agents", href: "#agents" }] }, { title: "Read", links: [{ name: "Articles", href: "#articles" }, { name: "Questions", href: "#questions" }] }, { title: "Company", links: [{ name: "About", href: "#about" }, { name: "Privacy", href: "#privacy" }] }] },
});
type Rows = ComponentProps<typeof F.SettingRows>["items"];
const Service = ({ id, title, sub, icon, tone, rows }: { id: string; title: string; sub: string; icon: F.IconName; tone: F.Tone; rows: Rows }) => <F.Card id={id} bar={{ title, sub, icon, tone }} actions={<F.Button look="soft" end="right" href={`#${id}`} label={`See ${title}`}>See how</F.Button>}><F.CardBlock><F.SettingRows items={rows} /></F.CardBlock></F.Card>;

export function HomePage({ media, theme }: { media: Media; theme?: "dark" | "light" }) {
  const reginald: F.Person = { name: "Reginald", photo: media.reginald, status: "active" };
  const [turns, setTurns] = useState<Turn[]>([{ from: "them", text: "Hello, I am Reginald, an AI agent. I run the day here, and I report to Rascode." }, { from: "them", text: "Rascode is building the Key Maker, an agent that will look after every key and report to me. Today a person still makes most of them." }]);
  return (
    <SitePage theme={theme} {...frame("Home")}
      opening={{ title: "Your systems, working as one", text: "Rascode connects the tools your business already uses, then puts agents to work on top of them. You stay in charge.", main: { name: "Book a call", href: "#book" }, other: { name: "Meet Reginald", href: "#reginald", icon: "chat" },
        facts: [{ icon: "person", tone: "sky", value: "One person to talk to" }, { icon: "tag", tone: "green", value: "A fixed price first" }],
        side: <F.Gallery look="stack" ring="page" label="Who you work with" items={[{ src: media.reginald, alt: "Reginald", name: "Reginald", sub: "AI agent, runs the day" }, { src: media.rascode, alt: "Rascode", name: "Rascode", sub: "Founder" }]} /> }}>
      <SiteSection id="services" title="What we do" text="Three kinds of work, each with a price before it starts." cols={3}>
        <Service id="connect" title="Connect" sub="Your tools, talking to each other" icon="link" tone="sky" rows={[{ icon: "data", tone: "violet", title: "One place for your data", sub: "No more copying by hand" }, { icon: "check", tone: "green", title: "Checked every night", sub: "You hear about a problem first" }]} />
        <Service id="automate" title="Automate" sub="The work nobody should do twice" icon="bolt" tone="amber" rows={[{ icon: "calendar", tone: "sky", title: "Bookings and reminders", sub: "Sent on time, every time" }, { icon: "money", tone: "green", title: "Bills and follow-ups", sub: "Until each one is paid" }]} />
        <Service id="agents" title="Put agents to work" sub="Each with one job and clear limits" icon="agent" tone="violet" rows={[{ icon: "chat", tone: "pink", title: "Answers your customers", sub: "Day, night and holidays" }, { icon: "person", tone: "amber", title: "Knows when to ask you", sub: "Hard questions go to a person" }]} />
      </SiteSection>
      <SiteSection id="reginald" title="Ask Reginald" text="Reginald knows how everything here works, and who does what." cols={2}>
        <Chat agent={reginald} me={{ name: "You" }} role="AI agent" presence="online" turns={turns} onSend={(text) => setTurns([...turns, { from: "me", text }])} asks={[{ text: "What will the Key Maker do?", icon: "key", tone: "amber" }, { text: "Who sees my data?", icon: "lock", tone: "green" }]} />
        <F.Card id="who" size="lg" bar={{ title: "Who will look after the keys", sub: "Each one will report to the next", icon: "key", tone: "amber" }}>
          <F.CardBlock><F.List label="Who reports to whom" items={[{ icon: "key", tone: "amber", title: "The Key Maker", sub: "Being built, will report to Reginald" }, { person: reginald, title: "Reginald", sub: "Runs the day, reports to Rascode" }, { person: { name: "Rascode", photo: media.rascode }, title: "Rascode", sub: "Decides, and answers to you" }]} /></F.CardBlock>
          <F.CardBlock><F.SettingRows items={[{ icon: "lock", tone: "green", title: "A sealed copy of each key", sub: "Kept in our keys library" }, { icon: "person", tone: "sky", title: "Made by a person", sub: "For most outside services, today" }, { icon: "eye", tone: "violet", title: "A log of the library", sub: "Each time a key is saved or opened there" }]} /></F.CardBlock>
        </F.Card>
      </SiteSection>
      <SiteSection id="questions" title="Good questions" text="Short answers."><Questions items={[
        { icon: "clock", tone: "amber", question: "How long does it take?", answer: "Most first projects take two to six weeks. You get the dates before you say yes." },
        { icon: "money", tone: "green", question: "What does it cost?", answer: "You get a fixed price after one short call. Nothing starts until you agree to it." },
        { icon: "lock", tone: "sky", question: "Who can see my data?", answer: "Only the people and agents the work needs, and you can see the list at any time." }]} /></SiteSection>
    </SitePage>
  );
}

const ARTICLE = `Most small businesses keep their keys in an email, a note or somebody's memory. It works until the day one stops working.

## What a key is

A key is a long password that one program uses to talk to another. Your website has one for payments. Your calendar has one for reminders.

- Each key opens **one door**.
- Each key should have **one holder**.
- Each key should have **an end date**.

## Why they fail

Keys run out quietly. Nobody gets a warning, and the first sign is a customer who could not pay.

> A key with no end date is a door nobody remembers leaving open.

### Three things to do today

1. Write down every key you know about, but never the key itself.
2. Give each one a holder.
3. Set a reminder a week before it ends.

| Where | What it opens | Check it |
|---|---|---|
| Payments | Your online checkout | Every month |
| Email | Reminders and bills | Every month |
| Calendar | Bookings | Twice a year |
`;
export function ArticlePage({ media, theme }: { media: Media; theme?: "dark" | "light" }) {
  return <ReadingPage theme={theme} {...frame("Articles")} back={{ name: "Articles", href: "#articles" }} title="Who holds the keys to your business?" text="A short guide to the passwords your programs use, and how to stop them from failing on a Saturday." writer={{ name: "Rascode", photo: media.rascode }} facts={[{ icon: "calendar", tone: "sky", name: "Published", value: "Dec 31, 2026" }, { icon: "clock", tone: "amber", name: "Time to read", value: "3 minutes" }]} words={ARTICLE}
    next={<F.Card id="next" bar={{ title: "Want someone to look after yours?", sub: "Tell us which programs you use.", icon: "key", tone: "amber" }} actions={<F.Button end="right" href="#book">Book a call</F.Button>} />} />;
}
