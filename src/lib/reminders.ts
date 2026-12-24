// What reminder should exist at a given time. Pure functions: no timers, no Notification API,
// no storage. Time is always passed in. Delivery (Clock alarm, web push, native) is a separate
// concern, see docs/REMINDERS.md; the rules are summarized in docs/NOTIFICATIONS.md.
//
// The words here never set a dose, never show an amount, never call an unrecorded item anything
// but unrecorded, and never suggest taking something again or later to make up for it.
import { quietFor } from "./night.ts";
import { DUE_WINDOW_MINUTES, slotKey, type IntakeRecord } from "./intake.ts";
import type { ItemLifecycle, Sharing } from "./profile.ts";
import type { Moment } from "./schedule.ts";
import type { Food, MomentId } from "./supplements.ts";

// ---------------------------------------------------------------------------
// Caps
// ---------------------------------------------------------------------------

/** Every notification about one moment in one day, of any kind. After this the moment is silent. */
export const MAX_NUDGES_PER_MOMENT = 3;
/** "过会儿" can be chosen this many times per moment. One more press means "leave me alone". */
export const MAX_LATER_SNOOZES = 2;
/** "还没吃饭" re-asks this many times per moment, then the meal items go quiet for the day. */
export const MAX_MEAL_SNOOZES = 2;
export const MEAL_SNOOZE_MINUTES = 30;
export const LATER_SNOOZE_MINUTES = [10, 30] as const;
/** The single follow-up comes when the moment turns overdue, and never sooner than this after the last nudge. */
export const FOLLOWUP_AFTER_MINUTES = DUE_WINDOW_MINUTES;
export const DEFAULT_QUIET_AFTER = "21:30";
/** Used as the start of the day only when there is no moment at all (a family message with an empty routine). */
export const DEFAULT_DAY_START = "08:00";

// ---------------------------------------------------------------------------
// Every user-facing string, in one table. {curly} parts are filled by `fill`.
// ---------------------------------------------------------------------------

// Voice: warm, understated, a little mischievous; spoken Chinese; never guilt, never patronizing.
// "咩" appears in the product name only. Privacy strings stay neutral.
export const STRINGS = {
  /** The product name. Used wherever a title needs an app name, and as the whole title in privacy mode. */
  appName: "记得咩？",
  tagline: "记得吃，也记得有人惦记你。",
  privacyBody: "该看看今天的安排啦",
  privacyFamilyBody: "有一条新留言，有空看看",

  momentTitle: "{label} · {time}",
  plainTitle: "{label}",
  dueBody: "这会儿有 {n} 样：{names}。",
  restBody: "这会儿还剩 {n} 样：{names}。",
  followupBody: "{label}的 {n} 样还没有记录：{names}。吃了、没吃、记不清，点一下就好。",
  followupRestBody: "{label}还剩 {n} 样没有记录：{names}。吃了、没吃、记不清，点一下就好。",
  laterBody: "说好的过会儿，到啦。{label}还有 {n} 样：{names}。",
  mealTitle: "饭吃好了吗？",
  mealBody: "吃过的话，随餐的 {n} 样在这里：{names}。还没吃也不急。",

  greetBreakfast: "{call}，早饭吃好了吗？",
  greetDinner: "{call}，晚饭吃好了吗？",
  greetMeal: "{call}，饭吃好了吗？",
  greetBed: "{call}，准备睡了吗？",
  greetPlain: "{call}，来看看今天的安排吧。",

  familyTitle: "{from}给你留了一句话",
  familyTitleAnon: "家人给你留了一句话",
  familyBody: "不急，有空再拆。",

  summaryTitle: "{date} 的记录",
  summaryTitleFrom: "{call} {date} 的记录",
  summaryTaken: "记了吃过的：{n} 次",
  summarySkipped: "说了这次不吃的：{n} 次",
  summaryUnsure: "记不清吃没吃的：{n} 次",
  summaryUnrecorded: "还没有记录的：{n} 次",
  summaryNames: "（{names}）",
  summaryFootnote: "没有记录只是还没记，不代表没吃。",
  summaryEmpty: "今天没有要记录的安排。",

  statusTaken: "吃过了",
  statusSkipped: "这次不吃",
  statusUnsure: "记不清",
  statusUnrecorded: "还没有记录",

  actionLater10: "过 10 分钟",
  actionLater30: "过 30 分钟",
  actionMeal: "还没吃饭",
  joiner: "、",
} as const;

