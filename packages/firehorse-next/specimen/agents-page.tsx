// Rascode's Agents page in the Rascode look: soft grays lead, near black balances them, Firehorse tones are the accents, warm sand only in small touches.
// Built with the Overview layout: no class, no style and no raw markup. Every name, count and amount is a sample. `media` supplies the pictures.
import * as F from "../react/index";
import { Overview } from "../react/layouts";
import { BayTicket, type Bay } from "../react/passes";
import { areas, settings, type Media } from "./today-page";

const nothing = () => {};

export function AgentsPage({ media, theme = "light", view = "rascode" }: { media: Media; theme?: "dark" | "light"; view?: F.View }) {
  const rascode = { name: "Rascode", photo: media.rascode }, reginald = { name: "Reginald", photo: media.reginald, status: "active" as const };
  const principals = [{ value: "rascode", who: rascode, sub: "Owner" }, { value: "jordan", who: { name: "Jordan Lee" }, sub: "Sample teammate" }, { value: "sam", who: { name: "Sam Rivera" }, sub: "Sample teammate" }];
  const bays = (spent: string, used: number, of: string): Bay[] => [
    { no: "01", icon: "laptop", tone: "sky", kick: "Runs on", facts: [{ title: "Claude Sonnet 5.5", sub: "The model" }, { title: "Claude Console", sub: "Where it runs" }] },
    { no: "02", icon: "tool", tone: "violet", kick: "Toolkit", facts: [{ title: "4 tools", sub: "What it can do" }, { title: "6 resources", sub: "What it can read" }, { title: "2 REMories", sub: "What it remembers" }, { title: "Dreams: 1 to review", sub: "Ideas for Rascode" }] },
    { no: "03", icon: "money", tone: "green", kick: "Spending", used: { value: used, label: `${used}% of ${of} used` }, near: used >= 85, facts: [{ title: `${spent} of ${of}`, sub: `${used}% used` }, { title: "Dec 1 to 31", sub: "Starts over Jan 1" }, { title: "21 min, 5M tokens", sub: "Time and tokens" }] },
  ];
  const lead = (open?: boolean) => ({ kick: "Agent setup", who: reginald, title: "Reginald", text: "Rascode AI Executor", state: "Working", stateTone: "green" as const, no: "No. 001 · Dec 2026", principal: { value: "rascode", options: principals, onPick: nothing, open } });
  return (
    <Overview theme={theme} view={view} home={{ name: "Helm", href: "#home", icon: "hash" }} areas={areas("Agents")} settings={settings} trail={[{ name: "Helm", href: "#home" }, { name: "Agents" }]}
      me={rascode} account={[{ name: "Your profile", onPress: nothing }, { name: "Sign out", onPress: nothing }]} onFind={nothing} ask={{ agent: reginald, onOpen: nothing }}
      head={{ title: "Agents", sub: "Who works for you, what each one runs on, and what each one spends." }}>
      <F.Band title={<F.SectionTitle tone="sky">Folded: each bay shows one fact</F.SectionTitle>}>
        <BayTicket id="reginald-short" fold="closed" lead={lead()} bays={bays("$17.99", 36, "$50")} />
      </F.Band>
      <F.Band title={<F.SectionTitle tone="violet">Open: every fact</F.SectionTitle>}>
        <BayTicket id="reginald-open" fold="open" lead={lead(true)} bays={bays("$17.99", 36, "$50")} />
      </F.Band>
      <F.Band title={<F.SectionTitle tone="green">Near its limit: the spending bar stays green</F.SectionTitle>}>
        <BayTicket id="reginald-near" fold="open" lead={{ ...lead(), state: "Near budget", stateTone: "amber", no: "No. 002 · Dec 2026" }} bays={bays("$45.10", 90, "$50")} />
      </F.Band>
    </Overview>
  );
}
