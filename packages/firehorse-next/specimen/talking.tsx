// Every way a talk with an agent can look: open, photo first, folded, listening, at rest, and the two looks for a client's own chat.
import { useState, type ReactNode } from "react";
import * as F from "../react/index";
import { Chat, ChatBar, ChatDock, TalkPhotos, TalkRoom, type ChatProps, type Turn } from "../react/interactive";

const no = () => {};
export function Talking({ media }: { media: Record<string, string> }) {
  const maya: F.Person = { name: "Maya", photo: media.maya, agent: true, status: "active" }, dana: F.Person = { name: "Dana Reyes", photo: media.dana, status: "active" };
  const [turns, setTurns] = useState<Turn[]>([]);
  const asks: ChatProps["asks"] = [{ text: "What is due this week?", icon: "calendar", tone: "sky" }, { text: "Sum up my inbox", icon: "mail", tone: "violet" }, { text: "Draft an invoice", icon: "file", tone: "green" }];
  const head = { agent: maya, me: dana, role: "AI agent", presence: "on shift", now: { title: "Thursday", sub: "Dec 31, 8:42 PM" }, onClose: no, onSend: no, onVoice: no };
  const more = { agents: [{ ...maya, role: "Dental front desk", presence: "on shift" }, { name: "Ava", photo: media.ava, status: "active" as const, role: "Lead capture", presence: "on shift" }, { name: "Isla", photo: media.isla, role: "Med spa", presence: "on the shelf" }], onPick: no, links: [{ text: "All chats", href: "#all" }, { text: "Open inbox", href: "#inbox" }], adds: [{ text: "Photo", icon: "photo" as const, tone: "sky" as const, onPress: no }, { text: "File", icon: "file" as const, tone: "green" as const, onPress: no }, { text: "Link", icon: "link" as const, tone: "amber" as const, onPress: no }] };
  const talk: Turn[] = [{ from: "me", text: "What is due this week?", time: "8:41 PM" }, { from: "them", text: "Two things. The Lumen invoice is the only one with money on it. Want me to send a reminder?", time: "8:42 PM" }];
  const bar = { agent: maya, role: "AI agent", presence: "on shift", agents: more.agents, onPick: no, links: more.links, onVoice: no, onOpen: no, onEnd: no, onMute: no, onType: no };
  const set = (view?: string): ReactNode => <div className="fh-band__items" data-fh-cols="3">
    <Chat {...head} {...more} turns={[]} hello="Good evening, Dana" sub="Five things need you tonight." asks={asks} note="Maya can make mistakes. Check amounts before you approve." opening={view === "letter" ? undefined : "photo"} />
    <Chat {...head} {...more} turns={talk} writing />
    <div style={{ display: "grid", gap: "1.25rem", alignContent: "start", justifyItems: "stretch" }}><ChatBar {...bar} /><ChatBar {...bar} listening={{ words: "Remind Lumen about the invoice, and tell them", time: "0:12" }} />
      <div><ChatDock agent={maya} onPress={no} /> <ChatDock agent={maya} people={[dana]} onPress={no} /> <ChatDock agent={maya} people={[dana]} words="Maya" sub="On shift" onPress={no} /></div><ChatDock agent={maya} size="lg" mark words={<>Talk with <strong>Maya</strong></>} sub="Ask about your visit" onPress={no} /></div>
  </div>;
  return <F.PageStack>
    <F.Band title={<F.SectionTitle>A talk on a website</F.SectionTitle>}>
      <TalkRoom agent={maya} me={{ name: "You" }} role="AI agent" presence="on shift" hello="Good day, I’m Maya" sub="I can walk you through your first visit. What would you like to know?" opening="photo" turns={turns} asks={asks.filter((a) => !turns.some((t) => t.text === a.text))} note="Maya is an AI agent and can make mistakes." onSend={(text) => setTurns([...turns, { from: "me", text }, { from: "them", text: "This is a sample answer, written ahead of time." }])} onVoice={no} onEnd={() => setTurns([])}>
        {(open) => <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem 14rem", alignItems: "end" }}><TalkPhotos people={[maya, dana]} words="Ask about your visit" label="Talk with Maya about your visit" onPress={open} /><ChatDock agent={maya} size="lg" mark words={<>Talk with <strong>Maya</strong></>} sub="Ask about your visit" onPress={open} /></div>}
      </TalkRoom>
    </F.Band>
    <F.Band title={<F.SectionTitle>Every state</F.SectionTitle>}>{set()}</F.Band>
    <section data-fh-view="letter" style={{ background: "var(--fh-color-bg)", color: "var(--fh-color-text)", padding: "1.5rem" }}><F.Band title={<F.SectionTitle>The letter look</F.SectionTitle>}>{set("letter")}</F.Band></section>
    <section data-fh-view="portrait" style={{ background: "var(--fh-color-bg)", color: "var(--fh-color-text)", padding: "1.5rem" }}><F.Band title={<F.SectionTitle>The portrait look</F.SectionTitle>}>{set("portrait")}</F.Band></section>
  </F.PageStack>;
}
