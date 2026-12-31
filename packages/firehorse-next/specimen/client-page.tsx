// The owner's Agent on Board page, built only from library pieces: no class, no style and no raw markup.
// The names, counts and prices are samples. `media` supplies the pictures, so the library ships none.
import { useState } from "react";
import * as F from "../react/index";
import { Chat, ProfilePicker, QuestionCard, type Turn } from "../react/interactive";

export type Media = { maya: string; ava: string; isla: string; dana: string; billy: string; more: string[]; logos: Record<string, string> };

export function ClientPage({ media, theme }: { media: Media; theme?: "dark" | "light" }) {
  const dana = { name: "Dana Reyes", photo: media.dana };
  const maya = { name: "Maya", photo: media.maya }, ava = { name: "Ava", photo: media.ava }, isla = { name: "Isla", photo: media.isla };
  const agents = [maya, ava, isla];
  const logo = (k: string) => media.logos[k];
  const nothing = () => {};
  const system = (id: string, name: string, sub: string, comes: string, goes: string, off?: "in" | "out"): F.ConnectionRow => ({ id, name, sub, logo: logo(id), icon: "link", state: "Works", lanes: [{ way: "in", what: comes, off: off === "in" ? "Off" : undefined }, { way: "out", what: goes, off: off === "out" ? "Off" : undefined }] });
  const source = (id: string, name: string, sub: string, icon: F.IconName, tone: F.Tone, what: string, from?: string): F.ConnectionRow => ({ id, name, sub, icon, tone, source: { name: from ?? name, logo: from && logo(from), icon }, lanes: [{ way: "in", what }], action: <F.Button look="soft" size="xs" end="plus" label={`Add to ${name}`}>Add</F.Button> });
  const act = (word: string, about: string, end: F.IconName) => <F.Button look="soft" size="xs" end={end} label={`${word}: ${about}`}>{word}</F.Button>;
  const cover = (title: string, drawing: F.DrawingName, tone: F.Tone, kind: string, kindIcon: F.IconName, facts: F.Fact[], when: string) => <F.CoverCard key={title} href="#source" {...{ title, drawing, tone, kind, kindIcon, facts }} people={agents} when={{ icon: "eye", tone: "green", name: "Last read", value: when }} />;

  return (
    <F.AppShell view="client" theme={theme}
      rail={<F.Rail home={{ name: "Home", href: "#", icon: "hash" }} items={[{ name: "Overview", href: "#overview", icon: "home" }, { name: "Conversations", href: "#talks", icon: "chat" }, { name: "Calendar", href: "#calendar", icon: "calendar" }, { name: "Payments", href: "#payments", icon: "money" }, { name: "Agents", href: "#agents", icon: "agent", current: true }]} end={[{ name: "Settings", href: "#settings", icon: "settings" }]} />}
      bar={<F.TopBar trail={[{ name: "Halden Dental", href: "#overview" }, { name: "Agents" }]} end={<ProfilePicker person={dana} items={[{ name: "Your profile", onPress: nothing }, { name: "Sign out", onPress: nothing }]} />} />}>
      <F.PageStack>
        <F.PageHeader title="Halden Dental" sub="Family and cosmetic dentistry in Tampa. Open today until 5:00 PM." icon="tooth" badges={<><F.Badge tone="green">Live</F.Badge><F.Badge tone="sky">Dental practice</F.Badge><F.Badge tone="amber">Sample data</F.Badge></>} actions={<><F.Button look="outline" end="open" href="#site">Open site</F.Button><F.Button end="pen">Edit profile</F.Button></>} />
        <F.Tabs label="Halden Dental" items={["Overview", "Agents", "Hours", "Posts", "Media", "Reviews", "Metrics", "Legal", "Brand", "Locations", "Team", "Web", "Payments", "Setup"].map((name) => ({ name, href: `#${name.toLowerCase()}`, current: name === "Agents" }))} />

        <F.Band framed cols="wide-side">
          <F.BandLead title="Good day, Dana" text="Your three agents answered 41 people since you closed last night and booked 9 visits. Four things need you."
            picture={<F.Gallery look="stack" label="Your agents" items={[{ ...maya, src: media.maya, alt: "Maya", sub: "Dental front desk", status: "active" as const, href: "#maya" }, { ...ava, src: media.ava, alt: "Ava", sub: "Lead capture", status: "active" as const, href: "#ava" }, { ...isla, src: media.isla, alt: "Isla", sub: "On trial", status: "warning" as const, href: "#isla" }]} add={{ title: "Add an agent", sub: "10 on the shelf", href: "#shelf" }} />}
            actions={<><F.Button end="chat">Talk to your agents</F.Button><F.Button look="outline" end="pause">Pause all</F.Button></>} />
          <F.Card id="spend" size="lg" bar={{ icon: "share", tone: "violet", title: "Spend", sub: "December", end: <F.Badge tone="green">Paid</F.Badge> }} sum={{ label: "Dec 1 to 31", value: "$3,390", aside: "$35 for each visit booked" }} actions={<><F.Button size="lg" icon="file">See bills</F.Button><F.Button size="lg" look="soft" icon="money" tone="green">Change card</F.Button></>}>
            <F.CardBlock look="plain"><F.ShareBar label="Maya $1,895, Ava $1,495, Isla $0" parts={[{ name: "Maya", sub: "Monthly, renews Jan 1", share: 1895, value: "$1,895", person: maya }, { name: "Ava", sub: "Monthly, renews Jan 1", share: 1495, value: "$1,495", person: ava }, { name: "Isla", sub: "Trial ends tomorrow, then $1,595", share: 0, value: "$0", person: isla }]} /></F.CardBlock>
            <F.CardBlock look="plain"><F.Notice icon="tag" title="Save $6,780 a year" sub="Pay yearly for Maya and Ava" action={<F.Button look="soft" size="xs" end="swap">Compare</F.Button>} /></F.CardBlock>
          </F.Card>
        </F.Band>

        <F.Band cols={4}>
          <F.LeadCard id="leads" title="New leads" sub="Asked about a visit." person={ava} figure="31 new" label="This month" rows={[{ text: "Priya N.", meta: "7:12 AM", href: "#priya", action: act("Reply", "Priya N.", "reply") }, { text: "Marcus T.", meta: "6:40 AM", href: "#marcus", action: act("Call", "Marcus T.", "call") }]} />
          <F.LeadCard id="chairs" title="Chairs filled" sub="From the waitlist." person={maya} figure="12 filled" label="This month" chart={<F.BarChart size="sm" series={3} label="Chairs filled: Monday 3, Tuesday 2, Wednesday 4, Thursday 1, Friday 2" bars={[["M", 3], ["T", 2], ["W", 4], ["T", 1], ["F", 2]].map(([name, value]) => ({ name: name as string, value: value as number }))} />} rows={[{ text: "Today, 2:00 PM", meta: "filled", href: "#chair-1", action: act("View", "today, 2:00 PM", "open") }, { text: "Monday, 11:00 AM", meta: "open", href: "#chair-2", action: act("Offer", "Monday, 11:00 AM", "send") }]} />
          <F.LeadCard id="recall" title="Cleaning recall" sub="Overdue patients, back on the books." person={maya} tone="sky" figure="38 of 52" progress={{ value: 38, max: 52, label: "38 of 52 patients booked" }} label="73% booked" rows={[{ text: "Call Mrs. Nguyen", meta: "no reply", tick: { label: "Done: call Mrs. Nguyen" }, action: act("Call", "Mrs. Nguyen", "call") }, { text: "Check two old numbers", meta: "today", tick: { label: "Done: check two old numbers" }, action: act("Fix", "two old numbers", "pen") }]} />
          <F.LeadCard id="consults" title="Consults" sub="Booked on trial, since yesterday." person={isla} figure="4 booked" label="Two days" rows={[{ text: "Lena W.", meta: "Mon 9:00 AM", href: "#lena", action: act("View", "Lena W.", "open") }, { text: "Omar K.", meta: "asked the price", href: "#omar", action: act("Reply", "Omar K.", "reply") }]} />
        </F.Band>

        <F.Band cols={2}>
          <F.Card id="needs" bar={{ icon: "list", tone: "amber", title: "Needs you", sub: "Passed to you by your agents", end: <F.Badge tone="amber">4 waiting</F.Badge> }} actions={<><F.Button size="lg" icon="chat">Open conversations</F.Button><F.Button size="lg" look="soft" icon="clock" tone="sky">Later</F.Button></>}>
            <F.CardBlock><F.List label="Needs you" items={[{ title: "Keep Isla after the trial?", sub: "Ends tomorrow, then $1,595 a month", person: isla, href: "#keep", end: act("Decide", "keep Isla", "open") }, { title: "Call Mr. Alvarez back", sub: "Asked for you about a crown, 20 min ago", person: maya, href: "#alvarez", end: act("Call", "Mr. Alvarez", "call") }, { title: "Check a new answer", sub: "“Do you take Delta Dental?” came up 6 times", person: ava, href: "#answer", end: act("Review", "a new answer", "done") }, { title: "Confirm holiday hours", sub: "Closed tomorrow for New Year’s Day", person: maya, href: "#holiday", end: act("Confirm", "holiday hours", "check") }]} /></F.CardBlock>
          </F.Card>
          <F.Card id="visits" bar={{ icon: "chart", tone: "violet", title: "Visits booked", sub: "All agents, last 10 weeks", end: <F.Badge tone="green">Up 18%</F.Badge> }} sum={{ label: "December", value: "96", aside: "from 412 conversations" }} actions={<><F.Button size="lg" icon="open">Open report</F.Button><F.Button size="lg" look="soft" icon="send" tone="sky">Share</F.Button></>}>
            <F.CardBlock look="flush"><F.LineChart size="lg" series={2} label="Visits booked each week, from 14 ten weeks ago to 28 this week" points={[14, 16, 15, 18, 17, 21, 20, 24, 23, 28]} /></F.CardBlock>
            <F.CardBlock look="plain"><F.Figures items={[{ value: "6 sec", name: "First reply" }, { value: "58%", name: "While you were closed" }, { value: "18", name: "Passed to you" }]} /></F.CardBlock>
          </F.Card>
        </F.Band>

        <F.Band cols={4} title={<F.SectionTitle count={3} tone="green" statusKey={[{ status: "active", name: "Active" }, { status: "warning", name: "Warning" }, { status: "stopped", name: "Suspended or balance due" }, { status: "retired", name: "Retired" }]}>Agents on board</F.SectionTitle>}>
          {([
            { id: "maya", who: maya, role: "Dental Front Desk Agent", status: "active", shift: "On shift", days: "29 days on board", next: { title: "Monday at 11:00 AM is open", sub: "Priya N. is first on the waitlist", icon: "calendar", tone: "green", yes: ["Offer it", "send"], no: ["Not now", "clock"] }, n: ["4 channels", 251, 64, 9, 24], price: "$1,895" },
            { id: "ava", who: ava, role: "Lead Capture Agent", status: "active", shift: "On shift", days: "21 days on board", next: { title: "Two people are ready to book", sub: "Both asked about whitening", icon: "chat", tone: "violet", yes: ["Book both", "check"], no: ["See them", "open"] }, n: ["5 channels", 139, 28, 7, 18], price: "$1,495" },
            { id: "isla", who: isla, role: "Med Spa Agent", status: "warning", shift: "24 hours left in trial", days: "2 days on board", next: { title: "Omar K. asked about the price", sub: "Wants a consult on Monday", icon: "money", tone: "amber", yes: ["Send it", "send"], no: ["Change it", "pen"] }, n: ["1 channel", 22, 4, 2, 3], price: "$0" },
          ] as const).map((a) => (
            <F.AgentCard key={a.id} id={a.id} name={a.who.name} photo={a.who.photo} role={a.role} status={a.status} shift={a.shift} onBoard={a.days} chat={<AgentTalk agent={{ ...a.who, status: a.status }} me={dana} />}
              next={{ title: a.next.title, sub: a.next.sub, icon: a.next.icon, tone: a.next.tone, actions: <><F.Button size="sm" end={a.next.yes[1]}>{a.next.yes[0]}</F.Button><F.Button size="sm" look="outline" end={a.next.no[1]}>{a.next.no[0]}</F.Button></> }}
              facts={[{ icon: "phone", tone: "sky", name: "Answers", value: a.n[0] }, { icon: "chat", tone: "violet", name: "Conversations", value: a.n[1] }, { icon: "calendar", tone: "green", name: "Visits booked", value: a.n[2] }, { icon: "person", tone: "amber", name: "Passed to you", value: a.n[3] }, { icon: "spark", tone: "violet", name: "REMories", value: a.n[4] }]}
              price={a.price} period={a.id === "isla" ? "then $1,595 a month" : "a month"} trial={a.id === "isla" ? { day: 2, of: 3, label: "Day 2 of 3 in the trial" } : undefined} renews={<F.DataLine items={[a.id === "isla" ? { icon: "clock", tone: "amber", value: "Day 2 of 3, ends tomorrow" } : { icon: "calendar", tone: "sky", value: "Renews Jan 1" }]} />}
              actions={<><F.Button size="sm" look="outline" end="pen" label={`Settings for ${a.who.name}`}>Settings</F.Button><F.Button size="sm" look="outline" end="pause" label={`Pause ${a.who.name}`}>Pause</F.Button></>} />
          ))}
          <F.AddCard id="add" title="Bring another agent on board" text="Pick one from the shelf, or have Rascode make one for a job nobody covers yet." people={media.more.map((photo, n) => ({ name: `Example agent ${n + 1}`, photo }))} facts={[{ icon: "box", tone: "sky", name: "On the shelf", value: "10 agents" }, { icon: "money", tone: "green", name: "From", value: "$1,495 a month" }, { icon: "clock", tone: "amber", name: "Free trial", value: "3 days, no card" }, { icon: "bolt", tone: "violet", name: "Live within", value: "48 hours" }]} action={<F.Button end="open">Open the shelf</F.Button>} />
        </F.Band>

        <F.Band intro={{ title: "Connections", text: <>Connections link your agents to the things you already use. <strong>Systems</strong> are the programs your agents work in, like your calendar. <strong>What your agents know</strong> is everything your agents read before answering, like your website and your price list.</> }} title={<F.SectionTitle count={7} tone="sky">Systems</F.SectionTitle>}>
          <F.Connections label="Systems" agents={agents} chooses={{ name: "system", value: "opendental" }}
            rows={[system("opendental", "Patient records", "Open Dental", "Patients, open times, insurance", "New patients, visits, notes"), system("gcal", "Calendar", "Google Calendar", "Busy and open times", "Booked visits, reminders"), system("outlook", "Front desk email", "Outlook", "Nothing. Your mail stays unread", "Summaries, hand-offs", "in"), system("facebook", "Facebook page", "Messenger", "New messages", "Answers"), system("airtable", "Back office", "Airtable", "Call list, supplies, open tasks", "New tasks, call-backs"), system("quickbooks", "Bookkeeping", "QuickBooks", "Open invoices, payment links", "Nothing. Only you change the books", "out"), system("slack", "Team chat", "Slack", "Your team’s replies in #front-desk", "Hand-offs and a morning summary")]}
            side={{ title: "Your agents", faces: agents, children: <><F.SideNote>Read six systems and write to six.</F.SideNote><F.LogoRow label="Comes in from" logos={["opendental", "gcal", "facebook", "airtable", "quickbooks", "slack"].flatMap((k) => (logo(k) ? [{ name: k, src: logo(k)! }] : []))} /><F.LogoRow label="Goes out to" logos={["opendental", "gcal", "outlook", "facebook", "airtable", "slack"].flatMap((k) => (logo(k) ? [{ name: k, src: logo(k)! }] : []))} /></> }} />
          <F.Band framed cols={2}>
            <F.Card id="writing" bar={{ icon: "check", tone: "green", title: "Writing to Open Dental", sub: "Reading and writing both work", end: <F.Badge tone="green">Works</F.Badge> }} actions={<F.Button size="lg" icon="open">See what was written</F.Button>}>
              <F.CardBlock><F.SetupSteps label="Setting up Open Dental" steps={[{ title: "You signed in to Open Dental", sub: "Dana, Dec 1", state: "done" }, { title: "Fields are matched", sub: "5 of 5", state: "done" }, { title: "Write one test visit", sub: "Rascode, Dec 2", state: "done" }, { title: "Say yes to live writing", sub: "Dana, Dec 2", state: "done" }]} /></F.CardBlock>
            </F.Card>
            <F.Card id="written" bar={{ icon: "link", tone: "sky", title: "What gets written", sub: "One new patient, field by field" }}>
              <F.CardBlock><F.SettingRows items={([["person", "sky", "Priya N.", "Name", "Patient"], ["call", "green", "(813) 555-0168", "Phone", "Mobile number"], ["calendar", "violet", "Monday, 9:30 AM, cleaning", "Visit", "Appointment"], ["lock", "amber", "Delta Dental PPO", "Insurance", "Insurance plan"]] as const).map(([icon, tone, title, sub, to]) => ({ icon, tone, title, sub, end: <><F.Icon name="arrow" />{to}</> }))} /></F.CardBlock>
            </F.Card>
          </F.Band>
        </F.Band>

        <F.Band title={<F.SectionTitle count={12} tone="violet">What your agents know</F.SectionTitle>}>
          <F.Connections label="What your agents know" agents={agents} rows={[source("website", "Website", "Every page, read each night", "globe", "green", "haldendental.example, 42 pages", "wordpress"), source("faqs", "FAQs", "Common questions", "question", "violet", "24 answers, approved by Dana"), source("sops", "SOPs", "Your how-tos, step by step", "list", "sky", "How to book a new patient, 9 steps", "word"), source("kb", "Knowledge base", "Help articles you wrote", "box", "amber", "31 help articles", "zendesk"), source("wiki", "Wiki", "Pages your team keeps", "link", "pink", "Front desk wiki, 18 pages", "notion"), source("docs", "Documents and PDFs", "Policies, plans, care sheets", "file", "red", "Insurance plans, office policies, after a cleaning", "gdrive"), source("prices", "Price list", "What each visit costs", "money", "green", "Fee schedule, 3 pages", "dropbox"), source("forms", "Forms", "What people fill in first", "pen", "sky", "New patient form, 2 pages", "gdrive"), source("lists", "Lists and spreadsheets", "Services, staff, hours", "team", "amber", "24 services, 10 to 90 minutes each", "gsheets"), source("rem", "REMories", "Learned on the job", "spark", "violet", "45 lessons from past talks, checked by you")]}
            side={{ title: "The rules", faces: agents, children: <><F.Permissions look="stack" label="The rules" rules={[{ icon: "eye", tone: "green", title: "Your agents read these 12", sub: "Every answer names its source" }, { icon: "pen", tone: "amber", title: "Only you and Rascode change them", sub: "An agent can suggest a change" }, { icon: "lock", tone: "red", title: "Never charts, X-rays or payroll", sub: "These are not connected at all" }]} /><F.Button end="plus">Add a source</F.Button></> }} />
          <F.Band framed cols={4} bar={<><F.SegmentedControl label="Kind of source" name="kind" value="all" options={[{ value: "all", name: "All", icon: "list", tone: "sky" }, { value: "web", name: "Website", icon: "globe", tone: "green" }, { value: "faq", name: "FAQs", icon: "question", tone: "violet" }, { value: "sop", name: "SOPs", icon: "list", tone: "sky" }, { value: "doc", name: "Documents", icon: "file", tone: "sky" }, { value: "rem", name: "REMories", icon: "spark", tone: "violet" }]} /><F.SearchBox label="Find a source" /></>}>
            {cover("Your website", "website", "green", "Website", "globe", [{ icon: "globe", tone: "green", value: "haldendental.example" }, { icon: "moon", tone: "violet", value: "Read nightly" }], "2:00 AM")}
            {cover("Questions patients ask", "questions", "violet", "FAQs", "question", [{ icon: "question", tone: "violet", value: "24 answers" }, { icon: "person", tone: "amber", value: "Approved by Dana" }], "7:12 AM")}
            {cover("How to book a new patient", "steps", "sky", "SOP", "list", [{ icon: "list", tone: "sky", value: "9 steps" }, { icon: "person", tone: "amber", value: "From Theo" }], "Today")}
            {cover("Help articles", "articles", "amber", "Knowledge base", "box", [{ icon: "box", tone: "amber", value: "31 articles" }, { icon: "calendar", tone: "sky", value: "Updated Dec 18" }], "Today")}
            {cover("Front desk wiki", "wiki", "pink", "Wiki", "link", [{ icon: "file", tone: "pink", value: "18 pages" }, { icon: "team", tone: "sky", value: "Kept by your team" }], "Yesterday")}
            {cover("Fee schedule", "prices", "red", "Price list", "money", [{ icon: "file", tone: "red", value: "3 pages" }, { icon: "calendar", tone: "sky", value: "Updated Dec 14" }], "7:12 AM")}
            {cover("Insurance plans we take", "insurance", "red", "PDF", "file", [{ icon: "file", tone: "red", value: "2 pages" }, { icon: "calendar", tone: "sky", value: "Updated Dec 14" }], "Today")}
            {cover("Office policies", "document", "sky", "Document", "file", [{ icon: "file", tone: "sky", value: "6 pages" }, { icon: "person", tone: "amber", value: "From Dana" }], "Today")}
            {cover("New patient form", "form", "sky", "Form", "pen", [{ icon: "file", tone: "sky", value: "2 pages" }, { icon: "send", tone: "green", value: "Can be sent" }], "Yesterday")}
            {cover("After a cleaning", "care", "sky", "Document", "file", [{ icon: "file", tone: "sky", value: "1 page" }, { icon: "send", tone: "green", value: "Can be sent" }], "Dec 29")}
            {cover("Services and visit lengths", "services", "amber", "List", "list", [{ icon: "list", tone: "amber", value: "24 services" }, { icon: "clock", tone: "sky", value: "10 to 90 min" }], "Today")}
            {cover("What your agents learned", "lessons", "violet", "REMories", "spark", [{ icon: "spark", tone: "violet", value: "45" }, { icon: "eye", tone: "sky", value: "You check each one" }], "Today")}
          </F.Band>
        </F.Band>

        <F.Band cols="wide-side">
          <F.Card id="hours" bar={{ icon: "clock", tone: "sky", title: "Who answers when", sub: "Conversations by the hour, an average day", end: <F.Badge tone="green">Covered all day</F.Badge> }} actions={<><F.Button size="lg" icon="clock">Change hours</F.Button><F.Button size="lg" look="soft" icon="moon" tone="violet">Pause for a holiday</F.Button></>}>
            <F.CardBlock><F.DayChart open={[8, 17]} rows={[{ who: maya, tone: "sky", total: "24/7", hours: [3, 2, 1, 1, 1, 2, 4, 8, 14, 12, 9, 8, 9, 8, 7, 8, 12, 16, 17, 15, 12, 9, 6, 4] }, { who: ava, tone: "violet", total: "24/7", hours: [4, 3, 2, 1, 1, 2, 4, 5, 4, 3, 3, 4, 4, 3, 3, 4, 6, 11, 13, 12, 9, 7, 5, 4] }, { who: isla, tone: "amber", total: "9 to 5", hours: [0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 4, 2, 3, 2, 3, 2, 3, 0, 0, 0, 0, 0, 0, 0] }]} /></F.CardBlock>
          </F.Card>
          <F.Card id="channels" bar={{ icon: "globe", tone: "sky", title: "Where they answer", sub: "Five channels, one personality each", end: <F.Badge tone="green">5 on</F.Badge> }} actions={<><F.Button size="lg" icon="plus">Add a channel</F.Button><F.Button size="lg" look="soft" icon="chat" tone="violet">Test one</F.Button></>}>
            <F.CardBlock><F.SettingRows items={[{ icon: "microphone", tone: "pink", title: "Voice calls", sub: "(813) 555-0142", end: <F.AvatarStack people={[maya, ava]} shape="square" /> }, { icon: "globe", tone: "sky", title: "Website chat", sub: "haldendental.example", end: <F.AvatarStack people={agents} shape="square" /> }, { icon: "chat", tone: "violet", title: "Facebook Messenger", sub: "Halden Dental", end: <F.AvatarStack people={[maya, ava]} shape="square" /> }, { icon: "phone", tone: "green", title: "WhatsApp", sub: "(813) 555-0142", end: <F.AvatarStack people={[maya, ava]} shape="square" /> }, { icon: "file", tone: "amber", title: "Facebook Pages", sub: "Comments and posts", end: <F.AvatarStack people={[ava]} shape="square" /> }]} /></F.CardBlock>
          </F.Card>
        </F.Band>

        <F.Band cols={3}>
          <F.Card id="rules" bar={{ icon: "lock", tone: "green", title: "House rules", sub: "What every agent does at Halden Dental" }} actions={<><F.Button size="lg" icon="plus">Add a rule</F.Button><F.Button size="lg" look="soft" icon="team" tone="sky">Who can change this</F.Button></>}>
            <F.CardBlock><F.SettingRows items={([["person", "amber", "Pass sensitive talks to a person", "At once, with the full transcript", true], ["money", "green", "Quote only your fee schedule", "Never guesses a price", true], ["eye", "sky", "Keep every conversation", "You and your team can read them all", true], ["moon", "violet", "Text after 9:00 PM", "Off, reminders wait until morning", false], ["chat", "pink", "Say they are AI when asked", "Always the truth, in one line", true]] as const).map(([icon, tone, title, sub, on]) => ({ icon, tone, title, sub, end: <F.Switch label={title} on={on} /> }))} /></F.CardBlock>
          </F.Card>
          <F.Card id="overnight" bar={{ icon: "bolt", tone: "amber", title: "Overnight", sub: "Since you closed at 5:00 PM", end: <F.Badge tone="green">9 visits</F.Badge> }} actions={<><F.Button size="lg" icon="open">See everything</F.Button><F.Button size="lg" look="soft" icon="filter" tone="amber">Filter</F.Button></>}>
            <F.CardBlock look="quote"><F.Activity label="Overnight" items={[{ who: maya, did: "booked a cleaning", about: "for Priya N.", href: "#a1", icon: "calendar", tone: "sky", detail: "Monday, Jan 4 at 9:30 AM", time: "7:12 AM" }, { who: ava, did: "answered 6 people", about: "about whitening", href: "#a2", icon: "chat", tone: "violet", detail: "Two are ready to book", time: "6:40 AM" }, { who: maya, did: "filled an open chair", about: "from the waitlist", href: "#a3", icon: "check", tone: "green", detail: "Today at 2:00 PM", time: "6:05 AM" }, { who: ava, did: "sent 14 reminders", about: "for Monday", href: "#a4", icon: "send", tone: "amber", detail: "Eleven said yes", time: "8:30 PM" }]} /></F.CardBlock>
          </F.Card>
          <F.Card id="billy" photo={{ src: media.billy, name: "Billy", role: "Head of Agent Services at Rascode", state: "On shift", stateTone: "green" }} actions={<><F.Button size="lg" icon="chat">Message Billy</F.Button><F.Button size="lg" look="soft" icon="call" tone="green">Call</F.Button></>}>
            <F.CardBlock look="quote">Looks after your agents. Ask Billy to train one, change what it says, or move it to your own servers.</F.CardBlock>
            <F.CardBlock><F.SettingRows items={[{ icon: "calendar", tone: "sky", title: "Next review", sub: "Thursday, Jan 7 at 10:00 AM", end: act("Move", "the review", "clock") }]} /></F.CardBlock>
          </F.Card>
        </F.Band>

        <F.Band cols={3} title={<F.SectionTitle>Pieces the other tabs use</F.SectionTitle>}>
          <QuestionCard asks={isla} answers={dana} question="Keep Isla after the trial?" onAnswer={nothing} choices={[{ value: "keep", title: "Keep Isla", sub: "$1,595 a month from Jan 1", recommended: true }, { value: "stop", title: "Let the trial end", sub: "Isla stops tomorrow, nothing is charged" }]} />
          <F.State kind="empty" title="No posts yet" text="Ava can write the first one from your December offers." action={<F.Button size="sm" end="spark">Ask Ava</F.Button>} />
          <F.State kind="error" title="Reviews did not load" text="Google did not answer. The last copy is from 6:00 AM." action={<F.Button size="sm" look="soft" end="reply">Try again</F.Button>} />
        </F.Band>
      </F.PageStack>
    </F.AppShell>
  );
}

function AgentTalk({ agent, me }: { agent: F.Person; me: F.Person }) {
  const [turns, setTurns] = useState<Turn[]>([{ from: "them", text: "Priya N. asked for an earlier visit. Shall I offer Monday at 11:00 AM?", time: "7:30 AM" }]);
  return <Chat look="inline" agent={agent} me={me} turns={turns} onVoice={() => {}} onSend={(text) => setTurns([...turns, { from: "me", text, time: "Now" }])} />;
}
