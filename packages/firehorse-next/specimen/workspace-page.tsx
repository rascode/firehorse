// Writing a post in Helm, built with the Workspace layout: no class, no style and no raw markup. The words and counts are samples.
import { useState } from "react";
import * as F from "../react/index";
import { Workspace } from "../react/layouts";
import { areas, settings, type Media } from "./today-page";

const nothing = () => {};
export function WorkspacePage({ media, theme }: { media: Media; theme?: "dark" | "light" }) {
  const [picked, setPicked] = useState("missed");
  const parts: F.PaperPart[] = [
    { id: "opening", kind: "Opening", title: "Why every call gets answered", text: "On a normal Tuesday, Halden Dental misses eleven calls. Most come before the front desk opens or during lunch." },
    { id: "missed", kind: "Words", title: "What a missed call costs", text: "One in three callers who reach voicemail books with someone else the same day. For a practice with four chairs, that is about nine visits a month." },
    { id: "maya", kind: "Quote", title: "What Maya says first", text: "Halden Dental, this is Maya. Would you like the first open visit, or a day that suits you?" },
    { id: "weeks", kind: "Chart", title: "Four weeks of numbers", chart: <F.BarChart series={2} label="Visits booked: week 1, 14; week 2, 19; week 3, 24; week 4, 28" bars={[["Week 1", 14], ["Week 2", 19], ["Week 3", 24], ["Week 4", 28]].map(([name, value]) => ({ name: String(name), value: Number(value) }))} /> },
  ];
  const kinds = { opening: "file", missed: "list", maya: "chat", weeks: "chart" } as const;
  return (
    <Workspace theme={theme} home={{ name: "Helm", href: "#home", icon: "hash" }} areas={areas("Work")} settings={settings} trail={[{ name: "Scribe", href: "#scribe" }, { name: "Why every call gets answered" }]}
      me={{ name: "Rascode", photo: media.rascode }} account={[{ name: "Your profile", onPress: nothing }, { name: "Sign out", onPress: nothing }]} onFind={nothing} ask={{ agent: { name: "Reginald", photo: media.reginald, status: "active" }, onOpen: nothing }}
      title="Why every call gets answered" sub="Halden Dental, blog post" back={{ name: "Scribe", href: "#scribe" }} state={{ name: "Saved 8:42 AM", tone: "green" }}
      actions={<><F.Button look="soft" size="sm" icon="reply" label="Undo" /><F.Button look="soft" size="sm" icon="eye" label="Preview" /><F.Button look="soft" go="send">Share</F.Button><F.Button go="up">Publish</F.Button></>}
      tray={<><F.Outline items={parts.map((p) => ({ name: p.title ?? p.kind, icon: kinds[p.id as keyof typeof kinds], href: `#${p.id}`, current: p.id === picked, onPick: () => setPicked(p.id) }))} />
        <F.PartTray parts={[{ name: "Words", icon: "list", tone: "sky" }, { name: "Photo", icon: "photo", tone: "violet" }, { name: "Chart", icon: "chart", tone: "green" }, { name: "Quote", icon: "chat", tone: "amber" }]} onAdd={nothing} /></>}
      inspector={<>
        <F.SegmentedControl label="Show" name="settings-for" value="part" options={[{ value: "part", name: "Part", icon: "pen", tone: "sky" }, { value: "post", name: "Post", icon: "file", tone: "green" }, { value: "agent", name: "Reginald", icon: "chat", tone: "violet" }]} />
        <F.Fields key={picked}><F.TextInput id="part-title" label="Title" value={parts.find((p) => p.id === picked)?.title} /><F.Select id="length" label="Length" value="short" dot="sky" options={[{ value: "short", name: "Short, about 40 words" }, { value: "long", name: "Long, about 120 words" }]} /><F.Select id="voice" label="Voice" value="plain" dot="green" options={[{ value: "plain", name: "Plain and warm" }, { value: "formal", name: "Formal" }, { value: "other", name: "Other" }]} /></F.Fields>
        <F.CardBlock><F.Facts items={[{ icon: "eye", tone: "sky", name: "Reading time", value: "2 min" }, { icon: "search", tone: "violet", name: "Search words", value: "3 of 3" }, { icon: "check", tone: "green", name: "Facts checked", value: 4 }]} /></F.CardBlock>
        <F.TitleBar icon="chat" tone="violet" title="Reginald suggests" level={2} />
        <F.CardBlock look="quote">Name the hour most calls are missed. It is 12 to 1 PM.</F.CardBlock>
        <F.ActionRow look="fill" label="The suggestion"><F.Button size="lg" icon="check">Use it</F.Button><F.Button size="lg" look="soft" icon="close" tone="red">No thanks</F.Button></F.ActionRow></>}>
      <F.Paper parts={parts} picked={picked} />
    </Workspace>
  );
}
