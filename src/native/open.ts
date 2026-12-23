import { shiftDate } from "../lib/intake.ts";

/** Where a notification leads: its own group, on its own day. After midnight that is yesterday, so nothing is ticked under the new day. */
export function openHref(open: { day: string; moment: string }, today: string): string {
  if (!open.moment || (open.day !== today && open.day !== shiftDate(today, -1))) return "/";
  return `/?moment=${encodeURIComponent(open.moment)}${open.day === today ? "" : `&day=${open.day}`}`;
}
