// What sells: cards in solid colors, levels with a price, a side by side table, what a person says, and the order.
import { Children, type ReactNode } from "react";
import { Badge, CardRows, Icon, Photo, Progress, TitleBar, type IconName, type LeadRow, type Tone } from "./index";
import { PriceLine, type PriceLineProps } from "./fields";
import { Etching, type AnyEtching, type Fill } from "./marks";

/** Cards side by side; on a phone, a row to swipe. */
export function Shelf({ label, cols = 3, children }: { label: string; cols?: 2 | 3 | 4 | 6; children: ReactNode }) {
  return <ul className="fh-shelf" data-fh-cols={cols} aria-label={label}>{Children.map(children, (c) => <li className="fh-shelf__item">{c}</li>)}</ul>;
}
export type StoryCardProps = {
  id: string; fill: Fill; drawing: AnyEtching; title: string; text: string; rows: LeadRow[]; /** Before the title. */ icon?: IconName;
  /** With a price the card sells: pass the button as `action`. */ price?: Omit<PriceLineProps, "size">; /** What the climb from the card before costs. */ step?: ReactNode; action?: ReactNode;
  /** In the corner of the one card you point to, such as "Our pick". */ pick?: string;
  /** inset: the card stays dark and only the drawing stands on the color, for a story told in steps. */ look?: "inset";
};
export function StoryCard({ id, fill, drawing, title, text, rows, icon, price, step, action, pick, look }: StoryCardProps) {
  return (
    <article className="fh-story-card" data-fh-look={look} data-fh-fill={look ? undefined : fill} aria-labelledby={id}>
      <div className="fh-story-card__art" data-fh-fill={look ? fill : undefined}><Etching name={drawing} /></div>
      <div className="fh-story-card__words"><h3 className="fh-story-card__title" id={id}>{icon && <Icon name={icon} />}{title}</h3><p className="fh-story-card__text">{text}</p>
        {(price || action) && <div className="fh-story-card__cost">{price && <PriceLine {...price} size="lg" />}{step && <p className="fh-story-card__step">{step}</p>}{action}</div>}</div>
      {pick && <span className="fh-story-card__pick">{pick}</span>}
      <div className="fh-story-card__rows"><CardRows rows={rows} /></div>
    </article>
  );
}
/** `picture` is an image address, or a <Seal>. `fill` colors the rows. */
export function LevelCard({ id, fill, picture, title, text, price, done, rows }: { id: string; fill: Fill; picture: ReactNode; title: string; text: string; price: PriceLineProps; done: { value: number; of: number; label: string; tone?: Tone }; rows: LeadRow[] }) {
  return (
    <article className="fh-level-card" aria-labelledby={id}>
      <div className="fh-level-card__art">{typeof picture === "string" ? <img src={picture} alt="" /> : picture}</div>
      <div className="fh-level-card__words"><h3 className="fh-level-card__title" id={id}>{title}</h3><p className="fh-level-card__text">{text}</p></div>
      <div className="fh-level-card__cost"><PriceLine {...price} /><Progress value={done.value} max={done.of} label={done.label} tone={done.tone} /></div>
      <div className="fh-level-card__rows" data-fh-fill={fill}><CardRows rows={rows} /></div>
    </article>
  );
}
/** true is a tick and false a line. { main, sub } is a price, { value, label } a bar from 0 to 100. */
export type CompareCell = boolean | string | { main: string; sub?: string } | { value: number; label: string };
export type CompareRow = { name: string; icon?: IconName; tone?: Tone; cells: CompareCell[] };
const compareCell = (c: CompareCell, r: CompareRow) => c === true ? <><Icon name="check" tone={r.tone} /><span className="fh-sr-only">Yes</span></> : c === false ? <><span className="fh-compare__no" aria-hidden="true" /><span className="fh-sr-only">No</span></>
  : typeof c === "string" ? c : "main" in c ? <span className="fh-compare__two"><strong>{c.main}</strong>{c.sub}</span> : <span className="fh-compare__bar"><Progress value={c.value} label={`${r.name}: ${c.label}`} tone={r.tone} />{c.label}</span>;
