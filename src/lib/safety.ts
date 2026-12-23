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
  interactions: "会不会与其他补剂或药物互相影响",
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
  odsMagnesium: { name: "NIH 镁说明（没能打开）", url: "https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/" },
  silicon: { name: "关于硅的权威原文（没能打开）", url: "https://nap.nationalacademies.org/catalog/10026" },
  // Read as a transcription of the maker's label, never matched to the bottle in hand.
  dsldOmega: { name: "美国 NIH 标签库 321716 号，Nordic Naturals Ultimate Omega", url: REF.omegaLabel },
  // Opened on 2026-12-23. The part each answer rests on was read.
  nccihSleepCha: { name: "NIH NCCIH：睡眠问题须知，镁一节", url: "https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches" },
  mpCipro: { name: "MedlinePlus：环丙沙星", url: REF.cipro },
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

const ASK_NCCIH = "补剂可能与药物互相影响，在某些健康状况下，或准备手术时，也可能带来风险。";

const CONTENT: Record<string, Record<SafetyQuestionId, Draft>> = {
  multivitamin: {
    harm: read("evidence", S.nccihVitamins, "健康的人每天服用一份基础配方的复合维生素，不太可能带来健康风险。大剂量，或同时服用多种补剂，可能出现不良反应。这一瓶是否属于基础配方，背面标签尚未读到，目前不知道。", REREAD),
    "too-much": read("evidence", S.mpMultiTooMuch, "复合维生素中的任何一种成分，大量服用都可能有害，其中铁和钙的影响最大。这一瓶是否含铁、各成分有多少，背面标签尚未读到，目前不知道。"),
    "side-effects": unverified(S.backLabel, "按标签服用时可能有哪些不适，没有找到具体说明。背面标签尚未读到，瓶身上的提醒目前也不知道。"),
    "long-term": read("evidence", S.mpVitamins, "维生素 A、D、E、K 是脂溶性的，会储存在体内，长期大量服用可能积累并带来不良影响。这一瓶各含多少，背面标签尚未读到。"),
    who: read("evidence", S.nccihVitamins, "吸烟或吸过烟的人，需要留意维生素 A 含量高的产品。含铁的补剂要放在孩子拿不到的地方。这一瓶是否含有这些成分，需要查看背面标签。"),
    interactions: unverified(S.backLabel, "各成分有多少，背面标签尚未读到，所以它与药物会不会互相影响，目前不知道。与维生素 K 有关的提醒在「带去问药师」里，与甘氨酸镁重复的镁在「成分对照」里。", { questionIds: ["multivitamin-thinner"], overlapKeys: ["magnesium"] }),
    reproductive: read("evidence", S.nccihVitamins, "怀孕期间摄入过量的视黄醇形式的维生素 A，会增加出生缺陷的风险。这一瓶是否含维生素 A、含多少，背面标签尚未读到，目前不知道。备孕、怀孕或哺乳时，请携带瓶身咨询医生。月经方面，没有找到具体说明。"),
    "when-to-ask": read("evidence", S.nccihWisely, `${ASK_NCCIH}开始服用新药、准备手术、备孕或怀孕，或出现新的不适时，请携带瓶身咨询医生或药师。`),
  },
  omega: {
    harm: read("evidence", S.nccihOmega3, "Omega-3 补剂的副作用通常较轻，例如口气、烧心、恶心和腹泻，但没有写明是多大的量。心律方面另有需要留意的发现，见「长期吃」。与药物、手术有关的内容见下面几条。", REREAD),
    "too-much": read("uncertain", S.nccihOmega3, "大量服用会怎样，目前不清楚。EPA 与 DHA 合计没有公开的限量，这不代表多少都可以。对照见「成分对照」。", { overlapKeys: ["epa", "dha"] }),
    "side-effects": read("evidence", S.nccihOmega3, "可能有口中有异味、口气、汗味变重、头痛，以及烧心、恶心、腹泻等肠胃不适。"),
    "long-term": read("evidence", S.afTrials, "几项持续数年的大型试验合并后，服用鱼油的人发生房颤（一种心律不齐）的略多：每天超过 1 克的更明显，不超过 1 克的也略多。2026 年一份更大的汇总中，明显增多的是心脏风险较高、每天服用 1.5 克以上的人，较低用量仍不确定。如有心脏或心律问题，请携带瓶身咨询医生。", REREAD),
    who: read("evidence", S.mpOmega3, "有心脏病或甘油三酯偏高的人，可以询问医生鱼油补剂是否合适。服用抗凝药需要留意的内容，在「带去问药师」里。", { questionIds: ["omega-thinner"] }),
    interactions: unverified(S.dsldOmega, "与抗凝药有关的提醒在「带去问药师」里，来自同名产品的标签，尚未与你这一瓶核对。与其他补剂之间，没有找到具体说明，没写到不等于没有。", { questionIds: ["omega-thinner"] }),
    reproductive: read("evidence", S.nccihOmega3, "孕期和哺乳期补充 Omega-3，对孩子认知发育的好处，证据有限。孕期如何服用，没有找到说明。月经方面，没有找到具体说明。怀孕、备孕或哺乳时，请携带瓶身咨询医生。"),
    "when-to-ask": read("evidence", S.nccihWisely, "有些补剂可能增加出血风险或影响麻醉，手术前请尽早告知医生正在服用的所有补剂。开始服用新药，或出现新的不适时，也请携带瓶身咨询医生或药师。"),
  },
  biosil: {
    harm: read("evidence", S.driUl, "硅没有被证明对人有不良影响，但也没有充分的理由在补剂中添加硅。没有公开的上限，是因为数据不足，这时更要谨慎。这说的是硅，这一瓶具体有什么成分，需要查看背面标签。", REREAD),
    "too-much": read("uncertain", S.driUl, "因为数据不足，硅没有公开的上限，没有上限时更要谨慎。服用过多具体会怎样，目前不知道。"),
    "side-effects": unverified(S.backLabel, "可能的副作用，没有找到可靠的依据，背面标签也尚未读到。这里是不知道，不是没有。"),
    "long-term": unverified(S.silicon, "一项骨骼试验持续了一年，更长时间的研究没有找到。长期服用会怎样，目前不知道。"),
    who: unverified(S.backLabel, "哪些人需要特别留意，没有找到说明，瓶身上的提醒也尚未读到。可以携带瓶身询问药师。"),
    interactions: unverified(S.backLabel, "这一瓶和药物的关系尚未核对，所以没有列出提醒。这不代表没有影响。", {}),
    reproductive: read("evidence", S.nccihWisely, "针对这一瓶，没有找到具体说明。许多补剂没有在怀孕或哺乳的人中研究过。怀孕、备孕或哺乳时，请携带瓶身咨询医生。"),
    "when-to-ask": read("evidence", S.nccihWisely, `${ASK_NCCIH}关于这一瓶，知道的还很少。开始服用新药、准备手术、怀孕或备孕时，请携带瓶身咨询医生或药师。`),
  },
  magnesium: {
    harm: read("evidence", S.mpMagnesium, "镁摄入较多时，副作用并不常见，肾功能明显下降的人除外。身体通常会排出多余的镁。这说的是一般人，没有写明是多大的量，过量的情况见下一条。", REREAD),
    "too-much": read("evidence", S.mpMagnesium, "镁过量多见于补剂或含镁的泻药服用过多。补剂中的镁，美国和欧洲各有一个公开的参考上限，计算范围不同。对照见「成分对照」。", { overlapKeys: ["magnesium"] }),
    "side-effects": read("evidence", S.nccihSleepCha, "补剂或药物中的镁过多时，可能引起腹泻、恶心和腹部绞痛，摄入量非常大时可能有严重后果。这里可能不完整。", REREAD),
    "long-term": unverified(S.odsMagnesium, "长期服用镁补剂会怎样，没有找到专门的说明。目前不知道。"),
    who: read("evidence", S.mpMagnesium, "肾功能明显下降的人需要特别留意。如有这种情况，或不清楚自己的肾功能，请告诉医生。"),
    interactions: read("evidence", S.mpCipro, "环丙沙星与含氢氧化镁的抗酸药需要错开服用。甘氨酸镁是否同样需要错开，没有找到说明，请询问药师。具体提醒在「带去问药师」里，与复合维生素重复的镁在「成分对照」里。", { questionIds: ["magnesium-meds", "magnesium-otc"], overlapKeys: ["magnesium"] }),
    reproductive: read("evidence", S.mpMagnesium, "孕期和哺乳期的镁有公开的参考摄入量，那是饮食的参考值，不是这一瓶的用量。孕期服用镁补剂需要留意什么、与月经有没有关系，没有找到具体说明。怀孕、备孕或哺乳时，请携带瓶身咨询医生。"),
    "when-to-ask": read("evidence", S.nccihWisely, `${ASK_NCCIH}开始服用新药、肠胃持续不适，或准备手术时，请携带瓶身咨询医生或药师。`),
  },
  theanine: {
    harm: read("evidence", S.mpTheanine, "短期口服的研究，最多为每天 900 毫克、持续 8 周，可能有头痛、困倦等轻微不适。更长时间会怎样，还不清楚。", REREAD),
    "too-much": read("uncertain", S.mpTheanine, "服用过多会怎样，目前不清楚。每天 900 毫克、8 周是研究用过的范围，不是给个人的用量。"),
    "side-effects": read("evidence", S.mpTheanine, "可能有头痛、困倦等轻微不适。"),
    "long-term": read("uncertain", S.mpTheanine, "研究最长持续 8 周，更长时间服用会怎样，还不清楚。这是“不知道”，不是“没问题”，也不是一个期限。"),
    who: read("evidence", S.mpTheanine, "怀孕和哺乳期的可靠的研究不足，应避免使用。儿童只有短期研究。服用降压药或镇静药需要留意的内容，在「带去问药师」里。", { questionIds: ["theanine-bp", "theanine-meds"] }),
    interactions: read("evidence", S.mpTheanine, "与降压药、镇静药有关的两条在「带去问药师」里。与其他可能降血压的补剂一起服用，血压可能降得更多。它与食物没有已知的相互影响。", { questionIds: ["theanine-bp", "theanine-meds"] }),
    reproductive: read("evidence", S.mpTheanine, "怀孕和哺乳期使用茶氨酸的可靠的研究不足，应避免使用。与月经的关系，没有找到说明。怀孕、备孕或哺乳时，请先咨询医生。"),
    "when-to-ask": read("evidence", S.nccihWisely, `${ASK_NCCIH}开始服用降压药或助眠药、白天经常困倦，或准备手术时，请携带瓶身咨询医生或药师。`),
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
export const SAFETY_NOT_WRITTEN = "这一样的安全须知尚未整理。没有写，是因为还没查，不是没有需要留意的。可以带着瓶子问药师。";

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
      out.push({ supplementId: id, because: "pregnancy", source: S.mpTheanine, status: "source-read", text: `孕期用${name}的可靠的研究不足，应避免使用。请先咨询医生。` });
    } else {
      out.push({ supplementId: id, because: "pregnancy", source: S.nccihWisely, status: "source-read", text: `怀孕或备孕时，记得把${name}也告诉医生。` });
    }
  } else if (context.breastfeeding) {
    if (has("theanine")) {
      out.push({ supplementId: id, because: "breastfeeding", source: S.mpTheanine, status: "source-read", text: `哺乳期用${name}的可靠的研究不足，应避免使用。请先咨询医生。` });
    } else {
      out.push({ supplementId: id, because: "breastfeeding", source: S.nccihWisely, status: "source-read", text: `哺乳期用${name}的研究不多，请咨询医生。` });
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
