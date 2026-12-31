// Asking and telling: the hint, the confirm box and the message with undo, with the used amount and the stages, on one Record page. Samples only.
import { useState } from "react";
import * as F from "../react/index";
import { ConfirmBox, UndoMessage } from "../react/interactive";
import { Record } from "../react/layouts";
import { areas, settings, type Media } from "./today-page";

const nothing = () => {};
export function AskingPage({ media, theme, ask = false }: { media: Media; theme?: "dark" | "light"; ask?: boolean }) {
  const [over, setOver] = useState<"off" | "done" | undefined>(ask ? "off" : "done");
  return (
    <Record theme={theme} home={{ name: "Helm", href: "#home", icon: "hash" }} areas={areas("Keys")} settings={settings} trail={[{ name: "Keys", href: "#keys" }, { name: "Website key" }]} me={{ name: "Rascode", photo: media.rascode }} account={[{ name: "Sign out", onPress: nothing }]}
      over={<>
        <ConfirmBox open={over === "off"} onNo={() => setOver(undefined)} onYes={() => setOver("done")} ends icon="warning" title="Turn off this key?" text="Three agents use it. They stop answering until you give them a new one." facts={[{ icon: "agent", tone: "sky", name: "Used by", value: "Maya, Ava and Isla" }, { icon: "clock", tone: "amber", name: "Last used", value: "Today at 8:41 AM" }]} no="Keep it" yes="Turn it off" />
        {over === "done" && <UndoMessage id="off" icon="off" text="The website key is off" undo={() => setOver(undefined)} onGone={() => setOver(undefined)} />}</>}
      head={{ title: "Website key", sub: "Lets Ava read the calendar.", icon: "key", badges: <F.Badge tone="green">Working</F.Badge>, actions: <><F.Hint id="copy-hint" text="Copy the name" press="C"><F.Button look="soft" icon="copy" label="Copy the name" /></F.Hint><F.Button go="off" onPress={() => setOver("off")}>Turn off</F.Button></> }}
      main={<><F.Card id="stages" bar={{ icon: "flag", tone: "sky", title: "Where it stands" }}><F.CardBlock look="plain"><F.Stages label="Where the key stands" stages={[{ name: "Asked for", state: "done" }, { name: "Approved", sub: "Rascode, Dec 2", state: "done" }, { name: "In use", sub: "3 agents", state: "now" }, { name: "Renewed", state: "next" }, { name: "Retired", state: "next" }]} /></F.CardBlock></F.Card>
        <F.Card id="words" bar={{ icon: "book", tone: "violet", title: "Good to know" }}><F.CardBlock look="quote">This key is <F.Hint id="trial-hint" title="On trial" text="Free for 14 days. Nothing is billed until the client says yes.">on trial</F.Hint> until January 2.</F.CardBlock></F.Card></>}
      side={<F.Card id="spend" bar={{ icon: "money", tone: "amber", title: "Spending", sub: "December, starts over Jan 1", end: <F.Badge tone="green">On budget</F.Badge> }}><F.CardBlock><F.Used used="$18.42" usedLabel="Spent" limit="$40.00" limitLabel="Budget this month" value={46} label="46% used" tone="amber" /></F.CardBlock></F.Card>} />
  );
}
