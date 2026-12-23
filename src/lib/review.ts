// Whole-routine review: explicit lists, each row with where it came from. There is no score and no verdict.
// - What is missing comes first, stated plainly.
// - Cumulative intake counts ONLY ingredient amounts confirmed against the bottle. Everything else is
//   listed as "not counted yet", so an unverified number never passes as a checked one.
// - The rule is asymmetric: an unverified or partial number that is already above a published value still
//   raises the question (worded as unverified). It never produces a "below" statement.
// - A tick on the capsule count confirms the count. It does not confirm the milligrams on the label.
// - "Nothing found" and an incomplete check are never shown as fine: see REVIEW_CLOSING.
// - Personal context only produces questions for a clinician. It never changes a schedule or an amount.
import type { AmountUnit, FactStatus, Supplement } from "./supplements.ts";
import {
  POPULATION_NOTE, applicableQuestions, buildDay, describeValue, ingredientTotals, pillsPerDay,
  type Answers, type AppliedQuestion, type Item, type Moment, type UpperLimit,
} from "./schedule.ts";
import { unchecked } from "./profile.ts";
import type { LiteracySource, LiteracyStatus } from "./literacy.ts";
import { CONTEXT_KEYS, summarizePlans, type ContextKey, type PersonalContext, type PlanSummary, type SupplementPlan } from "./plan.ts";
import { SAFETY_SOURCES } from "./safety.ts";

const S = SAFETY_SOURCES;

/** Where a row comes from. Shown next to it. */
export type ReviewBasis =
  /** The person checked it against the bottle. */
  | "confirmed-by-you"
  /** Read from a label photo or a listing, not checked. */
  | "not-checked-yet"
  /** A public reference. `verified` on the row says whether the page was read. */
  | "published-reference"
  /** The person's own plan or answers. */
  | "entered-by-you"
  /** Demo data. */
  | "sample"
  /** Counted or compared by fixed rules from the rows above. */
  | "computed";

export const REVIEW_BASIS_LABEL: Record<ReviewBasis, string> = {
  "confirmed-by-you": "你对着瓶子核对过",
  "not-checked-yet": "还没核对",
  "published-reference": "公开资料",
  "entered-by-you": "你写的",
  sample: "示例",
  computed: "按上面的数字算的",
};

export const REVIEW_CLOSING = "本次检查只涵盖以上内容，部分信息尚未核对或填写。未检查和未发现的内容，都不能当作没问题的证明。如有疑问，请带上瓶子咨询医生或药师。";

const UNIT_ZH: Record<AmountUnit, string> = { mg: "毫克", mcg: "微克" };
const show = (n: number) => String(Math.round(n * 10) / 10);

// ---------------------------------------------------------------------------
// Follow-ups from personal context
// ---------------------------------------------------------------------------

export type FollowUp = {
  id: string;
  about: ContextKey;
  /** Only supplements the person actually takes. */
  supplementIds: string[];
  /** A question for a clinician. Its last sentence always points to a doctor or pharmacist. */
  text: string;
  source: LiteracySource;
  status: LiteracyStatus;
  /** Existing pharmacist questions to bring along, by id. */
  questionIds?: string[];
};

const names = (list: Supplement[]) => list.map((s) => `「${s.nameZh}」`).join("、");
const hasKey = (s: Supplement, key: string) => s.ingredients.some((i) => i.key === key);
/** A multivitamin whose back label was not read may contain it. That is a question, not a finding. */
const mayContain = (s: Supplement, key: string) => hasKey(s, key) || (s.id === "multivitamin" && !s.backLabelRead);

/**
 * Questions that follow from what the person told us, limited to what they take.
 * Nothing here moves a time, changes an amount or pauses anything, whatever the context says.
 * With `today`, a surgery whose date is past asks nothing: what is on file is about before a surgery.
 */
