// 我的补剂搭配: what routineView found, sorted for a person who has ten seconds. Pure, and no new rule:
// every finding, amount and source comes from review.ts, schedule.ts and safety.ts.
// Three things never mix: findings (something about her health to ask), one request (what she can check on
// the bottles) and limits (what this app did not read or cannot do). Only the first is counted.
import { CONTEXT_KEYS, CONTEXT_LABEL, type ContextKey } from "./plan.ts";
import { included, type RoutineItem } from "./day.ts";
import { contextOf, routineView, type RoutineView } from "./planning-view.ts";
import type { FollowUp } from "./review.ts";
import { ASSESSED_INTAKES, type AppliedQuestion } from "./schedule.ts";
import { SAFETY_SOURCES } from "./safety.ts";
import type { LiteracySource } from "./literacy.ts";
import type { State } from "./store.ts";
import type { Supplement } from "./supplements.ts";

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
  /** Where she can add what would settle it. */
  action: "medicines" | null;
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
  /** Bottles whose identity or count she has not checked yet. The first is the one worth starting with. null: nothing to ask of her. */
  request: { ids: string[]; first: string } | null;
  /** In the list, but nothing at all is known about them: they were not looked at. */
  unseen: string[];
  /** Asked nowhere as a gap: she may add it if she likes. */
  offerContext: boolean;
  /** What this app did not read or cannot tell, for the details. */
  limits: string[];
};

const COUNT = ["零", "一", "两", "三", "四", "五", "六", "七", "八", "九", "十"];
export const zhCount = (n: number) => COUNT[n] ?? String(n);
const UNIT = { mg: "毫克", mcg: "微克" } as const;
const show = (n: number) => String(Math.round(n * 10) / 10);

/** What too much of it does, in one line, only where a page that was read says so. */
const TOO_MUCH: Record<string, { text: string; source: LiteracySource }> = {
  magnesium: { text: "补剂里的镁多了，可能拉肚子、恶心。肾不太好的话，先问医生。", source: { name: "NIH NCCIH《睡眠问题须知》，镁一节", url: "https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches" } },
};

/** Medicines a question is about, short enough for one line. */
const MEDICINE: Record<string, string> = {
  "multivitamin-thinner": "抗凝药", "omega-thinner": "抗凝药", "magnesium-meds": "某些抗生素", "magnesium-otc": "含镁的胃药和泻药", "theanine-bp": "降压药", "theanine-meds": "助眠药",
};

const CIRCUMSTANCE: Record<ContextKey, string> = {
  upcomingSurgery: "有些补剂可能增加出血风险，或者影响麻醉。",
  pregnancy: "孕期有的成分不能过量，有的资料还不够。",
  planningPregnancy: "怀孕前后，有的成分不能过量，有的资料还不够。",
  breastfeeding: "哺乳期能不能用，有的资料还不够。",
  menstruation: "月经量多的人更容易缺铁。要不要查，由医生判断。",
  newMedication: "补剂可能和药互相影响。",
  newConcern: "和这几样有没有关系，这里判断不了。",
};

/** She named this very medicine. "I take medicines" alone does not say which. */
export const named = (q: AppliedQuestion) => q.why === "answered-yes" && q.ask !== "meds";

const unique = <T>(list: T[]) => [...new Set(list)];

function circumstances(v: RoutineView): Finding[] {
  return unique(v.circumstances.map((c) => c.about)).map((about) => {
    const rows = v.circumstances.filter((c) => c.about === about);
    const ids = unique(rows.flatMap((c) => c.supplementIds));
    return {
      id: `context:${about}`, kind: "circumstance", supplementIds: ids, certain: true, unverified: false, action: null,
      title: `你写了“${CONTEXT_LABEL[about]}”，先跟医生说一声`,
      found: `${zhCount(ids.length)}样要一起告诉医生。`, matters: CIRCUMSTANCE[about], next: "带上这几瓶，问医生。",
      circumstances: rows, questions: [], amounts: [], compared: null, caution: null, source: null,
    };
  });
}

