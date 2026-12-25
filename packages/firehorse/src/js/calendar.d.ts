export type CalendarMode = "single" | "range" | "datetime";

export type CalendarChange = {
  mode: CalendarMode;
  /** ISO date, YYYY-MM-DD. */
  start: string | null;
  end: string | null;
  time: string | null;
  /** A range is complete once both ends are chosen. */
  complete: boolean;
};

export type CalendarOptions = {
  mode?: CalendarMode;
  locale?: string;
  weekStart?: number;
  months?: number;
  min?: string;
  max?: string;
  start?: string;
  end?: string;
  time?: string;
  presets?: boolean;
  done?: boolean;
  onChange?: (value: CalendarChange) => void;
  onDone?: (value: CalendarChange) => void;
};

/** An inline month grid (CAL-2.1) that also drives the date pickers. */
export class FirehorseCalendar {
  constructor(el: Element, opts?: CalendarOptions);
  el: Element;
  mode: CalendarMode;
  value(): CalendarChange;
  clear(): void;
}

/** Upgrades a .fh-datepicker holding native date inputs into the Firehorse picker. */
export function bindDatePicker(root: Element, opts?: CalendarOptions): unknown;

/** Upgrades every [data-fh-calendar] and [data-fh-datepicker] under root. Safe to call again. */
export function boot(root?: Document | Element): void;

export default FirehorseCalendar;
