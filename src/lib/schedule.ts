// Scheduling rules. Pure functions, no AI, no clock: the same input always gives the same day.
// The rules organize what the label says. They never set a dose, never say a combination
// is safe, and never propose making up a missed dose.
import type { Ask, AmountUnit, FactStatus, Flag, Food, MomentId, PharmacistQuestion, Provenance, Supplement } from "./supplements.ts";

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
  /** Capsules taken each time (not per serving, not per day). */
  amount: number;
  perDay: 1 | 2;
  food: Food;
  prefer: MomentId;
  /** True once the person checked the directions against the bottle. */
  confirmed?: boolean;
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

/** The moments an item may sit in, given its food rule and the person's meals. Hard constraints only. */
export function allowedMoments(item: Item, a: Answers): MomentId[] {
  if (item.perDay === 2) return ["morning", "evening"];
  if (item.food === "empty") return ["afternoon"];
  if (item.food === "with") return a.skipsBreakfast ? ["evening"] : ["morning", "evening"];
  return ORDER;
}

type Placement = { moments: MomentId[]; chosen: boolean; grouped: boolean };

/**
 * Picks the fewest reminder moments that satisfy every hard constraint.
 * A valid choice by the person counts as fixed. Ties go to the set that keeps the
 * most soft preferences, then to the earlier moments, so the result is deterministic.
 */
function assign(items: Item[], a: Answers, overrides: Record<string, MomentId>): Placement[] {
  const options = items.map((item) => {
    const allowed = allowedMoments(item, a);
    const override = overrides[item.id];
    const chosen = item.perDay === 1 && override !== undefined && allowed.includes(override);
    return { allowed: chosen ? [override] : allowed, chosen, twice: item.perDay === 2 };
  });
  let best: { set: MomentId[]; kept: number } | null = null;
  for (let mask = 1; mask < 1 << ORDER.length; mask++) {
    const set = ORDER.filter((_, i) => mask & (1 << i));
    const fits = options.every((o) => (o.twice ? o.allowed.every((m) => set.includes(m)) : o.allowed.some((m) => set.includes(m))));
    if (!fits) continue;
    const kept = items.filter((item, i) => !options[i].twice && options[i].allowed.includes(item.prefer) && set.includes(item.prefer)).length;
    if (!best || set.length < best.set.length || (set.length === best.set.length && kept > best.kept)) best = { set, kept };
  }
  const set = best ? best.set : ORDER;
  return items.map((item, i) => {
    const o = options[i];
    if (o.twice) return { moments: ["morning", "evening"], chosen: false, grouped: false };
    const open = o.allowed.filter((m) => set.includes(m));
    const keepsPreference = open.includes(item.prefer);
    return {
      moments: [keepsPreference ? item.prefer : open[0]],
      chosen: o.chosen,
      grouped: !o.chosen && !keepsPreference && o.allowed.includes(item.prefer),
    };
  });
}

