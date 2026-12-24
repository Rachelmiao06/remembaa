// Sample data: the five bottles in docs/reference/mom-supplements.webp.
// Front-label facts were read from that photo. Directions and food rules come from
// store listings. No back label was read and nobody checked anything against the
// bottle, so every fact starts as "unverified" and unread amounts stay null.
// One exception in where a number comes from: the fish oil's EPA and DHA were read on the
// NIH DSLD transcription of the maker's label. They are still "unverified".
// The app organizes what the label says. It never sets a dose and never says "safe".

export type Food = "with" | "empty" | "any";
export type MomentId = "morning" | "afternoon" | "evening" | "bedtime";
export type Ask = "thinner" | "bp" | "meds";

export type Flag = {
  ask: Ask;
  text: string;
  source: string;
  url: string;
  /** True when the question can concern a medicine bought without a prescription. "No prescription medicines" does not answer it. */
  otc?: boolean;
};

/** sample: demo placeholder. unverified: read somewhere, not checked against the bottle. confirmed: the person checked it. */
export type FactStatus = "sample" | "unverified" | "confirmed";

export type SourceKind =
  | "back-label"
  | "front-label"
  | "store-listing"
  | "public-reference"
  | "user-confirmed"
  | "not-read";

export type Provenance = { kind: SourceKind; note?: string; url?: string };

/** One fact with where it came from. value null means "not known yet", never "none". */
export type Fact<T> = { value: T | null; status: FactStatus; source: Provenance };

export type AmountUnit = "mg" | "mcg";

/**
 * An ingredient as the label states it: an amount PER SERVING, where a serving is
 * `facts.servingUnits` capsules, not one capsule. perServing.value is null until read.
 */
export type Ingredient = {
  key: string;
  nameZh: string;
  unit: AmountUnit;
  perServing: Fact<number>;
  /** Form id from data/evidence/ingredients.json, when the label names one. Missing: not known. */
  form?: string;
  /** For minerals: whether the amount is the element's own weight or the whole compound's. Missing: nobody checked. */
  basis?: "elemental" | "compound";
  /** Set when the label may count in another unit than `unit`. Such a number is shown, never compared. */
  labelUnit?: "mcg DFE";
};

export type LabelWarning = { text: string; status: FactStatus; source: Provenance };

/** A question to take to a pharmacist. Extends Flag, so it works wherever a Flag does. */
export type PharmacistQuestion = Flag & {
  id: string;
  /** The situation that makes the question relevant, in the person's words. */
  condition: string;
  /** Status of the product fact the question rests on (for example "contains vitamin K"). */
  status: FactStatus;
  /** True only when the page behind `url` was opened and the passage the question rests on was read. False: the caution is conventional, its source is unread. */
  sourceRead: boolean;
};

/** Shown next to a question whose source page nobody managed to read. */
export const SOURCE_NOT_READ = "来源原文还没读到";

export type HistoryEventType = "started" | "confirmed" | "replaced-bottle" | "changed-time" | "changed-amount" | "paused";

export type HistoryEvent = {
  type: HistoryEventType;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  note?: string;
};

export type SupplementFacts = {
  /** Capsules or tablets taken each time. */
  amount: Fact<number>;
  perDay: Fact<1 | 2>;
  food: Fact<Food>;
  /** How many capsules the label calls one serving. Ingredient amounts refer to this. */
  servingUnits: Fact<number>;
  /** Capsules in a full bottle. */
  count: Fact<number>;
  claim: Fact<string>;
};

export type Supplement = {
  id: string;
  nameZh: string;
  nameEn: string;
  image: string;
  unit: "粒" | "片";
  amount: number;
  perDay: 1 | 2;
  food: Food;
  prefer: MomentId;
  /** Where the direction came from. */
  basis: string;
  /** What the label itself claims, translated. */
  claim: string;
  count: number;
  uncertain?: boolean;
  /** Hand-written overlap note (iteration-1 screens). New screens use ingredientTotals in schedule.ts. */
  overlap?: string;
  flags: Flag[];
  sources: { label: string; url: string }[];

  /** The same facts as the flat fields above, each with its source and status. */
  facts: SupplementFacts;
  /** Why `prefer` was chosen. Always a convenience, never a label rule. */
  preferReason: string;
  ingredients: Ingredient[];
  /** Warnings printed on the label. Empty with backLabelRead false means "not read", not "none". */
  warnings: LabelWarning[];
  /** Same objects as `flags`, with the condition and status. */
  questions: PharmacistQuestion[];
  backLabelRead: boolean;
  /** Per-person events (started, confirmed, replaced bottle, changed time). Empty in sample data. */
  history: HistoryEvent[];
};

