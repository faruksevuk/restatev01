// The agency operates in Türkiye, which is permanently UTC+3 (no DST since 2016).
export const ISTANBUL_OFFSET = "+03:00";

/**
 * A browser `<input type="datetime-local">` yields a naive "YYYY-MM-DDTHH:mm"
 * string that the estator enters as Istanbul wall-clock time. Storing it directly
 * into a `timestamptz` column makes Postgres parse it as UTC, so the time appears
 * shifted by +3h on read-back. Convert it to a real UTC instant first.
 */
export function istanbulInstant(local: string): string {
  if (!local) return local;
  const base = local.length === 16 ? `${local}:00` : local;
  const d = new Date(`${base}${ISTANBUL_OFFSET}`);
  return Number.isNaN(d.getTime()) ? local : d.toISOString();
}

// ── Public appointment booking ──────────────────────────────────────────────

// The estator works Mon–Sat, 10:00–18:00 Istanbul time.
export const WORK_DAYS = [1, 2, 3, 4, 5, 6]; // 0=Sun .. 6=Sat
export const WORK_START_MIN = 10 * 60;
export const WORK_END_MIN = 18 * 60;
export const SLOT_STEP_MIN = 30;
// Each existing viewing blocks roughly this much of the agent's day (prep/travel).
export const VIEWING_BLOCK_MIN = 120;
// Visitors must book at least this far ahead.
export const MIN_LEAD_MIN = 120;

export const APPOINTMENT_TYPES = {
  consultation: { durationMin: 60 },
  viewing: { durationMin: 120 },
} as const;
export type AppointmentType = keyof typeof APPOINTMENT_TYPES;

export type Interval = { start: number; end: number };

/** Weekday (0=Sun..6=Sat) of a calendar date, timezone-independent. */
export function weekdayOf(dateISO: string): number {
  const [y, m, d] = dateISO.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Epoch ms for an Istanbul wall-clock date ("YYYY-MM-DD") + time ("HH:mm"). */
export function istanbulSlotMs(dateISO: string, hhmm: string): number {
  return new Date(`${dateISO}T${hhmm}:00${ISTANBUL_OFFSET}`).getTime();
}

function minutesToHHMM(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Today's date ("YYYY-MM-DD") in Istanbul for a given instant. */
export function istanbulToday(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Add days to a calendar date ("YYYY-MM-DD"), returning the new date string. */
export function addDaysISO(dateISO: string, n: number): string {
  const [y, m, d] = dateISO.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + n);
  return dt.toISOString().slice(0, 10);
}

/** The next `count` working days (Mon–Sat) starting from `fromISO`. */
export function bookableDates(fromISO: string, count: number): string[] {
  const out: string[] = [];
  let cursor = fromISO;
  let guard = 0;
  while (out.length < count && guard < count * 3 + 7) {
    if (WORK_DAYS.includes(weekdayOf(cursor))) out.push(cursor);
    cursor = addDaysISO(cursor, 1);
    guard++;
  }
  return out;
}

/** Available start times ("HH:mm") on a date for a duration, given busy intervals. */
export function availableSlots(
  dateISO: string,
  durationMin: number,
  busy: Interval[],
  nowMs: number,
): string[] {
  if (!WORK_DAYS.includes(weekdayOf(dateISO))) return [];
  const earliest = nowMs + MIN_LEAD_MIN * 60_000;
  const out: string[] = [];
  for (let start = WORK_START_MIN; start + durationMin <= WORK_END_MIN; start += SLOT_STEP_MIN) {
    const hhmm = minutesToHHMM(start);
    const sMs = istanbulSlotMs(dateISO, hhmm);
    const eMs = sMs + durationMin * 60_000;
    if (sMs < earliest) continue;
    const clash = busy.some((b) => sMs < b.end && b.start < eMs);
    if (!clash) out.push(hhmm);
  }
  return out;
}
