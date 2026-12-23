// 我的补剂搭配: what routineView found, sorted for a person who has ten seconds. Pure, and no new rule:
// every finding, amount and source comes from review.ts, schedule.ts and safety.ts, and every comparison with a
// published number from src/evidence/compare.ts: one answer per authority, never one number for all of them.
// Three things never mix: findings (something about her health to ask), one request (what she can check on
// the bottles) and limits (what this app did not read or cannot do). Only the first is counted.
import { CONTEXT_KEYS, CONTEXT_LABEL, type ContextKey } from "./plan.ts";
import { answers, included, itemOf, type RoutineItem } from "./day.ts";
import { contextOf, routineView, type RoutineView } from "./planning-view.ts";
import type { FollowUp } from "./review.ts";
import { ASSESSED_INTAKES, type AppliedQuestion } from "./schedule.ts";
import { SAFETY_SOURCES } from "./safety.ts";
import { KIND_MEDICINE, guideFor, kindOfItem, kindOfQuestion, kindQuestions, questionsNamed } from "./kind-guide.ts";
import type { LiteracySource } from "./literacy.ts";
import type { State } from "./store.ts";
import { meaningOf, type Supplement } from "./supplements.ts";
import { worthAsking, type Comparison } from "../evidence/compare.ts";
import { notChecked } from "../evidence/interactions.ts";
import { compareGroup } from "../evidence/routine.ts";

export type Amount = { id: string; name: string; /** What was read, in words. */ text: string; read: boolean; confirmed: boolean };

export type Finding = {
  id: string;
  kind: "circumstance" | "medicine" | "amount";
  supplementIds: string[];
  /** What was found, why it matters, what to do. One short line each. */
  title: string;
  found: string;
  matters: string;
  next: string;
  /** Rests on a number nobody has checked against the bottle. Said next to the finding. */
  unverified: boolean;
  /** She told us something that makes this about her: the explanation starts open. */
  certain: boolean;
  /** The one thing she can do in the app about this finding. It does what `next` says first. */
  action: { kind: "medicines" } | { kind: "check"; id: string } | null;
  /** For an amount: the ingredient, and the bottles whose amount was never read. */
  ingredient: string | null;
  circumstances: FollowUp[];
  questions: AppliedQuestion[];
  amounts: Amount[];
  /** The published numbers side by side, when one of them was reached. */
  compared: string | null;
  /** Who has to ask separately, for an amount. */
  caution: string | null;
  /** The sentence behind `matters`, when it is not on one of the rows. */
  source: LiteracySource | null;
};

export type Combo = {
  view: RoutineView;
  findings: Finding[];
  /** Bottles whose identity or count she has not checked yet, the ones a finding needs first. null: nothing to ask of her. */
  request: { ids: string[] } | null;
  /** In the list, but nothing at all is known about them: they were not looked at. */
  unseen: string[];
  /** Asked nowhere as a gap: she may add it if she likes. */
  offerContext: boolean;
  /** What this app did not read or cannot tell, for the details. */
  limits: string[];
};

const UNIT = { mg: "毫克", mcg: "微克" } as const;
const show = (n: number) => String(Math.round(n * 10) / 10);

const PLACE: Record<string, string> = { NASEM: "美国", EFSA: "欧洲", FDA: "美国 FDA" };
const REF_UNIT: Record<string, string> = { mg: "毫克", mcg: "微克" };
type Row = NonNullable<Comparison["row"]>;
/** Says the age when one authority has several rows, because nobody asked for hers. */
const placeOf = (r: Row, all: Row[]) => `${PLACE[r.authority] ?? r.authority}${all.filter((x) => x.authority === r.authority && x.kind === r.kind).length > 1 ? `（${r.appliesWhen?.zh ?? (r.forms.covered === "all" ? r.population.labelZh : FORM_ZH[r.id] ?? r.population.labelZh)}）` : ""}`;
const FORM_ZH: Record<string, string> = { "efsa-nicotinic-acid": "烟酸", "efsa-nicotinamide": "烟酰胺" };
/** What the number is. Only a UL is ever called 上限. */
const TERM: Record<string, string> = { UL: "每日参考上限", "safe-level": "每日参考水平", "assessed-intake": "评估过的每日摄入量" };

