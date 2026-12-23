// Answers given from a notification, put into the records. Pure. Each counts once, however often it is handed over:
// its number is saved in `phoneSeen` together with the record, in one step.
import { reminderDayOf } from "../lib/day.ts";
import { dateKey, record, slotKey } from "../lib/intake.ts";
import type { State } from "../lib/store.ts";
import type { MomentId } from "../lib/supplements.ts";

export type Answer = { uid: string; kind: "taken" | "snooze"; day: string; moment: MomentId; ids: string[]; at: string; until?: string; count?: number };

const REMEMBERED = 200;

/** `today` decides only whether a snooze still means anything. A record keeps the time the button was pressed. */
export function withAnswers(s: State, answers: Answer[], today: string): Partial<State> {
  const seen = s.phoneSeen ?? [];
  const fresh = answers.filter((a) => !seen.includes(a.uid));
  if (fresh.length === 0) return {};
  let intake = s.intake;
  let reminderDay = s.reminderDay;
  for (const a of fresh) {
    if (a.kind === "taken") {
      for (const id of a.ids) {
        const slot = slotKey(a.moment, id);
        /* What was recorded in the app in the meantime stays. */
        if (!intake[a.day]?.[slot]) intake = record(intake, a.day, slot, "taken", a.at, dateKey(new Date(a.at)));
      }
    } else if (a.day === today && a.until) {
      const day = reminderDayOf({ ...s, reminderDay }, today);
      const L = day.ledger.moments[a.moment] ?? { delivered: 0 };
      const open = { ...day.open };
      delete open[a.moment];
      const at = new Date(a.at);
      const lastAt = `${String(at.getHours()).padStart(2, "0")}:${String(at.getMinutes()).padStart(2, "0")}`;
      const next = { ...L, delivered: Math.max(L.delivered, a.count ?? 1), lastAt, laterUntil: a.until, laterCount: Math.max(L.laterCount ?? 0, a.count ?? 1) };
      reminderDay = { date: today, ledger: { ...day.ledger, moments: { ...day.ledger.moments, [a.moment]: next } }, open };
    }
  }
  return { intake, reminderDay, phoneSeen: [...seen, ...fresh.map((a) => a.uid)].slice(-REMEMBERED) };
}
