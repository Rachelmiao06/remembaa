/**
 * Two quiet guards for ticking without a question. Held in memory only: nothing of it is stored,
 * and both forget by themselves after a short time or on another date.
 */

/** A second tap this soon after a tick is taken as the same tap. */
const DOUBLE_TAP_MS = 600;
/** How long a tick that was taken off can come back with its earlier time. */
const RETICK_MS = 2 * 60 * 1000;

let ticked: { date: string; key: string; ms: number } | null = null;
let unticked: { date: string; key: string; at: string; ms: number } | null = null;

/** A tick was made. Returns the earlier time to give it, when the same tick was taken off a moment ago. */
export function tickTime(date: string, key: string, now: number = Date.now()): string | undefined {
  const back = unticked;
  unticked = null;
  ticked = { date, key, ms: now };
  return back && back.date === date && back.key === key && now - back.ms < RETICK_MS ? back.at : undefined;
}

/** Whether a tap on a ticked box may take the tick off. A double tap must not record and remove in one go. */
export function mayUntick(date: string, key: string, at: string, now: number = Date.now()): boolean {
  if (ticked && ticked.date === date && ticked.key === key && now - ticked.ms < DOUBLE_TAP_MS) return false;
  unticked = { date, key, at, ms: now };
  return true;
}

/** Another kind of record was written: nothing is waiting to come back. */
export function forgetUntick() {
  unticked = null;
}

/** For tests: start with nothing remembered. */
export function resetTaps() {
  ticked = null;
  unticked = null;
}
