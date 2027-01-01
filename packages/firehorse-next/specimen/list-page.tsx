// Clients and Work in Helm, built with the List layout: no class, no style and no raw markup. The names, counts, dates and prices are samples.
import { useState } from "react";
import * as F from "../react/index";
import { SidePanel } from "../react/interactive";
import { ListPage, type WholePage } from "../react/layouts";
import type { Column, Item, View } from "../react/collection";
import { act, areas, settings, type Media } from "./today-page";

const nothing = () => {};
type Row = [title: string, icon: F.IconName, tone: F.Tone, kind: string, lead: string, agents: string[], status: string, statusTone: "green" | "amber" | "red", done: number, next: string, when: string, late: string, billed: string];
const rows: Row[] = [
  ["Halden Dental", "tooth", "sky", "Dental practice", "Rascode", ["maya", "ava", "isla"], "Active", "green", 60, "Confirm holiday hours", "Today", "", "$3,390"],
  ["Lumen", "bolt", "amber", "Photo studio", "Rascode", ["ava"], "Balance due", "red", 82, "Pay invoice INV-1042", "Jan 5", "in 5 days", "$1,380"],
  ["Marlow Law", "book", "sky", "Law office", "Rascode", ["ava"], "On trial", "amber", 15, "Approve ten answers", "Dec 29", "2 days late", "$0"],
  ["Hexwork", "box", "violet", "Software team", "Billy", ["reginald"], "Active", "green", 72, "Kickoff", "Jan 4", "in 4 days", "$600"],
  ["Solutions R Us", "team", "pink", "Consulting", "Billy", ["maya", "ava"], "Active", "green", 45, "Send the agreement", "Jan 8", "in 8 days", "$1,170"],
  ["Northside Vet", "star", "green", "Animal clinic", "Billy", ["isla"], "On trial", "amber", 30, "Decide after the trial", "Jan 2", "in 2 days", "$0"],
];
const columns: Column[] = [{ key: "agents", name: "Agents" }, { key: "lead", name: "Looks after it" }, { key: "next", name: "Next" }, { key: "billed", name: "Billed", kind: "money" }];
const names = { maya: "Maya", ava: "Ava", isla: "Isla", dana: "Dana Reyes", billy: "Billy", reginald: "Reginald", rascode: "Rascode" } as const;
type Who = keyof typeof names;
const frame = (media: Media, area: string) => ({
  home: { name: "Helm", href: "#home", icon: "hash" as const }, areas: areas(area), settings, me: { name: names.rascode, photo: media.rascode },
  account: [{ name: "Your profile", onPress: nothing }, { name: "Sign out", onPress: nothing }], onFind: nothing, ask: { agent: { name: names.reginald, photo: media.reginald, status: "active" as const }, onOpen: nothing },
});

export function ClientsPage({ media, theme, view, instead, none = false }: { media: Media; theme?: "dark" | "light"; view?: View; instead?: WholePage; none?: boolean }) {
  const who = (key: string) => ({ name: names[key as Who], photo: media[key as Who] });
  const items: Item[] = rows.map(([title, icon, tone, sub, lead, agents, status, statusTone, done, next, when, late, billed]) => ({
    id: title, title, sub, icon, tone, href: `#${title}`, status: { name: status, tone: statusTone }, group: lead, people: agents.map(who), done,
    cells: { agents: <F.AvatarStack people={agents.map(who)} shape="square" />, lead: <F.Name title={lead} person={who(lead.toLowerCase())} size="sm" />, next: { main: next, sub: late ? `${when}, ${late}` : when, late: late.endsWith("late") }, billed },
    facts: [{ icon: "clock", tone: "amber", name: "Next", value: next }, { icon: "calendar", tone: "sky", name: "When", value: when }, { icon: "money", tone: "green", name: "Billed in December", value: billed }],
  }));
  return (
    <ListPage {...frame(media, "People")} theme={theme} instead={instead} trail={[{ name: "People", href: "#people" }, { name: "Clients" }]}
      head={{ title: "Clients", sub: "48 clients. Two need something from you today.", actions: <><F.Button look="soft" go="file">Bring in a list</F.Button><F.Button go="plus">New client</F.Button></> }}
      tabs={([["All", 48], ["Active", 31], ["On trial", 6], ["Balance due", 3], ["Past", 8]] as const).map(([name, count]) => ({ name, count, href: `#${name}`, current: name === "All" }))}
      what="clients" items={none ? [] : items} columns={columns} views={["Table", "Cards"]} show={view} groups={{ Rascode: { column: "billed", value: "$4,770" }, Billy: { column: "billed", value: "$1,770" } }}
      filters={[{ name: "Grouped by lead", onRemove: nothing }]} onFilter={nothing} startPicked={["Halden Dental", "Lumen"]}
      picked={(ids) => <>{act("Give to", `${ids.length} clients`, "person")}{act("Change status", `${ids.length} clients`, "tag")}{act("Archive", `${ids.length} clients`, "box")}</>}
      page={{ from: 1, to: 6, of: 48, number: 1, pages: 8, onTurn: nothing }}
      empty={{ title: "No clients yet", text: "Add the first one, or bring in a list you already have.", action: <F.Button icon="plus">New client</F.Button> }} />
  );
}

