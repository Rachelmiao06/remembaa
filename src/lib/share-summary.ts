// What a family member may be shown: numbers only. Pure. Built on this device, sent by nobody but the person.
// No name of a supplement, unless the person picks that one for this one picture; no amount, medicine, circumstance,
// reason, period or note in any case, because this file never reads them.
import { slotsOn } from "./day.ts";
import { shiftDate, slotKey, type IntakeMark, type Slot } from "./intake.ts";
import type { State } from "./store.ts";

export type Range = { from: string; to: string };
export const MAX_DAYS = 31;

export type SharedDay = {
  date: string;
  planned: number;
  recorded: number;
};
export type Named = { name: string; taken: number; skipped: number; unsure: number; unrecorded: number };

export type ShareSummary = {
  range: Range;
  /** The range is today alone. */
  single: boolean;
  today: string;
  /** Different supplements in the plan. */
  kinds: number;
  /** Times: one supplement at one moment. */
  planned: number;
  recorded: number;
  taken: number;
  skipped: number;
  unsure: number;
  /** Nothing was written down. Never "missed". */
  unrecorded: number;
  days: SharedDay[];
  /** Days with at least one record. */
  daysRecorded: number;
  /** Days on which something was planned. */
  daysPlanned: number;
  /** Only what was picked for this picture. */
  named: Named[];
};

export function daysIn({ from, to }: Range): string[] {
  const out: string[] = [];
  for (let d = from; d <= to && out.length < MAX_DAYS; d = shiftDate(d, 1)) out.push(d);
  return out;
}

/** A range that makes sense: in order, not in the future, at most a month. */
export function cleanRange(from: string, to: string, today: string): Range {
  const day = /^\d{4}-\d{2}-\d{2}$/;
  const end = day.test(to) && to <= today ? to : today;
  const start = day.test(from) && from <= end ? from : end;
  const least = shiftDate(end, 1 - MAX_DAYS);
  return { from: start < least ? least : start, to: end };
}

export const lastWeek = (today: string): Range => ({ from: shiftDate(today, -6), to: today });

/** What may be picked by name for this range: what was in the plan or recorded in it. */
export function nameable(s: State, range: Range): { id: string; name: string }[] {
  const ids = new Set(daysIn(range).flatMap((d) => slotsOn(s, d).map((x) => x.id)));
  return [...ids].flatMap((id) => (s.items[id] ? [{ id, name: s.items[id].name }] : []));
}

export function shareSummary(s: State, range: Range, today: string, consented: readonly string[] = []): ShareSummary {
  const total: Record<IntakeMark, number> = { taken: 0, skipped: 0, unsure: 0 };
  const kinds = new Set<string>();
  const named = new Map<string, Named>();
  const mark = (date: string, x: Slot) => s.intake[date]?.[slotKey(x.momentId, x.id)]?.mark;
  const days = daysIn(range).map((date): SharedDay => {
    const slots = slotsOn(s, date);
    let recorded = 0;
    for (const x of slots) {
      kinds.add(x.id);
      const m = mark(date, x);
      if (m) { recorded += 1; total[m] += 1; }
      if (!consented.includes(x.id) || !s.items[x.id]) continue;
      const row = named.get(x.id) ?? { name: s.items[x.id].name, taken: 0, skipped: 0, unsure: 0, unrecorded: 0 };
      row[m ?? "unrecorded"] += 1;
      named.set(x.id, row);
    }
    return { date, planned: slots.length, recorded };
  });
  const planned = days.reduce((n, d) => n + d.planned, 0);
  const recorded = days.reduce((n, d) => n + d.recorded, 0);
  return {
    range, today, single: range.from === range.to, kinds: kinds.size, planned, recorded, ...total, unrecorded: planned - recorded,
    days, daysRecorded: days.filter((d) => d.recorded > 0).length, daysPlanned: days.filter((d) => d.planned > 0).length, named: [...named.values()],
  };
}

// ---------------------------------------------------------------------------
// The words. The picture and the copied text say exactly the same.
// ---------------------------------------------------------------------------

export const zhDay = (d: string) => { const [, m, day] = d.split("-").map(Number); return `${m} 月 ${day} 日`; };

export type ShareWords = {
  brand: string;
  date: string;
  /** What was planned. */
  plan: string;
  /** The one line that matters. null: nothing was planned. */
  record: string | null;
  /** What the records say, when they do not all say "taken". */
  detail: string | null;
  /** What is not known, said as such. */
  open: string | null;
  named: string[];
  /** Hers, or a quiet closing line. */
  closing: string | null;
};

const DETAIL: [IntakeMark, string][] = [["taken", "已服用"], ["skipped", "未服用"], ["unsure", "不确定"]];
const list = (r: Record<IntakeMark, number>) => DETAIL.filter(([k]) => r[k] > 0).map(([k, w]) => `${w} ${r[k]} 次`);

export function wordsOf(v: ShareSummary, message = ""): ShareWords {
  const own = message.trim().replace(/\s+/g, " ");
  const isToday = v.single && v.range.to === v.today;
  const when = isToday ? "今天" : v.single ? "这一天" : `这 ${v.days.length} 天`;
  const nothing = v.planned === 0;
  return {
    brand: "记得咩？",
    date: v.single ? zhDay(v.range.to) : `${zhDay(v.range.from)} 至 ${zhDay(v.range.to)}`,
    plan: nothing ? `${when}没有安排补剂` : `${when}安排了 ${v.kinds} 种补剂${v.single && v.planned === v.kinds ? "" : `，共 ${v.planned} 次`}`,
    record: nothing ? null : `已记录 ${v.recorded} 次`,
    detail: v.skipped + v.unsure > 0 ? list(v).join("，") : null,
    open: !nothing && v.unrecorded > 0 ? `还有 ${v.unrecorded} 次没有记录，不代表没有服用` : null,
    named: v.named.map((n) => `${n.name}：${[...list(n), ...(n.unrecorded ? [`未记录 ${n.unrecorded} 次`] : [])].join("，")}`),
    closing: own || (v.taken === 0 ? null : isToday ? "今天也有好好照顾自己。" : "这些天也有好好照顾自己。"),
  };
}

export function textOf(w: ShareWords): string {
  return [`${w.brand}🐑`, w.date, "", w.plan, w.record, w.detail, w.open, ...(w.named.length ? ["", ...w.named] : []), ...(w.closing ? ["", w.closing] : [])]
    .filter((x) => x !== null).join("\n");
}

export const pictureName = (v: ShareSummary) => `记得咩-${v.single ? v.range.to : `${v.range.from}-${v.range.to}`}.png`;