/** The published numbers side by side, and what keeps the comparison open. */
function sideBySide(all: Comparison[], nameZh: string): string {
  const rows = all.flatMap((c) => (c.row && c.row.value !== null && c.kind !== "does-not-apply" ? [c.row] : []));
  const amount = (r: Row) => `${show(r.value!)} ${REF_UNIT[r.unit] ?? r.unit}`;
  if (rows.every((r) => r.kind === "assessed-intake")) {
    return `${rows.map((r) => placeOf(r, rows)).join("和")}只评估到每日 ${amount(rows[0])}。这不是上限，也没有评估心律方面的风险。`;
  }
  const same = rows.length > 1 && new Set(rows.map(amount)).size === 1;
  const list = same ? `${rows.map((r) => placeOf(r, rows)).join("和")}的参考值都是 ${amount(rows[0])}。`
    : `${rows.length > 1 ? "各机构的参考值不同：" : "参考值："}${rows.map((r) => `${placeOf(r, rows)} ${amount(r)}${r.kind === "safe-level" ? "（参考水平，不是上限）" : ""}`).join("，")}。`;
  const scopes = new Set(rows.map((r) => r.scope)).size > 1 ? "计算范围也不同，均不是个人用量建议。" : "这不是个人用量建议。";
  const form = all.some((c) => c.kind !== "does-not-apply" && c.open.includes("form")) ? `瓶中这种${nameZh}是否计算在内，部分机构没有写明。` : "";
  const basis = all.some((c) => c.open.includes("basis")) ? `标签上的数字是${nameZh}本身的重量，还是整个化合物的重量，也需要确认。` : "";
  return list + scopes + form + basis;
}

/** What too much of it does, in one line, only where a page that was read says so. */
const TOO_MUCH: Record<string, { text: string; source: LiteracySource }> = {
  magnesium: { text: "镁补充过量可能引起腹泻、恶心。肾功能不佳时，请先咨询医生。", source: { name: "NIH NCCIH《睡眠问题须知》，镁一节", url: "https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches" } },
};

/** Medicines a question is about, short enough for one line. */
const MEDICINE: Record<string, string> = {
  "multivitamin-thinner": "抗凝药", "omega-thinner": "抗凝药", "magnesium-meds": "某些抗生素", "magnesium-otc": "含镁的胃药和泻药", "theanine-bp": "降压药", "theanine-meds": "助眠药",
};

const CIRCUMSTANCE: Record<ContextKey, string> = {
  upcomingSurgery: "部分补剂可能增加出血风险，或影响麻醉。",
  pregnancy: "孕期部分成分不宜过量，部分成分资料不足。",
  planningPregnancy: "备孕和孕期，部分成分不宜过量，部分成分资料不足。",
  breastfeeding: "部分成分在哺乳期的资料不足。",
  menstruation: "月经量多时更容易缺铁，是否需要检查由医生判断。",
  newMedication: "补剂可能与药物相互影响。",
  newConcern: "是否与补剂有关，这里无法判断。",
};

/** She named this very medicine. "I take medicines" alone does not say which. */
export const named = (q: AppliedQuestion) => q.why === "answered-yes" && q.ask !== "meds";

const unique = <T>(list: T[]) => [...new Set(list)];

function circumstances(v: RoutineView): Finding[] {
  return unique(v.circumstances.map((c) => c.about)).map((about) => {
    const rows = v.circumstances.filter((c) => c.about === about);
    const ids = unique(rows.flatMap((c) => c.supplementIds));
    return {
      id: `context:${about}`, kind: "circumstance", supplementIds: ids, certain: true, unverified: false, action: null, ingredient: null,
      title: `你填写了“${CONTEXT_LABEL[about]}”，建议先告诉医生`,
      found: `涉及 ${ids.length} 种补剂。`, matters: CIRCUMSTANCE[about], next: "带上这几瓶补剂，咨询医生。",
      circumstances: rows, questions: [], amounts: [], compared: null, caution: null, source: null,
    };
  });
}

