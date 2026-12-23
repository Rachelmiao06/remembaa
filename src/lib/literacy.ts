// Literacy content: what each sample supplement's main nutrient does, what research supports,
// and what is still uncertain. Three depths: a glance (Today), a 30-second sheet, a Journal article.
//
// Rules this file keeps (tested in literacy.test.ts):
// - Every paragraph has a kind, a source and a status. "source-read" means the page was opened and
//   read on 2026-12-22. "unverified" means a store listing, an unread label, a page that could not be
//   opened, or a study of which only the abstract was read.
// - It never says this person needs, should continue, should stop or will benefit. It never sets a dose
//   and never says a combination is safe. "Should I continue" appears only as a question for a doctor.
// - Fish oil and magnesium: the current text is in explain.ts, and their glance comes from there. Their sheet and
//   article below are the earlier text. Only the earlier screens under /old still show that sheet.
// - Interactions and overlaps are referenced by id (questions in supplements.ts, totals in schedule.ts),
//   never repeated here.

import { explanationOf } from "./explain.ts";

export type LiteracyKind =
  /** What a nutrient does in the body. */
  | "body"
  /** What research or a public reference supports. */
  | "evidence"
  /** What the bottle or its listing says. */
  | "label"
  /** A choice made by this routine, usually for convenience. */
  | "schedule"
  /** Not known, weak, or mostly marketing. */
  | "uncertain";

/** source-read: the page was opened and read. unverified: store listing, unread label, or a page that would not open. */
export type LiteracyStatus = "source-read" | "unverified";

/** url is an https page, or a path inside this repository for the label photo and the research notes. */
export type LiteracySource = { name: string; url: string };

export type LiteracyItem = {
  text: string;
  kind: LiteracyKind;
  source: LiteracySource;
  status: LiteracyStatus;
};

export type SheetQuestionId = "why-body" | "why-schedule" | "timing-matters";

export type SheetItem = LiteracyItem & { id: SheetQuestionId; question: string };

export type Sheet = { supplementId: string; items: SheetItem[] };

/** The four things "能期待什么" keeps apart, plus whether a person would feel anything. */
export type ExpectAspect = "does" | "if-enough" | "supported" | "uncertain" | "feel";

export type ArticleItem = LiteracyItem & {
  aspect?: ExpectAspect;
  /** Ids of pharmacist questions in supplements.ts that hold the actual warning. */
  questionIds?: string[];
  /** Ingredient keys whose totals are compared in schedule.ts (ingredientTotals). */
  overlapKeys?: string[];
};

export type ArticleSectionId = "know" | "expect" | "how" | "watch" | "food";

export type ArticleSection = { id: ArticleSectionId; title: string; items: ArticleItem[] };

export type Article = {
  supplementId: string;
  /** Shown above the article when the content only applies under a condition. */
  note?: string;
  sections: ArticleSection[];
  /** Every source used in the article, once each. Derived, so it cannot drift from the items. */
  sources: LiteracySource[];
};

export type TipLink = "article" | "overlap";

export type Tip = {
  id: string;
  supplementId: string;
  question: string;
  /** Two sentences. */
  answer: string;
  kind: LiteracyKind;
  source: LiteracySource;
  status: LiteracyStatus;
  link?: TipLink;
};

export const GLANCE_MAX = 22;

export const KIND_LABEL: Record<LiteracyKind, string> = {
  body: "它在身体里做什么",
  evidence: "研究支持的",
  label: "瓶身写的",
  schedule: "这份安排的选择",
  uncertain: "还不确定的",
};

export const LITERACY_STATUS_LABEL: Record<LiteracyStatus, string> = {
  "source-read": "读过来源",
  unverified: "还没核对",
};

export const SECTION_TITLE: Record<ArticleSectionId, string> = {
  know: "认识它",
  expect: "能期待什么",
  how: "怎么吃、为什么",
  watch: "要留意的",
  food: "食物里也有",
};

export const ASPECT_LABEL: Record<ExpectAspect, string> = {
  does: "它在身体里做什么",
  "if-enough": "本来就吃够的人，再补有没有用",
  supported: "有证据支持的",
  uncertain: "还不确定，或者主要是宣传",
  feel: "会不会有感觉",
};

// ---------------------------------------------------------------------------
// Sources. Every https page in the first group was opened and read on 2026-12-22.
// ---------------------------------------------------------------------------

