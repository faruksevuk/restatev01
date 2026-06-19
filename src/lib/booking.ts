import "server-only";
import { sql } from "@/lib/neon/db";
import { VIEWING_BLOCK_MIN, type Interval } from "@/lib/scheduling";

/**
 * Busy intervals (epoch ms) the agent is unavailable, derived from the calendar.
 * No PII is returned — only opaque time ranges — so it is safe for public pages.
 */
export async function getBusyIntervals(): Promise<Interval[]> {
  const rows = await sql`
    select scheduled_at
    from viewings
    where scheduled_at >= now() - interval '3 hours'
    order by scheduled_at asc`;
  return (rows as { scheduled_at: string }[])
    .map((r) => Date.parse(r.scheduled_at))
    .filter((ms) => !Number.isNaN(ms))
    .map((start) => ({ start, end: start + VIEWING_BLOCK_MIN * 60_000 }));
}