function medicines(s: State, v: RoutineView): Finding[] {
  if (v.questions.length === 0) return [];
  const told = v.questions.filter((q) => q.why === "answered-yes");
  const questions = [...v.questions.filter(named), ...v.questions.filter((q) => !named(q))];
  const ids = unique(questions.map((q) => q.supplementId));
  const kinds = unique(questions.flatMap((q) => MEDICINE[q.id] ?? KIND_MEDICINE[q.id] ?? []));
  const n = ids.length;
  return [{
    id: "medicines", kind: "medicine", supplementIds: ids, certain: told.length > 0, unverified: false,
    title: told.length > 0 ? `你正在用药，有 ${n} 种补剂需要留意` : s.meds === "no" ? `如果自行购药，有 ${n} 种补剂需要留意` : `如果正在用药，有 ${n} 种补剂需要留意`,
    found: kinds.length > 0 ? `涉及的药物包括${kinds.join("、")}。` : `这 ${n} 种补剂有用药提醒。`,
    matters: "部分补剂可能与药物相互影响。",
    next: `${s.meds ? "" : "先填写用药情况，再"}把药名和这几瓶补剂一起交给药师确认。`,
    action: s.meds ? null : { kind: "medicines" }, ingredient: null,
    circumstances: [], questions, amounts: [], compared: null, caution: null, source: SAFETY_SOURCES.nccihWisely,
  }];
}

function amounts(s: State, v: RoutineView, profiles: Supplement[]): Finding[] {
  const name = (id: string) => s.items[id].name;
  const raised = new Set(v.askTotals.map((r) => r.key));
  const shared = v.otherTotals.filter((r) => r.countedFrom.length + r.notCounted.length > 1);
  return [...v.askTotals, ...shared].map((r) => {
    const parts = profiles.filter((p) => r.countedFrom.includes(p.id) || r.notCounted.some((n) => n.supplementId === p.id));
    const rows = parts.map((p) => amountOf(s, p, r.key));
    const known = rows.filter((x) => x.read);
    const unread = rows.filter((x) => !x.read);
    const unverified = rows.some((x) => !x.confirmed);
    const all = compareGroup(r.key, parts.map((p) => itemOf(s, p)), profiles);
    const published = all.flatMap((c) => (c.row && c.kind !== "does-not-apply" ? [c.row] : []));
    /* The lowest published value the amounts reach. It is a reason to ask, never "her limit". */
    const met = worthAsking(all).flatMap((c) => (c.row && "relation" in c ? [{ row: c.row, above: c.relation === "above" }] : [])).sort((a, b) => a.row.value! - b.row.value!)[0];
    const several = parts.length > 1;
    const who = known.length === 1 ? `仅${known[0].name}一种` : "这几种合计";
    const reach = met
      ? `${unverified ? "按现有标签信息，" : ""}${who}就${unverified ? "可能" : "已"}${met.above ? "超过" : "达到"}${placeOf(met.row, published)}${met.row.kind === "assessed-intake" ? "" : "的"}${TERM[met.row.kind]}。`
      : raised.has(r.key) ? `按现有标签信息，每日摄入量${unverified ? "可能" : ""}需要留意。` : "合计摄入量尚无法计算。";
    const rest = unread.length > 0 && raised.has(r.key) ? `${unread.map((x) => x.name).join("、")}的${r.nameZh}含量尚未确认。` : "";
    /* What to open: the bottle the text names. One whose amount is missing stays until that amount is filled in, also when
       its number of capsules was checked. Otherwise one the number rests on, and never one she already checked. */
    const unchecked = (x: Amount) => !s.items[x.id].sure || !s.items[x.id].verified;
    const target = unread[0] ?? known.find(unchecked) ?? null;
    const bottles = parts.length === 2 ? "两瓶" : `${parts.length} 瓶`;
    const these = several ? `这${parts.length === 2 ? "" : " "}${bottles}补剂` : "这瓶补剂";
    const heart = r.key === "epa-dha";
    return {
      id: `amount:${r.key}`, kind: "amount", supplementIds: parts.map((p) => p.id), certain: false, unverified, ingredient: r.nameZh,
      action: target ? { kind: "check", id: target.id } : null,
      title: several ? `${bottles}补剂${unverified ? "可能" : ""}都含${r.nameZh}` : `${name(parts[0].id)}的每日摄入量${unverified ? "可能" : ""}需要留意`,
      found: reach + rest,
      matters: TOO_MUCH[r.key]?.text ?? (heart ? "如有心脏或心律问题，请先咨询医生。" : several ? "同一种成分来自多瓶补剂时，需要合并计算。" : "是否合适，因人而异。"),
      next: unread.length > 0 ? `查看${unread.map((x) => x.name).join("、")}背面标签上的${r.nameZh}含量，再带上${these}咨询药师。` : target ? `核对${target.name}的标签，再带上${these}咨询药师。` : `带上${these}咨询药师。`,
      circumstances: [], questions: [], amounts: rows,
      compared: met ? sideBySide(all, r.nameZh) : all.some((c) => c.open.includes("unit")) && known.length > 0 ? `瓶身上的${r.nameZh}可能按膳食叶酸当量（DFE）标注，与公开参考值的单位不同，因此未作比较。` : null,
      caution: raised.has(r.key) ? "参考值不适用于怀孕、哺乳、未满 19 岁或肾功能不佳的人，请另行咨询医生。" : null,
      source: TOO_MUCH[r.key]?.source ?? null,
    };
  });
}

