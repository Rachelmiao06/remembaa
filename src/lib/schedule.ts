// Scheduling rules. Pure functions, no AI: the same input always gives the same day.
import type { Ask, Flag, Food, MomentId } from "./supplements.ts";

export type Tri = "no" | "yes" | "unsure";

export type Answers = {
  meds: Tri | null;
  thinner: Tri | null;
  bp: Tri | null;
  breakfast: string;
  dinner: string;
  skipsBreakfast: boolean;
};

export type Item = {
  id: string;
  amount: number;
  perDay: 1 | 2;
  food: Food;
  prefer: MomentId;
};

export type Entry = {
  id: string;
  amount: number;
  /** must: the label requires it. flex: chosen for convenience, can move. */
  kind: "must" | "flex";
  reason: string;
};

export type Moment = { id: MomentId; label: string; time: string; entries: Entry[] };

const ORDER: MomentId[] = ["morning", "afternoon", "evening"];

export function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = (((h * 60 + m + minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/** The moments an item may sit in, given its food rule and the person's meals. */
export function allowedMoments(item: Item, a: Answers): MomentId[] {
  if (item.perDay === 2) return ["morning", "evening"];
  if (item.food === "empty") return ["afternoon"];
  if (item.food === "with") return a.skipsBreakfast ? ["evening"] : ["morning", "evening"];
  return ORDER;
}

function place(item: Item, a: Answers, override?: MomentId): MomentId {
  const allowed = allowedMoments(item, a);
  if (override && allowed.includes(override)) return override;
  return allowed.includes(item.prefer) ? item.prefer : allowed[0];
}

function reasonFor(item: Item, a: Answers, moved: boolean): Pick<Entry, "kind" | "reason"> {
  if (item.perDay === 2) return { kind: "must", reason: "一天两次，所以早晚各一次。" };
  if (item.food === "empty") return { kind: "must", reason: "说明写空腹吃，所以放在两餐之间。" };
  if (item.food === "with") {
    if (a.skipsBreakfast) return { kind: "must", reason: "说明写随餐吃，不怎么吃早饭，所以放在晚饭后。" };
    return { kind: "must", reason: moved ? "说明写随餐吃。哪一餐是你选的。" : "说明写随餐吃。放在哪一餐可以调。" };
  }
  return { kind: "flex", reason: "什么时候吃都可以，和别的放一起，少记一次。" };
}

export function buildDay(items: Item[], a: Answers, overrides: Record<string, MomentId> = {}): Moment[] {
  const moments: Record<MomentId, Moment> = {
    morning: {
      id: "morning",
      label: a.skipsBreakfast ? "上午" : "早饭后",
      time: a.skipsBreakfast ? a.breakfast : addMinutes(a.breakfast, 30),
      entries: [],
    },
    afternoon: { id: "afternoon", label: "下午，两餐之间", time: "15:30", entries: [] },
    evening: { id: "evening", label: "晚饭后", time: addMinutes(a.dinner, 30), entries: [] },
  };
  for (const item of items) {
    const targets: MomentId[] = item.perDay === 2 ? ["morning", "evening"] : [place(item, a, overrides[item.id])];
    const why = reasonFor(item, a, Boolean(overrides[item.id]));
    for (const t of targets) moments[t].entries.push({ id: item.id, amount: item.amount, ...why });
  }
  return ORDER.map((id) => moments[id]).filter((m) => m.entries.length > 0);
}

export function pillsPerDay(day: Moment[]): number {
  return day.reduce((sum, m) => sum + m.entries.reduce((s, e) => s + e.amount, 0), 0);
}

/**
 * Which pharmacist questions apply. "checked" is false when the person skipped
 * the medicine question: then nothing was checked and every flag is shown.
 */
export function relevantFlags(flags: Flag[], a: Answers): { checked: boolean; flags: Flag[] } {
  if (a.meds === null) return { checked: false, flags };
  if (a.meds === "no") return { checked: true, flags: [] };
  const answer: Record<Ask, Tri | null> = { meds: a.meds, thinner: a.thinner, bp: a.bp };
  return { checked: true, flags: flags.filter((f) => answer[f.ask] !== "no") };
}

export function daysLeft(count: number, amount: number, perDay: number): number {
  return Math.floor(count / (amount * perDay));
}
