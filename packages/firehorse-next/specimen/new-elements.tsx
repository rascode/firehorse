// Every element added for the website and the certificates, in one place. Names and numbers are samples.
import { useState } from "react";
import * as F from "../react/index";
import * as M from "../react/marks";

const word = '<svg viewBox="0 0 200 24" fill="currentColor"><path d="M0 0h6v24H0zM12 0h16v6h-5v18h-6V6h-5zM34 0h14v6h-8v3h7v6h-7v3h8v6H34zM54 0h6l6 12 6-12h6v24h-6V12l-4 9h-4l-4-9v12h-6z"/></svg>';
export const sampleWord = word;
export const sampleMark = '<svg viewBox="0 0 24 24"><path fill="#161616" d="M0 0h24v24H0z"/><path stroke="#fff" stroke-width="2.500" d="M6 18h12"/></svg>';
/** Three lines of plain blocks, where a page puts its own drawn name. */
export const bigName = '<svg viewBox="0 0 470 300" fill="currentColor"><path d="M0 0h200v28H114v56H86V28H0zM0 104h28v28h84v-28h28v84h-28v-28H28v28H0zM170 104h140v28H198v56h-28zM340 104h130v84H340zM368 132v28h74v-28zM0 208h28v60h120v28H0zM178 208h140v28H206v32h112v28H178zM348 208h28v32h66v-32h28v88h-28v-28h-66v28h-28z"/></svg>';
const fills: M.Fill[] = ["sky", "green", "amber", "violet", "red", "pink", "blue", "indigo", "teal", "magenta", "rust", "ink"];
export function NewElements({ signature }: { signature?: string }) {
  const [open, setOpen] = useState(false);
  return <F.PageStack>
    <F.Band title={<F.SectionTitle>Card colors</F.SectionTitle>} cols={4}>{fills.map((f) => <div key={f} data-fh-fill={f}><F.Card id={`fill-${f}`} bar={{ icon: "key", title: f.charAt(0).toUpperCase() + f.slice(1), sub: "Words keep their contrast" }}><F.CardBlock><F.SettingRows items={[{ icon: "check", title: "One row", sub: "A darker shade below" }]} /></F.CardBlock></F.Card></div>)}</F.Band>
    <F.Band title={<F.SectionTitle>Drawings</F.SectionTitle>} cols={4}>{(["car", "key", "wheel", "hook", "vacuum", "sprayer", "polisher", "carwash", "shield", "cabinet"] as const).map((n, i) => <div key={n} data-fh-fill={fills[(i + 6) % 12]}><F.Card id={`etch-${n}`} bar={{ title: n }}><M.Etching name={n} /></F.Card></div>)}{(["map", "chip", "grid", "dumbbell", "cards", "envelope", "globe", "sheet", "orbit", "parcel", "house", "books", "records"] as const).map((n) => <F.Card key={n} id={`etch-${n}`} bar={{ title: n }}><M.Etching name={n} /></F.Card>)}</F.Band>
    <F.Band title={<F.SectionTitle>Marks</F.SectionTitle>} cols={3}>
      <F.Card id="mk-word" bar={{ title: "Wordmark" }}><F.CardBlock><M.Wordmark label="Item" art={word} /><M.Wordmark label="Item" art={word} mark={sampleMark} size="lg" /></F.CardBlock></F.Card>
      <F.Card id="mk-rate" bar={{ title: "Rating and plate" }}><F.CardBlock><M.Rating value={4.8} showValue /> <M.Rating value={3.5} size="lg" /> <M.Plate top="Model">store</M.Plate></F.CardBlock></F.Card>
      <F.Card id="mk-wave" bar={{ title: "Voice wave and menu mark" }}><F.CardBlock><M.VoiceWave live /><M.MenuMark open={open} onPress={() => setOpen(!open)} /></F.CardBlock></F.Card>
      <F.Card id="mk-seal" bar={{ title: "Seals" }}><F.CardBlock><M.Seal words="Signed off  •  Store model  •  Rascode  •" /><M.Seal words="Waiting for a name  •  Store model  •" state="waiting" icon="pen" size="sm" /><M.Seal words="Stamped" size="xs" tone="sky" /></F.CardBlock></F.Card>
      <F.Card id="mk-sign" bar={{ title: "Signature" }}><F.CardBlock><M.Signature name="Dana Reyes" /><M.Signature name="Dana Reyes" picture={signature} note="on the day of signing" /></F.CardBlock></F.Card>
      <F.Card id="mk-code" bar={{ title: "Codes to scan" }}><F.CardBlock><M.BarCode value="RIN-0001" /><M.SquareCode path="M0 0h7v7h-7zM8 2h3v1h-3zM14 0h7v7h-7zM0 14h7v7h-7zM10 9h4v3h-4zM15 15h2v2h-2z" size={21} label="Sample, opens nothing" /></F.CardBlock></F.Card>
    </F.Band>
    <F.Band title={<F.SectionTitle>Small fields and lines</F.SectionTitle>} cols={2}>
      <F.Card id="sm-fields" bar={{ title: "Fields" }}><F.CardBlock look="plain"><F.Fields><M.Range label="Speed" id="speed" value={60} unit="%" ends={["Slower", "Faster"]} /><M.NumberInput label="Seats" id="seats" value="3" min={1} max={20} /><M.TimeInput label="Opens at" id="opens" value="08:00" /><M.DurationInput label="A visit takes" id="takes" value="1h 30m" /></F.Fields></F.CardBlock></F.Card>
      <F.Card id="sm-lines" bar={{ title: "Lines and notes" }}><F.CardBlock><M.Eyebrow>Settings</M.Eyebrow><M.Details label="Show the setup log">Three steps ran, all fine.</M.Details><M.Divider /><M.Alert title="Saved." tone="green">Your hours are up to date.</M.Alert><M.Alert title="Names only." look="note">Nothing from the rows is read.</M.Alert></F.CardBlock></F.Card>
    </F.Band>
  </F.PageStack>;
}