function reasonFor(item: Item, a: Answers, p: Placement): Pick<Entry, "kind" | "reason"> {
  if (item.perDay === 2) return { kind: "must", reason: "一天两次，所以早晚各一次。" };
  if (item.food === "empty") return { kind: "must", reason: "说明写空腹吃，所以放在两餐之间。" };
  if (item.food === "with") {
    if (a.skipsBreakfast) return { kind: "must", reason: "说明写随餐吃，不怎么吃早饭，所以放在晚饭后。" };
    if (p.chosen) return { kind: "must", reason: "说明写随餐吃。哪一餐是你选的。" };
    if (p.grouped) return { kind: "must", reason: "说明写随餐吃。和别的放在同一餐，少记一次，可以调。" };
    return { kind: "must", reason: "说明写随餐吃。放在哪一餐可以调。" };
  }
  if (p.chosen) return { kind: "flex", reason: "什么时候吃都可以。这个时间是你选的。" };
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
  const placements = assign(items, a, overrides);
  items.forEach((item, i) => {
    const why = reasonFor(item, a, placements[i]);
    for (const t of placements[i].moments) moments[t].entries.push({ id: item.id, amount: item.amount, ...why });
  });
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

// ---------------------------------------------------------------------------
// Hard constraints, soft preferences, unresolved issues
// ---------------------------------------------------------------------------

export type ConstraintRule = "twice-daily" | "empty-stomach" | "with-food" | "no-breakfast" | "meal-choice" | "any-time";

export type Constraint = {
  /** hard: the label requires it, the scheduler never breaks it. soft: convenience, the person can move it. */
  level: "hard" | "soft";
  rule: ConstraintRule;
  text: string;
  /** Status of the label fact behind a hard constraint. Soft preferences are ours, so they have none. */
  status?: FactStatus;
  source?: Provenance;
};

/** Every rule that shapes where one item sits. `profile` adds the source and status of each label fact. */
export function constraintsFor(item: Item, a: Answers, profile?: Supplement): Constraint[] {
  const fact = (f: { status: FactStatus; source: Provenance } | undefined) =>
    item.confirmed ? { status: "confirmed" as const, source: { kind: "user-confirmed" as const } } : f ? { status: f.status, source: f.source } : { status: "unverified" as const };
  const out: Constraint[] = [];
  if (item.perDay === 2) {
    out.push({ level: "hard", rule: "twice-daily", text: "说明写一天两次，所以早晚各一次。", ...fact(profile?.facts.perDay) });
  }
  if (item.food === "empty") {
    out.push({ level: "hard", rule: "empty-stomach", text: "说明写空腹吃，所以放在两餐之间。", ...fact(profile?.facts.food) });
  }
  if (item.food === "with") {
    out.push({ level: "hard", rule: "with-food", text: "说明写随餐吃，所以跟着一顿饭。", ...fact(profile?.facts.food) });
    if (item.perDay === 1 && a.skipsBreakfast) {
      out.push({ level: "hard", rule: "no-breakfast", text: "不怎么吃早饭，所以只能跟着晚饭。", status: "confirmed", source: { kind: "user-confirmed" } });
    } else if (item.perDay === 1) {
      out.push({ level: "soft", rule: "meal-choice", text: "跟早饭还是晚饭都可以，可以调。" });
    }
  }
  if (item.food === "any" && item.perDay === 1) {
    out.push({ level: "soft", rule: "any-time", text: "什么时候吃都可以。和别的放一起，是为了少记一次。" });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Overlapping ingredients
// ---------------------------------------------------------------------------

export type UpperLimit = {
  key: string;
  nameZh: string;
  /** Daily amount for adults. null: the reference says no upper limit was established, which is not "safe at any amount". */
  limit: number | null;
  unit: AmountUnit;
  /** What the number counts. Shown next to it, always. */
  appliesTo: string;
  source: string;
  /** The reference page a person can open in a browser. Not necessarily the page we managed to read. */
  url: string;
  /** True only when the number and its scope were read on `readUrl`, not taken from a search summary or memory. */
  verified: boolean;
  /** The page that was actually opened and read. null when none could be read. */
  readUrl: string | null;
  /** ISO date of that reading. null when not verified. */
  checkedOn: string | null;
};

const ODS = "https://ods.od.nih.gov/factsheets/";

// ods.od.nih.gov answered 403 (bot protection) to every direct fetch on 2026-12-22, so the numbers were
// read on the National Academies' own table instead: "Dietary Reference Intakes (DRIs): Tolerable Upper
// Intake Levels", Vitamins and Elements (a PDF, marked prepublication copy), adult rows 19 to >70 years.
const DRI_UL = "https://www.nationalacademies.org/cdn/materials/9fb9faeb-1faf-41d1-b2f7-381c9b8bdbef";
const EFSA_OMEGA3 = "https://www.efsa.europa.eu/en/press/news/120727";
const READ_ON = "2026-12-22";
const dri = { verified: true, readUrl: DRI_UL, checkedOn: READ_ON } as const;

/** A small table of published adult upper limits. An ingredient missing here has no limit on file. */
export const UPPER_LIMITS: UpperLimit[] = [
  { key: "magnesium", nameZh: "镁", limit: 350, unit: "mg", appliesTo: "只算补充剂和药里的镁，食物和水里的不算", source: "美国国家科学院上限表；NIH 镁说明", url: `${ODS}Magnesium-HealthProfessional/`, ...dri },
  { key: "vitamin-d", nameZh: "维生素 D", limit: 100, unit: "mcg", appliesTo: "食物和补充剂加起来", source: "美国国家科学院上限表；NIH 维生素 D 说明", url: `${ODS}VitaminD-HealthProfessional/`, ...dri },
  { key: "calcium", nameZh: "钙", limit: 2000, unit: "mg", appliesTo: "食物和补充剂加起来；这是 51 岁以上的数字，19 到 50 岁是 2500 毫克", source: "美国国家科学院上限表；NIH 钙说明", url: `${ODS}Calcium-HealthProfessional/`, ...dri },
  { key: "zinc", nameZh: "锌", limit: 40, unit: "mg", appliesTo: "食物和补充剂加起来", source: "美国国家科学院上限表；NIH 锌说明", url: `${ODS}Zinc-HealthProfessional/`, ...dri },
  { key: "iron", nameZh: "铁", limit: 45, unit: "mg", appliesTo: "食物和补充剂加起来", source: "美国国家科学院上限表；NIH 铁说明", url: `${ODS}Iron-HealthProfessional/`, ...dri },
  { key: "vitamin-b6", nameZh: "维生素 B6", limit: 100, unit: "mg", appliesTo: "食物和补充剂加起来", source: "美国国家科学院上限表；NIH 维生素 B6 说明", url: `${ODS}VitaminB6-HealthProfessional/`, ...dri },
  { key: "folate", nameZh: "叶酸", limit: 1000, unit: "mcg", appliesTo: "只算补充剂和强化食品里的合成叶酸", source: "美国国家科学院上限表；NIH 叶酸说明", url: `${ODS}Folate-HealthProfessional/`, ...dri },
  // Was attributed to the US FDA through the ODS fact sheet, which could not be read. The same figure was
  // read at EFSA, so the entry now cites EFSA. EFSA set no upper limit; it assessed supplemental intakes up to 5 g a day.
  { key: "omega3", nameZh: "Omega-3", limit: 5000, unit: "mg", appliesTo: "欧洲食品监管科学机构 EFSA 2012 年评估到的量：成人每天从补充剂里最多 5 克 EPA 加 DHA。这不是正式的上限，EFSA 说数据不够定上限；瓶身写的 Omega-3 总量会略高于 EPA 加 DHA", source: "EFSA 长链 Omega-3 评估", url: EFSA_OMEGA3, verified: true, readUrl: EFSA_OMEGA3, checkedOn: READ_ON },
  { key: "vitamin-k", nameZh: "维生素 K", limit: null, unit: "mcg", appliesTo: "公开资料没有定上限", source: "美国国家科学院上限表；NIH 维生素 K 说明", url: `${ODS}VitaminK-HealthProfessional/`, ...dri },
];

/**
 * Daily amount of one ingredient from one product.
 * Label amounts are per SERVING, and a serving is often several capsules:
 * 250 mg per 3 capsules taken as 3 a day is 250 mg, not 750.
 * Returns null when any number is missing or not usable.
 */
export function dailyAmount(perServing: number | null, servingUnits: number | null, unitsEachTime: number, timesPerDay: number): number | null {
  if (perServing === null || servingUnits === null || servingUnits <= 0) return null;
  if (!(unitsEachTime >= 0) || !(timesPerDay >= 0)) return null;
  return (perServing * unitsEachTime * timesPerDay) / servingUnits;
}

export type TotalCompare =
  /** The amounts that were read already add up to more than the published limit. */
  | "above-limit"
  /** Every amount is known and the sum is not above the limit. A comparison of numbers, never "safe". */
  | "not-above-limit"
  /** At least one amount was not read, so the sum is unknown. */
  | "cannot-compare"
  /** The reference established no upper limit. */
  | "no-limit-established"
  /** The ingredient is not in our table. Nothing was checked. */
  | "no-limit-on-file";

export type IngredientPart = { id: string; daily: number | null; status: FactStatus };

export type IngredientTotal = {
  key: string;
  nameZh: string;
  unit: AmountUnit;
  parts: IngredientPart[];
  /** Sum of the amounts that are known. A lower bound when unknownFrom is not empty. */
  known: number;
  /** Products that contain it but whose amount was not read. */
  unknownFrom: string[];
  /** True when two or more products contain it. */
  shared: boolean;
  /** The weakest status among the amounts used. */
  status: FactStatus;
  limit: UpperLimit | null;
  compare: TotalCompare;
  text: string;
};

const UNIT_ZH: Record<AmountUnit, string> = { mg: "毫克", mcg: "微克" };
const MCG_PER: Record<AmountUnit, number> = { mg: 1000, mcg: 1 };

function show(n: number): string {
  return String(Math.round(n * 10) / 10);
}

function weakest(statuses: FactStatus[]): FactStatus {
  if (statuses.includes("sample")) return "sample";
  if (statuses.includes("unverified")) return "unverified";
  return "confirmed";
}

/**
 * Adds up each ingredient across the products in the day and compares the sum with
 * the table. Items without a matching profile are skipped: nothing is known about them.
 */
export function ingredientTotals(items: Item[], profiles: Supplement[], limits: UpperLimit[] = UPPER_LIMITS): IngredientTotal[] {
  const order: string[] = [];
  const byKey: Record<string, { nameZh: string; unit: AmountUnit; parts: IngredientPart[] }> = {};
  for (const item of items) {
    const profile = profiles.find((p) => p.id === item.id);
    if (!profile) continue;
    for (const ing of profile.ingredients) {
      if (!byKey[ing.key]) {
        byKey[ing.key] = { nameZh: ing.nameZh, unit: ing.unit, parts: [] };
        order.push(ing.key);
      }
      const group = byKey[ing.key];
      const raw = dailyAmount(ing.perServing.value, profile.facts.servingUnits.value, item.amount, item.perDay);
      const daily = raw === null ? null : (raw * MCG_PER[ing.unit]) / MCG_PER[group.unit];
      const status = weakest([ing.perServing.status, profile.facts.servingUnits.status]);
      group.parts.push({ id: item.id, daily, status });
    }
  }
  return order.map((key) => {
    const { nameZh, unit, parts } = byKey[key];
    const known = parts.reduce((sum, p) => sum + (p.daily ?? 0), 0);
    const unknownFrom = parts.filter((p) => p.daily === null).map((p) => p.id);
    const limit = limits.find((l) => l.key === key) ?? null;
    const cap = limit && limit.limit !== null ? (limit.limit * MCG_PER[limit.unit]) / MCG_PER[unit] : null;
    let compare: TotalCompare;
    if (!limit) compare = "no-limit-on-file";
    else if (cap === null) compare = "no-limit-established";
    else if (known > cap) compare = "above-limit";
    else if (unknownFrom.length > 0) compare = "cannot-compare";
    else compare = "not-above-limit";
    const u = UNIT_ZH[unit];
    const text: Record<TotalCompare, string> = {
      "above-limit": `读到的${nameZh}加起来是每天 ${show(known)} ${u}，高过公开的成人上限 ${cap === null ? "" : show(cap)} ${u}（${limit?.appliesTo ?? ""}）。带着瓶子问问药师。`,
      "not-above-limit": `读到的${nameZh}加起来是每天 ${show(known)} ${u}，没有高过公开的成人上限 ${cap === null ? "" : show(cap)} ${u}（${limit?.appliesTo ?? ""}）。这只是对照数字，不代表适合你。`,
      "cannot-compare": `有 ${unknownFrom.length} 样的${nameZh}含量还没读到，所以加不出总数，也没法对照上限 ${cap === null ? "" : show(cap)} ${u}。拍一下瓶身背面就能算。`,
      "no-limit-established": `公开资料没有给${nameZh}定上限。这不等于吃多少都可以。`,
      "no-limit-on-file": `我们的表里没有${nameZh}的上限，所以没有对照过。没查到不等于没问题。`,
    };
    return {
      key, nameZh, unit, parts, known, unknownFrom,
      shared: parts.length > 1,
      // An amount that was never read cannot be "confirmed", so it counts as unverified.
      status: weakest(parts.map((p) => (p.daily === null ? "unverified" : p.status))),
      limit, compare, text: text[compare],
    };
  });
}

// ---------------------------------------------------------------------------
// Pharmacist questions
// ---------------------------------------------------------------------------

export type QuestionWhy =
  /** The medicine question was skipped: nothing was checked, so everything is shown. */
  | "nothing-checked"
  | "answered-yes"
  | "unsure"
  /** Takes medicines, but this follow-up was left blank. */
  | "not-answered";

export type AppliedQuestion = PharmacistQuestion & { supplementId: string; why: QuestionWhy };

export type QuestionCheck = {
  /** False when the medicine question was skipped. Then nothing was checked. */
  checked: boolean;
  questions: AppliedQuestion[];
  /** One sentence for the person. Never says "safe". */
  note: string;
};

/** Which pharmacist questions apply to this person, and why each one is shown. */
export function applicableQuestions(profiles: Supplement[], a: Answers): QuestionCheck {
  const all = profiles.flatMap((p) => p.questions.map((q) => ({ ...q, supplementId: p.id })));
  if (a.meds === null) {
    return {
      checked: false,
      questions: all.map((q) => ({ ...q, why: "nothing-checked" as const })),
      note: "还没回答用药的问题，所以这里什么都没核对。下面每一条都可能和你有关。",
    };
  }
  const answer: Record<Ask, Tri | null> = { meds: a.meds, thinner: a.thinner, bp: a.bp };
  const questions: AppliedQuestion[] = [];
  for (const q of all) {
    const own = answer[q.ask];
    if (own === "yes") questions.push({ ...q, why: "answered-yes" });
    else if (own === "unsure") questions.push({ ...q, why: "unsure" });
    else if (own === null && a.meds !== "no") questions.push({ ...q, why: "not-answered" });
  }
  return {
    checked: true,
    questions,
    note: questions.length > 0
      ? `有 ${questions.length} 件事建议带去问药师。`
      : "按你的回答，目前没有要特别带去问的事。这只说明没对上已知的提醒，不等于一起吃没问题。",
  };
}

// ---------------------------------------------------------------------------
// The whole plan
// ---------------------------------------------------------------------------

export type IssueKind =
  | "identity-uncertain"
  | "direction-unverified"
  | "back-label-not-read"
  | "overlap-above-limit"
  | "overlap-cannot-compare"
  | "medicines-not-checked"
  | "pharmacist-question";

/** Something the rules cannot settle. A person, the bottle or a pharmacist has to. */
export type Issue = { kind: IssueKind; supplementIds: string[]; text: string; url?: string };

export type Plan = {
  moments: Moment[];
  /** How many times a day the person is reminded. */
  reminderCount: number;
  constraints: Record<string, Constraint[]>;
  totals: IngredientTotal[];
  questions: QuestionCheck;
  unresolved: Issue[];
};

/** The day plus everything Today and Journal need to explain it. */
export function planDay(
  items: Item[],
  a: Answers,
  options: { overrides?: Record<string, MomentId>; profiles?: Supplement[] } = {},
): Plan {
  const profiles = (options.profiles ?? []).filter((p) => items.some((i) => i.id === p.id));
  const profileOf = (id: string) => profiles.find((p) => p.id === id);
  const moments = buildDay(items, a, options.overrides ?? {});
  const constraints: Record<string, Constraint[]> = {};
  for (const item of items) constraints[item.id] = constraintsFor(item, a, profileOf(item.id));
  const totals = ingredientTotals(items, profiles);
  const questions = applicableQuestions(profiles, a);

  const unresolved: Issue[] = [];
  for (const item of items) {
    const p = profileOf(item.id);
    if (!p) continue;
    if (p.uncertain && !item.confirmed) {
      unresolved.push({ kind: "identity-uncertain", supplementIds: [p.id], text: `还不确定这一瓶是不是「${p.nameZh}」。对一下瓶身上的名字。` });
    }
    const facts = [p.facts.amount, p.facts.perDay, p.facts.food];
    if (!item.confirmed && facts.some((f) => f.status !== "confirmed")) {
      unresolved.push({ kind: "direction-unverified", supplementIds: [p.id], text: `「${p.nameZh}」的吃法还没对着瓶子核对过。以瓶身写的为准。` });
    }
    if (!p.backLabelRead) {
      unresolved.push({ kind: "back-label-not-read", supplementIds: [p.id], text: `「${p.nameZh}」的背面标签还没读，成分含量和瓶身上的提醒都还不知道。` });
    }
  }
  for (const t of totals) {
    const ids = t.parts.map((x) => x.id);
    if (t.compare === "above-limit") unresolved.push({ kind: "overlap-above-limit", supplementIds: ids, text: t.text, url: t.limit?.url });
    else if (t.compare === "cannot-compare" && t.shared) unresolved.push({ kind: "overlap-cannot-compare", supplementIds: ids, text: t.text, url: t.limit?.url });
  }
  if (!questions.checked) {
    unresolved.push({ kind: "medicines-not-checked", supplementIds: [], text: questions.note });
  }
  for (const q of questions.questions) {
    unresolved.push({ kind: "pharmacist-question", supplementIds: [q.supplementId], text: q.text, url: q.url });
  }
  return { moments, reminderCount: moments.length, constraints, totals, questions, unresolved };
}