export function followUps(context: PersonalContext, supplements: Supplement[], today?: string): FollowUp[] {
  const out: FollowUp[] = [];
  if (supplements.length === 0) return out;
  const all = supplements.map((s) => s.id);

  const surgery = context.upcomingSurgery;
  if (surgery && !(today && surgery.date && surgery.date < today)) {
    const fish = supplements.filter((s) => hasKey(s, "omega3"));
    if (fish.length > 0) {
      out.push({ id: "surgery-omega", about: "upcomingSurgery", supplementIds: fish.map((s) => s.id), source: S.nccihWisely, status: "source-read", text: `NCCIH 写的是：有些补充剂可能增加出血风险或影响麻醉。记得尽早告诉手术的医生你在吃${names(fish)}，手术前后怎么安排，请医生来定。` });
    }
    const rest = supplements.filter((s) => !hasKey(s, "omega3"));
    if (rest.length > 0) {
      out.push({ id: "surgery-all", about: "upcomingSurgery", supplementIds: rest.map((s) => s.id), source: S.nccihWisely, status: "source-read", text: `NCCIH 写的是：手术前把在吃的补充剂都告诉医生。${names(rest)}也一起告诉医生。` });
    }
  }

  const expecting = context.pregnancy ? "pregnancy" : context.planningPregnancy ? "planningPregnancy" : null;
  for (const about of [expecting, context.breastfeeding ? "breastfeeding" : null] as (ContextKey | null)[]) {
    if (!about) continue;
    const used = new Set<string>();
    if (about !== "breastfeeding") {
      for (const s of supplements.filter((x) => mayContain(x, "vitamin-a"))) {
        used.add(s.id);
        const known = hasKey(s, "vitamin-a") ? "它的标签上有维生素 A。" : "它的背面标签还没读，有没有维生素 A、是哪种形式、有多少，现在都不知道。";
        out.push({ id: `${about}-vitamin-a-${s.id}`, about, supplementIds: [s.id], source: S.nccihVitamins, status: "source-read", text: `NCCIH 写的是：怀孕期间摄入过量的视黄醇形式的维生素 A，会增加出生缺陷的风险。${names([s])}：${known}带着瓶子问医生或药师。` });
      }
    }
    for (const s of supplements.filter((x) => hasKey(x, "theanine"))) {
      used.add(s.id);
      out.push({ id: `${about}-theanine-${s.id}`, about, supplementIds: [s.id], source: S.mpTheanine, status: "source-read", text: `MedlinePlus 写的是：怀孕和哺乳期用茶氨酸，可靠的资料不够，稳妥起见先不用。${names([s])}要不要用，请先问医生或药师。` });
    }
    const rest = supplements.filter((s) => !used.has(s.id));
    if (rest.length > 0) {
      out.push({ id: `${about}-all`, about, supplementIds: rest.map((s) => s.id), source: S.nccihWisely, status: "source-read", text: `NCCIH 写的是：很多补充剂没有在怀孕或哺乳的人身上测试过。把${names(rest)}带去问医生。` });
    }
  }

  if (context.menstruation?.significantChange) {
    const iron = supplements.filter((s) => mayContain(s, "iron"));
    if (iron.length > 0) {
      const known = iron.some((s) => hasKey(s, "iron")) ? "标签上有铁" : "有没有铁还不知道，背面标签没读";
      out.push({ id: "bleeding-iron", about: "menstruation", supplementIds: iron.map((s) => s.id), source: S.mpIron, status: "source-read", text: `MedlinePlus 提到，月经量多的人更容易缺铁。${names(iron)}${known}。出血量明显变了这件事，和要不要查铁，都请告诉医生，由医生来判断。` });
    }
  }

  if (context.newMedication) {
    const questionIds = supplements.flatMap((s) => s.questions.map((q) => q.id));
    out.push({ id: "new-medication", about: "newMedication", supplementIds: all, source: S.nccihWisely, status: "source-read", questionIds, text: `NCCIH 写的是：补充剂可能和药物互相影响。把在吃的${names(supplements)}告诉开药的医生或药师，请他们看看有没有要留意的。` });
  }

  if (context.newConcern) {
    out.push({ id: "new-concern", about: "newConcern", supplementIds: all, source: S.nccihWisely, status: "source-read", text: `和这几样有没有关系，这里判断不了。把在吃的${names(supplements)}也一起告诉医生，请医生来看。` });
  }
  return out;
}

/**
 * After the context changes, which supplements deserve another look? The ones with a question that came,
 * went, or is about something else now (another medicine, another concern). A note, a date or the day it
 * was written changes no question, so it asks for no look.
 * Returns ids only. The caller marks them for review; nothing is rescheduled.
 */