export type StringKey = keyof typeof STRINGS;

export function fill(key: StringKey, values: Record<string, string | number> = {}): string {
  return STRINGS[key].replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ""));
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ReminderKind = "due" | "followup" | "snoozed" | "family-message";
export type SnoozeChoice = { kind: "later"; minutes: 10 | 30 } | { kind: "meal" };

export type Reminder = {
  /** Stable for the same day, moment, kind and nudge number, so delivery can de-duplicate. */
  id: string;
  /** null for a family-message notice, which belongs to no moment. */
  momentId: MomentId | null;
  /** HH:MM when it should be shown. A time at or before `now` means "show it now". */
  at: string;
  kind: ReminderKind;
  /** Supplement ids still unrecorded that this reminder is about. Ids, never names. */
  items: string[];
  title: string;
  body: string;
  privacy: boolean;
  /** The snooze buttons that would still do something. Empty for family messages. */
  snoozes: SnoozeChoice[];
};

/** A point in local time. The caller reads the clock; this module never does. */
export type Now = { date: string; time: string };

export type ReminderSettings = {
  remindersOn: boolean;
  /** When on, title and body carry no supplement names and no health words. */
  privacy: boolean;
  /** HH:MM. Nothing is shown at or after this time. */
  quietAfter?: string;
};

export type FamilySetup = {
  /** How the family addresses the person, for example "妈咪". Empty: no greeting line. */
  callName: string;
  /** Whether reminders open with the warm greeting line. */
  greeting: boolean;
  /** A message waiting to be read. `at` is when it arrived (HH:MM); `from` is shown only with privacy off. */
  message?: { id: string; at?: string; from?: string };
};

/** What already happened for one moment today. Kept by the store, changed only through this module. */
export type MomentLedger = {
  /** Notifications already shown for this moment today, of any kind. */
  delivered: number;
  /** HH:MM of the last one shown. */
  lastAt?: string;
  followedUp?: boolean;
  /** "过会儿": the whole moment waits until this time. */
  laterUntil?: string;
  laterCount?: number;
  /** "还没吃饭": with-food items wait until this time. */
  mealUntil?: string;
  mealCount?: number;
  /** With-food items stopped asking for today. */
  mealQuiet?: boolean;
  /** The whole moment stopped asking for today. */
  quiet?: boolean;
  /** Set when a snooze would have landed in quiet time, so no time was promised. "meal": only the with-food items. */
  tonight?: "all" | "meal";
};

export type ReminderLedger = {
  moments: Partial<Record<MomentId, MomentLedger>>;
  /** Ids of family messages already announced. */
  familyNotified: string[];
};

export type ReminderState = {
  /** The day this state describes, YYYY-MM-DD. Marks and ledger belong to this day only. */
  date: string;
  /** From planDay / buildDay. */
  moments: Moment[];
  /** Display name and food rule per supplement id. An id missing here is treated as food "any". */
  items: Record<string, { name: string; food: Food }>;
  /** Profile.lifecycle. Paused and archived supplements never appear. */
  lifecycle: Record<string, ItemLifecycle>;
  /** IntakeLog[date]: "moment:supplementId" → record. */
  marks: Record<string, IntakeRecord>;
  settings: ReminderSettings;
  family?: FamilySetup;
  ledger: ReminderLedger;
};