/** One product's share of an ingredient, the way the label counts it. EPA and DHA are read together. */
function amountOf(s: State, p: Supplement, key: string): Amount & { daily: number } {
  const keys = ASSESSED_INTAKES.find((a) => a.key === key)?.keys ?? [key];
  const found = p.ingredients.filter((i) => keys.includes(i.key));
  const serving = p.facts.servingUnits.value;
  const taken = s.items[p.id].amount * p.perDay;
  const name = s.items[p.id].name;
  if (found.length === 0 || !serving || found.some((i) => i.perServing.value === null)) return { id: p.id, name, text: "含量尚未确认", read: false, confirmed: false, daily: 0 };
  const per = found.reduce((sum, i) => sum + (i.perServing.value ?? 0), 0);
  const daily = (per * taken) / serving;
  const u = meaningOf(p.id, found[0]).labelUnit === "mcg DFE" ? "微克（可能按膳食叶酸当量标注）" : UNIT[found[0].unit];
  const confirmed = s.items[p.id].verified && p.facts.servingUnits.status === "confirmed" && found.every((i) => i.perServing.status === "confirmed");
  return { id: p.id, name, daily, read: true, confirmed, text: `标签：每 ${serving} ${p.unit} ${show(per)} ${u}。${s.items[p.id].verified ? `按每日 ${taken} ${p.unit}计算，为 ${show(daily)} ${u}` : "每日用量尚未核对"}` };
}

const seen = (p: Supplement) => p.ingredients.length > 0 || p.questions.length > 0;

