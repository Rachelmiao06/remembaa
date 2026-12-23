// Turns the store into what Today draws. Pure: the clock is passed in.
import type { State } from "@/lib/store";
import { dayOf, reminderDayOf, scheduledOn, slotsOf, answers } from "@/lib/day";
import { itemStatus, slotKey, type IntakeRecord, type ItemStatus, type Slot } from "@/lib/intake";
import { glanceFor } from "@/lib/literacy";
import { applicableQuestions } from "@/lib/schedule";
import { byId, directionStatus, FOOD_LABEL } from "@/lib/supplements";
import type { AmountStatus } from "@/components/ui/StatusMark";

export type RowVM = {
  key: string;
  slot: Slot;
  id: string;
  name: string;
  unit: string;
  amount: number;
  how: string;
  amountStatus: AmountStatus;
  glance: string;
  status: ItemStatus;
  record?: IntakeRecord;
  /** HH:MM the reminder for this item waits until, after "过会儿" or "还没吃饭". null: not waiting. */
  snoozedUntil: string | null;
  questions: number;
};

export type PeriodVM = { id: string; time: string; label: string; rows: RowVM[]; recorded: number };

export type DayVM = {
  periods: PeriodVM[];
  rows: RowVM[];
  /** The one item shown in the butter band: the first due now, else the first from earlier still open. */
  focusKey: string | null;
  recorded: number;
  firstTime: string | null;
  /** False for a day before the routine began. */
  scheduled: boolean;
};

export function buildDay(s: State, date: string, today: string, hhmm: string): DayVM {
  const scheduled = scheduledOn(s, date);
  const active = new Set(slotsOf(s).map((x) => slotKey(x.momentId, x.id)));
  const a = answers(s);
  /* Only today has a reminder ledger, and only with reminders on can anything be waiting. */
  const ledger = date === today && s.profile.remindersOn ? reminderDayOf(s, today).ledger.moments : {};
  const periods: PeriodVM[] = (scheduled ? dayOf(s) : [])
    .map((m) => {
      const waits = ledger[m.id];
      const rows = m.entries
        .filter((e) => active.has(slotKey(m.id, e.id)))
        .map((e): RowVM => {
          const slot: Slot = { momentId: m.id, id: e.id, time: m.time };
          const key = slotKey(m.id, e.id);
          const item = s.items[e.id];
          const profile = byId(e.id);
          return {
            key, slot, id: e.id,
            name: item.name,
            unit: profile.unit,
            amount: e.amount,
            how: FOOD_LABEL[item.food],
            amountStatus: item.verified ? "confirmed" : directionStatus(profile),
            glance: glanceFor(e.id)?.text ?? profile.claim,
            status: itemStatus(s.intake, date, slot, today, hhmm),
            record: s.intake[date]?.[key],
            snoozedUntil: s.intake[date]?.[key] ? null : waits?.laterUntil ?? (item.food === "with" ? waits?.mealUntil : undefined) ?? null,
            questions: applicableQuestions([profile], a).questions.length,
          };
        });
      return { id: m.id, time: m.time, label: m.label, rows, recorded: rows.filter((r) => r.record).length };
    })
    .filter((p) => p.rows.length > 0);
  const rows = periods.flatMap((p) => p.rows);
  const open = rows.filter((r) => !r.snoozedUntil);
  const focus = date === today ? open.find((r) => r.status === "due") ?? open.find((r) => r.status === "overdue") : undefined;
  return {
    periods, rows,
    focusKey: focus?.key ?? null,
    recorded: rows.filter((r) => r.record).length,
    firstTime: periods[0]?.time ?? null,
    scheduled,
  };
}

/** HH:MM of a stored record, in the device's own time. */
export function clock(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