const lanes = [{ name: "Next", tone: "violet" }, { name: "Doing", tone: "sky" }, { name: "Waiting on someone", tone: "amber" }, { name: "Done this week", tone: "green" }] as const;
type Job = [title: string, client: string, icon: F.IconName, tone: F.Tone, people: Who[], lane: string, when: string, done?: number, days?: [number, number], note?: string];
const jobs: Job[] = [
  ["Fee schedule check", "Halden Dental", "money", "green", ["rascode"], "Next", "Monday", undefined, [4, 4], "Monday"],
  ["Agreement", "Solutions R Us", "file", "pink", ["billy"], "Next", "Jan 8", undefined, [5, 8], "Goes out Jan 8"],
  ["Holiday hours", "Halden Dental", "clock", "amber", ["dana", "maya"], "Doing", "Today", 60, [0, 0], "Today"],
  ["Kickoff pack", "Hexwork", "box", "violet", ["billy", "reginald"], "Doing", "Jan 4", 72, [0, 4], "Ready for Monday"],
  ["Winter shoot page", "Lumen", "photo", "sky", ["ava"], "Doing", "Jan 6", 35, [1, 6], "35% done"],
  ["Isla after the trial", "Halden Dental", "chat", "violet", ["dana"], "Waiting on someone", "Tomorrow", undefined, [0, 1], "Ends Friday"],
  ["Ten new answers", "Marlow Law", "chat", "sky", ["ava"], "Waiting on someone", "2 days late"],
  ["December bill", "Halden Dental", "money", "green", ["rascode"], "Done this week", "Dec 1", 100],
  ["Website chat", "Northside Vet", "globe", "sky", ["isla"], "Done this week", "Dec 28", 100],
];
export function WorkPage({ media, theme, view }: { media: Media; theme?: "dark" | "light"; view?: View }) {
  const [adding, setAdding] = useState(false);
  const items: Item[] = jobs.map(([title, sub, icon, tone, people, lane, when, done, days, note]) => ({ id: title, title, sub, icon, tone, href: `#${title}`, people: people.map((p) => ({ name: names[p], photo: media[p] })), lane, when, late: when.endsWith("late"), done, days, note }));
  return (
    <ListPage {...frame(media, "Work")} theme={theme} trail={[{ name: "Work", href: "#work" }, { name: "Everything" }]}
      over={<SidePanel open={adding} onClose={() => setAdding(false)} from="Work" title="New piece of work" sub="Three answers are enough. The rest can wait." actions={<><F.Button size="lg" icon="plus">Add it</F.Button><F.Button size="lg" look="soft" icon="close" tone="red" onPress={() => setAdding(false)}>Cancel</F.Button></>}>
        <F.Fields><F.TextInput id="what" label="What needs doing" value="Confirm holiday hours" /><F.Choices label="For" name="for" value="halden" options={[{ value: "halden", name: "Halden Dental", dot: "sky" }, { value: "lumen", name: "Lumen", dot: "amber" }, { value: "other", name: "Other", dot: "violet" }]} /><F.Select id="does" label="Who does it" value="rascode" dot="green" options={[{ value: "rascode", name: "Rascode" }, { value: "billy", name: "Billy" }]} /><F.TextInput id="know" label="Anything to know" note="Optional" long value="Dana prefers a text." /></F.Fields>
      </SidePanel>}
      head={{ title: "Work", sub: "Seven open pieces of work across six clients.", actions: <F.Button go="plus" onPress={() => setAdding(true)}>Add work</F.Button> }}
      what="work" items={items} views={["Lanes", "Timeline"]} show={view} lanes={[...lanes]} timeline={{ days: ["Thu 31", "Fri 1", "Sat 2", "Sun 3", "Mon 4", "Tue 5", "Wed 6", "Thu 7", "Fri 8", "Sat 9"] }}
      filters={[{ name: "Every client", onRemove: nothing }]} onFilter={nothing} onAddTo={() => setAdding(true)}
      empty={{ title: "Nothing to do", text: "Every piece of work is done. New work shows up here.", action: <F.Button icon="plus" onPress={() => setAdding(true)}>Add work</F.Button> }} />
  );
}