/** null when the list is empty, as in routineView. */
export function comboView(s: State, today: string): Combo | null {
  const base = routineView(s, today);
  if (!base) return null;
  /* A typed bottle was never looked up, but its kind may have been: those questions join, and say that they are general. */
  const guided = base.typed.filter((x) => guideFor(kindOfItem(s.items[x.id]) ?? ""));
  /* A mixture has no guide of its own; what is known about its ingredients and medicines is asked all the same. */
  const mixed = base.typed.filter((x) => !guided.includes(x) && questionsNamed(s.items[x.id]).length > 0);
  const general = kindQuestions([...guided, ...mixed].map((x) => ({ ...s.items[x.id], id: x.id })), answers(s)).questions
    .map((q) => ({ ...q, text: `${q.text}这是${kindOfQuestion(q.id)}的一般情况，这一瓶尚未核对。` }));
  const view: RoutineView = { ...base, questions: [...base.questions, ...general] };
  const list = included(s).filter((x) => s.profile.lifecycle[x.id] !== "archived");
  const byAmount = amounts(s, view, list);
  const raised = new Set(view.askTotals.map((r) => `amount:${r.key}`));
  const meds = medicines(s, view);
  const findings = [
    ...circumstances(view),
    ...meds.filter((f) => f.certain),
    ...byAmount.filter((f) => raised.has(f.id)),
    ...meds.filter((f) => !f.certain),
    ...byAmount.filter((f) => !raised.has(f.id)),
  ];
  const wanted = findings.flatMap((f) => (f.action?.kind === "check" ? [f.action.id] : []));
  const unticked = list.filter((x) => !s.items[x.id].sure || !s.items[x.id].verified).map((x) => x.id);
  const open = [...unticked.filter((id) => wanted.includes(id)), ...unticked.filter((id) => !wanted.includes(id))];
  const names = (ps: Supplement[]) => ps.map((p) => s.items[p.id].name).join("、");
  const typed: RoutineItem[] = view.typed.filter((x) => !guided.includes(x) && !mixed.includes(x));
  const unseen = [...list.filter((p) => !seen(p)).map((p) => s.items[p.id].name), ...[...mixed, ...typed].map((x) => x.name)];
  const noBack = list.filter((p) => !p.backLabelRead);
  const noQuestions = list.filter((p) => p.questions.length === 0);
  const keys = [...new Set(list.flatMap((p) => (p.ingredients.length > 0 ? p.ingredients.map((i) => i.key) : [p.id])))];
  const unreadRefs = view.review.limits.filter((l) => l.limit && !l.verified);
  const noValue = view.review.limits.filter((l) => !l.limit);
  const limits = [
    noBack.length > 0 ? `${names(noBack)}：背面标签尚未读取，成分和注意事项可能不完整。` : "",
    noQuestions.length > 0 ? `${names(noQuestions)}：尚未查证与药物的相互影响，不代表没有影响。` : "",
    keys.length > 1 && notChecked(keys).length > 0 ? "这些补剂之间是否互相影响：尚未核对，不代表没有影响。" : "",
    guided.length > 0 ? `${guided.map((x) => x.name).join("、")}：自行添加，只有这一类的一般情况，成分和用量尚未核对。` : "",
    mixed.length > 0 ? `${mixed.map((x) => x.name).join("、")}：自行添加的复方，只列出其中部分成分的用药提醒，其余尚未核对。` : "",
    typed.length > 0 ? `${typed.map((x) => x.name).join("、")}：自行添加，暂无成分和用药资料。` : "",
    noValue.length > 0 ? `${noValue.map((l) => l.nameZh).join("、")}：没有可用的参考上限，未作比较。` : "",
    unreadRefs.length > 0 ? `${unreadRefs.map((l) => l.nameZh).join("、")}：参考值的原文尚未完整核对，未用于比较。` : "",
    "仅计算补剂，不含食物、水和药物中的摄入量，因此不能据此判断“没有超过”。",
    "参考值针对一般成年人，未涵盖怀孕、哺乳、未满 19 岁或肾功能不佳的情况。",
    view.day.paused > 0 ? `已暂停提醒的 ${view.day.paused} 种补剂也包括在内。` : "",
  ].filter(Boolean);
  return { view, findings, request: open.length > 0 ? { ids: open } : null, unseen, offerContext: !CONTEXT_KEYS.some((k) => contextOf(s)[k]), limits };
}

/** What to read on this bottle's label besides the serving: ingredients a finding is waiting for. */
export function toLookUp(s: State, today: string, id: string): string[] {
  return (comboView(s, today)?.findings ?? []).filter((f) => f.ingredient && f.amounts.some((a) => a.id === id && !a.read)).map((f) => f.ingredient as string);
}
