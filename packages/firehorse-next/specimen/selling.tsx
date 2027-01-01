// The cards that sell, with sample names and prices.
import * as F from "../react/index";
import * as S from "../react/selling";
import { Seal, type Fill } from "../react/marks";

const row = (icon: F.IconName, text: string, meta: string): F.LeadRow => ({ icon, text, meta });
const levels: [string, Fill, F.Tone, string, string, number, string][] = [["First look", "amber", "amber", "A quick look you run yourself", "$90", 3, "A first look"], ["Level two", "green", "green", "See what is off, and get a plan", "$900", 38, "3 of 8 steps"], ["Level three", "sky", "sky", "Every idea defined, every link set", "$2,300", 62, "5 of 8 steps"], ["Level four", "red", "red", "All of it, start to finish, signed", "$4,800", 100, "8 of 8 steps"], ["Level five", "violet", "violet", "All of it, then again every month", "$9,500", 100, "8 of 8, for a year"], ["Level six", "pink", "pink", "Hand over the key and sit back", "$24,000", 100, "Everything you have"]];
const plans: [string, Fill, S.StoryCardProps["drawing"], F.IconName, string, string, string][] = [["First look", "teal", "vacuum", "vacuum", "A quick look you run yourself.", "$90", "once"], ["Level four", "magenta", "carwash", "car", "All of it, start to finish, signed.", "$4,800", "once"], ["Level six", "ink", "cabinet", "key", "Hand over the key and sit back.", "$24,000", "once, plus upkeep"]];
export function Selling({ media }: { media: Record<string, string> }) {
  const title = (t: string) => <F.SectionTitle>{t}</F.SectionTitle>;
  const see = (n: string) => <F.Button size="xs" end="right" href="#see" label={`See what is in ${n}`}>See</F.Button>;
  return <F.PageStack>
    <F.Band title={title("Story cards")}><S.Shelf label="Four steps" cols={4}>
      <S.StoryCard id="st1" fill="blue" drawing="car" title="It’s your car" text="Your data belongs to your business, for good." rows={[row("home", "On the title", "Your business"), row("clock", "For how long", "Always")]} />
      <S.StoryCard id="st2" fill="indigo" drawing="key" title="Lend the keys a job needs" text="Never the whole ring. Each key opens one thing, until a time you set." rows={[{ text: "Lent to Ava", meta: "billing only", who: { name: "Ava", photo: media.ava, agent: true } }, { icon: "clock", text: "Ends at 4:30 PM", action: <F.Button size="xs" end="pen">Change</F.Button> }]} />
      <S.StoryCard id="st3" fill="teal" drawing="wheel" title="We do the driving" text="Agents do the work and write down every turn." rows={[{ text: "Maya, driving", meta: "12 jobs today", who: { name: "Maya", photo: media.maya, agent: true } }, { text: "Dana, watching", meta: "0 surprises", who: { name: "Dana Reyes", photo: media.dana } }]} />
      <S.StoryCard id="st4" fill="magenta" drawing="hook" title="The key comes home" text="When the job is done, or the moment you say so." rows={[row("check", "Back on the hook", "4:09 PM"), { icon: "undo", text: "Changed your mind?", action: <F.Button size="xs" end="undo">Take it back</F.Button> }]} />
    </S.Shelf></F.Band>
    <F.Band title={title("Price cards")}><S.Shelf label="Three levels">
      {plans.map(([n, fill, drawing, icon, text, price, period], i) => <S.StoryCard key={n} id={`pl${i}`} fill={fill} drawing={drawing} icon={icon} title={n} text={text} price={{ price, period, note: "Draft price" }} step={i ? <>Had the level before? Pay <strong>$2,500</strong>.</> : "It counts toward the next one."} action={<F.Button wide size="lg" go="open" href="#ask">{`Choose ${n}`}</F.Button>} pick={i === 1 ? "Our pick" : undefined}
        rows={[row("check", "Everything before it", "Included"), row("layers", "Layout", "Clean and matching"), row("plug", "Apps and agents", "Ready to connect"), row("pen", "Signed", "Every time")]} />)}
    </S.Shelf></F.Band>
    <F.Band title={title("Level cards")}><S.Shelf label="Six levels" cols={6}>
      {levels.map(([n, fill, tone, text, price, value, label], i) => <S.LevelCard key={n} id={`lv${i}`} fill={fill} picture={<Seal words={`${n} • Sample • `} tone={tone} state={i ? "done" : "waiting"} />} title={n} text={text} price={{ price }} done={{ value, of: 100, label, tone }} rows={[{ icon: "drop", text: label }, { text: "What’s in it", action: see(n) }]} />)}
    </S.Shelf></F.Band>
    <F.Band title={title("Side by side")}><S.CompareTable label="Six levels side by side" first="Level" columns={["Draft price", "How much of it", "Durable data", "Every link set", "Apps connect", "Signed", "Done"]}
      rows={levels.map(([name, , tone, , main, value, label], i) => ({ name, tone, icon: (["vacuum", "drop", "sparkle", "car", "shield", "key"] as const)[i], cells: [{ main, sub: i === 4 ? "for a year" : "once" }, { value, label }, i > 0, i > 1, i > 2, i > 2, i > 3 ? "Every month" : "Once"] }))} /></F.Band>
    <F.Band title={title("Something for sale with a face")}><S.Shelf label="Agents on the shelf" cols={4}>
      {([["Ava", "ava", "Answers new leads and books the meeting", "$1,495"], ["Maya", "maya", "Books, moves and recalls dental visits", "$1,895"], ["Isla", "isla", "Looks after a med spa’s front desk", "$1,595"], ["Billy", "billy", "Connects an agent and keeps it running", "$1,695"]] as const).map(([n, k, text, price]) => <F.OfferCard key={n} id={`of${n}`} photo={media[k]!} state="On the shelf" stateTone="green" title={n} text={text} price={price} period="a month" rows={[row("chat", "Answers on", "5 channels"), row("clock", "Live within", "48 hours")]} />)}
    </S.Shelf></F.Band>
    <F.Band title={title("What a person says")}>
      <S.Testimonial id="ts1" fill="violet" about={{ photo: media.ava!, name: "Ava", role: "Answers new leads" }} who={{ name: "Sam Amari", role: "Larkfield Hats, a sample" }} waiting={{ note: "Waiting for Sam’s own words", title: "Sam will speak for Ava", text: "This space belongs to the first person to try Ava. It stays open until Sam has something to say." }} />
      <S.Testimonial id="ts2" fill="blue" about={{ photo: media.maya!, name: "Maya", role: "Dental front desk" }} who={{ name: "Dana Reyes", role: "Owner, Halden Dental, a sample", photo: media.dana }} quote="A sample of how a person’s own words will look here." />
    </F.Band>
    <F.Band title={title("The order")} cols={2}>
      <S.OrderSummary id="or1" title="Your order" sub="Ava works for Dana Reyes, Halden Dental" photo={{ src: media.ava!, name: "Ava", role: "Lead Capture Agent" }} person={{ name: "Ava", photo: media.ava, agent: true, actsFor: { name: "Dana Reyes", photo: media.dana } }} lines={[{ name: "Ava", sub: "Every month", value: "$1,495" }, { name: "Set-up", sub: "Your channels, your facts, your limits", value: "Included" }, { name: "First three days", sub: "From the day Ava goes live", value: "Free", tone: "green" }]} due={{ label: "Due today", value: "$0", note: "Then $1,495 a month, only if you say yes. No card needed to start." }} action={<F.Button look="pay" size="lg" wide icon="right" href="#start">Start free</F.Button>} foot={<>Tried an agent already? <F.Link href="#buy">Buy now and skip the free days</F.Link></>} />
      <S.OrderSummary id="or2" title="Your order" sub="Sample" lines={[{ name: "Ava", sub: "Every month", value: "$1,495" }, { name: "Maya", sub: "Every month", value: "$1,895" }]} due={{ label: "Due today", value: "$3,390", note: "The same every month. Stop any month." }} action={<F.Button look="pay" size="lg" wide icon="lock">Pay $3,390</F.Button>} />
    </F.Band>
  </F.PageStack>;
}
