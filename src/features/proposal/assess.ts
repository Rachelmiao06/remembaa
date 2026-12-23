// Turns the app's own review (routineView, src/lib/planning-view.ts) into findings a person can scan.
// It groups, orders and words. It never decides: what is raised, compared or left open comes from the existing rules.
import { answers, included, routineItems } from "@/lib/day";
import type { ContextKey } from "@/lib/plan";
import { routineView, type CheckId, type CheckState, type RoutineView } from "@/lib/planning-view";
import type { FollowUp } from "@/lib/review";
import type { AppliedQuestion } from "@/lib/schedule";
import type { State } from "@/lib/store";
import { CONTEXT_NAME, listNames, spaced } from "./copy";

export type Level = "confirmed" | "concern" | "partial" | "missing" | "none" | "sample";
export type Src = { name: string; url: string; read: boolean };
export type Bar = {
  unit: string;
  known: { id: string; name: string; value: number; confirmed: boolean }[];
  unknown: string[];
  marks: { value: number; place: string; term: string; label: string; counts: string }[];
};
export type Finding = {
  id: string;
  level: Level;
  title: string;
  note: string;
  products: string[];
  /** Why it concerns this person: the answer it follows from. */
  because?: string;
  detail: string[];
  ask: string;
  bar?: Bar;
  sources: Src[];
};
/** Applies only if something is true that the app does not know: the medicine's name, or an answer left open. `open`: the app has a question for it. */
export type Conditional = Finding & { open: boolean };
export type Todo = { id: string; title: string; note: string; to?: "health" | "products"; products?: string[] };
export type CheckRow = { id: CheckId; level: Level; reason: string };
export type Assessment = {
  view: RoutineView;
  findings: Finding[];
  conditionals: Conditional[];
  todos: Todo[];
  /** What nobody can fill in inside the app today. */
  fixed: string[];
  checks: CheckRow[];
  sample: boolean;
};

const LEVEL: Record<CheckState, Level> = { ran: "confirmed", partial: "partial", "not-run": "none" };
const round = (n: number) => Math.round(n * 10) / 10;

type Q = { title: string; note: string; detail: string; ask: (n: string) => string; condition: string };
const QUESTION: Record<string, Q> = {
  thinner: {
    title: "服用抗凝药期间，部分补剂需先咨询",
    note: "服用前请咨询医生或药师。",
    detail: "复合维生素中的维生素 K、鱼油中的 Omega-3，与抗凝药（如华法林）的关系需由医生或药师确认。",
    ask: (n) => `我正在服用抗凝药，是否适合同时服用${n}？`,
    condition: "正在服用抗凝药（如华法林）",
  },
  "theanine-bp": {
    title: "茶氨酸可能使血压降低",
    note: "与降压药同时服用前，请咨询医生或药师。",
    detail: "MedlinePlus 指出，茶氨酸可能使血压降低。与降压药同时服用时，需由医生或药师确认。",
    ask: () => "我正在服用降压药，是否适合同时服用茶氨酸？",
    condition: "正在服用降压药",
  },
  "magnesium-meds": {
    title: "镁与部分药物可能需要错开时间",
    note: "例如部分抗生素、治疗骨质疏松的药物。",
    detail: "应用不知道你服用的具体药品，因此无法判断是否适用。请向药师出示药品和补剂瓶身。",
    ask: () => "我正在服用的药物，是否需要与镁错开时间？",
    condition: "正在服用部分抗生素或治疗骨质疏松的药物",
  },
  "magnesium-otc": {
    title: "部分胃药和泻药也含镁",
    note: "同时使用会增加镁的总摄入量。",
    detail: "MedlinePlus 指出，镁过量多由补充剂或含镁泻药服用过多引起。应用没有询问自购药品，因此未计入。",
    ask: () => "我使用的胃药或泻药是否含镁？与甘氨酸镁同时使用是否合适？",
    condition: "正在使用含镁的胃药或泻药",
  },
  "theanine-meds": {
    title: "茶氨酸与安眠、镇静类药物",
    note: "包括自行购买的助眠药。",
    detail: "如正在服用安眠或镇静类药物，服用茶氨酸前请先咨询医生或药师。",
    ask: () => "我正在服用安眠或镇静类药物，是否适合同时服用茶氨酸？",
    condition: "正在服用安眠或镇静类药物，包括自购助眠药",
  },
};
const groupOf = (q: AppliedQuestion) => (q.ask === "thinner" ? "thinner" : q.id);
const ORDER = ["thinner", "theanine-bp", "magnesium-meds", "magnesium-otc", "theanine-meds"];

