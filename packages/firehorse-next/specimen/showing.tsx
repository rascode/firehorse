// What shows real work on a page, with sample names.
import * as F from "../react/index";
import * as S from "../react/showing";
import { Etching } from "../react/marks";
import { Chat, ChatBar, ChatDock } from "../react/interactive";

const no = () => {};
export function Showing({ media }: { media: Record<string, string> }) {
  const maya: F.Person = { name: "Maya", photo: media.maya, agent: true, status: "active" }, dana: F.Person = { name: "Dana", photo: media.dana, status: "active" }, ava: F.Person = { name: "Ava", photo: media.ava, agent: true };
  const title = (t: string) => <F.SectionTitle>{t}</F.SectionTitle>;
  const team = [["Billy", "billy", "Runs the team"], ["Maya", "maya", "Dental"], ["Ava", "ava", "New leads"], ["Isla", "isla", "Med spa"], ["Dana", "dana", "Real estate"]] as const;
  const page = <F.PageStack><F.Band title={title("Good day, Dana")} cols={3}><F.LeadCard id="x1" title="New leads" tone="sky" figure="31" label="This week" rows={[{ text: "Priya N.", meta: "9 min" }]} /><F.LeadCard id="x2" title="Visits booked" tone="green" figure="9" label="Overnight" rows={[{ text: "Cleaning", meta: "Mon" }]} /><F.LeadCard id="x3" title="Spend" tone="violet" figure="$3,390" label="December" rows={[{ text: "Maya", meta: "$1,895" }]} /></F.Band></F.PageStack>;
  return <F.PageStack>
    <F.Band title={title("Panels and product screens")}>
      <S.TonePanel id="tp1" fill="blue" look="sunk" title={"One agent, one page.\nAll in one place."} end={<F.SegmentedControl look="bright" label="For" name="for" value="owner" options={[{ value: "owner", name: "For the owner" }, { value: "desk", name: "For the front desk" }]} />} theme="dark"><S.ScreenPair wide={{ alt: "A dashboard with leads, visits and spend", scale: 0.62, children: page }} phone={{ alt: "The same dashboard on a phone", scale: 0.5, children: page }} /></S.TonePanel>
      <S.TonePanel id="tp2" fill="green" look="split" title="No records system? We’ll set one up" text="It keeps every call and transcript, and everything your agents know, use and do." action={<F.Button size="lg" go="up" href="#ask">Ask about a records system</F.Button>} note="Sample records"><S.LinkedTables theme="light" from={{ title: "Your business", columns: ["Key", "Opens"], rows: [["K-014", "Billing"], ["K-015", "Calendar"], ["K-016", "Messages"]] }} to={{ title: "The job", columns: ["Job", "Who", "Key"], rows: [["Send invoice", { who: ava }, "K-014"], ["Book visit", { who: maya }, "K-015"], ["Reply", { who: { name: "Isla", photo: media.isla } }, "K-016"]] }} lit="K-014" /></S.TonePanel>
      <S.TonePanel id="tp3" fill="ink" look="split" mark={<Etching name="key" />} badge={<F.Badge tone="amber">Being built</F.Badge>} title="We have our own key maker" text="An agent that will take your keys as seriously as it takes ours."><F.List label="Who reports to whom" items={[{ title: "Billy", sub: "Reports to Dana", person: { name: "Billy", photo: media.billy }, end: <F.Badge tone="green">On shift</F.Badge> }, { title: "Dana", sub: "Answers to you", person: dana, end: <F.Badge tone="green">Here</F.Badge> }]} /></S.TonePanel>
    </F.Band>
    <F.Band title={title("Mosaic")}><S.Mosaic>
      <S.TonePanel id="mo1" span={5} tall={3} fill="violet" size="sm" title="Open" text="The whole conversation, with everything that needs you." theme="dark"><Chat agent={maya} me={dana} role="AI agent" presence="on shift" turns={[]} hello="Good evening, Dana" sub="Five things tonight." opening="photo" onSend={no} onClose={no} /></S.TonePanel>
      <S.TonePanel id="mo2" span={7} fill="sky" size="sm" title="Just talk" text="Say it out loud. Your words show up as you speak." theme="dark"><ChatBar agent={maya} role="AI agent" listening={{ words: "Remind Lumen about the invoice", time: "0:12" }} onVoice={no} onOpen={no} onEnd={no} /></S.TonePanel>
      <S.TonePanel id="mo3" span={7} fill="amber" size="sm" title="Folded" text="One line at the top of the page, ready when you are." theme="light"><ChatBar agent={maya} role="AI agent" presence="on shift" links={[{ text: "All chats", href: "#" }, { text: "Open inbox", href: "#" }]} onVoice={no} onOpen={no} /></S.TonePanel>
      <S.TonePanel id="mo4" span={3} fill="pink" size="sm" title="Tucked in a corner" text="Two faces and a green light." theme="dark"><ChatDock agent={maya} people={[dana]} words="Maya" sub="On shift" onPress={no} /></S.TonePanel>
      <S.TonePanel id="mo5" span={4} fill="green" size="sm" title="At the foot of any page" text="Type where you are. Nothing else moves." theme="light"><Chat look="docked" agent={maya} me={dana} turns={[]} onSend={no} /></S.TonePanel>
    </S.Mosaic></F.Band>
    <F.Band title={title("Portrait pyramid")}><S.PortraitPyramid label="The team" people={[...team, ...team.slice(1)].map(([name, k, sub], n) => ({ name: n > 4 ? `${name} ${n}` : name, photo: media[k]!, sub, on: n !== 3, href: "#p" }))} /></F.Band>
    <F.Band title={title("What an agent can do, and the last question")} cols={2}>
      <S.AccessCard id="ac1" who={maya} title="What Maya can do" sub="At Halden Dental, a sample business" items={[{ name: "Calendar", icon: "calendar", tone: "sky", value: "manage" }, { name: "Messages", icon: "chat", tone: "green", value: "manage" }, { name: "Invoices", icon: "money", tone: "amber", value: "read" }, { name: "Patients", icon: "person", tone: "violet", value: "read" }, { name: "Bank", icon: "lock", tone: "red", value: "none" }]} />
      <S.AskPanel id="as1" people={[{ name: "Maya", role: "Answers first", photo: media.maya! }, { name: "Dana", role: "Answers for everything", photo: media.dana! }]} title="What do you drive?" text="Tell Maya what your business runs on, one question at a time." asks={[{ text: "Spreadsheets, mostly", icon: "table" }, { text: "Six apps that don’t talk", icon: "layers" }, { text: "I’d rather talk to Dana", icon: "person" }]} agent={maya} onSend={no} />
    </F.Band>
    <F.Band title={title("Rows that unfold")}><S.Unfold><S.UnfoldRow><F.Card id="u0" bar={{ icon: "box", tone: "sky", title: "Product", sub: "One thing a business sells" }} /></S.UnfoldRow><S.UnfoldRow cols="1fr 1.4fr 1.6fr">{["How it looks", "Its own fields", "Points to"].map((t, n) => <F.Card key={t} id={`u${n + 1}`} bar={{ title: t }}><F.CardBlock>Sample</F.CardBlock></F.Card>)}</S.UnfoldRow></S.Unfold></F.Band>
  </F.PageStack>;
}