export const STATUS_LABEL: Record<FactStatus, string> = {
  sample: "示例",
  unverified: "还没核对",
  confirmed: "已核对",
};

export const SOURCE_LABEL: Record<SourceKind, string> = {
  "back-label": "瓶身背面照片",
  "front-label": "瓶身正面照片",
  "store-listing": "商品页面",
  "public-reference": "公开资料",
  "user-confirmed": "你对着瓶子确认过",
  "not-read": "还没读到",
};

export const HISTORY_LABEL: Record<HistoryEventType, string> = {
  started: "开始吃",
  confirmed: "对着瓶子核对过",
  "replaced-bottle": "换了新的一瓶",
  "changed-time": "改了时间",
  "changed-amount": "按瓶身改了数量",
  paused: "先停一停",
};

// Published references. The NIH ODS fact sheets refused every request, so no question rests on them.
export const REF = {
  cipro: "https://medlineplus.gov/druginfo/meds/a688016.html",
  omegaLabel: "https://api.ods.od.nih.gov/dsld/v9/label/321716",
  vitaminK: "https://medlineplus.gov/ency/article/002407.htm",
  theanine: "https://medlineplus.gov/druginfo/natural/1053.html",
  magnesiumDiet: "https://medlineplus.gov/ency/article/002423.htm",
} as const;

/** Pages behind pharmacist questions that were opened, and the passage each question rests on read (2026-12-22 and 23). */
export const READ_QUESTION_URLS: string[] = [REF.theanine, REF.magnesiumDiet, REF.vitaminK, REF.cipro, REF.omegaLabel];

const FRONT: Provenance = { kind: "front-label", note: "docs/reference/mom-supplements.webp" };
const LISTING: Provenance = { kind: "store-listing" };
const NOT_READ: Provenance = { kind: "not-read", note: "背面标签还没拍" };
// The maker's label as transcribed by NIH: DSLD label 321716 (Ultimate Omega 1280 mg Lemon, 60 soft gels, 2024),
// see docs/research/08-dsld-validation.md. Not 288752, which is the 120-softgel label. Label versions differ, so
// everything DSLD-derived stays "unverified" until someone matches it to the bottle in hand.
const DSLD_OMEGA: Provenance = { kind: "public-reference", note: "NIH DSLD 标签 321716，还没对过瓶身", url: "https://api.ods.od.nih.gov/dsld/v9/label/321716" };

function read<T>(value: T, source: Provenance): Fact<T> & { value: T } {
  return { value, status: "unverified", source };
}
function unknown<T>(): Fact<T> {
  return { value: null, status: "unverified", source: NOT_READ };
}

type Draft = Omit<Supplement, "amount" | "perDay" | "food" | "count" | "claim" | "flags" | "sources" | "history" | "warnings" | "backLabelRead"> & {
  facts: { [K in keyof SupplementFacts]: SupplementFacts[K] & { value: NonNullable<SupplementFacts[K]["value"]> } };
};

/** Derives the flat fields from the facts, so the two can never disagree. */
function define(d: Draft): Supplement {
  const seen = new Set<string>();
  const sources = d.questions
    .filter((q) => !seen.has(q.url) && Boolean(seen.add(q.url)))
    .map((q) => ({ label: q.source, url: q.url }));
  return {
    ...d,
    amount: d.facts.amount.value,
    perDay: d.facts.perDay.value,
    food: d.facts.food.value,
    count: d.facts.count.value,
    claim: d.facts.claim.value,
    flags: d.questions,
    sources,
    warnings: [],
    backLabelRead: false,
    history: [],
  };
}

