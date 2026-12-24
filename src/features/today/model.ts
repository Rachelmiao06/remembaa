// Turns the store into what Today draws. Pure: the clock is passed in.
import type { State } from "@/lib/store";
import { guideFor, kindOfItem } from "@/lib/kind-guide";
import { isKnown, momentMeta, momentsOf, perDayOf, reminderDayOf, scheduledOn, slotsOn, answers, unplacedOf, UNKNOWN } from "@/lib/day";
import { itemStatus, shiftDate, slotId, slotKey, type IntakeRecord, type ItemStatus, type Slot } from "@/lib/intake";
import { howOf } from "@/features/dose/content";
import { fromLabelOf } from "@/lib/label-directions";
import { glanceFor } from "@/lib/literacy";
import { marksOf, type Marks } from "@/lib/marks";
import { knowledgeOf } from "@/lib/reading";
import { waitingFor } from "@/lib/reminders";
import { quietFor, wall } from "@/lib/night";
import { ORDER } from "@/lib/schedule";
import { byId, directionStatus, FOOD_LABEL, type MomentId } from "@/lib/supplements";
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
  /** The person asked for later, but later is quiet time: nothing more comes tonight, and no time is shown. */
  silentTonight: boolean;
  questions: number;
  /** The person said they take the very medicine one of the questions is about. That is said in words on the row, never only by an icon. */
  told: boolean;
  /** What stands beside its name. The same rule in the Journal. */
  marks: Marks;
  /** False for a supplement the person typed in: `amount`, `unit`, `how` and `questions` mean nothing then. */
  known: boolean;
  /** False while nobody said whether it is this very bottle (the label was hidden when it was added). */
  sure: boolean;
  /** Only when `known` is false: the amount in the person's words, or "照瓶身". Shown instead of a number. */
  amountText: string | null;
};

/** A typed supplement with no time yet, and the moments it can be put in. */
export type UnplacedVM = { id: string; name: string; /** The times of the day it has already, and how many it is taken in all. */ placed: MomentId[]; perDay: number };
export type MomentChoice = { id: MomentId; label: string; time: string };

export type PeriodVM = { id: string; time: string; label: string; rows: RowVM[]; recorded: number };

export type DayVM = {
  periods: PeriodVM[];
  rows: RowVM[];
  /** The one item shown in the butter band: the first due now, else the first from earlier still open. */
  focusKey: string | null;
  recorded: number;
  /** The first time on the day after this one. null: nothing is planned then. */
  firstTime: string | null;
  /** False for a day before the routine began. */
  scheduled: boolean;
  /** Typed supplements waiting for a time. Never dropped: they are listed under "还没定时间". */
  unplaced: UnplacedVM[];
  /** The moments an unplaced one can go to, with their times under the person's meals. */
  moments: MomentChoice[];
};


export function buildDay(s: State, date: string, today: string, hhmm: string): DayVM {
  const scheduled = scheduledOn(s, date);
  const a = answers(s);
  /* Only today has a reminder ledger, and only with reminders on can anything be waiting. */
  const ledger = date === today && s.profile.remindersOn ? reminderDayOf(s, today).ledger.moments : {};
  const slots = slotsOn(s, date);
  const periods: PeriodVM[] = ORDER
    .map((id) => {
      const m = momentMeta(a, id);
      const rows = slots
        .filter((slot) => slot.momentId === id && s.items[slot.id])
        .map((slot): RowVM => {
          const key = slotKey(m.id, slot.id);
          const item = s.items[slot.id];
          const status = itemStatus(s.intake, date, slot, today, hhmm);
          const record = s.intake[date]?.[key];
          const marks = marksOf(slot.id, item, a);
          const { questions, told } = marks;
          const waits = waitingFor(record ? undefined : ledger[id], item.food, quietFor(m, s.profile.quietAfter), hhmm);
          const snoozedUntil = waits.until && wall(waits.until);
          const silentTonight = waits.tonight;
          /* Typed in by the person: nothing is known, so nothing is filled in. */
          if (!isKnown(slot.id)) {
            const kind = kindOfItem(item);
            const guide = kind ? guideFor(kind) : null;
            const reading = knowledgeOf(slot.id, item).readings[0];
            return {
              key, slot, id: slot.id, name: item.name, unit: "", amount: 0, how: item.verified ? howOf(item.food, fromLabelOf(item), perDayOf(item) === momentsOf(item).length, item.perDay) : "", amountStatus: item.verified && item.amountText?.trim() ? "confirmed" : "unverified",
              glance: guide?.today ?? reading?.today ?? UNKNOWN.purpose, status, record, snoozedUntil, silentTonight,
              questions, told, marks,
              known: false, sure: true, amountText: item.amountText?.trim() || UNKNOWN.amount,
            };
          }
          const profile = byId(slot.id);
          return {
            key, slot, id: slot.id,
            name: item.name,
            unit: profile.unit,
            amount: item.amount,
            how: (item.verified && howOf(item.food, fromLabelOf(item), true)) || FOOD_LABEL[item.food],
            amountStatus: item.verified ? "confirmed" : directionStatus(profile),
            glance: glanceFor(slot.id)?.text ?? profile.claim,
            status, record, snoozedUntil, silentTonight,
            questions, told, marks,
            known: true, sure: item.sure, amountText: null,
          };
        });
      return { id: m.id, time: wall(rows[0]?.slot.time ?? m.time), label: m.label, rows, recorded: rows.filter((r) => r.record).length };
    })
    .filter((p) => p.rows.length > 0);
  const rows = periods.flatMap((p) => p.rows);
  const open = rows.filter((r) => !r.snoozedUntil && !r.silentTonight);
  const recordedIds = new Set(Object.keys(s.intake[date] ?? {}).map(slotId));
  const focus = date === today ? open.find((r) => r.status === "due") ?? open.find((r) => r.status === "overdue") : undefined;
  return {
    periods, rows,
    focusKey: focus?.key ?? null,
    recorded: rows.filter((r) => r.record).length,
    firstTime: slotsOn(s, shiftDate(date, 1)).map((x) => x.time).sort().map(wall)[0] ?? null,
    scheduled,
    unplaced: scheduled && date >= today ? unplacedOf(s).filter((x) => x.placed || !recordedIds.has(x.id)).map((x) => ({ id: x.id, name: x.name, placed: momentsOf(s.items[x.id]), perDay: perDayOf(s.items[x.id]) })) : [],
    moments: ORDER.map((id) => { const m = momentMeta(a, id); return { id, label: m.label.split("，")[0], time: wall(m.time) }; }),
  };
}

/** HH:MM of a stored record, in the device's own time. */
export function clock(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
