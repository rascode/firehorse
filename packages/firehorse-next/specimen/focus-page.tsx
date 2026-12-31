// Signing in, a first visit and an address that is not a page, built with the Focus layout: no class, no style and no raw markup.
import * as F from "../react/index";
import { Focus } from "../react/layouts";
import type { Media } from "./today-page";

export function FocusPage({ media, theme, show = "sign-in" }: { media: Media; theme?: "dark" | "light"; show?: "sign-in" | "first-visit" | "nothing-here" }) {
  const agents = [{ value: "maya", name: "Maya", sub: "Answers calls" }, { value: "ava", name: "Ava", sub: "Answers the website" }, { value: "isla", name: "Isla", sub: "Books consults" }].map((a) => ({ ...a, person: { name: a.name, photo: media[a.value as "maya"] } }));
  if (show === "first-visit") return (
    <Focus theme={theme} view="client" mark={<F.AvatarStack people={agents.map((a) => a.person)} shape="square" size="xl" />} title="Meet your agents" text="Three agents can start today. Pick who answers first, and change your mind any time." step={{ now: 1, of: 3 }}>
      <F.Choices look="rows" label="Who answers first" name="first" value="maya" options={agents} /><F.Button wide size="lg" end="right">Next</F.Button><F.Button wide look="ghost">Do this later</F.Button>
    </Focus>
  );
  if (show === "nothing-here") return (
    <Focus theme={theme} mark={<F.IconTile name="search" size="lg" />} title="This page is not here" text="It may have moved. Look for it, or go back to where you were." foot="Helm by Rascode"><F.SearchBox label="Find anything" /><F.Button wide size="lg" end="home" href="#today">Go to Today</F.Button></Focus>
  );
  return (
    <Focus theme={theme} mark={<F.Avatar name="Rascode" photo={media.rascode} size="2xl" shape="square" quiet />} title="Good day, Rascode" text="Use your passkey, or have a link sent to your email." foot="Helm by Rascode">
      <F.Button wide size="lg" end="key">Sign in with a passkey</F.Button><F.TextInput id="email" label="Email" type="email" value="rascode@helm.example" /><F.Button wide size="lg" look="soft" end="mail">Send me a link</F.Button>
    </Focus>
  );
}
