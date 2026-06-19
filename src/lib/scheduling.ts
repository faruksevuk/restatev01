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