export function CompareTable({ label, first, columns, rows }: { label: string; /** Heading of the names. */ first: string; columns: string[]; rows: CompareRow[] }) {
  return (
    <div className="fh-compare" role="region" aria-label={label} tabIndex={0}><table className="fh-compare__table"><caption className="fh-sr-only">{label}</caption>
      <thead><tr>{[first, ...columns].map((c) => <th className="fh-compare__head" key={c} scope="col">{c}</th>)}</tr></thead>
      <tbody>{rows.map((r) => <tr key={r.name}><th className="fh-compare__name" scope="row"><span>{r.icon && <Icon name={r.icon} size="lg" tone={r.tone} />}{r.name}</span></th>{r.cells.map((c, n) => <td className="fh-compare__cell" key={n}>{compareCell(c, r)}</td>)}</tr>)}</tbody>
    </table></div>
  );
}
export type TestimonialProps = {
  id: string; fill: Fill; /** The agent or the service the words are about. */ about: { photo: string; name: string; role: string }; who: { name: string; role: string; photo?: string };
} & ({ /** Their own words, exactly. */ quote: string; waiting?: undefined } | { quote?: undefined; waiting: { /** "Waiting for their own words" */ note: string; title: string; text: string } });
export function Testimonial({ id, fill, about, who, quote, waiting }: TestimonialProps) {
  const words = <div className="fh-testimonial__words">{waiting ? <><Badge tone="amber">{waiting.note}</Badge><h3 className="fh-testimonial__title" id={id}>{waiting.title}</h3><p className="fh-testimonial__text">{waiting.text}</p></> : <blockquote className="fh-testimonial__title" id={id}>{quote}</blockquote>}<p className="fh-testimonial__who"><strong>{who.name}</strong>{who.role}</p></div>;
  return <article className="fh-testimonial" data-fh-fill={fill} aria-labelledby={id}><Photo src={about.photo} alt="" name={about.name} role={about.role} size="fill" />{who.photo ? <Photo src={who.photo} alt={who.name} size="fill" /> : <div className="fh-testimonial__place"><Icon name="person" size="xl" />{`${who.name.split(" ")[0]}’s photo goes here`}</div>}{words}</article>;
}
export type OrderLine = { name: string; sub?: string; value: string; tone?: "green" };
/** The lines of an order by themselves: on a receipt, in a CardBlock look="bare". */
export function OrderLines({ lines }: { lines: OrderLine[] }) { return <dl className="fh-order-summary__lines">{lines.map((l) => <div className="fh-order-summary__line" key={l.name}><dt className="fh-order-summary__name">{l.name}</dt><dd className="fh-order-summary__value" data-fh-tone={l.tone}>{l.value}</dd>{l.sub && <dd className="fh-order-summary__sub">{l.sub}</dd>}</div>)}</dl>; }
export function OrderSummary({ id, title, sub, photo, person, lines, due, action, foot }: { id: string; title: string; sub?: string; /** Across the top. */ photo?: { src: string; name: string; role?: string }; person?: Parameters<typeof TitleBar>[0]["person"]; lines: OrderLine[]; due: { label: string; value: string; note?: string }; action?: ReactNode; foot?: ReactNode }) {
  return (
    <article className="fh-order-summary" aria-labelledby={id}>
      {photo && <Photo src={photo.src} alt="" name={photo.name} badges={photo.role ? [{ text: photo.role }] : undefined} />}
      <div className="fh-order-summary__top"><TitleBar title={title} sub={sub} id={id} person={person} icon={person ? undefined : "card"} tone="green" /></div>
      <OrderLines lines={lines} />
      <p className="fh-order-summary__due" role="status">{due.label} <strong>{due.value}</strong></p>{due.note && <p className="fh-order-summary__note">{due.note}</p>}
      {action && <div className="fh-order-summary__do">{action}</div>}{foot && <p className="fh-order-summary__foot">{foot}</p>}
    </article>
  );
}
