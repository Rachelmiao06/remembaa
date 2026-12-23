// The link a calendar reminder carries: /?moment=<id> (src/lib/alarm-export.ts). Pure: the address is passed in.

/** The moment named in the address, or null. Whether it means anything today is for `linkedPeriod` to say. */
export const momentIn = (search: string): string | null => new URLSearchParams(search).get("moment") || null;

/** The group to put on top for a link: one that is on today's list and still has something unrecorded. Else null, and nothing changes. */
export function linkedPeriod(moment: string | null, periods: { id: string; rows: { record?: unknown }[] }[]): string | null {
  return periods.find((p) => p.id === moment && p.rows.some((r) => !r.record))?.id ?? null;
}
