// Scheduling rules. Pure functions, no AI, no clock: the same input always gives the same day.
// The rules organize what the label says. They never set a dose, never say a combination
// is safe, and never propose making up a missed dose.
import type { Ask, AmountUnit, FactStatus, Flag, Food, MomentId, PharmacistQuestion, Provenance, Supplement } from "./supplements.ts";
import { meaningOf } from "./supplements.ts";
import { bedMoment, minutesOf } from "./night.ts";
import type { Aim } from "./timing.ts";
import { INGREDIENTS, REFERENCE_VALUES } from "../evidence/values.ts";

export type Tri = "no" | "yes" | "unsure";

export type Answers = {
  meds: Tri | null;
  thinner: Tri | null;
  bp: Tri | null;
  breakfast: string;
  dinner: string;
  skipsBreakfast: boolean;
  /** The usual bedtime, when it was given. */
  bedtime?: string | null;
};

export type Item = {
  id: string;
  /** Capsules taken each time (not per serving, not per day). */
  amount: number;
  perDay: 1 | 2;
  food: Food;
  prefer: MomentId;
  /** True once the person ticked "对过瓶身，是这个数". That tick is about the NUMBER of capsules, nothing else. */
  confirmed?: boolean;
  /**
   * True once the food rule and times a day themselves were checked against the bottle. Only this makes
   * a direction "hard". Nothing sets it yet: the store has one tick, and that tick is about the number.
   */
  directionConfirmed?: boolean;
  /** Where a reason that comes before convenience puts it (src/lib/timing.ts). The person's own choice still comes first. */
  aim?: Aim | null;
};

export type Entry = {
  id: string;
  amount: number;
  /** must: placed by a direction that was read (label or listing). flex: convenience, or the person's own choice. */
  kind: "must" | "flex";
  reason: string;
};

export type Moment = { id: MomentId; label: string; time: string; entries: Entry[] };

export const ORDER: MomentId[] = ["morning", "afternoon", "evening", "bedtime"];
/** Two hours after a meal. */
const EMPTY_AFTER = 120;
/** 睡前 needs a reason of its own: nothing is put there because it is free. */
const DAYTIME: MomentId[] = ["morning", "afternoon", "evening"];

