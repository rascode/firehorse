// Every group added for the website, the checkout and the photo pages. Names and numbers are samples.
import { useState } from "react";
import * as F from "../react/index";
import * as G from "../react/fields";
import { MenuMark } from "../react/marks";

export type Shots = G.Shot[];
export function NewGroups({ shots, logos }: { shots: Shots; logos: Record<string, string> }) {
  const [now, setNow] = useState(1), [open, setOpen] = useState(false);
  const title = (t: string) => <F.SectionTitle>{t}</F.SectionTitle>, a = shots[0]!, b = shots[1]!, c = shots[2]!;
  const photo = (s: G.Shot, n: number, percent?: number): G.FieldPhoto => ({ id: `p${n}`, src: s.src, alt: s.alt, percent });
  return <F.PageStack>
    <F.Band title={title("Buttons and access")} cols={2}>
      <F.Card id="gr-join" bar={{ title: "Joined buttons" }}><F.CardBlock look="plain"><G.JoinedButtons label="Main actions"><F.Button size="lg" go="open" href="#book">Book a call</F.Button><MenuMark open={open} onPress={() => setOpen(!open)} /></G.JoinedButtons></F.CardBlock></F.Card>
      <F.Card id="gr-access" bar={{ title: "Access picker" }}><F.CardBlock look="plain"><G.AccessPicker label="Calendar" name="ac1" value="none" /> <G.AccessPicker label="Messages" name="ac2" value="read" /> <G.AccessPicker label="Prices" name="ac3" value="manage" /></F.CardBlock></F.Card>
    </F.Band>
    <F.Band title={title("Moving through photos")} cols={2}>
      <F.Card id="gr-pager" bar={{ title: "Arrows and dots" }}><F.CardBlock look="plain"><G.PhotoPager now={now} of={5} onGo={setNow} /><G.PhotoPager now={now} of={12} onGo={setNow} on="photo" /><G.PhotoBars now={now} of={5} onGo={setNow} /></F.CardBlock></F.Card>
      <F.Card id="gr-thumbs" bar={{ title: "Small photos and names" }}><F.CardBlock look="plain"><G.PhotoThumbs photos={shots} now={now} onGo={setNow} /><G.PhotoBeside before={{ name: "Green hills", href: "#a", src: a.src }} after={{ name: "Pier at dusk", href: "#c", src: c.src }} /></F.CardBlock></F.Card>
    </F.Band>
    <F.Band title={title("Photo field")} cols={3}>
      {[<G.PhotoField key="1" label="Photo" id="pf1" optional />, <G.PhotoField key="2" label="Photo" id="pf2" optional photos={[photo(a, 1, 62)]} />, <G.PhotoField key="3" label="Photo" id="pf3" photos={[photo(b, 1)]} note="Today at 6:16 AM" />, <G.PhotoField key="4" label="Photos" id="pf4" photos={[photo(a, 1), photo(b, 2), photo(c, 3)]} />, <G.PhotoField key="5" label="Photo" id="pf5" problem={{ title: "Notes.pdf is not a photo", text: "Pick a JPG, PNG, HEIC or WebP" }} />, <div key="6"><G.PhotoField label="Photo" id="pf6" look="line" optional /><G.PhotoField label="Photo" id="pf7" look="line" photos={[photo(c, 1)]} note="Today at 6:16 AM" /></div>].map((x, n) => <F.Card key={n} id={`gr-pf-${n}`}><F.CardBlock look="plain">{x}</F.CardBlock></F.Card>)}
    </F.Band>
    <F.Band title={title("Money and choices")} cols={2}>
      <F.Card id="gr-pay" bar={{ icon: "card", tone: "green", title: "How do you want to pay?", sub: "The first payment is due today" }}><F.CardBlock look="plain"><G.ChoiceRows quiet label="How do you want to pay?" name="way" value="card" options={[{ value: "card", title: "Card", sub: "Credit or debit", logos: [{ name: "Card brand", src: logos.slack! }, { name: "Another brand", src: logos.word! }], panel: <F.Fields><F.TextInput label="Name on the card" id="cname" value="Dana Reyes" /></F.Fields> }, { value: "bank", title: "Bank account", sub: "Straight from your business account" }, { value: "invoice", title: "Invoice", sub: "Yearly plan only" }]} /></F.CardBlock></F.Card>
      <F.Card id="gr-price" bar={{ icon: "tag", tone: "amber", title: "Prices and plans" }}><F.CardBlock look="plain"><G.PriceLine price="$1,495" period="every month" note="Draft price" size="lg" /><G.PriceLine price="$99" period="one time" /><G.ChoiceRows label="Monthly or yearly" name="per" value="month" options={[{ value: "month", title: "Monthly", sub: "Stop any month", end: "$1,495" }, { value: "year", title: "Yearly", sub: "Two months free", end: "$14,950" }]} /></F.CardBlock></F.Card>
    </F.Band>
    <F.Band title={title("Richer fields")} cols={2}>
      <F.Card id="gr-rich" bar={{ title: "Fields" }}><F.CardBlock look="plain"><G.FormSection title="Listing" note="What people see" hint="You can change all of it later."><G.FieldPair><G.InputGroup label="Price" id="price" before="$" after="a month" value="1,495" /><G.Combobox label="Market" id="market" value="tampa" options={[{ value: "tampa", name: "Tampa Bay" }, { value: "orlando", name: "Orlando" }, { value: "miami", name: "Miami" }]} /></G.FieldPair><G.DateField label="Goes live" id="live" value="2027-01-04" /><G.TagField label="Tags" id="tags" value={["billing", "front desk"]} /><G.Upload label="Contract" id="contract" note="PDF" /></G.FormSection></F.CardBlock></F.Card>
      <F.Card id="gr-slide" bar={{ icon: "voice", tone: "violet", title: "How it sounds", sub: "Slide, then press play to hear it" }}><F.CardBlock><G.SliderRows items={[{ icon: "target", tone: "sky", title: "Steadiness", id: "steady", value: 50, unit: "%", ends: ["Varied", "Even"] }, { icon: "person", tone: "pink", title: "Likeness", id: "like", value: 80, unit: "%", ends: ["Loose", "Close to the original"] }, { icon: "bolt", tone: "green", title: "Speed", id: "pace", value: 1, min: 0.5, max: 1.5, step: 0.1, say: (n) => `${n.toFixed(1)} times`, ends: ["Slower", "Faster"] }]} /></F.CardBlock><F.CardBlock look="plain"><G.FilterRows fields={["City", "Price"]} hows={["is", "is not"]} lines={[{ field: "City", how: "is", value: "Tampa" }]} /><G.CodeBox name="Opening hours" code={'{\n  "monday": "8:00 to 17:00"\n}'} /></F.CardBlock></F.Card>
    </F.Band>
  </F.PageStack>;
}