export const SUPPLEMENTS: Supplement[] = [
  define({
    id: "multivitamin",
    nameZh: "复合维生素",
    nameEn: "New Chapter Every Woman's One Daily 40+",
    image: "/assets/supplements/multivitamin.jpg",
    unit: "片",
    prefer: "morning",
    preferReason: "什么时候吃都可以。放在早上，是为了和其他补剂一起，少记一次。",
    basis: "瓶身正面写有用量；商品页面写什么时候吃都可以",
    facts: {
      amount: read(1, FRONT),
      perDay: read(1, FRONT),
      food: read("any", LISTING),
      servingUnits: read(1, FRONT),
      count: read(96, FRONT),
      claim: read("瓶身写的是：女性复合维生素，支持免疫、能量和健康老去。", FRONT),
    },
    overlap: "它可能也含少量镁（具体多少要看背面）。与甘氨酸镁合计的数字，可以带着两个瓶子问药师。",
    ingredients: [
      { key: "magnesium", nameZh: "镁", unit: "mg", perServing: unknown() },
      { key: "vitamin-k", nameZh: "维生素 K", unit: "mcg", perServing: unknown() },
      { key: "folate", nameZh: "叶酸（甲基叶酸）", unit: "mcg", form: "methylfolate", labelUnit: "mcg DFE", perServing: unknown() },
      { key: "vitamin-b12", nameZh: "维生素 B12", unit: "mcg", perServing: unknown() },
    ],
    questions: [
      {
        id: "multivitamin-thinner",
        ask: "thinner",
        condition: "在吃抗凝药（比如华法林）",
        text: "可能含维生素 K，含量待核对。在吃抗凝药（比如华法林）的话，先问医生或药师。",
        source: "MedlinePlus 医学百科：维生素 K",
        url: REF.vitaminK,
        status: "unverified",
        sourceRead: true,
      },
    ],
  }),
  define({
    id: "omega",
    nameZh: "鱼油",
    nameEn: "Nordic Naturals Ultimate Omega",
    image: "/assets/supplements/omega.jpg",
    unit: "粒",
    prefer: "morning",
    preferReason: "商品页面写随餐吃。早饭或晚饭都可以，早饭是为了和其他补剂一起。",
    basis: "瓶身正面写：每 2 粒含 1280 毫克 Omega-3；商品页面写随餐",
    facts: {
      amount: read(2, FRONT),
      perDay: read(1, LISTING),
      food: read("with", LISTING),
      servingUnits: read(2, FRONT),
      count: read(60, FRONT),
      claim: read("瓶身写的是：支持心脏、大脑和免疫健康。", FRONT),
    },
    ingredients: [
      { key: "omega3", nameZh: "Omega-3", unit: "mg", perServing: read(1280, FRONT) },
      { key: "epa", nameZh: "EPA", unit: "mg", perServing: read(650, DSLD_OMEGA) },
      { key: "dha", nameZh: "DHA", unit: "mg", perServing: read(450, DSLD_OMEGA) },
    ],
    questions: [
      {
        id: "omega-thinner",
        ask: "thinner",
        condition: "在吃抗凝药（比如华法林）",
        text: "同名产品的公开标签提醒，服用血液稀释药前先咨询医生。在吃抗凝药（比如华法林）的话，先问医生或药师。",
        source: "美国 NIH 标签库 321716 号，同名产品的公开标签",
        url: REF.omegaLabel,
        status: "unverified",
        sourceRead: true,
      },
    ],
  }),
  define({
    id: "biosil",
    nameZh: "BioSil 胶原",
    nameEn: "BioSil Advanced Collagen Generator",
    image: "/assets/supplements/biosil.jpg",
    unit: "粒",
    prefer: "morning",
    preferReason: "商品页面写分两次吃，所以早晚各一次。",
    basis: "商品页面写分两次吃，随不随餐都可以",
    facts: {
      amount: read(1, LISTING),
      perDay: read(2, LISTING),
      food: read("any", LISTING),
      servingUnits: read(1, LISTING),
      count: read(90, FRONT),
      claim: read("瓶身写的是：头发、皮肤、指甲。", FRONT),
    },
    uncertain: true,
    // Ingredients and amounts are on the back label, which has not been read.
    ingredients: [],
    questions: [],
  }),
  define({
    id: "magnesium",
    nameZh: "甘氨酸镁",
    nameEn: "Nordic Naturals Magnesium Glycinate",
    image: "/assets/supplements/magnesium.jpg",
    unit: "粒",
    prefer: "evening",
    preferReason: "商品页面写随餐吃。放在晚饭只是为了方便，可以换到早饭。",
    basis: "瓶身正面写：每 3 粒含 250 毫克镁；商品页面写随餐",
    facts: {
      amount: read(3, FRONT),
      perDay: read(1, LISTING),
      food: read("with", LISTING),
      servingUnits: read(3, FRONT),
      count: read(90, FRONT),
      claim: read("瓶身写的是：支持肌肉功能和放松、心血管健康。", FRONT),
    },
    overlap: "复合维生素里可能也含少量镁，背面标签尚未读到。两瓶合计的数字，可以带着瓶子问药师。",
    ingredients: [{ key: "magnesium", nameZh: "镁", unit: "mg", form: "glycinate", perServing: read(250, FRONT) }],
    questions: [
      {
        id: "magnesium-meds",
        ask: "meds",
        condition: "在吃别的药（比如某些抗生素、治骨质疏松的药）",
        text: "在吃抗生素或治骨质疏松的药的话，问药师要不要和镁错开时间。",
        source: "MedlinePlus 环丙沙星（另见阿仑膦酸）",
        url: REF.cipro,
        status: "unverified",
        sourceRead: true,
      },
      {
        id: "magnesium-otc",
        ask: "meds",
        otc: true,
        condition: "在用含镁的胃药或泻药",
        text: "镁过量多见于补剂或含镁的泻药服用过多。在用含镁的胃药或泻药的话，带着瓶子问药师。",
        source: "MedlinePlus 医学百科：饮食中的镁",
        url: REF.magnesiumDiet,
        status: "unverified",
        sourceRead: true,
      },
    ],
  }),
  define({
    id: "theanine",
    nameZh: "茶氨酸",
    nameEn: "Jarrow Formulas Theanine 200",
    image: "/assets/supplements/theanine.jpg",
    unit: "粒",
    prefer: "afternoon",
    preferReason: "商品页面写空腹吃，所以放在两餐之间。",
    basis: "瓶身正面写：每粒 200 毫克；商品页面写空腹，用水送服",
    facts: {
      amount: read(1, LISTING),
      perDay: read(1, LISTING),
      food: read("empty", LISTING),
      servingUnits: read(1, LISTING),
      count: read(60, FRONT),
      claim: read("瓶身写的是：帮助放松。", FRONT),
    },
    ingredients: [{ key: "theanine", nameZh: "茶氨酸", unit: "mg", perServing: read(200, FRONT) }],
    questions: [
      {
        id: "theanine-bp",
        ask: "bp",
        condition: "在吃降压药",
        text: "茶氨酸可能让血压降低。在吃降压药的话，先问医生或药师。",
        source: "MedlinePlus 茶氨酸",
        url: REF.theanine,
        status: "unverified",
        sourceRead: true,
      },
      {
        id: "theanine-meds",
        ask: "meds",
        otc: true,
        condition: "在吃安眠或镇静类的药",
        text: "在吃安眠或镇静类的药（自己买的助眠药也算），先问医生或药师。",
        source: "MedlinePlus 茶氨酸",
        url: REF.theanine,
        status: "unverified",
        sourceRead: true,
      },
    ],
  }),
];

