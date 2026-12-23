// Sample data: the five bottles in docs/reference/mom-supplements.webp.
// Amounts come from the photo or from store listings. None was checked against
// the back label, so every amount starts as "unverified".

export type Food = "with" | "empty" | "any";
export type MomentId = "morning" | "afternoon" | "evening";
export type Ask = "thinner" | "bp" | "meds";

export type Flag = { ask: Ask; text: string; source: string; url: string };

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
  overlap?: string;
  flags: Flag[];
  sources: { label: string; url: string }[];
};

const NIH_MG = "https://ods.od.nih.gov/factsheets/Magnesium-consumer/";
const NIH_O3 = "https://ods.od.nih.gov/factsheets/omega3fattyacids-consumer/";
const NIH_K = "https://ods.od.nih.gov/factsheets/VitaminK-Consumer/";
const MEDLINE_THEANINE = "https://www.medlineplus.gov/druginfo/natural/1053.html";

export const SUPPLEMENTS: Supplement[] = [
  {
    id: "multivitamin",
    nameZh: "复合维生素",
    nameEn: "New Chapter Every Woman's One Daily 40+",
    image: "/assets/supplements/multivitamin.jpg",
    unit: "片",
    amount: 1,
    perDay: 1,
    food: "any",
    prefer: "morning",
    basis: "商品页面写：每天 1 片，什么时候吃都可以",
    claim: "瓶身写的是：一天一片的女性复合维生素，支持免疫、能量和健康老去。",
    count: 96,
    overlap: "它也含少量镁（具体多少要看背面）。和甘氨酸镁加起来，要对照补充剂镁的每日上限 350 毫克。",
    flags: [
      {
        ask: "thinner",
        text: "里面含维生素 K。在吃抗凝药（比如华法林）的话，先问医生或药师。",
        source: "NIH 维生素 K 说明",
        url: NIH_K,
      },
    ],
    sources: [{ label: "NIH 维生素 K 说明", url: NIH_K }],
  },
  {
    id: "omega",
    nameZh: "鱼油",
    nameEn: "Nordic Naturals Ultimate Omega",
    image: "/assets/supplements/omega.jpg",
    unit: "粒",
    amount: 2,
    perDay: 1,
    food: "with",
    prefer: "morning",
    basis: "瓶身正面写：每 2 粒含 1280 毫克 Omega-3；商品页面写随餐",
    claim: "瓶身写的是：支持心脏、大脑和免疫健康。",
    count: 60,
    flags: [
      {
        ask: "thinner",
        text: "在吃抗凝药的话先问医生。NIH 提到，大剂量鱼油和华法林一起可能增加出血风险。",
        source: "NIH Omega-3 说明",
        url: NIH_O3,
      },
    ],
    sources: [{ label: "NIH Omega-3 说明", url: NIH_O3 }],
  },
  {
    id: "biosil",
    nameZh: "BioSil 胶原",
    nameEn: "BioSil Advanced Collagen Generator",
    image: "/assets/supplements/biosil.jpg",
    unit: "粒",
    amount: 1,
    perDay: 2,
    food: "any",
    prefer: "morning",
    basis: "商品页面写：每天 2 次，每次 1 粒，随不随餐都可以",
    claim: "瓶身写的是：头发、皮肤、指甲。",
    count: 90,
    uncertain: true,
    flags: [],
    sources: [],
  },
  {
    id: "magnesium",
    nameZh: "甘氨酸镁",
    nameEn: "Nordic Naturals Magnesium Glycinate",
    image: "/assets/supplements/magnesium.jpg",
    unit: "粒",
    amount: 3,
    perDay: 1,
    food: "with",
    prefer: "evening",
    basis: "瓶身正面写：每 3 粒含 250 毫克镁；商品页面写随餐",
    claim: "瓶身写的是：支持肌肉功能和放松、心血管健康。",
    count: 90,
    overlap: "复合维生素里也含少量镁。两样加起来，要对照补充剂镁的每日上限 350 毫克。",
    flags: [
      {
        ask: "meds",
        text: "镁会影响一些药的吸收，比如某些抗生素和治骨质疏松的药。问药师要不要错开时间。",
        source: "NIH 镁说明",
        url: NIH_MG,
      },
    ],
    sources: [{ label: "NIH 镁说明", url: NIH_MG }],
  },
  {
    id: "theanine",
    nameZh: "茶氨酸",
    nameEn: "Jarrow Formulas Theanine 200",
    image: "/assets/supplements/theanine.jpg",
    unit: "粒",
    amount: 1,
    perDay: 1,
    food: "empty",
    prefer: "afternoon",
    basis: "商品页面写：每天 1 粒，空腹，用水送服",
    claim: "瓶身写的是：帮助放松。",
    count: 60,
    flags: [
      {
        ask: "bp",
        text: "茶氨酸可能让血压降低。在吃降压药的话，先问医生或药师。",
        source: "MedlinePlus 茶氨酸",
        url: MEDLINE_THEANINE,
      },
      {
        ask: "meds",
        text: "在吃安眠或镇静类的药，也先问一下。",
        source: "MedlinePlus 茶氨酸",
        url: MEDLINE_THEANINE,
      },
    ],
    sources: [{ label: "MedlinePlus 茶氨酸", url: MEDLINE_THEANINE }],
  },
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
