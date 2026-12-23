// What the app knows about the person, asked a little at a time.
// Sensitive fields are optional. A skipped question is recorded as skipped, so the app can say what was not checked.
import type { Ask } from "./supplements.ts";
import type { Tri } from "./schedule.ts";
import type { PersonalContext, PlanEdit } from "./plan.ts";
import { DEFAULT_QUIET_AFTER } from "./reminders.ts";

export type WhyStarted = "doctor" | "deficiency" | "family" | "goal" | "general" | "unsure";

export const WHY_LABEL: Record<WhyStarted, string> = {
  doctor: "医生建议",
  deficiency: "体检发现缺乏",
  family: "家人推荐",
  goal: "想改善某个问题",
  general: "日常保养",
  unsure: "其实我也不知道",
};

export type ItemLifecycle = "active" | "paused" | "archived";

export type Sharing = {
  on: boolean;
  withName: string;
  dailySummary: boolean;
  routineChanges: boolean;
};

export type TextSize = "standard" | "large" | "larger";
const SCALE: Record<TextSize, number> = { standard: 1, large: 1.12, larger: 1.25 };
/** How much larger than the phone's own size the text is. */
export const textScale = (p: Pick<Profile, "textSize">): number => SCALE[p.textSize ?? "standard"] ?? 1;

export type Profile = {
  goals: string[];
  /** Why each supplement was started, by supplement id. Optional. */
  why: Record<string, WhyStarted>;
  /** When each was started, YYYY-MM or "". */
  startedOn: Record<string, string>;
  lifecycle: Record<string, ItemLifecycle>;
  remindersOn: boolean;
  /** Reminder text carries no supplement names and no health words. */
  reminderPrivacy: boolean;
  /** iPhone app only: what the locked phone may show, as chosen by the person. Absent: never asked, and then nothing is sent. */
  reminderLock?: "amounts" | "names" | "nothing";
  /** HH:MM. No reminder at or after this time. */
  quietAfter: string;
  /** Ids of "今天懂一点" tips already shown. */
  seenTips: string[];
  tipsOn: boolean;
  sharing: Sharing;
  /** A message, and whether a photo was added, from a family member. Text only in the prototype. */
  familyNote: string;
  /** Supplements that need another look because an answer about medicines or 近况 changed. */
  needsReview: string[];
  /** The long-term plan the person wrote, by supplement id. Read with `planEditOf`, written with `planPatch`. */
  plans: Record<string, PlanEdit>;
  /** 近况. Private: never part of a family summary. Read with `contextOf`, written with `contextPatch`. */
  context: PersonalContext;
  /** When each one was paused by hand, and resumed. Kept from the day this existed; shown in the month, never used to decide a day. */
  pauses?: Record<string, { from: string; to?: string; /** The day the person wants to be asked about going on. Nothing resumes by itself. */ askOn?: string }[]>;
  /** Ids of plan notices already put away. */
  seenNotices?: string[];
  /** 小羊动一动. Absent in data saved before it existed, and until the person chooses: on. Read with `sheepMoves`. */
  sheepMotion?: boolean;
  /** 文字大小. Absent: standard. Read with `textScale`. */
  textSize?: TextSize;
};

export function initialProfile(): Profile {
  return {
    goals: [],
    why: {},
    startedOn: {},
    lifecycle: {},
    remindersOn: false,
    reminderPrivacy: false,
    quietAfter: DEFAULT_QUIET_AFTER,
    seenTips: [],
    tipsOn: true,
    sharing: { on: false, withName: "", dailySummary: true, routineChanges: false },
    familyNote: "",
    needsReview: [],
    plans: {},
    context: {},
  };
}

/** Whether the sheep may move. Only an explicit "off" stops it; the phone's reduced-motion setting always does. */
export const sheepMoves = (p: Pick<Profile, "sheepMotion">) => p.sheepMotion !== false;

export const isActive = (p: Profile, id: string) => (p.lifecycle[id] ?? "active") === "active";

type MedAnswers = { meds: Tri | null; thinner: Tri | null; bp: Tri | null };

/**
 * When a medicine answer changes, which supplements need another look?
 * Any change to "takes prescription medicine" touches every supplement that has a question at all.
 */
export function reviewAfterChange(
  before: MedAnswers,
  after: MedAnswers,
  supplements: { id: string; asks: Ask[] }[],
): string[] {
  const changed = new Set<Ask>();
  if (before.meds !== after.meds) changed.add("meds").add("thinner").add("bp");
  if (before.thinner !== after.thinner) changed.add("thinner");
  if (before.bp !== after.bp) changed.add("bp");
  if (changed.size === 0) return [];
  return supplements.filter((s) => s.asks.some((a) => changed.has(a))).map((s) => s.id);
}

/** What stays unchecked because a question was skipped. Shown wherever a check would have been. */
export function unchecked(a: MedAnswers): string[] {
  const out: string[] = [];
  if (a.meds === null) out.push("和药物能不能一起吃，还没有检查");
  else if (a.meds !== "no") {
    if (a.thinner === null) out.push("和抗凝药的关系，还没有检查");
    if (a.bp === null) out.push("和降压药的关系，还没有检查");
  }
  return out;
}

/** Months since a YYYY-MM start, or null when unknown. */
export function monthsSince(startedOn: string, today: string): number | null {
  if (!/^\d{4}-\d{2}$/.test(startedOn)) return null;
  const [y, m] = startedOn.split("-").map(Number);
  const [ty, tm] = today.split("-").map(Number);
  return Math.max(0, (ty - y) * 12 + (tm - m));
}