export function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = (((h * 60 + m + minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/**
 * Where the default day puts an item: it follows the directions as they were read. In the sample data they come from
 * a store listing, so this is a starting point, not a rule of the label.
 */
export function defaultMoments(item: Item, a: Answers): MomentId[] {
  if (item.perDay === 2) return ["morning", "evening"];
  if (item.food === "empty") return ["afternoon"];
  if (item.food === "with") return a.skipsBreakfast ? ["evening"] : ["morning", "evening"];
  return DAYTIME;
}

/**
 * The moments the person may choose. Only a direction checked against the bottle narrows the choice: a store listing or
 * a habit is a default, and the reason next to the time says when the choice differs from it.
 * One fact of hers stays: without breakfast the morning is not a meal, so it is not offered for something taken with food.
 */
export function allowedMoments(item: Item, a: Answers): MomentId[] {
  if (item.perDay === 2) return defaultMoments(item, a);
  if (item.directionConfirmed && item.food === "with") return defaultMoments(item, a);
  /* 睡前 is long enough after dinner to be on an empty stomach, unless dinner is late. */
  if (item.directionConfirmed && item.food === "empty") return minutesOf(bedMoment(a.bedtime, addMinutes(a.dinner, 30))) - minutesOf(a.dinner) >= EMPTY_AFTER ? ["afternoon", "bedtime"] : ["afternoon"];
  return item.food === "with" && a.skipsBreakfast ? ORDER.filter((m) => m !== "morning") : ORDER;
}

type Placement = { moments: MomentId[]; chosen: boolean; grouped: boolean; aimed?: Aim };

/**
 * What has a reason for its time goes there. For the rest it picks the fewest reminder moments that follow every direction as read:
 * convenience comes last, and never moves something that has a reason.
 * (The directions are store-listing facts until checked; see defaultMoments.)
 * A valid choice by the person counts as fixed. Ties go to the set that keeps the
 * most soft preferences, then to the earlier moments, so the result is deterministic.
 */
function assign(items: Item[], a: Answers, overrides: Record<string, MomentId>): Placement[] {
  const options = items.map((item) => {
    const allowed = defaultMoments(item, a);
    const override = overrides[item.id];
    const chosen = item.perDay === 1 && override !== undefined && allowedMoments(item, a).includes(override);
    const aimed = !chosen && item.perDay === 1 && item.aim && (item.aim.basis === "required" || allowedMoments(item, a).includes(item.aim.moment)) ? item.aim : undefined;
    return { allowed: chosen ? [override] : aimed ? [aimed.moment] : allowed, chosen, aimed, twice: item.perDay === 2 };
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
      ...(o.aimed ? { aimed: o.aimed } : {}),
      grouped: !o.chosen && !keepsPreference && o.allowed.includes(item.prefer),
    };
  });
}

// Where the time comes from is said every time: the bottle once its directions were checked, else the store listing,
// and what is only convenience or her own choice. "商品页面写" is never "说明要求".
function reasonFor(item: Item, a: Answers, p: Placement): Pick<Entry, "kind" | "reason"> {
  if (p.aimed) return { kind: p.aimed.basis === "required" ? "must" : "flex", reason: p.aimed.reason };
  const says = item.directionConfirmed ? "瓶身写" : "商品页面写";
  if (item.perDay === 2) return { kind: "must", reason: `${says}${item.directionConfirmed ? "一天两次" : "分两次吃"}，所以先排早晚各一次。` };
  const follows = defaultMoments(item, a).includes(p.moments[0]);
  if (item.food !== "any" && !follows) return { kind: "flex", reason: `${says}${item.food === "empty" ? "空腹" : "随餐"}吃，这个时间是你选的。吃法以瓶身标签为准。` };
  if (item.food === "empty") return { kind: "must", reason: `${says}空腹吃，所以先放在两餐之间。` };
  if (item.food === "with") {
    if (p.chosen) return { kind: "must", reason: `${says}随餐吃。哪一餐是你选的。` };
    if (a.skipsBreakfast) return { kind: "must", reason: `${says}随餐吃，不怎么吃早饭，所以先放在晚饭后。` };
    if (p.grouped) return { kind: "must", reason: `${says}随餐吃。和其他补剂放在同一餐，少记一次，可以调。` };
    return { kind: "must", reason: `${says}随餐吃。放在哪一餐可以调。` };
  }
  if (p.chosen) return { kind: "flex", reason: `${says}什么时候吃都可以。这个时间是你选的。` };
  return { kind: "flex", reason: `${says}什么时候吃都可以，和其他补剂一起，少记一次。` };
}

export function buildDay(items: Item[], a: Answers, overrides: Record<string, MomentId> = {}): Moment[] {
  const evening = addMinutes(a.dinner, 30);
  const moments: Record<MomentId, Moment> = {
    morning: {
      id: "morning",
      label: a.skipsBreakfast ? "上午" : "早饭后",
      time: a.skipsBreakfast ? a.breakfast : addMinutes(a.breakfast, 30),
      entries: [],
    },
    afternoon: { id: "afternoon", label: "下午，两餐之间", time: "15:30", entries: [] },
    evening: { id: "evening", label: "晚饭后", time: evening, entries: [] },
    /* A time after midnight still belongs to this day: "24:15" (src/lib/night.ts). */
    bedtime: { id: "bedtime", label: "睡前", time: bedMoment(a.bedtime, evening), entries: [] },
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
 * Which pharmacist questions apply (iteration-1 screens). "checked" is false when the person skipped
 * the medicine question: then nothing was checked and every flag is shown.
 * "No" answers a question about prescribed medicines only, so a flag that can concern a
 * self-bought medicine (`otc`) stays.
 */
export function relevantFlags(flags: Flag[], a: Answers): { checked: boolean; flags: Flag[] } {
  if (a.meds === null) return { checked: false, flags };
  const answer: Record<Ask, Tri | null> = { meds: a.meds, thinner: a.thinner, bp: a.bp };
  if (a.meds === "no") {
    return { checked: true, flags: flags.filter((f) => answer[f.ask] === "yes" || answer[f.ask] === "unsure" || (f.otc === true && f.ask === "meds")) };
  }
  return { checked: true, flags: flags.filter((f) => answer[f.ask] !== "no") };
}

export function daysLeft(count: number, amount: number, perDay: number): number {
  return Math.floor(count / (amount * perDay));
}

// ---------------------------------------------------------------------------
// Directions as read, convenience choices, unresolved issues
// ---------------------------------------------------------------------------

export type ConstraintRule = "twice-daily" | "empty-stomach" | "with-food" | "no-breakfast" | "meal-choice" | "any-time";

/**
 * label: printed on the bottle. retailer: a store page. person: what she told us.
 * convention: convenience, ours to change. finding: a page that was read, named in `source`. unknown: read somewhere, nobody noted where.
 */
export type TimingOrigin = "label" | "retailer" | "person" | "convention" | "finding" | "unknown";
const ORIGIN: Partial<Record<Provenance["kind"], TimingOrigin>> = { "store-listing": "retailer", "front-label": "label", "back-label": "label", "user-confirmed": "label", "public-reference": "finding" };

export type Constraint = {
  /**
   * hard: a direction checked against the bottle; the scheduler never breaks it.
   * listed: a direction that was read (store listing, label photo) but not checked. The default day follows it; it is not a rule of the label yet.
   * soft: convenience, the person can move it.
   */
  level: "hard" | "listed" | "soft";
  rule: ConstraintRule;
  text: string;
  /** Whose rule it is, so a screen never has to guess: the bottle, a store page, or only habit and convenience. */
  origin: TimingOrigin;
  /** Status of the fact behind a hard or listed constraint. Soft preferences are ours, so they have none. */
  status?: FactStatus;
  source?: Provenance;
};

const SAYS: Partial<Record<Provenance["kind"], string>> = { "store-listing": "商品页面写", "front-label": "瓶身正面写", "back-label": "瓶身写", "user-confirmed": "瓶身写" };

/**
 * Every rule that shapes where one item sits. `profile` adds the source and status of each fact.
 * A tick on the capsule count (`item.confirmed`) confirms the count only: the food rule and the
 * times a day keep their own status. A store listing never makes a hard constraint.
 */
export function constraintsFor(item: Item, a: Answers, profile?: Supplement): Constraint[] {
  const direction = (f: { status: FactStatus; source: Provenance } | undefined): Pick<Constraint, "level" | "status" | "source" | "origin"> & { says: string } => {
    if (item.directionConfirmed) return { level: "hard", origin: "label", status: "confirmed", source: { kind: "user-confirmed" }, says: "瓶身写" };
    if (!f) return { level: "listed", origin: "unknown", status: "unverified", says: "读到的吃法是" };
    const checked = f.status === "confirmed" && (f.source.kind === "back-label" || f.source.kind === "user-confirmed");
    return { level: checked ? "hard" : "listed", origin: ORIGIN[f.source.kind] ?? "unknown", status: f.status, source: f.source, says: SAYS[f.source.kind] ?? "读到的吃法是" };
  };
  const out: Constraint[] = [];
  const push = (rule: ConstraintRule, d: ReturnType<typeof direction>, what: string) => {
    const { says, ...rest } = d;
    out.push({ rule, text: `${says}${what}`, ...rest });
  };
  if (item.perDay === 2) push("twice-daily", direction(profile?.facts.perDay), `${item.directionConfirmed ? "一天两次" : "分两次吃"}，所以先排早晚各一次。`);
  if (item.food === "empty") push("empty-stomach", direction(profile?.facts.food), "空腹吃，所以先放在两餐之间。");
  if (item.food === "with") {
    push("with-food", direction(profile?.facts.food), "随餐吃，所以先跟着一顿饭。");
    if (item.perDay === 1 && a.skipsBreakfast) {
      out.push({ level: "listed", origin: "person", rule: "no-breakfast", text: "不怎么吃早饭，所以先跟着晚饭。", status: "confirmed", source: { kind: "user-confirmed" } });
    } else if (item.perDay === 1) {
      out.push({ level: "soft", origin: "convention", rule: "meal-choice", text: "跟早饭还是晚饭都可以，可以调。" });
    }
  }
  if (item.food === "any" && item.perDay === 1) {
    out.push({ level: "soft", origin: "convention", rule: "any-time", text: "什么时候吃都可以。和其他补剂一起，是为了少记一次。" });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Published reference values, and totals compared with them
// ---------------------------------------------------------------------------

/**
 * What a published number counts.
 * supplemental: supplements and medicines only. added: supplements plus water or fortified food.
 * total: everything eaten. A supplement-only sum is a lower bound for "added" and "total".
 */
export type LimitScope = "supplemental" | "added" | "total";

/** One published number from one authority. No authority outranks another: each is shown with its name. */
export type ReferenceValue = {
  authority: string;
  /** Id of the record in data/evidence/reference-values.json that this comes from. */
  id: string;
  /** Short name used when comparing: "美国", "欧洲". Names the age group when one authority has several. */
  place: string;
  /** Year the authority set the value, not the year of the table it was read in. */
  year: number;
  /** How the document is named next to the authority, e.g. "2019 年表，预印稿". */
  edition: string;
  /** Daily amount, in the unit of the entry. */
  value: number;
  /** upper-limit: a tolerable upper intake level. reference-level: the authority set NO upper limit and gave a level instead; never called 上限. */
  term: "upper-limit" | "reference-level";
  scope: LimitScope;
  /** What the number counts, in words. Shown next to it, always. */
  counts: string;
  /** Who the number is for. */
  population: string;
  /** True only when the number and its scope were read in full text on `readUrl`. */
  verified: boolean;
  /** True when the page read calls itself a proof or prepublication copy. */
  provisional?: boolean;
  readUrl: string | null;
  checkedOn: string | null;
};

export type UpperLimit = {
  key: string;
  nameZh: string;
  unit: AmountUnit;
  /** Every published value on file. Empty: the references established none, which is not "any amount is fine". */
  values: ReferenceValue[];
  /** Sources of intake that our sum leaves out. Said whenever a number is compared. */
  notCounted: string;
  /** One line on scope, for lists. */
  appliesTo: string;
  source: string;
  /** A page a person can open in a browser. Not necessarily the page we managed to read. */
  url: string;
  /** True only when every value was read on its `readUrl`, not taken from a search summary or memory. */
  verified: boolean;
  /** The first page that was actually opened and read. null when none could be read. */
  readUrl: string | null;
  /** ISO date of that reading. null when not verified. */
  checkedOn: string | null;
};

const ODS = "https://ods.od.nih.gov/factsheets/";

// ods.od.nih.gov answered 403 (bot protection) to every direct fetch on 2026-12-22, so the US numbers were
// read on the National Academies' own table: "Dietary Reference Intakes (DRIs): Tolerable Upper Intake
// Levels", Vitamins and Elements, adult rows 19 to >70 years. The file is headed "PREPUBLICATION COPY:
// UNCORRECTED PROOFS", so every value from it is marked provisional.
// European numbers: EFSA "Overview on Tolerable Upper Intake Levels", version 11 (2025), read in full;
// vitamin B6 also on the 2023 opinion. Each value carries the year of its own opinion, not of the overview. See docs/research/06 and 09 for what was read and what was not.
const DRI_UL = "https://www.nationalacademies.org/cdn/materials/9fb9faeb-1faf-41d1-b2f7-381c9b8bdbef";
const EFSA_UL = "https://www.efsa.europa.eu/sites/default/files/2024-05/ul-summary-report.pdf";
const EFSA_B6 = "https://www.ebi.ac.uk/europepmc/webservices/rest/PMC10189633/fullTextXML";
const EFSA_OMEGA3 = "https://www.efsa.europa.eu/en/press/news/120727";
const FDA_OMEGA3 = "https://www.fda.gov/media/128043/download";
const READ_ON = "2026-12-22";

/** Said with every comparison: who the numbers are for, and who has to ask separately. */
export const POPULATION_NOTE = "这些是给一般成年人的数字；怀孕、哺乳、不满 19 岁或肾功能不好，要另外问医生。";
function entry(key: string, nameZh: string, unit: AmountUnit, notCounted: string, appliesTo: string, odsPage: string): UpperLimit {
  const values = valuesOf(key);
  const names = [...new Set(values.map((v) => v.authority.split("，")[0]))];
  const verified = values.every((v) => v.verified);
  return {
    key, nameZh, unit, values, notCounted, appliesTo,
    source: names.length > 0 ? `${names.join("；")}的参考值表` : "美国国家科学院上限表（预印稿）",
    url: `${ODS}${odsPage}`,
    verified,
    readUrl: values.find((v) => v.readUrl)?.readUrl ?? (verified ? DRI_UL : null),
    checkedOn: verified ? READ_ON : null,
  };
}

const ALL_FOOD = "食物和补充剂加起来";
const FORTIFIED = "只算补充剂和强化食品里的";

/** What a value counts, where the scope alone does not say it all. The numbers themselves are never typed here. */
const COUNTS: Record<string, string> = {
  "nasem-magnesium": "只算补充剂和药里的镁",
  "efsa-magnesium": "算补充剂、水和加进食物里的镁；甘氨酸镁算不算，那份表没写明",
  "nasem-folate": "只算补充剂和强化食品里的合成叶酸；甲基叶酸算不算，那份表没写明",
  "efsa-folate": "算补充剂和强化食品里的叶酸和两种甲基叶酸盐",
  "nasem-niacin": `${FORTIFIED}合成形式`,
  "efsa-nicotinic-acid": `${ALL_FOOD}，只管“烟酸”这种形式`,
  "efsa-nicotinamide": `${ALL_FOOD}，只管“烟酰胺”这种形式`,
  "nasem-vitamin-e": `${FORTIFIED}α-生育酚`,
  "efsa-vitamin-e": `${ALL_FOOD}；在吃抗凝药或抗血小板药的人不适用`,
  "nasem-vitamin-a": `${ALL_FOOD}，只算视黄醇这一类，β-胡萝卜素不算`,
  "efsa-vitamin-a": `${ALL_FOOD}，只算视黄醇这一类，β-胡萝卜素不算`,
  "efsa-vitamin-b6": `${ALL_FOOD}，怀孕和哺乳期也是这个数`,
};
/** Calcium has two US rows. Nobody is asked their age here, so both are shown with the age they are for. */
const PLACE: Record<string, string> = { "nasem-calcium-19-50": "美国（19 到 50 岁）", "nasem-calcium-51": "美国（51 岁以上）", "efsa-nicotinic-acid": "欧洲（烟酸）", "efsa-nicotinamide": "欧洲（烟酰胺）" };

/** The rows of one ingredient, taken from the evidence records: one copy of every number. */
function valuesOf(group: string): ReferenceValue[] {
  return REFERENCE_VALUES.filter((v) => v.sumGroup === group && (v.kind === "UL" || v.kind === "safe-level") && v.value !== null).map((v) => {
    const scope: LimitScope = v.scope === "total" ? "total" : v.scope === "supplements-and-medicines" ? "supplemental" : "added";
    const counts = COUNTS[v.id] ?? ALL_FOOD;
    const term = v.kind === "UL" ? ("upper-limit" as const) : ("reference-level" as const);
    const more = { id: v.id, place: PLACE[v.id] ?? (v.authority === "NASEM" ? "美国" : "欧洲"), year: v.year, value: v.value!, term, scope, counts, population: v.population.labelZh, verified: true, checkedOn: READ_ON };
    return v.authority === "NASEM"
      ? { ...more, authority: v.id.startsWith("nasem-calcium") ? `美国国家科学院，${v.population.labelZh}` : "美国国家科学院", edition: "2019 年表，预印稿", provisional: true, readUrl: DRI_UL }
      : { ...more, authority: "欧洲 EFSA", edition: v.setBy === "SCF" ? `沿用 ${v.year} 年的意见` : `${v.year}`, readUrl: v.id === "efsa-vitamin-b6" ? EFSA_B6 : EFSA_UL };
  });
}

/**
 * Published adult reference values. An ingredient missing here has nothing on file.
 * Where two authorities differ, both are kept: the lowest one is a reason to ask a pharmacist, never "the limit".
 * There is no entry for omega-3, EPA or DHA: no authority set an upper limit for them (see ASSESSED_INTAKES).
 */
export const UPPER_LIMITS: UpperLimit[] = [
  entry("magnesium", "镁", "mg", "药里的镁（比如含镁的胃药、泻药）", "食物本身的镁不算；两家算的范围不一样", "Magnesium-HealthProfessional/"),
  entry("vitamin-d", "维生素 D", "mcg", "食物里的", ALL_FOOD, "VitaminD-HealthProfessional/"),
  entry("calcium", "钙", "mg", "食物里的", `${ALL_FOOD}；美国按年龄分两个数字`, "Calcium-HealthProfessional/"),
  entry("zinc", "锌", "mg", "食物里的", ALL_FOOD, "Zinc-HealthProfessional/"),
  entry("iron", "铁", "mg", "食物里的", `${ALL_FOOD}；欧洲没有定上限`, "Iron-HealthProfessional/"),
  entry("vitamin-b6", "维生素 B6", "mg", "食物里的", ALL_FOOD, "VitaminB6-HealthProfessional/"),
  entry("folate", "叶酸", "mcg", "强化食品里的", `${FORTIFIED}；瓶身上的 DFE 数字不能直接拿来比`, "Folate-HealthProfessional/"),
  entry("vitamin-a", "维生素 A", "mcg", "食物里的", "只算视黄醇这一类，β-胡萝卜素没有定上限", "VitaminA-HealthProfessional/"),
  entry("vitamin-e", "维生素 E", "mg", "食物里的", "两家算的范围不一样", "VitaminE-HealthProfessional/"),
  entry("niacin", "烟酸类（维生素 B3）", "mg", "食物里的", "两家按不同的形式算", "Niacin-HealthProfessional/"),
  entry("selenium", "硒", "mcg", "食物里的", ALL_FOOD, "Selenium-HealthProfessional/"),
  entry("iodine", "碘", "mcg", "食物里的", ALL_FOOD, "Iodine-HealthProfessional/"),
  entry("vitamin-k", "维生素 K", "mcg", "", "公开资料没有定上限", "VitaminK-HealthProfessional/"),
  entry("vitamin-b12", "维生素 B12", "mcg", "", "公开资料没有定上限", "VitaminB12-HealthProfessional/"),
];

/**
 * An intake that authorities ASSESSED, which is not a limit. Kept apart from UPPER_LIMITS on purpose:
 * `limit` is always null and no sentence built from this may call the figure 上限.
 * EFSA (2012): data "not sufficient to establish a UL"; supplemental EPA and DHA combined up to 5 g a day
 * "do not raise safety concerns for adults". FDA (2019): supplements providing no more than 5 g/day EPA and DHA.
 * Both looked at bleeding and a few other endpoints. Neither assessed atrial fibrillation.
 */
export type AssessedIntake = {
  key: string;
  /** Ingredient keys that are added together. Only these: never total omega-3, never oil weight. */
  keys: string[];
  nameZh: string;
  limit: null;
  assessedUpTo: number;
  unit: AmountUnit;
  by: { authority: string; year: number; readUrl: string }[];
  verified: boolean;
  checkedOn: string;
};

export const ASSESSED_INTAKES: AssessedIntake[] = [
  {
    key: "epa-dha", keys: ["epa", "dha"], nameZh: "EPA 加 DHA", limit: null, assessedUpTo: 5000, unit: "mg",
    by: [{ authority: "EFSA", year: 2012, readUrl: EFSA_OMEGA3 }, { authority: "美国 FDA", year: 2019, readUrl: FDA_OMEGA3 }],
    verified: true, checkedOn: READ_ON,
  },
];

/** Above this daily EPA plus DHA the row is shown with a heart-rhythm question. No authority wrote it: it comes from the trials pooled in Gencer 2021 (read in part). A reason to ask, not a threshold of harm. */
export const EPA_DHA_ASK_ABOVE = 2000;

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
  /** The amounts that were read, checked or not, already add up to more than at least one published value. A reason to ask. */
  | "above-limit"
  /** The amounts that were read add up to exactly one published value, and exceed none. */
  | "at-limit"
  /** No upper limit was reached, but a level that is NOT a limit was (EFSA's 40 mg for iron). A reason to ask, never called a limit. */
  | "over-reference"
  /** Complete, every amount confirmed, every value counts supplements only, and the sum is below all. A comparison of numbers, never "safe". */
  | "not-above-limit"
  /** Below every value, but the sum is unverified or leaves out food, water or medicines: nothing can be concluded. */
  | "cannot-conclude"
  /** An amount was not read, or the label gives a different quantity than the references use. */
  | "cannot-compare"
  /** The references established no upper limit. */
  | "no-limit-established"
  /** More than authorities assessed. Not a limit. */
  | "above-assessed-range"
  /** The ingredient is not in our table. Nothing was checked. */
  | "no-limit-on-file"
  /** Not an ingredient: this row says a product's label was not read, so the rows below leave it out. */
  | "not-read";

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
  /** The published values the sum is above. Each is named in `text`. */
  exceeded: ReferenceValue[];
  compare: TotalCompare;
  /** True when a screen must show the row even if one product alone causes it. */
  attention: boolean;
  text: string;
};

/** The rows a screen lists: shared ingredients, and anything that needs attention from one product alone. */
export function worthShowing(t: IngredientTotal): boolean {
  return t.shared || t.attention;
}

const UNIT_ZH: Record<AmountUnit, string> = { mg: "毫克", mcg: "微克" };
const MCG_PER: Record<AmountUnit, number> = { mg: 1000, mcg: 1 };
const EPSILON = 1e-6;
/** Minerals whose label may print the salt's weight. */
const ELEMENTAL = new Set(INGREDIENTS.filter((i) => i.elementalBasis).map((i) => i.appKey ?? i.id));

function show(n: number): string {
  return String(Math.round(n * 10) / 10);
}

function weakest(statuses: FactStatus[]): FactStatus {
  if (statuses.includes("sample")) return "sample";
  if (statuses.includes("unverified")) return "unverified";
  return "confirmed";
}

/** One published value in words: who, which document, how much, what it counts. */
export function describeValue(v: ReferenceValue, unit: AmountUnit, inUnit: AmountUnit = unit): string {
  const amount = `${show((v.value * MCG_PER[unit]) / MCG_PER[inUnit])} ${UNIT_ZH[inUnit]}`;
  const term = v.term === "reference-level" ? "没有定上限，给的参考水平是 " : "";
  return `${v.authority}（${v.edition}）${term}${amount}，${v.counts}`;
}

type Group = { nameZh: string; unit: AmountUnit; parts: IngredientPart[] };

/**
 * Adds up each ingredient across the products in the day and compares the sum with every published
 * value on file. Items without a matching profile are skipped: nothing is known about them.
 *
 * Rules the wording keeps:
 * - Unverified or partial numbers may raise a question ("already above ..."); they never produce a below statement.
 * - A value that counts food or water is never "not exceeded" by a supplement-only sum.
 * - Products whose label was not read get a row of their own, so the list never reads as complete.
 * - Total omega-3 is not compared with anything; only EPA plus DHA is, and never with a "limit".
 */
export function ingredientTotals(items: Item[], profiles: Supplement[], limits: UpperLimit[] = UPPER_LIMITS): IngredientTotal[] {
  const order: string[] = [];
  const byKey: Record<string, Group> = {};
  const used: Supplement[] = [];
  const dfe = new Set<string>();
  const basisUnknown = new Set<string>();
  for (const item of items) {
    const profile = profiles.find((p) => p.id === item.id);
    if (!profile) continue;
    used.push(profile);
    for (const ing of profile.ingredients) {
      if (!byKey[ing.key]) {
        byKey[ing.key] = { nameZh: ing.nameZh, unit: ing.unit, parts: [] };
        order.push(ing.key);
      }
      const group = byKey[ing.key];
      const meaning = meaningOf(profile.id, ing);
      if (meaning.labelUnit === "mcg DFE") dfe.add(ing.key);
      if (meaning.basis !== "elemental") basisUnknown.add(ing.key);
      const raw = dailyAmount(ing.perServing.value, profile.facts.servingUnits.value, item.amount, item.perDay);
      const daily = raw === null ? null : (raw * MCG_PER[ing.unit]) / MCG_PER[group.unit];
      const status = weakest([ing.perServing.status, profile.facts.servingUnits.status]);
      const mine = group.parts.find((p) => p.id === item.id);
      if (!mine) group.parts.push({ id: item.id, daily, status });
    }
  }
  const nameOf = (id: string) => `「${used.find((p) => p.id === id)?.nameZh ?? id}」`;
  const quote = (ids: string[]) => ids.map(nameOf).join("、");
  const sumOf = (parts: IngredientPart[]) => parts.reduce((sum, p) => sum + (p.daily ?? 0), 0);
  const statusOf = (parts: IngredientPart[]) => weakest(parts.map((p) => (p.daily === null ? "unverified" : p.status)));
  const base = (key: string, g: Group) => {
    const unknownFrom = g.parts.filter((p) => p.daily === null).map((p) => p.id);
    // An amount that was never read cannot be "confirmed", so it counts as unverified.
    return { key, nameZh: g.nameZh, unit: g.unit, parts: g.parts, known: sumOf(g.parts), unknownFrom, shared: g.parts.length > 1, status: statusOf(g.parts) };
  };
  const out: IngredientTotal[] = [];

  // Labels that were not read come first, so nothing below reads as a complete check.
  const empty = used.filter((p) => p.ingredients.length === 0);
  const unread = used.filter((p) => !p.backLabelRead && p.ingredients.length > 0);
  const notRead = (key: string, nameZh: string, ids: string[], text: string): IngredientTotal => ({
    key, nameZh, unit: "mg", parts: ids.map((id) => ({ id, daily: null, status: "unverified" })), known: 0, unknownFrom: ids,
    shared: false, status: "unverified", limit: null, exceeded: [], compare: "not-read", attention: true, text,
  });
  for (const p of empty) out.push(notRead(`label:empty:${p.id}`, "什么都没读到", [p.id], `${nameOf(p.id)}还没读到任何成分，所以什么都没对照。`));
  if (unread.length > 0) {
    const ids = unread.map((p) => p.id);
    out.push(notRead("label:not-read", "成分表还没读", ids, `${quote(ids)}的背面成分表${ids.length > 1 ? "都" : ""}还没读，下面的对照不包括没读到的成分。`));
  }

  // EPA and DHA are added together into one row, per product, and leave the list as separate rows.
  const merged = new Set<string>();
  const combined: Record<string, { at: string; row: IngredientTotal }> = {};
  for (const assessed of ASSESSED_INTAKES) {
    const present = assessed.keys.filter((k) => byKey[k]);
    if (present.length === 0) continue;
    const parts: IngredientPart[] = [];
    for (const k of present) {
      for (const p of byKey[k].parts) {
        const daily = p.daily === null ? null : (p.daily * MCG_PER[byKey[k].unit]) / MCG_PER[assessed.unit];
        const mine = parts.find((x) => x.id === p.id);
        if (!mine) parts.push({ id: p.id, daily, status: p.status });
        else {
          mine.daily = mine.daily === null || daily === null ? null : mine.daily + daily;
          mine.status = weakest([mine.status, p.status]);
        }
      }
      merged.add(k);
    }
    const b = base(assessed.key, { nameZh: assessed.nameZh, unit: assessed.unit, parts });
    const u = UNIT_ZH[assessed.unit];
    const checked = b.status === "confirmed" ? "" : "（还没对过瓶身）";
    const amount = `读到的 ${assessed.nameZh} 加起来是每天 ${show(b.known)} ${u}${checked}。`;
    const noLimit = "EFSA 说数据不够，没有给它定限量；这不等于吃多少都可以。";
    let compare: TotalCompare = "no-limit-established";
    let text: string;
    if (b.unknownFrom.length > 0 && b.known <= EPA_DHA_ASK_ABOVE) {
      compare = "cannot-compare";
      text = `${quote(b.unknownFrom)}里的 ${assessed.nameZh}含量还没读到，所以加不出总数。${noLimit}`;
    } else if (b.known > assessed.assessedUpTo + EPSILON) {
      compare = "above-assessed-range";
      text = `${amount}EFSA（2012）和美国 FDA（2019）看过出血等几项风险，只看到每天 ${show(assessed.assessedUpTo / 1000)} 克为止；这不是上限，也没有评估心律方面的风险。现在的量已经超出他们看过的范围，带着瓶子问医生或药师。`;
    } else if (b.known > EPA_DHA_ASK_ABOVE + EPSILON) {
      text = `${amount}${noLimit}几项大型试验合起来看，服用鱼油的人房颤（一种心律不齐）略多一些，剂量较大时更明显。有心脏或心律方面的问题，带着瓶子问医生。`;
    } else {
      text = `${amount}${noLimit}这里不做对照。`;
    }
    combined[assessed.key] = { at: present[0], row: { ...b, limit: null, exceeded: [], compare, attention: b.known > EPA_DHA_ASK_ABOVE + EPSILON, text } };
  }
  const assessedAt = (key: string) => Object.values(combined).find((c) => c.at === key)?.row;

  for (const key of order) {
    const joined = assessedAt(key);
    if (joined) out.push(joined);
    if (merged.has(key)) continue;
    const b = base(key, byKey[key]);
    const { nameZh, unit, known, unknownFrom } = b;
    const u = UNIT_ZH[unit];
    const row = (compare: TotalCompare, text: string, more: Partial<IngredientTotal> = {}): IngredientTotal =>
      ({ ...b, limit: null, exceeded: [], compare, attention: false, text, ...more });

    // Total omega-3 is a different quantity from the EPA plus DHA that authorities assessed. It is never compared.
    if (key === "omega3") {
      const amount = unknownFrom.length === 0 ? `瓶身正面写的是 Omega-3 总量：每天 ${show(known)} ${u}。` : "瓶身写的 Omega-3 总量还没读全。";
      const rest = ASSESSED_INTAKES.some((x) => x.keys.some((k) => byKey[k]))
        ? "公开资料看的是其中的 EPA 加 DHA，见那一条；总量不拿来对照。"
        : "公开资料看的是其中的 EPA 加 DHA，这两个数还没读到，所以没有对照。";
      out.push(row("cannot-compare", amount + rest));
      continue;
    }

    const limit = limits.find((l) => l.key === key) ?? null;
    if (!limit) {
      out.push(row("no-limit-on-file", `我们的表里没有${nameZh}的参考数字，所以没有对照过。没查到不等于没问题。`));
      continue;
    }
    if (limit.values.length === 0) {
      out.push(row("no-limit-established", `公开资料没有给${nameZh}定上限。这不等于吃多少都可以。`, { limit }));
      continue;
    }

    // A folate figure in DFE is another unit. It is never converted here and never compared as micrograms.
    if (dfe.has(key) && known > 0) {
      const large = limit.values.some((v) => known >= v.value - EPSILON);
      out.push(row("cannot-compare", `读到的${nameZh}是每天 ${show(known)} 微克。瓶身上的${nameZh}常按“膳食叶酸当量”（DFE）标注，和公开的参考数字不是同一个单位，所以没有对照。${large ? "这个数字不小，带着瓶子问问药师。" : "想弄清楚，可以带着瓶子问药师。"}`, { limit, attention: large }));
      continue;
    }

    const caps = limit.values.map((v) => ({ v, cap: (v.value * MCG_PER[limit.unit]) / MCG_PER[unit] }));
    const above = caps.filter((c) => known > c.cap + EPSILON);
    const at = caps.filter((c) => Math.abs(known - c.cap) <= EPSILON);
    const below = caps.filter((c) => known < c.cap - EPSILON);
    const confirmed = b.status === "confirmed" && unknownFrom.length === 0;
    const amount = `${confirmed ? "核对过的" : "读到的"}${nameZh}加起来是每天 ${show(known)} ${u}${b.status === "confirmed" ? "" : "（还没对过瓶身）"}。`;
    const more = unknownFrom.length > 0 ? `${quote(unknownFrom)}里的含量还没读到，实际可能更多。` : "";
    const refs = `${caps.length > 1 ? "各机构的数字不一样" : "公开的参考数字"}：${limit.values.map((v) => describeValue(v, limit.unit, unit)).join("；")}。`;
    const capText = (c: { v: ReferenceValue; cap: number }) => `${c.v.place}的${c.v.term === "reference-level" ? "参考水平" : ""} ${show(c.cap)} ${u}`;
    /* A label may print the weight of the whole compound. Asked only where it could change the comparison. */
    const basis = ELEMENTAL.has(key) && basisUnknown.has(key) && known > 0 ? `标签上的数字是${nameZh}本身的重量，还是整个化合物的重量，也请一并确认。` : "";
    const left = limit.notCounted ? `${limit.notCounted}还没算。` : "";

    if (above.length > 0 || at.length > 0) {
      const all = above.length === caps.length;
      /* A number nobody checked is never compared as if it were what she takes. */
      const guess = b.status === "confirmed" || known === 0 ? "" : "仅按这些未核对的数字比较，";
      const where = guess + (all
        ? (caps.length > 1 ? "已经高过这几个数字。" : "已经高过这个数字。")
        : [...above.map((c) => `高过${capText(c)}`), ...at.map((c) => `正好到了${capText(c)}`), ...below.map((c) => `没到${capText(c)}`)].join("，") + "。");
      const onlyLevel = [...above, ...at].every((c) => c.v.term === "reference-level");
      out.push(row(onlyLevel ? "over-reference" : above.length > 0 ? "above-limit" : "at-limit", `${amount}${more}${refs}${where}${left}${basis}${POPULATION_NOTE}带着瓶子问问药师。`, { limit, exceeded: above.map((c) => c.v), attention: true }));
    } else if (unknownFrom.length > 0) {
      const text = known > 0
        ? `读到的${nameZh}是每天 ${show(known)} ${u}，${quote(unknownFrom)}里的含量还没读到，所以加不出总数，也没法对照。得看瓶身背面才知道。`
        : `${quote(unknownFrom)}里的${nameZh}含量还没读到，所以没法对照。得看瓶身背面才知道。`;
      out.push(row("cannot-compare", text, { limit }));
    } else if (confirmed && limit.values.every((v) => v.scope === "supplemental" && v.verified)) {
      out.push(row("not-above-limit", `${amount}${refs}比上面的数字低。${left}${POPULATION_NOTE}这只是对照数字，不代表适合你。`, { limit }));
    } else {
      const why = [confirmed ? "" : "数字还没对过瓶身", limit.notCounted ? `${limit.notCounted}没算进来` : ""].filter(Boolean).join("，");
      out.push(row("cannot-conclude", `${amount}${refs}${why}，所以这里不下结论，不能当作没超过。${POPULATION_NOTE}这只是对照数字，不代表适合你。`, { limit }));
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Pharmacist questions
// ---------------------------------------------------------------------------

export type QuestionWhy =
  /** The medicine question was skipped: nothing was checked, so everything is shown. */
  | "nothing-checked"
  | "answered-yes"
  | "unsure"
  /** This follow-up was left blank, or it concerns self-bought medicines, which nobody asked about. */
  | "not-answered";

export type AppliedQuestion = PharmacistQuestion & { supplementId: string; why: QuestionWhy };

export type QuestionCheck = {
  /** False when the medicine question was skipped, or when a product in the list has no question on file: then something was not checked. */
  checked: boolean;
  questions: AppliedQuestion[];
  /** Products with no question on file. Nobody researched them, which is not "nothing to ask". */
  notResearched: string[];
  /** One or more sentences for the person. Never says "safe", never says there is nothing to ask. */
  note: string;
};

/** Short line for a row whose product has no question on file. */
export const NOT_RESEARCHED_SHORT = "和药物的关系尚未核对";

const NOT_ASKED = "你答的是没在吃医生开的药；自己买的药（比如止痛药、胃药、泻药、助眠药）和身体状况，这里没有问到。";

/** Which pharmacist questions apply to this person, and why each one is shown. */
export function applicableQuestions(profiles: Supplement[], a: Answers): QuestionCheck {
  return askedOf(profiles, a);
}

/** The rules themselves, for anything that has questions: a bottle that was looked up, or a typed one by its kind. */
export function askedOf(profiles: { id: string; nameZh: string; questions: PharmacistQuestion[] }[], a: Answers): QuestionCheck {
  const all = profiles.flatMap((p) => p.questions.map((q) => ({ ...q, supplementId: p.id })));
  const bare = profiles.filter((p) => p.questions.length === 0);
  const notResearched = bare.map((p) => p.id);
  const nobodyLooked = bare.length === 0 ? ""
    : profiles.length === 1 ? "这一瓶和药物的关系尚未核对，不代表没有影响。请带着瓶子问药师。"
    : `${bare.map((p) => `「${p.nameZh}」`).join("、")}和药物的关系尚未核对，不代表没有影响。请带着瓶子问药师。`;
  if (a.meds === null) {
    return {
      checked: false,
      questions: all.map((q) => ({ ...q, why: "nothing-checked" as const })),
      notResearched,
      note: (all.length > 0 ? "还没回答用药的问题，所以这里什么都没核对。下面每一条都可能和你有关。" : "") + nobodyLooked,
    };
  }
  const answer: Record<Ask, Tri | null> = { meds: a.meds, thinner: a.thinner, bp: a.bp };
  const questions: AppliedQuestion[] = [];
  for (const q of all) {
    const own = answer[q.ask];
    if (own === "yes") questions.push({ ...q, why: "answered-yes" });
    else if (own === "unsure") questions.push({ ...q, why: "unsure" });
    else if (own === null && a.meds !== "no") questions.push({ ...q, why: "not-answered" });
    // "No" was an answer about prescribed medicines. A question that can concern a self-bought one stays.
    else if (a.meds === "no" && q.ask === "meds" && q.otc) questions.push({ ...q, why: "not-answered" });
  }
  const found = all.length === 0 ? ""
    : questions.length > 0 ? `有 ${questions.length} 件事建议带去问药师。`
    : "按你的回答，没对上已经写下的提醒。这只说明没对上，不等于一起吃没问题。";
  return {
    checked: bare.length === 0,
    questions,
    notResearched,
    note: found + (a.meds === "no" && all.length > 0 ? NOT_ASKED : "") + nobodyLooked,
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
  | "total-to-ask"
  | "overlap-cannot-compare"
  | "medicines-not-checked"
  | "questions-not-researched"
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
    if (t.compare === "not-read") continue;
    const ids = t.parts.map((x) => x.id);
    // One product alone can be above a published value: these are listed whether or not anything is shared.
    if (t.compare === "above-limit" || t.compare === "at-limit") unresolved.push({ kind: "overlap-above-limit", supplementIds: ids, text: t.text, url: t.limit?.url });
    else if (t.attention) unresolved.push({ kind: "total-to-ask", supplementIds: ids, text: t.text, url: t.limit?.url });
    else if (t.compare === "cannot-compare" && t.shared) unresolved.push({ kind: "overlap-cannot-compare", supplementIds: ids, text: t.text, url: t.limit?.url });
  }
  if (a.meds === null) {
    unresolved.push({ kind: "medicines-not-checked", supplementIds: [], text: questions.note });
  }
  for (const id of questions.notResearched) {
    unresolved.push({ kind: "questions-not-researched", supplementIds: [id], text: `「${profileOf(id)?.nameZh ?? id}」和药物的关系尚未核对，不代表没有影响。请带着瓶子问药师。` });
  }
  for (const q of questions.questions) {
    unresolved.push({ kind: "pharmacist-question", supplementIds: [q.supplementId], text: q.text, url: q.url });
  }
  return { moments, reminderCount: moments.length, constraints, totals, questions, unresolved };
}