export function needsReview(before: PersonalContext, after: PersonalContext, supplements: Supplement[], today?: string): string[] {
  const asked = (c: PersonalContext) => new Map(followUps(c, supplements, today).map((f) => {
    const about = f.about === "newMedication" || f.about === "newConcern" ? c[f.about]?.text.trim() ?? "" : "";
    return [`${f.id} ${about}`, f.supplementIds] as const;
  }));
  const was = asked(before);
  const is = asked(after);
  const ids = new Set([...was, ...is].filter(([key]) => !(was.has(key) && is.has(key))).flatMap(([, list]) => list));
  return supplements.map((s) => s.id).filter((id) => ids.has(id));
}

// ---------------------------------------------------------------------------
// The review
// ---------------------------------------------------------------------------

export type ReviewInput = {
  /** The supplements in the routine now, with the amount taken each time and whether the person confirmed it. */
  items: Item[];
  profiles: Supplement[];
  plans: SupplementPlan[];
  answers: Answers;
  context?: PersonalContext;
  today: string;
  /** The day as the person arranged it, with the times they chose. Without it the day is what the label rules alone would make. */
  day?: Moment[];
  /** What the person calls each one, by id. Needed for a typed supplement, which has no profile. */
  names?: Record<string, string>;
};

export type MissingRow = { supplementIds: string[]; text: string };

export type DuplicateRow = { key: string; nameZh: string; supplementIds: string[]; text: string; basis: ReviewBasis };

export type NotCounted = { supplementId: string; daily: number | null; why: "amount-not-read" | "not-confirmed"; text: string };

export type IntakeRow = {
  key: string;
  nameZh: string;
  unit: AmountUnit;
  /** Sum of confirmed amounts only. null when nothing was confirmed. */
  confirmedTotal: number | null;
  countedFrom: string[];
  notCounted: NotCounted[];
  /** complete: every product that contains it was counted. */
  complete: boolean;
  /**
   * A comparison of numbers. "above-limit" / "at-limit": the amounts that were read, checked or not, exceed or equal a
   * published value. "over-reference": only a level that is not a limit was reached. "not-above-limit": complete, confirmed, and every value counts supplements only. "not-compared": everything else.
   */
  compare: "above-limit" | "at-limit" | "over-reference" | "not-above-limit" | "not-compared";
  text: string;
  basis: ReviewBasis;
};

export type LimitRow = {
  key: string;
  nameZh: string;
  /** null: not in our table. Nothing was compared. */
  limit: UpperLimit | null;
  verified: boolean;
  source: LiteracySource | null;
  text: string;
  basis: ReviewBasis;
};

export type RoutineFacts = {
  products: number;
  timesPerDay: number;
  unitsPerDay: number;
  repeatedIngredients: { key: string; nameZh: string; supplementIds: string[] }[];
  /** Facts only. Whether that is a lot is not something this app says. */
  text: string;
  /** `text` without its first sentence, for a screen that counts typed and paused ones apart. */
  rest: string;
  basis: ReviewBasis;
};

export type RoutineReview = {
  today: string;
  /** Stated first. */
  missing: MissingRow[];
  facts: RoutineFacts;
  duplicates: DuplicateRow[];
  intake: IntakeRow[];
  limits: LimitRow[];
  interactions: { checked: boolean; note: string; questions: AppliedQuestion[]; basis: ReviewBasis };
  circumstances: FollowUp[];
  reviews: Pick<PlanSummary, "reviews" | "ends" | "prompts">;
  closing: string;
};

const statusBasis = (s: FactStatus): ReviewBasis => (s === "confirmed" ? "confirmed-by-you" : s === "sample" ? "sample" : "not-checked-yet");

