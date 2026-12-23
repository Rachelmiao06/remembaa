// Safety education per supplement. Extends literacy.ts (same source and status types); it does not repeat it.
//
// Rules this file keeps (tested in safety.test.ts):
// - Eight fixed questions per supplement, each answered in one to three short sentences.
// - Every answer has a kind, a source, a status and the day it was checked.
//   "source-read": the page was opened and read on the day in checkedOn. "unverified": the page would not open,
//   only an abstract was read, or the fact depends on a label nobody read. An unverified answer says what is not known.
// - Interactions point to pharmacist questions (supplements.ts) and totals (schedule.ts) by id.
// - It describes what sources say about people in general. It never says what this person should do
//   with their supplement, never says anything is safe, and never turns "not found" into "fine".
import type { LiteracySource, LiteracyStatus } from "./literacy.ts";
import { REF, SUPPLEMENTS, type Ask, type Supplement } from "./supplements.ts";
import type { Tri } from "./schedule.ts";
import type { PersonalContext } from "./plan.ts";

export type SafetyQuestionId =
  | "harm"
  | "too-much"
  | "side-effects"
  | "long-term"
  | "who"
  | "interactions"
  | "reproductive"
  | "when-to-ask";

export const SAFETY_QUESTION_IDS: SafetyQuestionId[] = ["harm", "too-much", "side-effects", "long-term", "who", "interactions", "reproductive", "when-to-ask"];

export const SAFETY_QUESTION: Record<SafetyQuestionId, string> = {
  harm: "会不会有害",
  "too-much": "吃多了会怎样",
  "side-effects": "可能的副作用",
  "long-term": "长期吃，现在知道些什么",
  who: "谁要特别留意",
  interactions: "和别的补剂或药会不会互相影响",
  reproductive: "和月经、备孕、怀孕、哺乳有没有关系",
  "when-to-ask": "什么时候该问医生或药师",
};

export const SAFETY_SECTION_TITLE = "安全须知";

/** evidence: a public reference says it. label: the bottle says it. uncertain: not known, or nobody read it. */
export type SafetyKind = "evidence" | "label" | "uncertain";

export const SAFETY_KIND_LABEL: Record<SafetyKind, string> = {
  evidence: "公开资料写的",
  label: "瓶身写的",
  uncertain: "还不知道的",
};

export const SAFETY_CHECKED_ON = "2026-12-22";

export type SafetyAnswer = {
  id: SafetyQuestionId;
  question: string;
  text: string;
  kind: SafetyKind;
  source: LiteracySource;
  status: LiteracyStatus;
  checkedOn: string;
  /** Ids of pharmacist questions in supplements.ts that hold the actual warning. */
  questionIds?: string[];
  /** Ingredient keys whose totals are compared in schedule.ts (ingredientTotals). */
  overlapKeys?: string[];
};

export type SafetySheet = { supplementId: string; title: string; answers: SafetyAnswer[]; sources: LiteracySource[] };

// ---------------------------------------------------------------------------
// Sources. Every page in the first group was opened and read on 2026-12-22.
// ---------------------------------------------------------------------------