function medicines(s: State, v: RoutineView): Finding[] {
  if (v.questions.length === 0) return [];
  const told = v.questions.filter((q) => q.why === "answered-yes");
  const questions = [...v.questions.filter(named), ...v.questions.filter((q) => !named(q))];
  const ids = unique(questions.map((q) => q.supplementId));
  const kinds = unique(questions.flatMap((q) => MEDICINE[q.id] ?? []));
  const n = zhCount(ids.length);
  return [{
    id: "medicines", kind: "medicine", supplementIds: ids, certain: told.length > 0, unverified: false,
    title: told.length > 0 ? `你在吃药，这${n}样先问药师` : s.meds === "no" ? `自己买的药，也别漏了这${n}样` : `要是也在吃药，这${n}样先问药师`,
    found: kinds.length > 0 ? `要留意的有：${kinds.join("、")}。` : `${n}样有和药一起吃的提醒。`,
    matters: "补剂和有些药会互相影响。",
    next: "把药名和这几瓶一起给药师看。",
    action: s.meds === "no" ? null : "medicines",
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
    const total = known.reduce((sum, x) => sum + x.daily, 0);
    const limit = v.review.limits.find((l) => l.key === r.key)?.limit;
    /* The lowest published value the amounts reach. It is a reason to ask, never "her limit". */
    const met = [...(limit?.values ?? [])].filter((x) => total >= x.value - 1e-6).sort((a, b) => a.value - b.value)[0];
    const several = parts.length > 1;
    const who = known.length === 1 ? `光${known[0].name}一样` : "这几样加起来";
    const reach = met
      ? `${who}，就${unverified ? "可能" : ""}${total > met.value + 1e-6 ? "高过" : "到了"}${met.place}给的${met.term === "upper-limit" ? "每日参考上限" : "参考水平"}。`
      : raised.has(r.key) ? `照读到的数，每天的量值得问一问。` : "加起来有多少，现在还不知道。";
    const rest = unread.length > 0 && raised.has(r.key) ? `${unread.map((x) => x.name).join("、")}里还有多少，不知道。` : "";
    const heart = r.key === "epa-dha";
    return {
      id: `amount:${r.key}`, kind: "amount", supplementIds: parts.map((p) => p.id), certain: false, unverified, action: null,
      title: several ? `${r.nameZh}，${zhCount(parts.length)}样里都有` : `${name(parts[0].id)}，每天的量问一问`,
      found: reach + rest,
      matters: TOO_MUCH[r.key]?.text ?? (heart ? "有心脏或心律方面的问题，先问医生。" : several ? "同一种成分，几瓶要加在一起看。" : "量大了合不合适，要看各人的情况。"),
      next: unread.length > 0 ? `看看${unread.map((x) => x.name).join("、")}背面写的${r.nameZh}有多少，带上${several ? `这${zhCount(parts.length)}瓶` : "瓶子"}问药师。` : `带上${several ? `这${zhCount(parts.length)}瓶` : "瓶子"}问药师。`,
      circumstances: [], questions: [], amounts: rows,
      compared: met && limit ? `各家给的数字不一样：${limit.values.map((x) => `${x.place} ${show(x.value)} ${UNIT[limit.unit]}`).join("，")}。算法也不同，都不是给你定的量。` : null,
      caution: raised.has(r.key) ? "怀孕、哺乳、不满 19 岁，或者肾功能不好，参考数字不适用，要另外问医生。" : null,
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
  if (found.length === 0 || !serving || found.some((i) => i.perServing.value === null)) return { id: p.id, name, text: "含量还没读到", read: false, confirmed: false, daily: 0 };
  const per = found.reduce((sum, i) => sum + (i.perServing.value ?? 0), 0);
  const daily = (per * taken) / serving;
  const u = UNIT[found[0].unit];
  const confirmed = s.items[p.id].verified && p.facts.servingUnits.status === "confirmed" && found.every((i) => i.perServing.status === "confirmed");
  return { id: p.id, name, daily, read: true, confirmed, text: `每 ${serving} ${p.unit}写着 ${show(per)} ${u}。按一天 ${taken} ${p.unit}算，是 ${show(daily)} ${u}` };
}

const seen = (p: Supplement) => p.ingredients.length > 0 || p.questions.length > 0;

/** null when the list is empty, as in routineView. */
export function comboView(s: State, today: string): Combo | null {
  const view = routineView(s, today);
  if (!view) return null;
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
  const open = list.filter((x) => !s.items[x.id].sure || !s.items[x.id].verified).map((x) => x.id);
  /* Start with a bottle whose number a finding rests on. */
  const first = byAmount.flatMap((f) => f.amounts.filter((a) => a.read).map((a) => a.id)).find((id) => open.includes(id)) ?? open[0];
  const names = (ps: Supplement[]) => ps.map((p) => s.items[p.id].name).join("、");
  const typed: RoutineItem[] = view.typed;
  const unseen = [...list.filter((p) => !seen(p)).map((p) => s.items[p.id].name), ...typed.map((x) => x.name)];
  const noBack = list.filter((p) => !p.backLabelRead);
  const noQuestions = list.filter((p) => p.questions.length === 0);
  const unreadRefs = view.review.limits.filter((l) => l.limit && !l.verified);
  const noValue = view.review.limits.filter((l) => !l.limit);
  const limits = [
    noBack.length > 0 ? `${names(noBack)}：背面的成分表和提醒，我们还没读到，所以成分不全。` : "",
    noQuestions.length > 0 ? `${names(noQuestions)}：和药物的关系还没有人查过。这不是“查过了，没发现”。` : "",
    typed.length > 0 ? `${typed.map((x) => x.name).join("、")}：是你自己加的，成分和用药提醒都没有资料。` : "",
    noValue.length > 0 ? `${noValue.map((l) => l.nameZh).join("、")}：没有可以对照的上限数字，所以没有对照。` : "",
    unreadRefs.length > 0 ? `${unreadRefs.map((l) => l.nameZh).join("、")}：参考数字的原文还没读全，没有拿来对照。` : "",
    "只算了补剂。食物、水和药里的没有算进去，所以只能看出“可能多了”，不能说明“没超过”。",
    "参考数字是给一般成年人的。怀孕、哺乳、不满 19 岁、肾功能不好的情况没有对照。",
    view.day.paused > 0 ? `提醒停着的 ${view.day.paused} 样，也一起看了。` : "",
  ].filter(Boolean);
  return { view, findings, request: open.length > 0 ? { ids: open, first } : null, unseen, offerContext: !CONTEXT_KEYS.some((k) => contextOf(s)[k]), limits };
}