export function reviewRoutine(input: ReviewInput): RoutineReview {
  const { items, answers, today } = input;
  const profiles = input.profiles.filter((p) => items.some((i) => i.id === p.id));
  const plans = input.plans.filter((p) => items.some((i) => i.id === p.supplementId));
  const profileOf = (id: string) => profiles.find((p) => p.id === id);
  const nameOf = (id: string) => profileOf(id)?.nameZh ?? input.names?.[id] ?? "这一样";
  const quote = (ids: string[]) => ids.map((id) => `「${nameOf(id)}」`).join("、");
  // Rows that only say "this label was not read" are covered by `missing` below.
  const totals = ingredientTotals(items, profiles).filter((t) => t.compare !== "not-read");

  // A daily amount counts only when the ingredient amount itself (and the serving size) was confirmed
  // against the bottle. The tick on the card is about the number of capsules, so it does not count here.
  const isConfirmed = (partStatus: FactStatus) => partStatus === "confirmed";

  const intake: IntakeRow[] = totals.map((t) => {
    const u = UNIT_ZH[t.unit];
    const counted = t.parts.filter((p) => p.daily !== null && isConfirmed(p.status));
    const notCounted: NotCounted[] = t.parts.filter((p) => !counted.includes(p)).map((p) =>
      p.daily === null
        ? { supplementId: p.id, daily: null, why: "amount-not-read", text: `「${nameOf(p.id)}」里的${t.nameZh}含量还没读到，没有算进去。` }
        : { supplementId: p.id, daily: p.daily, why: "not-confirmed", text: `「${nameOf(p.id)}」读到的是每天 ${show(p.daily)} ${u}，还没对着瓶子核对，没有算进去。` },
    );
    const confirmedTotal = counted.length > 0 ? counted.reduce((sum, p) => sum + (p.daily ?? 0), 0) : null;
    const complete = notCounted.length === 0;
    let compare: IntakeRow["compare"] = "not-compared";
    let text: string;
    if (t.compare === "above-limit" || t.compare === "at-limit" || t.compare === "above-assessed-range" || t.compare === "over-reference" || (t.attention && t.key === "folate")) {
      // Raised from every amount that was read. The sentence itself says what is unverified.
      compare = t.compare === "at-limit" ? "at-limit" : t.compare === "over-reference" ? "over-reference" : t.compare === "cannot-compare" ? "not-compared" : "above-limit";
      text = t.text;
    } else if (confirmedTotal === null) {
      text = `${t.nameZh}：还没有核对过的数量，所以这里不加总，也没有对照。`;
    } else if (!complete) {
      text = `核对过的${t.nameZh}是每天 ${show(confirmedTotal)} ${u}，还有 ${notCounted.length} 样没算进去，所以总数不完整，没有对照。`;
    } else if (t.compare === "not-above-limit") {
      compare = "not-above-limit";
      text = t.text;
    } else {
      // cannot-conclude, no value on file, or nothing established: the row's own sentence says which.
      text = t.text;
    }
    return { key: t.key, nameZh: t.nameZh, unit: t.unit, confirmedTotal, countedFrom: counted.map((p) => p.id), notCounted, complete, compare, text, basis: "computed" };
  });

  const limits: LimitRow[] = totals.map((t) => {
    const l = t.limit;
    let text: string;
    if (!l) text = `我们的表里没有${t.nameZh}的参考数字，所以没有对照过。没查到不等于没问题。`;
    else if (l.values.length === 0) text = `公开资料没有给${t.nameZh}定上限。这不等于吃多少都可以。`;
    else text = `${t.nameZh}：${l.values.map((v) => describeValue(v, l.unit)).join("；")}。${l.verified ? `${l.checkedOn ?? ""} 读过原文。` : "这些数字的原文还没读全，先不拿来对照。"}${POPULATION_NOTE}不是给你定的量。`;
    return { key: t.key, nameZh: t.nameZh, limit: l, verified: l?.verified ?? false, source: l ? { name: l.source, url: l.readUrl ?? l.url } : null, text, basis: "published-reference" };
  });

  const duplicates: DuplicateRow[] = totals.filter((t) => t.shared).map((t) => {
    const ids = t.parts.map((p) => p.id);
    return { key: t.key, nameZh: t.nameZh, supplementIds: ids, text: `${quote(ids)}里都有${t.nameZh}。`, basis: statusBasis(t.status) };
  });

  const check = applicableQuestions(profiles, answers);
  const circumstances = input.context ? followUps(input.context, profiles, today) : [];
  const summary = summarizePlans(plans, today, items.filter((i) => !i.confirmed).map((i) => i.id), Object.fromEntries(items.map((i) => [i.id, nameOf(i.id)])));

  const day = input.day ?? buildDay(items, answers);
  const products = new Set(day.flatMap((m) => m.entries.map((e) => e.id))).size;
  const rest = [
    duplicates.length > 0 ? `出现不止一次的成分：${duplicates.map((d) => `${d.nameZh}（${quote(d.supplementIds)}）`).join("；")}。` : "按已经读到的成分，没有看到重复出现的；没读到的成分不在其中。",
    "这是多是少，这里不下判断。想知道的话，把这张清单带去问医生或药师。",
  ].join("");
  const facts: RoutineFacts = {
    products,
    timesPerDay: day.length,
    unitsPerDay: pillsPerDay(day),
    repeatedIngredients: duplicates.map((d) => ({ key: d.key, nameZh: d.nameZh, supplementIds: d.supplementIds })),
    text: `现在一共 ${products} 样，一天分 ${day.length} 次，合起来 ${pillsPerDay(day)} 粒（片）。${rest}`,
    rest,
    basis: "computed",
  };

  // What is missing, stated first and plainly.
  const missing: MissingRow[] = [];
  const add = (supplementIds: string[], text: string) => missing.push({ supplementIds, text });
  for (const item of items) {
    const p = profileOf(item.id);
    if (!p) {
      add([item.id], `「${nameOf(item.id)}」没有任何资料，这份回顾里没有它。`);
      continue;
    }
    if (p.uncertain && !item.confirmed) add([p.id], `还不确定这一瓶是不是「${p.nameZh}」。`);
    if (!item.confirmed) add([p.id], `「${p.nameZh}」的数量和吃法还没对着瓶子核对。`);
    if (p.ingredients.some((i) => i.perServing.value !== null && i.perServing.status !== "confirmed")) add([p.id], `「${p.nameZh}」读到的成分含量还没对着瓶子核对，所以没有算进核对过的总数。`);
    if (!p.backLabelRead) add([p.id], `「${p.nameZh}」的背面标签还没读，完整的成分和瓶身上的提醒都不知道。`);
    if (p.questions.length === 0) add([p.id], `「${p.nameZh}」没有写下任何和药物有关的提醒。原因是还没有人查过，而不是查过了没发现。`);
    if (!plans.some((x) => x.supplementId === p.id)) add([p.id], `「${p.nameZh}」还没有写计划。`);
  }
  for (const t of totals) {
    if (t.unknownFrom.length > 0) add(t.unknownFrom, `${quote(t.unknownFrom)}里的${t.nameZh}含量还没读到。`);
    if (!t.limit) add(t.parts.map((p) => p.id), `${t.nameZh}没有可以对照的上限数字，所以没有对照过。`);
    else if (!t.limit.verified) add(t.parts.map((p) => p.id), `${t.nameZh}参考数字的原文还没读全，先没有拿来对照。`);
  }
  for (const text of unchecked(answers)) add([], `${text}。`);
  for (const q of check.questions.filter((x) => x.status !== "confirmed")) {
    add([q.supplementId], `「${nameOf(q.supplementId)}」那条用药提醒依据的事实还没核对（${q.source}）。`);
  }
  for (const m of summary.missing.filter((x) => x.what !== "amount-unverified")) add([m.supplementId], m.text);
  if (!input.context || CONTEXT_KEYS.every((k) => !input.context?.[k])) {
    add([], "近况（比如怀孕、手术、新开的药）没有填，所以没有对照这些情况。填不填都由你。");
  }
  add([], "食物、水和药里的营养素没有算进去，这里只看补充剂。所以对照只能发现“已经高过”，不能说明“没超过”。");
  add([], "参考数字是给一般成年人的；怀孕、哺乳、不满 19 岁、肾功能不好的情况没有对照。");

  return {
    today,
    missing,
    facts,
    duplicates,
    intake,
    limits,
    interactions: { checked: check.checked, note: check.note, questions: check.questions, basis: check.checked ? "entered-by-you" : "not-checked-yet" },
    circumstances,
    reviews: { reviews: summary.reviews, ends: summary.ends, prompts: summary.prompts },
    closing: REVIEW_CLOSING,
  };
}

/** Every user-facing string a review holds, for wording checks. */
export function reviewText(r: RoutineReview): string[] {
  return [
    ...Object.values(REVIEW_BASIS_LABEL),
    ...r.missing.map((m) => m.text),
    r.facts.text,
    ...r.duplicates.map((d) => d.text),
    ...r.intake.flatMap((i) => [i.text, ...i.notCounted.map((n) => n.text)]),
    ...r.limits.map((l) => l.text),
    r.interactions.note,
    ...r.interactions.questions.map((q) => q.text),
    ...r.circumstances.map((c) => c.text),
    ...r.reviews.reviews.map((x) => x.text),
    ...r.reviews.ends.map((x) => x.text),
    ...r.reviews.prompts.flatMap((x) => [x.text, x.basisNote]),
    r.closing,
  ];
}