/** A question from a rule this file has no words for yet: the rule's own text stands. Never dropped. */
const wordsFor = (key: string, q: AppliedQuestion): Q =>
  QUESTION[key] ?? { title: q.condition, note: "请咨询医生或药师。", detail: q.text, ask: () => q.text, condition: q.condition };

const srcOf = (q: AppliedQuestion): Src => ({ name: q.source, url: q.url, read: q.sourceRead });
const unique = (list: Src[]) => list.filter((x, i) => list.findIndex((y) => y.name === x.name) === i);

function fromQuestions(list: AppliedQuestion[]) {
  const groups = new Map<string, AppliedQuestion[]>();
  for (const q of list) groups.set(groupOf(q), [...(groups.get(groupOf(q)) ?? []), q]);
  const at = (k: string) => { const i = ORDER.indexOf(k); return i < 0 ? ORDER.length : i; };
  return [...groups].sort(([a], [b]) => at(a) - at(b));
}

function contextText(f: FollowUp, n: string): string {
  if (f.id === "surgery-omega") return `NCCIH 指出，部分补充剂可能增加出血风险或影响麻醉。请尽早告知手术医生正在服用${n}，手术前后如何安排由医生决定。`;
  if (f.id === "surgery-all") return `NCCIH 建议，手术前将正在服用的补充剂全部告知医生，包括${n}。`;
  if (f.id.includes("vitamin-a")) return `NCCIH 指出，孕期过量摄入视黄醇形式的维生素 A，会增加出生缺陷的风险。${n}的背面标签尚未读取，是否含有维生素 A、形式和含量均未知。`;
  if (f.id.includes("theanine")) return "MedlinePlus 指出，孕期和哺乳期使用茶氨酸的可靠资料不足，为稳妥起见先不使用。是否服用，请先咨询医生或药师。";
  if (f.id === "bleeding-iron") return `MedlinePlus 指出，经量较多的人更容易缺铁。${n}是否含铁尚不清楚。经量明显变化，以及是否需要检查铁，请由医生判断。`;
  if (f.id === "new-medication") return `NCCIH 指出，补充剂可能与药物相互影响。请将正在服用的${n}告知开药的医生或药师。`;
  if (f.id === "new-concern") return `应用无法判断不适是否与补剂有关。就诊时，请一并告知正在服用的${n}。`;
  if (f.id.endsWith("-all")) return `NCCIH 指出，许多补充剂没有在孕期或哺乳期人群中测试过。请向医生咨询${n}。`;
  return f.text;
}
const CONTEXT_TITLE: Record<ContextKey, string> = {
  upcomingSurgery: "手术前，请告知医生正在服用的补剂",
  pregnancy: "孕期服用补剂，请先咨询医生",
  planningPregnancy: "备孕期间服用补剂，请先咨询医生",
  breastfeeding: "哺乳期服用补剂，请先咨询医生",
  menstruation: "经量明显变化，请告知医生",
  newMedication: "新开的药物，需要与补剂一起确认",
  newConcern: "新出现的不适，请就诊时一并说明",
};

