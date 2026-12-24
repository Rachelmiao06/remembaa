"use client";
import { scheduledOn, slotsOn } from "@/lib/day";
import { dayInForce } from "@/lib/night";
import type { State } from "@/lib/store";
import { useEffect, useMemo, useState } from "react";
import { dateKey } from "@/lib/intake";
import { onWake } from "@/lib/wake";

export type Now = { today: string; hhmm: string };

/**
 * For trying a time of day by hand: /?now=09:00 holds the clock at that time, on today's date.
 * Ignored unless the parameter is present and reads HH:MM. Nothing else looks at it.
 */
function heldTime(): string | null {
  const v = new URLSearchParams(window.location.search).get("now");
  return v && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : null;
}

const read = (): Now => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return { today: dateKey(d), hhmm: heldTime() ?? `${p(d.getHours())}:${p(d.getMinutes())}` };
};

/**
 * The clock, read after mount so the server and the browser draw the same first frame. null until then.
 * Read every second and at once when the phone wakes: a tap must never be recorded under a day that is over.
 * The page is drawn again only when the minute changes.
 */
export function useNow(): Now | null {
  const [now, setNow] = useState<Now | null>(null);
  useEffect(() => {
    const tick = () => setNow((old) => {
      const next = read();
      return old && old.today === next.today && old.hhmm === next.hhmm ? old : next;
    });
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    const stop = onWake(tick);
    return () => { window.clearTimeout(first); window.clearInterval(id); stop(); };
  }, []);
  return now;
}

/** The day to show and to record on, everywhere. After midnight the evening before is still today while it has something for 睡前. */
export function useDayInForce(state: State): Now | null {
  const clock = useNow();
  return useMemo(() => clock && dayInForce(clock, (d) => scheduledOn(state, d) && slotsOn(state, d).some((x) => x.momentId === "bedtime")), [clock, state]);
}