export const FOOD_LABEL: Record<Food, string> = {
  with: "随餐吃",
  empty: "空腹吃",
  any: "随不随餐都可以",
};

export function byId(id: string): Supplement {
  const found = SUPPLEMENTS.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown supplement ${id}`);
  return found;
}

/**
 * What a number on this product's label means: its form, basis and unit. A routine keeps the facts of the day it was
 * made, and those older copies lack these fields, so the product's own entry fills them in. It never changes an amount.
 */
export function meaningOf(productId: string, i: Ingredient): Pick<Ingredient, "form" | "basis" | "labelUnit"> {
  const own = SUPPLEMENTS.find((s) => s.id === productId)?.ingredients.find((x) => x.key === i.key);
  return { form: i.form ?? own?.form, basis: i.basis ?? own?.basis, labelUnit: i.labelUnit ?? own?.labelUnit };
}

/** The weakest status among facts: one sample or unverified fact keeps the whole card unconfirmed. */
export function weakestStatus(statuses: FactStatus[]): FactStatus {
  if (statuses.includes("sample")) return "sample";
  if (statuses.includes("unverified")) return "unverified";
  return "confirmed";
}

/** Overall status of a profile's directions (amount, times a day, food rule). */
export function directionStatus(s: Supplement): FactStatus {
  return weakestStatus([s.facts.amount.status, s.facts.perDay.status, s.facts.food.status]);
}

/** A copy with one more history event. Pure: the caller stores the result. */
export function withEvent(history: HistoryEvent[], event: HistoryEvent): HistoryEvent[] {
  return [...history, event].sort((x, y) => x.date.localeCompare(y.date));
}
