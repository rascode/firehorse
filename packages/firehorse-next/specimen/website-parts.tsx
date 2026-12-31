// The parts every website page shares. The names and facts are samples.
import * as F from "../react/index";
import { Banner, SiteFooter, SiteHeader } from "../react/website";
import type { Media } from "./today-page";

export function WebsiteParts({ media }: { media: Media }) {
  return <>
    <SiteHeader name="Agent on Board" icon="hash" home="#home" links={[{ name: "Agents", href: "#agents", current: true }, { name: "Pricing", href: "#pricing" }, { name: "How it works", href: "#how" }, { name: "Questions", href: "#questions" }]} signIn={{ name: "Sign in", href: "#sign-in" }} main={{ name: "Start free", href: "#start" }} />
    <main>
      <Banner title="Someone always answers" text="Agents that pick up the phone, reply on your website and book the visit, day and night. You stay in charge of what they say." main={{ name: "Start free", href: "#start" }} other={{ name: "Meet the agents", href: "#agents", icon: "team" }}
        facts={[{ icon: "card", tone: "violet", value: "No card needed" }, { icon: "clock", tone: "green", value: "Live in a day" }]} side={<F.Gallery look="stack" ring="page" label="The agents" items={[{ src: media.maya, alt: "Maya", href: "#maya" }, { src: media.ava, alt: "Ava", href: "#ava" }, { src: media.isla, alt: "Isla", href: "#isla" }]} />} />
    </main>
    <SiteFooter name="Agent on Board" about="Agents for small businesses, looked after by people in Tampa." ask={{ title: "Put someone on your front desk tonight", name: "Start free", href: "#start" }} columns={[{ title: "Agents", links: [{ name: "Maya, calls", href: "#maya" }, { name: "Ava, website", href: "#ava" }, { name: "Isla, consults", href: "#isla" }] }, { title: "Help", links: [{ name: "How it works", href: "#how" }, { name: "Talk to a person", href: "#talk" }] }, { title: "Company", links: [{ name: "About", href: "#about" }, { name: "Privacy", href: "#privacy" }] }]} print="© 2026 Agent on Board" social={[{ name: "Instagram", href: "#ig" }]} />
  </>;
}