export function assess(s: State, today: string): Assessment | null {
  const view = routineView(s, today);
  if (!view) return null;
  const a = answers(s);
  const nameOf = (id: string) => s.items[id]?.name ?? id;
  const names = (ids: string[]) => listNames(ids.map(nameOf));

  // Totals that raise a question. The numbers and the comparison are the rule's own.
  const totals: Finding[] = view.askTotals.map((r) => {
    const limit = view.review.limits.find((l) => l.key === r.key)?.limit ?? null;
    const dup = view.review.duplicates.find((d) => d.key === r.key);
    const unit = r.unit === "mg" ? "毫克" : "微克";
    const unknown = r.notCounted.filter((n) => n.daily === null).map((n) => n.supplementId);
    const known = r.notCounted.filter((n) => n.daily !== null).map((n) => ({ id: n.supplementId, name: nameOf(n.supplementId), value: round(n.daily as number), confirmed: false }));
    if (r.confirmedTotal !== null) known.unshift({ id: r.countedFrom[0], name: names(r.countedFrom), value: round(r.confirmedTotal), confirmed: true });
    const sum = known.reduce((n, k) => n + k.value, 0);
    const marks = (limit?.values ?? []).map((v) => ({ value: v.value, place: v.place, term: v.term === "upper-limit" ? "参考上限" : "参考水平", label: `${v.place}${v.term === "upper-limit" ? "参考上限" : "参考水平"}`, counts: v.counts }));
    const over = marks.filter((m) => sum > m.value);
    const at = marks.filter((m) => sum === m.value);
    const products = [...new Set([...(dup?.supplementIds ?? []), ...known.map((k) => k.id), ...unknown])];
    return {
      id: `total-${r.key}`,
      level: "concern",
      title: over.length ? `${r.nameZh}的每日总量超过${over[0].label}` : at.length ? `${r.nameZh}的每日总量已达到${at[0].label}` : `${r.nameZh}的每日总量需要确认`,
      note: dup ? `${names(dup.supplementIds)}都含有${r.nameZh}。${unknown.length ? `${names(unknown)}的含量未知，实际总量只会更高。` : ""}` : `来自${names(products)}。`,
      products,
      detail: [
        "以上含量读取自瓶身照片或公开标签资料，尚未与瓶身核对。",
        ...(limit?.notCounted ? [`未计入${limit.notCounted}。`] : []),
        "参考数值适用于一般成年人，不是为你设定的用量。孕期、哺乳期、未满 19 岁或肾功能不佳，请另行咨询医生。",
      ],
      ask: `我同时服用${names(products)}，${r.nameZh}的总量是否合适？`,
      bar: marks.length ? { unit, known, unknown: unknown.map(nameOf), marks } : undefined,
      sources: limit ? [...new Map(limit.values.map((v) => [v.authority, { name: `${v.authority}（${v.edition}）`, url: v.readUrl ?? limit.url, read: v.verified }])).values()] : [],
    } satisfies Finding;
  });

  const raised = new Set(view.askTotals.map((r) => r.key));
  const repeats: Finding[] = view.review.duplicates.filter((d) => !raised.has(d.key)).map((d) => ({
    id: `repeat-${d.key}`,
    level: d.basis === "confirmed-by-you" ? "confirmed" : "concern",
    title: `${d.nameZh}在多种补剂中重复出现`,
    note: `${names(d.supplementIds)}都含有${d.nameZh}。`,
    products: d.supplementIds,
    detail: [view.review.intake.find((r) => r.key === d.key)?.text ?? "尚未对照总量。"],
    ask: `${names(d.supplementIds)}都含有${d.nameZh}，是否需要调整？`,
    sources: [],
  }));

  // "Takes a prescription medicine" does not say which one. A question about particular medicines stays a condition
  // to check, with the same text and source, instead of a finding about this person.
  const applies = view.questions.filter((q) => q.ask !== "meds" && (q.why === "answered-yes" || q.why === "unsure"));
  const others = view.questions.filter((q) => !applies.includes(q));
  const because: Record<AppliedQuestion["ask"], string> = { thinner: "抗凝药", bp: "降压药", meds: "处方药" };
  const direct: Finding[] = fromQuestions(applies).map(([key, list]) => {
    const w = wordsFor(key, list[0]);
    const products = [...new Set(list.map((q) => q.supplementId))];
    return {
      id: key, level: "concern", title: w.title, note: w.note, products,
      because: list[0].why === "unsure" ? `你不确定是否正在服用${because[list[0].ask]}` : `你填写了正在服用${because[list[0].ask]}`,
      detail: [w.detail], ask: w.ask(names(products)), sources: unique(list.map(srcOf)),
    };
  });

  const circumstances: Finding[] = [...new Set(view.circumstances.map((c) => c.about))].map((about) => {
    const list = view.circumstances.filter((c) => c.about === about);
    const products = [...new Set(list.flatMap((c) => c.supplementIds))];
    return {
      id: `context-${about}`, level: "concern", title: CONTEXT_TITLE[about], note: `涉及${names(products)}。`, products,
      because: `你填写了“${CONTEXT_NAME[about]}”`,
      detail: list.map((c) => contextText(c, names(c.supplementIds))),
      ask: about === "upcomingSurgery" ? `我即将手术，正在服用${names(products)}，手术前后应如何安排？` : `我目前的情况是${CONTEXT_NAME[about]}，正在服用${names(products)}，需要注意什么？`,
      sources: unique(list.map((c) => ({ name: c.source.name, url: c.source.url, read: c.status === "source-read" }))),
    };
  });

  const conditionals: Conditional[] = fromQuestions(others).map(([key, list]) => {
    const w = wordsFor(key, list[0]);
    const products = [...new Set(list.map((q) => q.supplementId))];
    return { id: key, level: "missing", title: w.condition, note: `涉及${names(products)}`, products, detail: [w.detail], ask: w.ask(names(products)), sources: unique(list.map(srcOf)), open: s[list[0].ask] === null };
  });

  // Most specific to the person first.
  const findings = [...circumstances, ...direct, ...totals, ...repeats];

  const items = routineItems(s).filter((x) => x.lifecycle !== "archived");
  const known = included(s).filter((x) => items.some((y) => y.id === x.id));
  const unread = known.filter((x) => !x.backLabelRead).map((x) => x.id);
  const bare = known.filter((x) => x.questions.length === 0).map((x) => x.id);
  const typed = view.typed.map((x) => x.id);
  const follow = a.meds === "yes" || a.meds === "unsure";
  const openMeds = follow ? [a.thinner === null ? "抗凝药" : "", a.bp === null ? "降压药" : ""].filter(Boolean) : [];
  const noContext = view.checks.find((c) => c.id === "context")?.state === "not-run";

  const todos: Todo[] = [];
  if (a.meds === null) todos.push({ id: "meds", title: "填写当前用药", note: "填写后，可列出需要咨询的药物相互影响。", to: "health" });
  if (openMeds.length) todos.push({ id: "follow", title: `补充是否服用${openMeds.join("、")}`, note: "未填写前，相关影响无法评估。", to: "health" });
  const unsure = known.filter((x) => x.uncertain && !s.items[x.id].verified).map((x) => x.id);
  if (unsure.length) todos.push({ id: "identity", title: spaced(`确认产品是否为${names(unsure)}`), note: "目前仅根据瓶身照片识别，尚不确定。", to: "products", products: unsure });
  const amounts = known.filter((x) => !s.items[x.id].verified && !unsure.includes(x.id)).map((x) => x.id);
  if (amounts.length) todos.push({ id: "amounts", title: `核对 ${amounts.length} 种补剂的用量`, note: "请对照瓶身确认每次用量和服用方式。", to: "products", products: amounts });
  if (noContext) todos.push({ id: "context", title: "填写健康状况（选填）", note: "如怀孕、手术安排。填写后，可列出需要咨询医生的问题。", to: "health" });

  const fixed: string[] = [];
  if (unread.length) fixed.push(`${unread.length} 种补剂的背面标签尚未读取，完整成分未知。应用暂不支持录入，请带瓶身咨询药师。`);
  if (bare.length) fixed.push(`${names(bare)}与药物的相互影响尚无人查证，这不代表没有影响。`);
  if (typed.length) fixed.push(`${names(typed)}由你自行添加，没有成分资料，未计入评估。`);

  const reason: Record<CheckId, string> = {
    duplicates: unread.length ? "仅对照了已读取的成分" : "已对照全部成分",
    amounts: "部分含量未知，且尚未与瓶身核对",
    medicines: a.meds === null ? "尚未填写用药情况" : openMeds.length ? `是否服用${openMeds.join("、")}尚未填写` : bare.length ? `${names(bare)}尚无相关资料` : a.meds === "no" ? "未询问自行购买的药品" : "已对照填写的用药情况",
    context: noContext ? "尚未填写健康状况" : "仅对照了已填写的情况",
  };

  return {
    view, findings, conditionals, todos, fixed, sample: s.photo === "sample",
    checks: view.checks.map((c) => ({ id: c.id, level: LEVEL[c.state], reason: reason[c.id] })),
  };
}