export const SAFETY_SOURCES = {
  nccihWisely: { name: "NIH NCCIH：明智地使用膳食补充剂", url: "https://www.nccih.nih.gov/health/using-dietary-supplements-wisely" },
  nccihVitamins: { name: "NIH NCCIH：维生素和矿物质", url: "https://www.nccih.nih.gov/health/vitamins-and-minerals" },
  nccihOmega3: { name: "NIH NCCIH：Omega-3 补充剂须知", url: "https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know" },
  mpVitamins: { name: "MedlinePlus 医学百科：维生素", url: "https://medlineplus.gov/ency/article/002399.htm" },
  mpMultiTooMuch: { name: "MedlinePlus 医学百科：复合维生素过量", url: "https://medlineplus.gov/ency/article/002596.htm" },
  mpIron: { name: "MedlinePlus 医学百科：饮食中的铁", url: "https://medlineplus.gov/ency/article/002422.htm" },
  mpMagnesium: { name: "MedlinePlus 医学百科：饮食中的镁", url: "https://medlineplus.gov/ency/article/002423.htm" },
  mpOmega3: { name: "MedlinePlus 医学百科：Omega-3 脂肪", url: "https://medlineplus.gov/ency/patientinstructions/000767.htm" },
  mpTheanine: { name: "MedlinePlus：茶氨酸", url: "https://medlineplus.gov/druginfo/natural/1053.html" },
  driUl: { name: "美国国家科学院：膳食参考摄入量上限表", url: "https://www.nationalacademies.org/cdn/materials/9fb9faeb-1faf-41d1-b2f7-381c9b8bdbef" },
  // Not read. Anything resting on these stays "unverified".
  backLabel: { name: "瓶身背面标签（还没读）", url: "docs/INTELLIGENCE.md" },
  odsMagnesium: { name: "NIH 镁说明（没能打开）", url: REF.magnesium },
  odsOmega3: { name: "NIH Omega-3 说明（没能打开）", url: REF.omega3 },
  silicon: { name: "关于硅的权威原文（没能打开）", url: "https://nap.nationalacademies.org/catalog/10026" },
  // Opened on 2026-12-23: results, tables and limits. The second is Abuknesha 2026, PMC13489779.
  afTrials: { name: "鱼油与房颤的两份试验汇总（Gencer 2021、Abuknesha 2026）", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9109217/" },
} as const satisfies Record<string, LiteracySource>;

const S = SAFETY_SOURCES;

type Draft = Omit<SafetyAnswer, "id" | "question" | "checkedOn"> & { checkedOn?: string };
type Extra = Pick<SafetyAnswer, "questionIds" | "overlapKeys"> & { checkedOn?: string };
/** For an answer read again after SAFETY_CHECKED_ON. */
const REREAD: Extra = { checkedOn: "2026-12-23" };

function read(kind: SafetyKind, source: LiteracySource, text: string, extra: Extra = {}): Draft {
  return { text, kind, source, status: "source-read", ...extra };
}
function unverified(source: LiteracySource, text: string, extra: Extra = {}): Draft {
  return { text, kind: "uncertain", source, status: "unverified", ...extra };
}

const ASK_NCCIH = "NCCIH 写的是：补充剂可能和药物互相影响，在某些健康状况下、或者要做手术时，也可能带来风险。";

const CONTENT: Record<string, Record<SafetyQuestionId, Draft>> = {
  multivitamin: {
    harm: read("evidence", S.nccihVitamins, "NCCIH 写的是：对健康的人来说，每天吃一份基础的复合维生素，不太可能带来健康风险；量很大、或者同时吃很多种补充剂，可能出现不良反应。这句话只说健康的人和基础的配方，这一瓶算不算基础的，背面标签还没读，不知道。", REREAD),
    "too-much": read("evidence", S.mpMultiTooMuch, "MedlinePlus 写的是：复合维生素里任何一种成分，量很大时都可能伤身体，其中最要紧的是铁和钙。这一瓶有没有铁、各样有多少，背面标签还没读，所以现在不知道。"),
    "side-effects": unverified(S.backLabel, "按标签吃时会有哪些不舒服，读过的来源没有具体列出来。这一瓶的背面标签还没读，瓶身自己的提醒也还不知道。"),
    "long-term": read("evidence", S.mpVitamins, "MedlinePlus 写的是：维生素 A、D、E、K 是脂溶性的，会存在身体里，长期大量吃可能积累起来带来不良影响。这一瓶里这几样各有多少，背面标签还没读。"),
    who: read("evidence", S.nccihVitamins, "NCCIH 提到：吸烟或吸过烟的人，要留意维生素 A 含量高的产品；含铁的补充剂要放在孩子拿不到的地方。这一瓶有没有这些成分，读了背面标签才能确认。"),
    interactions: unverified(S.backLabel, "这一瓶各样成分有多少，背面标签还没读，所以它和药物会不会互相影响，现在不知道。和维生素 K 有关的那一条在「带去问药师」里；和甘氨酸镁重叠的镁，在「成分对照」里。", { questionIds: ["multivitamin-thinner"], overlapKeys: ["magnesium"] }),
    reproductive: read("evidence", S.nccihVitamins, "NCCIH 写的是：怀孕期间摄入过量的视黄醇形式的维生素 A，会增加出生缺陷的风险。这一瓶有没有维生素 A、有多少，背面标签还没读，现在不知道。备孕、怀孕或哺乳时，带着瓶子问医生；月经方面，读过的来源没有具体说法。"),
    "when-to-ask": read("evidence", S.nccihWisely, `${ASK_NCCIH}开始吃新药、有手术安排、备孕或怀孕、或者有新的不舒服时，把这一瓶带去问医生或药师。`),
  },
  omega: {
    harm: read("evidence", S.nccihOmega3, "NCCIH 写的是：Omega-3 补充剂的副作用通常比较轻，指的是口气、烧心、恶心、腹泻这些，它没写是多大的量。心律方面另有一个要留意的信号，在「长期吃」那一条，和药物、手术有关的看下面几条。", REREAD),
    "too-much": read("uncertain", S.nccihOmega3, "吃得很多会怎样，读过的 NCCIH 页面没有写。EPA 加 DHA 没有公开的限量；每天吃进多少，列在「成分对照」里。", { overlapKeys: ["epa", "dha"] }),
    "side-effects": read("evidence", S.nccihOmega3, "NCCIH 列出的有：嘴里有味道、口气、汗味变重、头痛，还有烧心、恶心、腹泻这类肠胃不适。"),
    "long-term": read("evidence", S.afTrials, "几项做了好几年的大型试验合起来看，吃鱼油的人里房颤（一种心律不齐）略多一些：每天超过 1 克的更明显，不超过 1 克的也略多。2026 年一份更大的汇总里，明显变多的是心脏风险本来就高、每天吃 1.5 克以上的人，量小的还说不准。有心脏或心律方面的问题，带着瓶子问医生。", REREAD),
    who: read("evidence", S.mpOmega3, "MedlinePlus 写的是：有心脏病或甘油三酯高的人，可以问问医生鱼油补充剂合不合适。在吃抗凝药的人要留意的那一条，在「带去问药师」里。", { questionIds: ["omega-thinner"] }),
    interactions: unverified(S.odsOmega3, "和抗凝药有关的提醒在「带去问药师」里；它依据的 NIH 原文没能打开，所以还没核对。和别的补充剂之间，读过的来源没有具体说法，没写到不等于没有。", { questionIds: ["omega-thinner"] }),
    reproductive: read("evidence", S.nccihOmega3, "NCCIH 介绍了孕期和哺乳期补充 Omega-3 的研究：对孩子认知发育的好处证据有限，页面没有讲孕期该怎么吃。月经方面，读过的来源没有具体说法。怀孕、备孕或哺乳时，值得带着瓶子问医生。"),
    "when-to-ask": read("evidence", S.nccihWisely, "NCCIH 写的是：有些补充剂可能增加出血风险或影响麻醉，手术前尽早把在吃的都告诉医生。开始吃新药、有新的不舒服时，也把这一瓶带去问医生或药师。"),
  },
  biosil: {
    harm: read("evidence", S.driUl, "美国国家科学院的参考表写的是：硅没有被证明对人有不良影响，但也没有理由把它加进补充剂。它没给硅定上限，是因为数据不够，还提醒这种时候更要谨慎。这句话说的是硅；这一瓶到底有什么成分，读了背面标签才能确认。", REREAD),
    "too-much": read("uncertain", S.driUl, "参考表说，因为数据不够，没有给硅定上限，并提醒：没有上限的时候，超过推荐量更要谨慎。吃多了具体会怎样，我们没读到。"),
    "side-effects": unverified(S.backLabel, "可能的副作用，我们没有读到可靠的来源，这一瓶的背面标签也还没读。所以这里是不知道，不是没有。"),
    "long-term": unverified(S.silicon, "长期吃的研究，我们没能打开原文。现在不知道。"),
    who: unverified(S.backLabel, "谁要特别留意，读过的来源没有写，瓶身的提醒也还没读。带着瓶子问药师最直接。"),
    interactions: unverified(S.backLabel, "这一瓶还没有任何写下来的用药提醒。原因是没有人查过，而不是查过了没发现。", {}),
    reproductive: read("evidence", S.nccihWisely, "针对这一瓶，读过的来源没有具体说法。NCCIH 写的是：很多补充剂没有在怀孕或哺乳的人身上测试过。怀孕、备孕或哺乳时，值得带着瓶子问医生。"),
    "when-to-ask": read("evidence", S.nccihWisely, `${ASK_NCCIH}这一瓶知道得还少，开始吃新药、有手术安排、怀孕或备孕时，都值得带着瓶子问医生或药师。`),
  },
  magnesium: {
    harm: read("evidence", S.mpMagnesium, "MedlinePlus 写的是：镁摄入多带来的副作用并不常见，肾功能明显下降的人除外；身体一般会把多余的镁排掉。这说的是一般人，它没写是多大的量，吃得太多的情况看下一条。", REREAD),
    "too-much": read("evidence", S.mpMagnesium, "MedlinePlus 写的是：镁过多，多半出在补充剂或含镁的泻药吃得太多的时候。补充剂里的镁，美国和欧洲各有一个公开的数字，算法不一样；这一瓶加上别的来源的对照，在「成分对照」里。", { overlapKeys: ["magnesium"] }),
    "side-effects": unverified(S.odsMagnesium, "具体会有哪些不舒服，读过的 MedlinePlus 页面没有列；讲得更细的 NIH 镁说明没能打开。所以这里不完整。"),
    "long-term": unverified(S.odsMagnesium, "长期吃镁补充剂会怎样，读过的来源没有专门讲。现在不知道。"),
    who: read("evidence", S.mpMagnesium, "MedlinePlus 点名的是肾功能明显下降的人。有这种情况，或者不清楚自己的肾功能，值得跟医生提一句。"),
    interactions: unverified(S.odsMagnesium, "和药物吸收有关的提醒在「带去问药师」里；它依据的 NIH 原文没能打开，所以还没核对。和复合维生素重叠的镁，在「成分对照」里对照。", { questionIds: ["magnesium-meds", "magnesium-otc"], overlapKeys: ["magnesium"] }),
    reproductive: read("evidence", S.mpMagnesium, "MedlinePlus 列了孕期和哺乳期镁的参考摄入量，那是饮食的参考，不是这一瓶的吃法。孕期吃镁补充剂要留意什么、和月经有没有关系，读过的来源没有具体说法。怀孕、备孕或哺乳时，值得带着瓶子问医生。"),
    "when-to-ask": read("evidence", S.nccihWisely, `${ASK_NCCIH}开始吃新药、肠胃一直不舒服、或者有手术安排时，把这一瓶带去问医生或药师。`),
  },
  theanine: {
    harm: read("evidence", S.mpTheanine, "MedlinePlus 写的是：短期口服有人研究过，每天最多 900 毫克，8 周；可能有轻微的不适，比如头痛、犯困。更长时间会怎样，它说还不清楚。", REREAD),
    "too-much": read("uncertain", S.mpTheanine, "吃多了会怎样，MedlinePlus 的页面没有写。它提到的每天最多 900 毫克、8 周，是研究做过的范围，不是给谁的用量。"),
    "side-effects": read("evidence", S.mpTheanine, "MedlinePlus 列出的是轻微的不适，比如头痛、犯困。"),
    "long-term": read("uncertain", S.mpTheanine, "MedlinePlus 写的是：研究最长做了 8 周，更长时间吃会怎样，还不清楚。这是“不知道”，不是“没问题”，也不是一个期限。"),
    who: read("evidence", S.mpTheanine, "MedlinePlus 提到：怀孕和哺乳期的可靠资料不够，稳妥起见先不用；孩子身上只有短期研究。在吃降压药或镇静类药的人要留意的，在「带去问药师」里。", { questionIds: ["theanine-bp", "theanine-meds"] }),
    interactions: read("evidence", S.mpTheanine, "和降压药、镇静类药有关的两条在「带去问药师」里。MedlinePlus 还提到：和别的可能降血压的补充剂一起，血压可能降得更多；和食物没有已知的互相影响。", { questionIds: ["theanine-bp", "theanine-meds"] }),
    reproductive: read("evidence", S.mpTheanine, "MedlinePlus 写的是：怀孕和哺乳期用茶氨酸，可靠的资料不够，稳妥起见先不用。和月经的关系，页面没有提。怀孕、备孕或哺乳时，要不要用，请先问医生。"),
    "when-to-ask": read("evidence", S.nccihWisely, `${ASK_NCCIH}开始吃降压药或助眠的药、白天总犯困、或者有手术安排时，把这一瓶带去问医生或药师。`),
  },
};

export const SAFETY_IDS: string[] = Object.keys(CONTENT);

/** The eight answers for one supplement, in the fixed order. null when nothing was written: that means nobody looked. */
export function safetyFor(id: string): SafetySheet | null {
  const entry = CONTENT[id];
  if (!entry) return null;
  const answers = SAFETY_QUESTION_IDS.map((q) => ({ id: q, question: SAFETY_QUESTION[q], checkedOn: SAFETY_CHECKED_ON, ...entry[q] } as SafetyAnswer));
  const seen = new Set<string>();
  const sources = answers.map((a) => a.source).filter((s) => !seen.has(s.url + s.name) && Boolean(seen.add(s.url + s.name)));
  return { supplementId: id, title: SAFETY_SECTION_TITLE, answers, sources };
}

/** Shown where safetyFor returns null. */
export const SAFETY_NOT_WRITTEN = "这一样的安全须知还没有人整理。没写，是还没查，不是没有要留意的。可以带着瓶子问药师。";

// ---------------------------------------------------------------------------
// What matters right now, for Today
// ---------------------------------------------------------------------------

export type Precaution = {
  supplementId: string;
  text: string;
  source: LiteracySource;
  status: LiteracyStatus;
  /** What made it relevant. */
  because: "surgery" | "pregnancy" | "breastfeeding" | "new-medication" | "medicine-answer";
  /** Set when the line is an existing pharmacist question, reused as it is. */
  questionId?: string;
};

export type MedicineAnswers = { meds: Tri | null; thinner: Tri | null; bp: Tri | null };

/**
 * The short lines that matter today for one supplement, most pressing first. Usually none. Never truncated.
 * It only reminds the person to tell or ask a clinician. It never changes the day.
 * `today` lets a surgery date that has gone by drop out.
 */
export function immediatePrecautions(id: string, context: PersonalContext, answers: MedicineAnswers, today?: string, profiles: Supplement[] = SUPPLEMENTS): Precaution[] {
  const profile = profiles.find((p) => p.id === id);
  if (!profile) return [];
  const name = profile.nameZh;
  const has = (key: string) => profile.ingredients.some((i) => i.key === key);
  const out: Precaution[] = [];

  const surgery = context.upcomingSurgery;
  if (surgery && !(surgery.date && today && surgery.date < today)) {
    out.push({ supplementId: id, because: "surgery", source: S.nccihWisely, status: "source-read", text: `有手术安排的话，记得告诉医生你在吃${name}。` });
  }
  if (context.pregnancy || context.planningPregnancy) {
    if (id === "multivitamin" || has("vitamin-a")) {
      out.push({ supplementId: id, because: "pregnancy", source: S.nccihVitamins, status: "source-read", text: `怀孕或备孕时，先弄清这一瓶里有没有维生素 A、有多少。带着瓶子问医生。` });
    } else if (has("theanine")) {
      out.push({ supplementId: id, because: "pregnancy", source: S.mpTheanine, status: "source-read", text: `MedlinePlus 写的是：孕期用${name}的可靠资料不够，稳妥起见先不用。要不要用，请先问医生。` });
    } else {
      out.push({ supplementId: id, because: "pregnancy", source: S.nccihWisely, status: "source-read", text: `怀孕或备孕时，记得把${name}也告诉医生。` });
    }
  } else if (context.breastfeeding) {
    if (has("theanine")) {
      out.push({ supplementId: id, because: "breastfeeding", source: S.mpTheanine, status: "source-read", text: `MedlinePlus 写的是：哺乳期用${name}的可靠资料不够，稳妥起见先不用。要不要用，请先问医生。` });
    } else {
      out.push({ supplementId: id, because: "breastfeeding", source: S.nccihWisely, status: "source-read", text: `哺乳期用${name}的资料不多，记得问问医生。` });
    }
  }
  // The same rule as applicableQuestions: "yes", "unsure" and a blank follow-up are all shown. A blank
  // medicine question means nothing was checked, so every question shows. "No" answers prescribed
  // medicines only, so a question that can concern a self-bought medicine stays.
  {
    const answer: Record<Ask, Tri | null> = { meds: answers.meds, thinner: answers.thinner, bp: answers.bp };
    for (const q of profile.questions) {
      const own = answer[q.ask];
      const shown = own === "yes" || own === "unsure" || (own === null && answers.meds !== "no") || (answers.meds === "no" && q.ask === "meds" && q.otc === true);
      if (!shown) continue;
      out.push({ supplementId: id, because: "medicine-answer", questionId: q.id, source: { name: q.source, url: q.url }, status: q.status === "confirmed" && q.sourceRead ? "source-read" : "unverified", text: q.text });
    }
  }
  if (context.newMedication) {
    out.push({ supplementId: id, because: "new-medication", source: S.nccihWisely, status: "source-read", text: `开始吃新的药了，记得把${name}告诉开药的医生或药师。` });
  }
  // Never cut short: a line dropped here could be the one about a medicine the person takes.
  return out;
}

/** Every user-facing string in this file that does not depend on input. For wording checks. */
export function allSafetyText(): string[] {
  const out: string[] = [SAFETY_SECTION_TITLE, SAFETY_NOT_WRITTEN, ...Object.values(SAFETY_QUESTION), ...Object.values(SAFETY_KIND_LABEL)];
  for (const id of SAFETY_IDS) for (const a of safetyFor(id)?.answers ?? []) out.push(a.text, a.source.name);
  return out;
}
