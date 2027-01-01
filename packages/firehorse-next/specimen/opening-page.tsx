// The opening of a website page as a scene: two people, the talk between them, and what it is about. Names, numbers and words are samples.
import * as F from "../react/index";
import { Chat } from "../react/interactive";
import { Banner } from "../react/website";
import type { Media } from "./today-page";

const nothing = () => {};
export function OpeningPage({ media }: { media: Media }) {
  const billy: F.Person = { name: "Billy", photo: media.billy, status: "active" }, dana: F.Person = { name: "Dana", photo: media.dana, status: "active" };
  return (
    <main>
      <Banner title="Hire an agent for your front desk" text="Pick one, and it answers your customers within 48 hours." main={{ name: "See the agents", href: "#agents", icon: "down" }} other={{ name: "Ask a question", href: "#ask", icon: "chat" }}
        facts={[{ icon: "clock", tone: "amber", value: "3 days free, no card" }, { icon: "bolt", tone: "violet", value: "Live within 48 hours" }]}
        scene={{ people: [{ src: media.billy, name: "Billy", role: "AI agent", state: "On shift" }, { src: media.dana, name: "Dana", role: "Office manager", state: "Here" }], title: ["Billy asks.", "Dana decides."], text: ["Billy spots a gap, finds the agent who fits, and brings the plan to Dana. Nobody starts work without a yes."],
          talk: <Chat agent={billy} me={dana} role="AI agent" presence="online" now={{ title: "Sample talk", sub: "Friday, 4:01 PM" }} onSend={nothing} turns={[{ from: "them", text: "Fourteen calls a week come after 6 PM. Nobody is there to pick up.", time: "4:01 PM" }, { from: "me", text: "Who fits?", time: "4:01 PM" }, { from: "them", text: "Maya. Shall I set it up?", time: "4:02 PM" }]}
            after={<F.Card id="plan" bar={{ icon: "moon", tone: "sky", title: "Put Maya on the evening calls", end: <F.Badge tone="amber">Needs a yes</F.Badge> }} actions={<><F.Button icon="check">Start the free days</F.Button><F.Button look="soft" icon="close">Say no</F.Button></>} />} />,
          more: <><F.LeadCard id="late" title="Calls after 6 PM" sub="Nobody picks up." icon="call" tone="violet" figure="14 a week" label="Halden Dental" chart={<F.BarChart size="sm" series={2} label="Monday 3, Tuesday 2, Wednesday 4, Thursday 2, Friday 3" bars={[["M", 3], ["T", 2], ["W", 4], ["T", 2], ["F", 3]].map(([name, value]) => ({ name: String(name), value: Number(value) }))} />} />
            <F.Card id="details" bar={{ icon: "list", tone: "sky", title: "The details", sub: "What the yes covers" }}><F.CardBlock><F.SettingRows items={[{ icon: "person", tone: "sky", title: "Maya, dental front desk", sub: "Answers, books and reminds" }, { icon: "check", tone: "amber", title: "Waiting for a yes", sub: "Nothing runs before that" }]} /></F.CardBlock></F.Card></> }} />
    </main>
  );
}