export function emptyLedger(): ReminderLedger {
  return { moments: {}, familyNotified: [] };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const toHHMM = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

const isActive = (state: Pick<ReminderState, "lifecycle">, id: string) => (state.lifecycle[id] ?? "active") === "active";
const foodOf = (state: Pick<ReminderState, "items">, id: string): Food => state.items[id]?.food ?? "any";
const ledgerOf = (state: ReminderState, id: MomentId): MomentLedger => state.ledger.moments[id] ?? { delivered: 0 };

function withLedger(state: ReminderState, id: MomentId, next: MomentLedger): ReminderState {
  return { ...state, ledger: { ...state.ledger, moments: { ...state.ledger.moments, [id]: next } } };
}

/** Active supplement ids of a moment, split by whether anything was recorded. "unsure" counts as recorded. */
function progress(state: ReminderState, moment: Moment): { left: string[]; recorded: number } {
  const ids = [...new Set(moment.entries.map((e) => e.id))].filter((id) => isActive(state, id));
  const left = ids.filter((id) => !state.marks[slotKey(moment.id, id)]);
  return { left, recorded: ids.length - left.length };
}

/** Moments that have at least one active supplement, earliest first. */
function activeMoments(state: ReminderState): Moment[] {
  return state.moments
    .filter((m) => m.entries.some((e) => isActive(state, e.id)))
    .sort((a, b) => toMin(a.time) - toMin(b.time));
}

function bounds(state: ReminderState): { start: number; quiet: number } {
  const first = activeMoments(state)[0];
  return { start: toMin(first ? first.time : DEFAULT_DAY_START), quiet: toMin(state.settings.quietAfter ?? DEFAULT_QUIET_AFTER) };
}

/** 睡前 has an end of its own; everything else stops at the quiet hour. */
const quietOf = (state: ReminderState, moment: Moment) => toMin(quietFor(moment, state.settings.quietAfter ?? DEFAULT_QUIET_AFTER));

function isMealMoment(state: ReminderState, moment: Moment, ids: string[]): StringKey | null {
  if (moment.id === "bedtime") return "greetBed";
  if (!ids.some((id) => foodOf(state, id) === "with")) return null;
  if (moment.id === "morning") return "greetBreakfast";
  if (moment.id === "evening") return "greetDinner";
  return "greetMeal";
}

type Candidate = { kind: "due" | "followup" | "snoozed"; variant: "due" | "followup" | "later" | "meal"; at: number; ids: string[] };

function candidateFor(state: ReminderState, moment: Moment, nowMin: number): { candidate: Candidate; recorded: number; left: string[] } | null {
  const { left, recorded } = progress(state, moment);
  if (left.length === 0) return null;
  const L = ledgerOf(state, moment.id);
  if (L.quiet || L.delivered >= MAX_NUDGES_PER_MOMENT) return null;

  const t = toMin(moment.time);
  const waitsForMeal = (id: string) => foodOf(state, id) === "with" && (L.mealQuiet || L.mealUntil !== undefined);
  const held = left.filter(waitsForMeal);
  const free = left.filter((id) => !waitsForMeal(id));

  const options: Candidate[] = [];
  if (free.length > 0) {
    if (L.laterUntil !== undefined) {
      options.push({ kind: "snoozed", variant: "later", at: toMin(L.laterUntil), ids: free });
    } else if (L.delivered === 0 && nowMin < t + DUE_WINDOW_MINUTES) {
      options.push({ kind: "due", variant: "due", at: t, ids: free });
    } else if (!L.followedUp && moment.id !== "bedtime") {
      /* An hour after 睡前 the person is asleep: nothing asks again. */
      const afterLast = L.lastAt === undefined ? 0 : toMin(L.lastAt) + FOLLOWUP_AFTER_MINUTES;
      options.push({ kind: "followup", variant: "followup", at: Math.max(t + FOLLOWUP_AFTER_MINUTES, afterLast), ids: free });
    }
  }
  if (held.length > 0 && !L.mealQuiet && L.mealUntil !== undefined) {
    options.push({ kind: "snoozed", variant: "meal", at: toMin(L.mealUntil), ids: held });
  }
  if (options.length === 0) return null;
  // One reminder per moment: the earliest. The other, if any, comes later and still counts toward the cap.
  const candidate = options.reduce((a, b) => (b.at < a.at ? b : a));
  return { candidate, recorded, left };
}

function write(state: ReminderState, moment: Moment, c: Candidate, continuation: boolean): { title: string; body: string } {
  if (state.settings.privacy) return { title: STRINGS.appName, body: STRINGS.privacyBody };
  const names = c.ids.map((id) => state.items[id]?.name ?? id).join(STRINGS.joiner);
  const values = { label: moment.label, time: moment.time, n: c.ids.length, names };
  const call = state.family?.greeting ? state.family.callName.trim() : "";
  const greeting = call ? fill(isMealMoment(state, moment, c.ids) ?? "greetPlain", { call }) : null;
  switch (c.variant) {
    case "due":
      return { title: greeting ?? fill("momentTitle", values), body: fill(continuation ? "restBody" : "dueBody", values) };
    case "followup":
      return { title: fill("plainTitle", values), body: fill(continuation ? "followupRestBody" : "followupBody", values) };
    case "later":
      return { title: fill("plainTitle", values), body: fill("laterBody", values) };
    case "meal":
      return { title: call ? fill(isMealMoment(state, moment, c.ids) ?? "greetMeal", { call }) : STRINGS.mealTitle, body: fill("mealBody", values) };
  }
}

// ---------------------------------------------------------------------------
// The decision
// ---------------------------------------------------------------------------

/**
 * Every reminder that should exist from `now` until the quiet hour: at most one per moment, plus at
 * most one family-message notice. A reminder whose `at` is not after `now` should be showing now
 * (see `dueNow`). After one is shown, pass it to `markDelivered` so it is not produced again.
 */
export function nextReminders(state: ReminderState, now: Now): Reminder[] {
  // Another day: nothing. What was unrecorded stays unrecorded.
  if (!state.settings.remindersOn || now.date !== state.date) return [];
  const nowMin = toMin(now.time);
  const { start, quiet } = bounds(state);
  const out: Reminder[] = [];
  for (const moment of activeMoments(state)) {
    const until = quietOf(state, moment);
    if (nowMin >= until) continue;
    const found = candidateFor(state, moment, nowMin);
    if (!found) continue;
    const { candidate, recorded } = found;
    const at = Math.max(candidate.at, start);
    if (at >= until) continue;
    const L = ledgerOf(state, moment.id);
    out.push({
      id: `${state.date}:${moment.id}:${candidate.variant}:${L.delivered + 1}`,
      momentId: moment.id,
      at: toHHMM(at),
      kind: candidate.kind,
      items: candidate.ids,
      ...write(state, moment, candidate, recorded > 0),
      privacy: state.settings.privacy,
      snoozes: snoozeChoices(state, moment.id, now),
    });
  }

  const family = familyNotice(state, nowMin, start, quiet);
  if (family) out.push(family);
  return out.sort((a, b) => toMin(a.at) - toMin(b.at));
}

/** The reminders that should be on screen at `now`. */
export function dueNow(reminders: Reminder[], now: Now): Reminder[] {
  return reminders.filter((r) => toMin(r.at) <= toMin(now.time));
}

/**
 * "A family message is waiting." Its own notice: no supplement, no count, no status, and it is never
 * merged into an intake reminder.
 */
function familyNotice(state: ReminderState, nowMin: number, start: number, quiet: number): Reminder | null {
  const message = state.family?.message;
  if (!message || state.ledger.familyNotified.includes(message.id)) return null;
  const at = Math.max(message.at === undefined ? nowMin : toMin(message.at), start);
  if (at >= quiet || nowMin >= quiet) return null;
  const privacy = state.settings.privacy;
  const from = message.from?.trim();
  return {
    id: `${state.date}:family:${message.id}`,
    momentId: null,
    at: toHHMM(at),
    kind: "family-message",
    items: [],
    title: privacy ? STRINGS.appName : from ? fill("familyTitle", { from }) : STRINGS.familyTitleAnon,
    body: privacy ? STRINGS.privacyFamilyBody : STRINGS.familyBody,
    privacy,
    snoozes: [],
  };
}

// ---------------------------------------------------------------------------
// Snooze and delivery: the only ways the ledger changes
// ---------------------------------------------------------------------------

const lands = (choice: SnoozeChoice, nowMin: number) => nowMin + (choice.kind === "later" ? choice.minutes : MEAL_SNOOZE_MINUTES);
const isDelivered = (state: ReminderState, moment: Moment, at: number) => at < (moment.id === "bedtime" ? quietOf(state, moment) : Math.min(quietOf(state, moment), 1440));

/**
 * Which snooze buttons would still lead to another reminder for this moment. Pass `now`: without it the
 * quiet hour is not looked at, and a button may be offered that `applySnooze` then answers with silence.
 */
export function snoozeChoices(state: ReminderState, momentId: MomentId, now?: Now): SnoozeChoice[] {
  const moment = state.moments.find((m) => m.id === momentId);
  if (!moment) return [];
  const L = ledgerOf(state, momentId);
  const { left } = progress(state, moment);
  if (left.length === 0 || L.quiet || L.delivered >= MAX_NUDGES_PER_MOMENT) return [];
  const out: SnoozeChoice[] = [];
  if ((L.laterCount ?? 0) < MAX_LATER_SNOOZES) out.push({ kind: "later", minutes: 10 }, { kind: "later", minutes: 30 });
  const hasMealItem = momentId !== "bedtime" && left.some((id) => foodOf(state, id) === "with");
  if (hasMealItem && !L.mealQuiet && (L.mealCount ?? 0) < MAX_MEAL_SNOOZES) out.push({ kind: "meal" });
  return now ? out.filter((c) => isDelivered(state, moment, lands(c, toMin(now.time)))) : out;
}

/** True when the only thing against another snooze is the quiet hour: it is too late to be called again today. */
export function tooLateToSnooze(state: ReminderState, momentId: MomentId, now: Now): boolean {
  return snoozeChoices(state, momentId).length > 0 && snoozeChoices(state, momentId, now).length === 0;
}

/**
 * What a snoozed item may say at `time`: the time it will be asked again, or that nothing more comes
 * tonight. A time is only given when a reminder can really appear then.
 */
export function waitingFor(ledger: MomentLedger | undefined, food: Food, quietAfter: string, time: string): { until: string | null; tonight: boolean } {
  if (!ledger) return { until: null, tonight: false };
  const until = ledger.laterUntil ?? (food === "with" ? ledger.mealUntil : undefined);
  if (until === undefined) return { until: null, tonight: ledger.tonight === "all" || (ledger.tonight === "meal" && food === "with") };
  const quiet = toMin(quietAfter);
  return toMin(until) >= quiet || toMin(time) >= quiet ? { until: null, tonight: true } : { until, tonight: false };
}

/**
 * The person answered a reminder with "过会儿" or "还没吃饭".
 * Past the cap, the answer is still respected: the moment (or its meal items) goes quiet for the
 * day and the items simply stay unrecorded. A snooze never records anything.
 * One that would land at or after the quiet hour goes quiet too, marked `tonight`: no time is promised.
 */
export function applySnooze(state: ReminderState, momentId: MomentId, choice: SnoozeChoice, now: Now): ReminderState {
  const moment = state.moments.find((m) => m.id === momentId);
  if (!moment || now.date !== state.date) return state;
  const L = ledgerOf(state, momentId);
  const nowMin = toMin(now.time);
  const { left } = progress(state, moment);
  if (left.length === 0) return state;

  const tooLate = !isDelivered(state, moment, lands(choice, nowMin));
  if (choice.kind === "later") {
    if (tooLate) return withLedger(state, momentId, { ...L, laterUntil: undefined, quiet: true, tonight: "all" });
    const count = (L.laterCount ?? 0) + 1;
    if (count > MAX_LATER_SNOOZES || L.delivered >= MAX_NUDGES_PER_MOMENT) {
      return withLedger(state, momentId, { ...L, laterUntil: undefined, quiet: true });
    }
    return withLedger(state, momentId, { ...L, laterCount: count, laterUntil: toHHMM(lands(choice, nowMin)) });
  }

  // "还没吃饭" only concerns with-food items. Empty-stomach and any-time items keep their own track.
  if (!left.some((id) => foodOf(state, id) === "with")) return state;
  const count = (L.mealCount ?? 0) + 1;
  if (tooLate) return withLedger(state, momentId, { ...L, mealUntil: undefined, mealQuiet: true, tonight: L.tonight ?? "meal" });
  if (count > MAX_MEAL_SNOOZES || L.delivered >= MAX_NUDGES_PER_MOMENT) {
    return withLedger(state, momentId, { ...L, mealUntil: undefined, mealQuiet: true });
  }
  return withLedger(state, momentId, { ...L, mealCount: count, mealUntil: toHHMM(lands(choice, nowMin)) });
}

/** Record that a reminder was actually shown, so the caps hold and it is not produced twice. */
export function markDelivered(state: ReminderState, reminder: Reminder, now: Now): ReminderState {
  if (reminder.kind === "family-message") {
    const id = state.family?.message?.id;
    if (!id || state.ledger.familyNotified.includes(id)) return state;
    return { ...state, ledger: { ...state.ledger, familyNotified: [...state.ledger.familyNotified, id] } };
  }
  if (reminder.momentId === null) return state;
  const L = ledgerOf(state, reminder.momentId);
  const next: MomentLedger = { ...L, delivered: L.delivered + 1, lastAt: now.time };
  const variant = reminder.id.split(":")[2];
  if (variant === "followup") next.followedUp = true;
  if (variant === "later") next.laterUntil = undefined;
  if (variant === "meal") next.mealUntil = undefined;
  return withLedger(state, reminder.momentId, next);
}

// ---------------------------------------------------------------------------
// What a family member sees
// ---------------------------------------------------------------------------

export type SharedStatus = "taken" | "skipped" | "unsure" | "unrecorded";

export type FamilySummary = {
  date: string;
  /** Who it is for (Sharing.withName). */
  to: string;
  counts: Record<SharedStatus, number>;
  /** Present only when the person chose to share names. */
  items?: { id: string; name: string; momentId: MomentId; status: SharedStatus; statusText: string }[];
  title: string;
  lines: string[];
  text: string;
};

export type SummaryInput = Pick<ReminderState, "date" | "moments" | "items" | "lifecycle" | "marks"> & {
  sharing: Sharing;
  /** The supplements the person agreed to share. Left out: every active one. */
  sharedIds?: string[];
  /** Share names, not only counts. Default false. */
  shareNames?: boolean;
  /** How the family addresses the person, for the title. */
  callName?: string;
};

const STATUS_TEXT: Record<SharedStatus, StringKey> = {
  taken: "statusTaken",
  skipped: "statusSkipped",
  unsure: "statusUnsure",
  unrecorded: "statusUnrecorded",
};
const SUMMARY_LINE: Record<SharedStatus, StringKey> = {
  taken: "summaryTaken",
  skipped: "summarySkipped",
  unsure: "summaryUnsure",
  unrecorded: "summaryUnrecorded",
};
const SHARED_ORDER: SharedStatus[] = ["taken", "skipped", "unsure", "unrecorded"];

/**
 * The daily summary for a family member, or null when the person is not sharing one.
 * Built only from the supplements the person chose to share. Four states, kept apart:
 * only "skipped" is a confirmed non-intake; "unrecorded" means the app does not know.
 */
export function summaryForFamily(input: SummaryInput): FamilySummary | null {
  if (!input.sharing.on || !input.sharing.dailySummary) return null;
  const shared = (id: string) => isActive(input, id) && (input.sharedIds === undefined || input.sharedIds.includes(id));
  const rows: NonNullable<FamilySummary["items"]> = [];
  for (const moment of input.moments) {
    for (const id of new Set(moment.entries.map((e) => e.id))) {
      if (!shared(id)) continue;
      const status: SharedStatus = input.marks[slotKey(moment.id, id)]?.mark ?? "unrecorded";
      rows.push({ id, name: input.items[id]?.name ?? id, momentId: moment.id, status, statusText: STRINGS[STATUS_TEXT[status]] });
    }
  }
  const counts: Record<SharedStatus, number> = { taken: 0, skipped: 0, unsure: 0, unrecorded: 0 };
  for (const row of rows) counts[row.status] += 1;

  const call = input.callName?.trim();
  const title = call ? fill("summaryTitleFrom", { call, date: input.date }) : fill("summaryTitle", { date: input.date });
  const lines: string[] = [];
  if (rows.length === 0) lines.push(STRINGS.summaryEmpty);
  for (const status of SHARED_ORDER) {
    if (counts[status] === 0) continue;
    const names = rows.filter((r) => r.status === status).map((r) => r.name).join(STRINGS.joiner);
    lines.push(fill(SUMMARY_LINE[status], { n: counts[status] }) + (input.shareNames ? fill("summaryNames", { names }) : ""));
  }
  if (counts.unrecorded > 0) lines.push(STRINGS.summaryFootnote);
  return {
    date: input.date,
    to: input.sharing.withName,
    counts,
    ...(input.shareNames ? { items: rows } : {}),
    title,
    lines,
    text: [title, ...lines].join("\n"),
  };
}