const S = {
  mpVitamins: { name: "MedlinePlus 医学百科：维生素", url: "https://medlineplus.gov/ency/article/002399.htm" },
  mpVitaminK: { name: "MedlinePlus 医学百科：维生素 K", url: "https://medlineplus.gov/ency/article/002407.htm" },
  mpMagnesium: { name: "MedlinePlus 医学百科：饮食中的镁", url: "https://medlineplus.gov/ency/article/002423.htm" },
  mpOmega3: { name: "MedlinePlus 医学百科：Omega-3 脂肪", url: "https://medlineplus.gov/ency/patientinstructions/000767.htm" },
  lpiFats: { name: "俄勒冈州立大学 Linus Pauling 研究所：必需脂肪酸", url: "https://lpi.oregonstate.edu/mic/other-nutrients/essential-fatty-acids" },
  mpTheanine: { name: "MedlinePlus：茶氨酸", url: "https://medlineplus.gov/druginfo/natural/1053.html" },
  nccihVitamins: { name: "NIH NCCIH：维生素和矿物质", url: "https://www.nccih.nih.gov/health/vitamins-and-minerals" },
  nccihOmega3: { name: "NIH NCCIH：Omega-3 补充剂须知", url: "https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know" },
  nccihSleep: { name: "NIH NCCIH：睡眠问题须知", url: "https://www.nccih.nih.gov/health/sleep-disorders-what-you-need-to-know" },
  uspstf: {
    name: "美国预防服务工作组：维生素和矿物质补充剂",
    url: "https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/vitamin-supplementation-to-prevent-cvd-and-cancer-preventive-medication",
  },
  driUl: { name: "美国国家科学院：膳食参考摄入量上限表", url: "https://www.nationalacademies.org/cdn/materials/9fb9faeb-1faf-41d1-b2f7-381c9b8bdbef" },
  // Not web pages: the photo of the bottles, and the notes on how facts were gathered.
  frontLabel: { name: "瓶身正面照片", url: "docs/reference/mom-supplements.webp" },
  listing: { name: "商品页面（还没对着瓶子核对）", url: "docs/INTELLIGENCE.md" },
  routine: { name: "这份安排的规则", url: "docs/INTELLIGENCE.md" },
  // Could not be opened on 2026-12-22. Anything resting on these is "unverified".
  siliconReport: { name: "美国国家科学院 2001 年报告，硅的部分（没能打开）", url: "https://nap.nationalacademies.org/catalog/10026" },
  siliconClaims: { name: "EFSA 关于硅的健康声称意见（没能打开）", url: "https://www.efsa.europa.eu/en/efsajournal/pub/2259" },
  // Abstracts only. Anything resting on these is "unverified".
  siliconTrials: { name: "两项小型试验（Barel 2005、Wickett 2007，只读了摘要）", url: "https://pubmed.ncbi.nlm.nih.gov/16205932/" },
  // Opened on 2026-12-23: results, tables and limits. The second is Abuknesha 2026, PMC13489779.
  afTrials: { name: "鱼油与房颤的两份试验汇总（Gencer 2021、Abuknesha 2026）", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9109217/" },
  efsaUl: { name: "欧洲 EFSA：上限汇总表（2025 年版）", url: "https://www.efsa.europa.eu/sites/default/files/2024-05/ul-summary-report.pdf" },
} as const satisfies Record<string, LiteracySource>;

function read(kind: LiteracyKind, source: LiteracySource, text: string): LiteracyItem {
  return { text, kind, source, status: "source-read" };
}
function unverified(kind: LiteracyKind, source: LiteracySource, text: string): LiteracyItem {
  return { text, kind, source, status: "unverified" };
}

type Entry = {
  glance: LiteracyItem;
  sheet: Record<SheetQuestionId, LiteracyItem & { question: string }>;
  note?: string;
  article: Record<ArticleSectionId, ArticleItem[]>;
};

const WHY_BODY = "身体为什么需要它？";
const TIMING = "时间真的要紧吗？";

const CONTENT: Record<string, Entry> = {
  multivitamin: {
    glance: read("body", S.mpVitamins, "维生素量很小，身体运转却离不开"),
    sheet: {
      "why-body": {
        question: WHY_BODY,
        ...read("body", S.mpVitamins, "维生素像机器里的小螺丝：用量很小，可少了哪一颗，身体的一些日常工作就做不顺。多数人主要从饭菜里得到它们。"),
      },
      "why-schedule": {
        question: "为什么放在早上？",
        ...unverified("schedule", S.listing, "商品页面写随不随餐都可以，这还没对过瓶身。放在早上只是为了和别的一起，少记一次，可以调。"),
      },
      "timing-matters": {
        question: TIMING,
        ...read("evidence", S.mpVitamins, "我们读到的资料没有说哪个钟点更好。资料提到，维生素 A、D、E、K 和含油脂的食物一起更容易吸收；这一瓶具体怎么吃，以瓶身为准。"),
      },
    },
    article: {
      know: [
        read("body", S.mpVitamins, "复合维生素是把多种维生素和矿物质放进一片里。每一种各有分工：比如维生素 K 帮血液正常凝固，叶酸和维生素 B12 一起帮身体造红细胞。"),
        unverified("label", S.frontLabel, "瓶身正面写：一天一片的女性复合维生素，含甲基叶酸和 B12，支持免疫、细胞能量和健康老去。这是厂家的说法，这里只是照抄。"),
        read("evidence", S.nccihVitamins, "复合维生素没有统一的配方标准：放哪些营养素、各放多少，由厂家自己决定。所以这一瓶里有什么，要看它自己的背面标签。"),
      ],
      expect: [
        { aspect: "does", ...read("body", S.mpVitamins, "每种维生素在身体里都有自己的工作。长期缺某一种，会带来相应的健康问题。") },
        { aspect: "if-enough", ...read("evidence", S.nccihVitamins, "多数研究发现，复合维生素对各种健康问题的风险影响很小，或者没有影响。它也代替不了吃各种各样的食物。") },
        { aspect: "supported", ...read("evidence", S.nccihVitamins, "资料提到，光靠食物吃不够的人，比如吃得很少、或者不吃某几类食物的人，可以考虑用它补足。有些身体状况下，医生也会建议补充。") },
        { aspect: "uncertain", ...read("uncertain", S.uspstf, "它能不能预防心脏病或癌症？对没有怀孕、也没有查出缺乏的成年人，美国预防服务工作组看完现有研究后说：证据不足，判断不了好处和坏处哪个大。") },
        { aspect: "feel", ...read("uncertain", S.nccihVitamins, "资料没有提到吃了会有什么能感觉到的变化，所以没感觉并不奇怪。") },
      ],
      how: [
        unverified("label", S.frontLabel, "瓶身正面写一天一片（One Daily）。"),
        unverified("schedule", S.listing, "商品页面写随不随餐都可以。放在早上，是这份安排为了和别的一起、少记一次，可以调。"),
        read("evidence", S.mpVitamins, "资料提到，脂溶性的维生素 A、D、E、K 在有油脂的时候更容易吸收。这是一般的知识，不是这一瓶的吃法。"),
      ],
      watch: [
        { questionIds: ["multivitamin-thinner"], ...read("evidence", S.mpVitaminK, "维生素 K 会影响华法林这类抗凝药的效果，而复合维生素里常有维生素 K。具体的提醒在「带去问药师」里，这里不重复。") },
        { overlapKeys: ["magnesium"], ...unverified("uncertain", S.listing, "它可能也含一点镁，背面标签还没读到。和甘氨酸镁加起来的数字，在「成分对照」里对照。") },
        read("evidence", S.nccihVitamins, "资料提醒：同时吃强化食品和几样补充剂的时候，每种营养素要加起来看，再和公开的上限对照。"),
        read("uncertain", S.nccihVitamins, "要不要一直吃下去，这里回答不了。体检的时候、或者饮食有了大变化的时候，值得提出来。可以这样问医生：按我平时吃的东西，这一瓶里有哪些是我吃不够的？"),
      ],
      food: [
        read("evidence", S.mpVitamins, "资料说，得到每天所需维生素最好的办法，是吃种类丰富的均衡饮食：蔬菜、水果、豆类、全谷物和奶类。"),
        read("evidence", S.mpVitaminK, "拿维生素 K 来说，它主要在绿叶菜里，比如菠菜、羽衣甘蓝、生菜，西兰花和卷心菜里也有。"),
      ],
    },
  },

  omega: {
    glance: read("body", S.lpiFats, explanationOf("omega")!.today),
    sheet: {
      "why-body": {
        question: WHY_BODY,
        ...read("body", S.mpOmega3, "Omega-3 是一类脂肪。身体用它搭建脑细胞，还有别的重要用途，可是自己只能造一点点，主要靠吃进来，比如鱼。"),
      },
      "why-schedule": {
        question: "为什么跟着早饭？",
        ...unverified("schedule", S.listing, "商品页面写随餐吃，所以跟着一顿饭。放在早饭还是晚饭都可以，选早饭只是为了和别的一起。"),
      },
      "timing-matters": {
        question: TIMING,
        ...unverified("uncertain", S.listing, "跟哪一餐，我们没读到说它要紧的资料，选早饭是图方便。至于为什么要随餐，读到的资料也没有解释；这是商品页面的写法，还没对着瓶子核对。"),
      },
    },
    article: {
      know: [
        read("body", S.nccihOmega3, "Omega-3 是食物和人体里都有的一类脂肪。研究得最多的是 EPA 和 DHA，主要在海鱼、贝类和鱼油里；另一种叫 ALA，在亚麻籽、核桃这些植物里。"),
        unverified("label", S.frontLabel, "瓶身正面写：每 2 粒含 1280 毫克 Omega-3，支持心脏、大脑和免疫健康。这是厂家的说法，这里只是照抄。"),
      ],
      expect: [
        { aspect: "does", ...read("body", S.mpOmega3, "身体用 Omega-3 搭建脑细胞，也用在别的重要地方。身体只能自己造一点点，主要靠吃进来。") },
        { aspect: "if-enough", ...read("evidence", S.nccihOmega3, "对一些健康问题，吃海鲜带来好处的证据，比吃 Omega-3 补充剂的证据更强。海鲜里别的营养也可能在起作用。") },
        { aspect: "supported", ...read("evidence", S.nccihOmega3, "NCCIH 引的一份汇总里，EPA 和 DHA 让血液里的甘油三酯降低了大约 15%。它还提醒，获批的处方药和一般补充剂成分不一样，效果不一定相同；这一瓶能降多少，说不准。对已经有心脏病或甘油三酯偏高的人，有一些证据显示补充剂可能有帮助；这属于和医生商量的事。") },
        { aspect: "uncertain", ...read("uncertain", S.nccihOmega3, "预防中风：一项汇总 31 个试验的分析发现，多吃 Omega-3 补充剂几乎没有作用。抑郁：就算有效果，也可能小到没有实际意义。对大脑和记忆，研究结果并不一致。") },
        { aspect: "feel", ...read("evidence", S.nccihOmega3, "资料没有提到吃了会有什么能感觉到的好处。提到的是一些轻微的不适：嘴里有腥味、口气、烧心、恶心或拉肚子。") },
      ],
      how: [
        unverified("label", S.frontLabel, "瓶身正面写的 1280 毫克，是 2 粒加起来的量，不是每一粒。"),
        unverified("label", S.listing, "商品页面写一天一次、随餐吃。这还没对着瓶子核对，以瓶身为准。"),
        unverified("schedule", S.routine, "跟着早饭还是晚饭，是这份安排图方便选的，可以调。"),
      ],
      watch: [
        { questionIds: ["omega-thinner"], ...unverified("evidence", S.routine, "和抗凝药有关的提醒，写在「带去问药师」里，这里不重复。") },
        { overlapKeys: ["epa", "dha"], ...unverified("schedule", S.routine, "EPA 加 DHA 没有公开的限量，这不等于吃多少都可以。这一瓶每天吃进多少，列在「成分对照」里。") },
        read("evidence", S.afTrials, "几项大型试验合起来看，吃鱼油的人里房颤（一种心律不齐）略多一些：每天超过 1 克的更明显，不超过 1 克的也略多。2026 年一份更大的汇总里，明显变多的是心脏风险本来就高、每天吃 1.5 克以上的人，量小的还说不准。有心脏或心律方面的问题，带着瓶子问医生。"),
        read("uncertain", S.nccihOmega3, "要不要一直吃下去，这里回答不了。开始吃新药的时候、或者查过血脂之后，值得提出来。可以这样问医生：按我的血脂情况，鱼油对我有没有用处？"),
      ],
      food: [
        read("evidence", S.mpOmega3, "富含 Omega-3 的鱼有三文鱼、鲭鱼、长鳍金枪鱼、鳟鱼和沙丁鱼。植物里的来源有亚麻籽、核桃、奇亚籽、菜籽油、大豆和豆腐。"),
        read("evidence", S.mpOmega3, "资料提到，多数健康专家认为，从食物里得到 Omega-3 是最好的办法，因为完整的食物里还有很多别的营养。"),
      ],
    },
  },

  biosil: {
    glance: unverified("uncertain", S.siliconReport, "硅在身体里的作用，还没有定论"),
    note: "这一瓶还没确认是不是 BioSil。下面的内容，只在对着瓶子确认之后才适用。",
    sheet: {
      "why-body": {
        question: WHY_BODY,
        ...read("uncertain", S.driUl, "说实话，还不清楚。美国国家科学院的营养参考表写的是：没有理由往补充剂里加硅。这一瓶的主要成分是不是硅，要读了背面标签才知道。"),
      },
      "why-schedule": {
        question: "为什么早晚各一次？",
        ...unverified("schedule", S.listing, "商品页面写每天 2 次、每次 1 粒，随不随餐都可以，所以早晚各一次。这还没对着瓶子核对。"),
      },
      "timing-matters": {
        question: TIMING,
        ...unverified("uncertain", S.listing, "分成早晚，是照着商品页面写的一天两次。具体几点、饭前还是饭后，我们没有读到说它要紧的资料。"),
      },
    },
    article: {
      know: [
        unverified("label", S.frontLabel, "瓶身正面写：Advanced Collagen Generator，头发、皮肤、指甲，「临床证明」，90 粒。这是厂家的说法，这里只是照抄。"),
        unverified("uncertain", S.frontLabel, "名字里有「胶原生成」，可里面具体是什么成分、各有多少，要看背面标签。我们还没读到。"),
      ],
      expect: [
        { aspect: "does", ...unverified("uncertain", S.siliconReport, "这类产品一般以硅为主要成分。硅在人体里到底做什么，我们没能打开讲这件事的权威原文，所以这里不下结论。") },
        { aspect: "if-enough", ...read("evidence", S.driUl, "美国国家科学院的参考表写的是：硅没有被证明对人有不良影响，但也没有理由把它加进补充剂。这句话说的是硅，不是这一瓶。它没给硅定上限，是因为数据不够，不是吃多少都行。") },
        { aspect: "supported", ...unverified("uncertain", S.siliconTrials, "瓶身写「临床证明」。有两项小型试验在看皮肤和头发，我们只读到摘要，还没读到全文，先不下结论。这一瓶是不是同样的成分和量，也还没核对。") },
        { aspect: "uncertain", ...unverified("uncertain", S.siliconTrials, "它对头发、皮肤、指甲能帮多少，有研究在看这件事，我们还没读到全文，先不下结论。这不是说它一定没用，只是现在还说不出来。") },
        { aspect: "feel", ...unverified("uncertain", S.siliconClaims, "会不会有感觉，我们没有读到可靠的说法。") },
      ],
      how: [
        unverified("label", S.listing, "商品页面写每天 2 次、每次 1 粒，随不随餐都可以。这还没对着瓶子核对，以瓶身为准。"),
        unverified("schedule", S.routine, "因为是一天两次，这份安排把它放在早晚各一次。"),
      ],
      watch: [
        unverified("uncertain", S.routine, "这一瓶目前没有写下任何「带去问药师」的提醒。这只说明还没有人查过，不等于没有要留意的。"),
        unverified("uncertain", S.routine, "要不要一直吃下去，这里回答不了。确认了这一瓶是什么之后，值得带着瓶子去问。可以这样问医生或药师：这一瓶的成分，对头发和指甲有没有可靠的研究？"),
      ],
      food: [
        unverified("uncertain", S.siliconReport, "哪些食物里有硅，我们没能打开可靠的来源，所以先不写。"),
      ],
    },
  },

  magnesium: {
    glance: read("body", S.mpMagnesium, explanationOf("magnesium")!.today),
    sheet: {
      "why-body": {
        question: WHY_BODY,
        ...read("body", S.mpMagnesium, "镁参与身体里 300 多种化学反应。可以把它想成很多道工序都要用到的帮手：肌肉和神经正常工作、心跳平稳、骨头结实，都有它的份。"),
      },
      "why-schedule": {
        question: "为什么跟着晚饭？",
        ...unverified("schedule", S.listing, "商品页面写随餐吃，所以跟着一顿饭。放在晚饭是图方便，可以换到早饭。"),
      },
      "timing-matters": {
        question: TIMING,
        ...read("evidence", S.nccihSleep, "跟哪一餐，资料没有说。如果是冲着助眠才想放在晚上：NIH 的资料说，镁对失眠的研究很少，质量不高，结论也不一致。所以放在晚上只是方便。"),
      },
    },
    article: {
      know: [
        read("body", S.mpMagnesium, "镁是一种矿物质，身体里 300 多种化学反应都要用到它。"),
        unverified("label", S.frontLabel, "瓶身正面写：每 3 粒含 250 毫克镁；支持肌肉功能和放松、心血管健康和心情平衡。这是厂家的说法，这里只是照抄。"),
      ],
      expect: [
        { aspect: "does", ...read("body", S.mpMagnesium, "它帮肌肉和神经正常工作，让心跳平稳，让骨头结实，还参与调节血糖、产生能量和蛋白质。") },
        { aspect: "if-enough", ...read("evidence", S.mpMagnesium, "MedlinePlus 写道：从饮食里吃到的镁可能不太够，但真正缺镁是少见的。它还写道，镁对高血压、心脏病和糖尿病的作用还在研究，目前并不建议为此吃镁补充剂。") },
        { aspect: "supported", ...read("evidence", S.mpMagnesium, "比较明确的是缺镁的情况。肠胃吸收不好的人、年纪大的人、有 2 型糖尿病的人更容易缺；缺得明显时会没胃口、恶心、乏力。是不是缺，要医生来判断。") },
        { aspect: "uncertain", ...read("uncertain", S.nccihSleep, "助眠：NIH 的资料说，研究很少，质量不高，结论不一致，还需要更大、更久的研究。瓶身写的「放松」如果指的是睡得好，这方面的证据还不扎实。") },
        { aspect: "feel", ...read("evidence", S.nccihSleep, "资料提到，从补充剂和药里吃进的镁多了，可能拉肚子、恶心、肚子绞痛，这是最可能感觉到的。别的能感觉到的变化，资料没有提。") },
      ],
      how: [
        unverified("label", S.frontLabel, "瓶身正面写的 250 毫克，是 3 粒加起来的量，不是每一粒。"),
        unverified("label", S.listing, "商品页面写一天一次、随餐吃。这还没对着瓶子核对，以瓶身为准。"),
        unverified("schedule", S.routine, "跟着晚饭，是这份安排图方便选的，可以换到早饭。"),
      ],
      watch: [
        { overlapKeys: ["magnesium"], ...read("evidence", S.efsaUl, "补充剂里的镁，公开的数字不止一个：美国 350 毫克，只算补充剂和药；欧洲 250 毫克，算法不一样。哪个都不是给你定的量；这一瓶和复合维生素加起来的对照，在「成分对照」里。") },
        { questionIds: ["magnesium-meds", "magnesium-otc"], ...unverified("evidence", S.routine, "镁和一些药之间有要问药师的事，比如要不要错开时间，还有含镁的胃药和泻药。具体的提醒在「带去问药师」里，这里不重复。") },
        read("evidence", S.mpMagnesium, "MedlinePlus 写的是：镁吃多了带来的副作用并不常见，肾功能明显下降的人除外。这说的是一般人，它没写是多大的量。肾功能明显下降的，值得主动跟医生提一句。"),
        read("uncertain", S.mpMagnesium, "要不要一直吃下去，这里回答不了。开始吃新药的时候、或者肠胃一直不舒服的时候，值得提出来。可以这样问医生：我有没有缺镁的迹象，值不值得查一下？"),
      ],
      food: [
        read("evidence", S.mpMagnesium, "镁大多来自深绿色的叶菜。别的来源有：香蕉、牛油果、杏干；杏仁、腰果；豆类和种子；豆腐；糙米、小米这些全谷物；还有牛奶。"),
      ],
    },
  },

  theanine: {
    glance: read("body", S.mpTheanine, "茶里的氨基酸，可能影响大脑信号"),
    sheet: {
      "why-body": {
        question: WHY_BODY,
        ...read("body", S.mpTheanine, "茶氨酸不像维生素那样是必需品，资料里没有提到缺了它会怎样。它是茶叶和一些蘑菇里的一种氨基酸，长得像大脑里传递信号的谷氨酸，可能因此影响大脑里的一些信号。"),
      },
      "why-schedule": {
        question: "为什么放在下午、两餐之间？",
        ...unverified("schedule", S.listing, "商品页面写空腹吃，所以放在两餐之间。这还没对着瓶子核对。"),
      },
      "timing-matters": {
        question: TIMING,
        ...read("evidence", S.mpTheanine, "不太清楚。MedlinePlus 写的是：没有已知的和食物的相互作用。空腹这一条来自商品页面，以瓶身为准。"),
      },
    },
    article: {
      know: [
        read("body", S.mpTheanine, "茶氨酸是茶叶和一些蘑菇里天然就有的一种氨基酸。"),
        unverified("label", S.frontLabel, "瓶身正面写：每粒 200 毫克，「促进放松」。这是厂家的说法，这里只是照抄。"),
      ],
      expect: [
        { aspect: "does", ...read("body", S.mpTheanine, "它长得像谷氨酸，一种帮大脑传递信号的氨基酸。资料说，它有时像谷氨酸那样起作用，有时又像在挡住谷氨酸，还可能影响大脑里别的几种化学物质。「可能」是资料的原话。") },
        { aspect: "if-enough", ...read("evidence", S.mpTheanine, "它不是从「够不够」来谈的营养素：资料没有提到每天要多少，也没有提到缺了会怎样。喝茶的时候本来就会喝进一些。") },
        { aspect: "supported", ...read("evidence", S.mpTheanine, "评级最高的一条是「可能有效」：健康的人吃了，可能更容易保持专注。") },
        { aspect: "uncertain", ...read("uncertain", S.mpTheanine, "放松、减压、缓解焦虑，正是瓶身主打的用途。MedlinePlus 的说法是：没有好的科学证据支持这些用途。有一项小型、短期的试验（30 人，4 周）看到一些改善，还不够下结论。") },
        { aspect: "feel", ...read("evidence", S.mpTheanine, "资料把头痛和犯困列为可能出现的轻微不适。至于会不会有「放松」的感觉，研究还说不清。") },
      ],
      how: [
        unverified("label", S.frontLabel, "瓶身正面写每粒 200 毫克。"),
        unverified("label", S.listing, "商品页面写每天 1 粒、空腹、用水送服。这还没对着瓶子核对，以瓶身为准。"),
        unverified("schedule", S.routine, "因为写的是空腹，这份安排把它放在下午、两餐之间。"),
      ],
      watch: [
        { questionIds: ["theanine-bp", "theanine-meds"], ...read("evidence", S.mpTheanine, "它和降压药、镇静类的药有关系。具体的提醒在「带去问药师」里，这里不重复。") },
        read("evidence", S.mpTheanine, "资料里的研究大多只做了几个星期。更长时间吃下去会怎样，MedlinePlus 说还不清楚。"),
        read("uncertain", S.mpTheanine, "要不要一直吃下去，这里回答不了。开始吃降压药或助眠药的时候，值得提出来。可以这样问医生：我吃它是想放松一点，这方面有没有更有把握的办法？"),
      ],
      food: [
        read("evidence", S.mpTheanine, "茶叶里天然就有茶氨酸，一些蘑菇里也有。"),
      ],
    },
  },
};

const SHEET_ORDER: SheetQuestionId[] = ["why-body", "why-schedule", "timing-matters"];
const SECTION_ORDER: ArticleSectionId[] = ["know", "expect", "how", "watch", "food"];

/** Ids that have literacy content, in the order of the sample data. */
export const LITERACY_IDS: string[] = Object.keys(CONTENT);

/** The one line for Today. null when nothing was written for this supplement. */
export function glanceFor(id: string): LiteracyItem | null {
  return CONTENT[id]?.glance ?? null;
}

/** The 30-second sheet: three questions, always in the same order. */
export function sheetFor(id: string): Sheet | null {
  const entry = CONTENT[id];
  if (!entry) return null;
  return { supplementId: id, items: SHEET_ORDER.map((q) => ({ id: q, ...entry.sheet[q] })) };
}

/** The Journal article: five sections in a fixed order, plus every source used. */
export function articleFor(id: string): Article | null {
  const entry = CONTENT[id];
  if (!entry) return null;
  const sections = SECTION_ORDER.map((s) => ({ id: s, title: SECTION_TITLE[s], items: entry.article[s] }));
  const seen = new Set<string>();
  const sources: LiteracySource[] = [];
  for (const item of sections.flatMap((s) => s.items)) {
    if (seen.has(item.source.url + item.source.name)) continue;
    seen.add(item.source.url + item.source.name);
    sources.push(item.source);
  }
  return { supplementId: id, ...(entry.note ? { note: entry.note } : {}), sections, sources };
}

// ---------------------------------------------------------------------------
// 今天懂一点
// ---------------------------------------------------------------------------

/** Short tips. The order here is the order they are offered in. */
export const TIPS: Tip[] = [
  {
    id: "magnesium-per-serving",
    supplementId: "magnesium",
    question: "瓶上写 250 毫克，是一粒的量吗？",
    answer: "不是。瓶身写的是每 3 粒含 250 毫克，3 粒加起来才是这个数。",
    kind: "label",
    source: S.frontLabel,
    status: "unverified",
    link: "overlap",
  },
  {
    id: "omega-fish-vs-capsule",
    supplementId: "omega",
    question: "吃鱼和吃鱼油是一回事吗？",
    answer: "不完全是。对一些健康问题，吃海鲜的证据比吃补充剂的更强，海鲜里别的营养也可能在起作用。",
    kind: "evidence",
    source: S.nccihOmega3,
    status: "source-read",
    link: "article",
  },
  {
    id: "theanine-relax",
    supplementId: "theanine",
    question: "茶氨酸真的能让人放松吗？",
    answer: "证据还不够：有一项小型、短期的试验（30 人，4 周）看到一些改善，还下不了结论。MedlinePlus 说，用它来减压、缓解焦虑，没有好的科学证据支持。",
    kind: "uncertain",
    source: S.mpTheanine,
    status: "source-read",
    link: "article",
  },
  {
    id: "multivitamin-prevent",
    supplementId: "multivitamin",
    question: "复合维生素能预防大病吗？",
    answer: "现在还说不出来。对没有怀孕、也没有查出缺乏的成年人，美国预防服务工作组的结论是：证据不足，判断不了好处和坏处哪个大。",
    kind: "uncertain",
    source: S.uspstf,
    status: "source-read",
    link: "article",
  },
  {
    id: "biosil-evidence",
    supplementId: "biosil",
    question: "名字里有「胶原」，证据怎么样？",
    answer: "有两项小型试验在看皮肤和头发，我们只读到摘要，还没读到全文，先不下结论，这一瓶是不是同样的成分和量也还没核对。美国国家科学院的参考表写的是：没有理由往补充剂里加硅。",
    kind: "uncertain",
    source: S.siliconTrials,
    status: "unverified",
    link: "article",
  },
  {
    id: "magnesium-sleep",
    supplementId: "magnesium",
    question: "镁是不是晚上吃才助眠？",
    answer: "NIH 的资料说，镁对失眠的研究很少，质量不高，结论也不一致。放在晚饭后只是图方便。",
    kind: "evidence",
    source: S.nccihSleep,
    status: "source-read",
    link: "article",
  },
  {
    id: "omega-triglycerides",
    supplementId: "omega",
    question: "鱼油的研究里，看得比较清楚的是什么？",
    answer: "是降甘油三酯：NCCIH 引的一份汇总里，EPA 和 DHA 让它降低了大约 15%，这一瓶能降多少说不准。别的方面，比如预防中风，几乎没有看到作用。",
    kind: "evidence",
    source: S.nccihOmega3,
    status: "source-read",
    link: "article",
  },
  {
    id: "magnesium-limit-scope",
    supplementId: "magnesium",
    question: "镁的上限，为什么不算食物里的？",
    answer: "美国的 350 毫克只算补充剂和药里的镁，欧洲的 250 毫克算补充剂、水和加进食物里的，食物本身的都不算。两个数字和对照在「成分对照」里。",
    kind: "evidence",
    source: S.driUl,
    status: "source-read",
    link: "overlap",
  },
  {
    id: "multivitamin-vitamin-k",
    supplementId: "multivitamin",
    question: "维生素 K 是做什么的？",
    answer: "它帮血液正常凝固，所以也被叫作凝血维生素。它主要在绿叶菜里。",
    kind: "body",
    source: S.mpVitaminK,
    status: "source-read",
    link: "article",
  },
];

/**
 * Unseen tips for the supplements the person has, in the fixed order of TIPS.
 * Pure: the caller remembers which ids were seen.
 */
export function tipsFor(ids: string[], seenIds: string[] = []): Tip[] {
  const has = new Set(ids);
  const seen = new Set(seenIds);
  return TIPS.filter((t) => has.has(t.supplementId) && !seen.has(t.id));
}

/** Every user-facing string in this file, for checks that run over all wording. */
export function allLiteracyText(): string[] {
  const out: string[] = [...Object.values(KIND_LABEL), ...Object.values(LITERACY_STATUS_LABEL), ...Object.values(SECTION_TITLE), ...Object.values(ASPECT_LABEL)];
  for (const id of LITERACY_IDS) {
    const glance = glanceFor(id);
    const sheet = sheetFor(id);
    const article = articleFor(id);
    if (glance) out.push(glance.text, glance.source.name);
    for (const q of sheet?.items ?? []) out.push(q.question, q.text, q.source.name);
    if (article?.note) out.push(article.note);
    for (const s of article?.sections ?? []) for (const item of s.items) out.push(item.text, item.source.name);
  }
  for (const t of TIPS) out.push(t.question, t.answer, t.source.name);
  return out;
}
