const DAY_MS = 86_400_000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:?\d{2})?$/i;

export interface DueDateAssessment {
  readonly state: "missing" | "invalid" | "scheduled" | "overdue";
  /** Calendar days past a date-only due date; completed elapsed days for timestamps. */
  readonly overdueDays: number | null;
}

function calendarDay(value: string): number | null {
  if (!ISO_DATE.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  const timestamp = date.getTime();
  // Date.parse rolls dates such as February 30 into the next month.
  return Number.isFinite(timestamp) && date.toISOString().slice(0, 10) === value ? timestamp / DAY_MS : null;
}

/** Strict ISO parsing shared with displays; offset-free timestamps use UTC. */
export function isoDateTimestamp(value: string): number | null {
  if (typeof value !== "string") return null;
  const day = calendarDay(value);
  if (day !== null) return day * DAY_MS;
  if (!ISO_TIMESTAMP.test(value) || calendarDay(value.slice(0, 10)) === null) return null;
  const hour = Number(value.slice(11, 13));
  const minute = Number(value.slice(14, 16));
  const second = value[16] === ":" ? Number(value.slice(17, 19)) : 0;
  if (hour > 23 || minute > 59 || second > 59) return null;
  // ISO timestamps without an offset use UTC, never the host's local timezone.
  const normalized = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value) ? value : `${value}Z`;
  const result = new Date(normalized).getTime();
  return Number.isFinite(result) ? result : null;
}

function asOfCalendarDay(asOf: string, asOfTimestamp: number, timeZone?: string): number {
  if (!timeZone) return calendarDay(asOf.slice(0, 10))!;
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(asOfTimestamp);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((entry) => entry.type === type)!.value;
  return calendarDay(`${part("year").padStart(4, "0")}-${part("month")}-${part("day")}`)!;
}

/**
 * A YYYY-MM-DD due date is due through that entire calendar day, becoming
 * overdue on the next day. Use a supplied project IANA timezone, otherwise the
 * calendar date written in asOf (so its explicit offset is respected); UTC is
 * the fallback for offset-free asOf values. Timestamp due dates retain their
 * explicit instant. Comparison and duration share this policy and never use
 * the server operating system's timezone.
 */
export function assessDueDate(dueDate: string | null, asOf: string, timeZone?: string): DueDateAssessment {
  const asOfTimestamp = isoDateTimestamp(asOf);
  if (asOfTimestamp === null) throw new RangeError("Due-date assessment requires a valid ISO as-of date or timestamp.");
  if (dueDate === null) return { state: "missing", overdueDays: null };
  const dueDay = calendarDay(dueDate);
  if (dueDay !== null) {
    const daysPastDue = asOfCalendarDay(asOf, asOfTimestamp, timeZone) - dueDay;
    return { state: daysPastDue > 0 ? "overdue" : "scheduled", overdueDays: Math.max(0, daysPastDue) };
  }
  const dueTimestamp = isoDateTimestamp(dueDate);
  if (dueTimestamp === null) return { state: "invalid", overdueDays: null };
  const elapsed = asOfTimestamp - dueTimestamp;
  return { state: elapsed > 0 ? "overdue" : "scheduled", overdueDays: Math.max(0, Math.floor(elapsed / DAY_MS)) };
}
