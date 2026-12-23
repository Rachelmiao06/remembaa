// The explanations of the five sample products: the one place their wording lives. Fish oil and magnesium are revision 3.3.
// Three depths: `today` (one line), the sheet (ask.sheet, lead, rows) and the article (ask.article, nine parts).
// Text of those two: docs/editorial/03-fish-oil-and-magnesium.md. Why each claim is worded as it is: docs/editorial/07 and 08.
//
// Rules (tested in explain.test.ts):
// - The safety box comes first at both depths and never folds.
// - The answer to "你为什么开始服用它？" moves and marks lines. It never adds, removes or rewrites one.
// - What was not verified is not stated: it is left out, or it is a question for a pharmacist.
// - A source read only as an abstract never carries a finding: it is an open question, or a question for a
//   doctor or pharmacist when it is a possible harm (tested in explain-evidence.test.ts).
// - It never says how much to take, not even marked 未核对 (owner, 2026-12-23): the bottle says that. What a serving
//   contains ("每 2 粒含 1280 毫克") and what a trial used describe the product and the study, and may stay.
// - A pharmacist has not reviewed this text. That review is required before any release.
import type { WhyStarted } from "./profile.ts";

/** A run of text with the numbers of its sources. `unverified`: shown with the 未核对 mark. */
export type Run = { t: string; s?: number[]; unverified?: boolean };
/** A paragraph. `key` lets an answer move it up. */
export type TextLine = { key?: string; lead?: string; parts: Run[] };
export type FigureLine = { figure: true };
export type Line = TextLine | FigureLine;

export type RowLine = { key?: string; t: string };
/** One tappable row of the sheet. `part`: the article part it opens. */
export type SheetRow = { id: string; part: number; title: string; lines: RowLine[] };

/** Sums and side facts. Nobody has to read them, so their titles say so. */
export const OPTIONAL_PARTS = [8];
export const OPTIONAL = "选读：";

/** `open` is always visible; `more` opens on tap. */
export type Part = { no: number; title: string; open: TextLine[]; more: Line[] };

export type Lens = { line: string; rows: string[]; parts: number[]; keys?: string[] };

export type ExplainSource = { name: string; url: string | null; read: string; usedFor: string };

export type Explanation = {
  today: string;
  ask: { title: string; sheet: string; article: TextLine[] };
  lead: string;
  rows: SheetRow[];
  /** The second choice under "想改善某个问题". */
  goals: { id: string; label: string }[];
  answers: Record<string, Lens>;
  title: string;
  /** No amount is shown until the person checked the bottle. True for every product: a screen shows 核对用量 instead. */
  directionsUnread: true;
  parts: Part[];
  sources: ExplainSource[];
  unread: string;
};

export const TODAY_MAX = 20;
export const SHEET_MAX = 180;

export const EXPLAIN = {
  why: "你为什么开始服用它？",
  pick: "选择",
  skip: "跳过",
  clear: "清除",
  change: "更改",
  back: "返回",
  later: "添加服用原因",
  goal: "想改善哪个问题？",
  readAll: "阅读全文",
  more: "展开",
  less: "收起",
  compiled: "整理于 2026-12-23，未经药师审阅",
  /** On every article. It stays until a pharmacist has read the text. */
  notReviewed: "内容尚未经药师审阅。如有疑问，请携带瓶身咨询药师。",
  /** Takes the place of the direction once the person copied it from the bottle. */
  howConfirmed: "已与瓶身核对，请以瓶身标注为准。",
  /** Where an amount would stand while `directionsUnread` holds. */
  directionsUnread: "每次用量和服用方式尚未核实，请以瓶身背面为准。",
  usedFor: "用于：",
} as const;

const CONTENT: Record<string, Explanation> = {
  omega: {
    today: "Omega-3 脂肪酸是细胞膜的组成成分",
    ask: {
      title: "先问医生",
      sheet: "服用抗血栓药（华法林、阿司匹林）、准备手术、对鱼或碘过敏、曾有心律不齐。",
      article: [
        { parts: [{ t: "正在服用抗血栓药物（如华法林、阿司匹林），准备手术，或对碘过敏。", s: [3] }] },
        { parts: [{ t: "对鱼过敏：鱼油和胶囊壳（鱼明胶）均来自鱼。", s: [4] }] },
        { parts: [{ t: "曾有心律不齐或心脏疾病。", s: [5] }] },
      ],
    },
    lead: "鱼油含 Omega-3 脂肪酸，细胞膜需要它。常有人为心脏、血脂服用。",
    rows: [
      { id: "ev", part: 3, title: "作用与依据", lines: [{ key: "tg", t: "甘油三酯（一种血脂）有所下降。" }, { key: "heart", t: "预防冠心病：作用很小。" }, { key: "stroke", t: "预防中风：未见明显作用。" }] },
      { id: "know", part: 4, title: "判断效果", lines: [{ t: "凭感觉无法判断，血脂需验血。" }] },
      { id: "how", part: 5, title: "如何服用", lines: [{ t: "用量和服用方式请以瓶身为准。" }] },
      { id: "long", part: 7, title: "服用多久", lines: [{ t: "用新药或手术前，请先咨询。" }] },
    ],
    goals: [{ id: "heart", label: "心脏" }, { id: "tg", label: "血脂" }, { id: "memory", label: "记忆力" }, { id: "other", label: "其他" }],
    answers: {
      doctor: { line: "用量和服用时长请遵医嘱。", rows: ["how", "long"], parts: [5, 7] },
      family: { line: "家人推荐的补剂，也需要查看依据。", rows: ["ev"], parts: [2, 3] },
      heart: { line: "与心脏有关的内容已排在前面。", rows: ["ev", "know"], parts: [3, 4], keys: ["heart", "stroke"] },
      tg: { line: "关于血脂，请先看甘油三酯。", rows: ["ev", "know"], parts: [3, 4], keys: ["tg"] },
      memory: { line: "是否有助于记忆力，尚无定论。", rows: ["ev"], parts: [3], keys: ["memory"] },
      other: { line: "你关注的问题，可能尚未查阅。", rows: ["ev"], parts: [3] },
      general: { line: "部分问题上，吃鱼比胶囊更有依据。", rows: ["ev", "long"], parts: [3, 7], keys: ["food"] },
      unsure: { line: "可以先了解鱼油是什么。", rows: [], parts: [1] },
    },
    title: "服用鱼油没有明显感觉，如何知道是否有用？",
    directionsUnread: true,
    parts: [
      {
        no: 1, title: "鱼油是什么？",
        open: [
          { parts: [{ t: "鱼油含有 Omega-3 脂肪酸，海鱼中含量较多。它是细胞膜的组成成分，在大脑和眼睛中尤其多。人体自身合成很少，主要依靠饮食摄入。", s: [2,10] }] },
        ],
        more: [
          { parts: [{ t: "大脑中含有 Omega-3，不代表多服用就会更聪明。关于记忆力的研究，见“作用与依据”。" }] },
          { parts: [{ t: "Omega-3 有多种。鱼油中研究最多的是 EPA 和 DHA，查看标签时认识这两个名称即可。亚麻籽和核桃中的是另一种，称为 ALA。", s: [1] }] },
        ],
      },
      {
        no: 2, title: "常见的服用目的",
        open: [
          { parts: [{ t: "这一瓶正面标注了心脏、大脑和免疫，这是厂商的表述。常被提到的还有血脂。", s: [4] }] },
        ],
        more: [
          { parts: [{ t: "原文为“为了心脏、大脑和免疫健康”，并未声称可以治疗疾病。" }] },
          { parts: [{ t: "也有人因医生建议或家人推荐而服用。可以根据服用原因，先看相应的内容。" }] },
        ],
      },
      {
        no: 3, title: "作用与依据",
        open: [
          { key: "tg", lead: "依据较明确：", parts: [{ t: "血液中的甘油三酯（一种血脂）会有所下降，平均约 15%。胆固醇和其他血脂未见变化。", s: [1] }, { t: "正在服用降脂药的人，不要用鱼油代替药物。", s: [1] }] },
          { key: "heart", lead: "作用很小：", parts: [{ t: "一份汇总纳入 86 项试验，补充一至七年后，冠心病发作的人数略少。这一结果的依据仍然有限。", s: [1] }] },
          { key: "stroke", lead: "未见作用：", parts: [{ t: "预防中风方面，未见明显作用。", s: [1] }, { t: "能否延长寿命？已有研究关注这一问题，我们还没读到全文，先不下结论。", s: [6] }] },
        ],
        more: [
          { key: "tg", parts: [{ t: "关于甘油三酯，这一瓶能降低多少无法确定。部分处方药也由 Omega-3 制成，但成分与补充剂不同，药物的效果不能直接套用。有资料认为，原本偏高的人可能适用，请与医生商量。", s: [1] }] },
          { key: "heart", parts: [{ t: "关于冠心病，结果来自十六万多人的合并数据。有资料认为，已有心脏病的人可能受益，但依据仍然有限，需要由医生评估。", s: [1] }] },
          { key: "memory", parts: [{ t: "是否有助于记忆力，尚无定论。有的汇总在未患病的人群中观察到初步迹象。另一份汇总针对已患阿尔茨海默病的人，未见作用。", s: [1] }] },
          { key: "food", parts: [{ t: "改为多吃鱼可以吗？在部分健康问题上，吃海鲜的依据强于服用胶囊。鱼类不只含有油脂，吃鱼时往往还会替代其他菜肴。", s: [1] }] },
        ],
      },
      {
        no: 4, title: "没有感觉，代表没有作用吗？",
        open: [
          { parts: [{ t: "仅凭感觉，无法判断鱼油是否有作用。甘油三酯是否下降，需要验血才能知道。眼睛干涩和关节疼痛也有研究，但结果不一，尚不能下结论。", s: [1] }] },
        ],
        more: [
          { parts: [{ t: "验血数值下降，也不一定是鱼油的作用。同一时期饮食变清淡、体重下降或服用其他药物，都会影响这一数值。" }] },
          { parts: [{ t: "如有化验单，可以带给医生并询问：“按我的血脂情况，鱼油对我有没有用？”" }] },
          { parts: [{ t: "可以自行留意的是有无不适：口中腥味、烧心、腹泻。" }] },
        ],
      },
      {
        no: 5, title: "如何服用？",
        open: [
          { parts: [{ t: "用量和服用方式请以瓶身为准。" }, { t: "公开标签库中，同名产品写明随餐服用。", s: [3], unverified: true }, { t: "这份资料尚未与你这一瓶核对。" }] },
        ],
        more: [
          { parts: [{ t: "标注“未核对”，是因为两处信息不一致。瓶身正面标注鱼明胶胶囊，记录中仅写明胶，可能不是同一版标签。请查看瓶身背面确认。" }] },
          { parts: [{ t: "记录未说明随早餐还是晚餐服用。如医生另有交代，请遵医嘱。" }] },
        ],
      },
      {
        no: 6, title: "可能的不适与风险",
        open: [
          { parts: [{ t: "常见的有口中腥味、烧心和腹泻，多半较轻。", s: [1] }, { t: "心律问题需要重视：几项大型试验中，服用者出现房颤（一种心律不齐）的人数略多，剂量较大时更明显。", s: [5] }] },
        ],
        more: [
          { parts: [{ t: "上述“略多”，是七项大型试验合并后的结果。", s: [5] }, { t: "2026 年，一份更大的汇总纳入了 35 项试验。房颤明显增加的，是原本心脏风险较高且剂量较大的人。剂量较小者未见明显增加，但也不能完全排除。该汇总有作者在销售 Omega-3 的公司任职。", s: [9] }] },
          { parts: [{ t: "曾有心律问题的人，服用前请先咨询医生。" }] },
          { parts: [{ t: "如感到心慌或心跳忽快忽慢，请就医，不要自行判断是否由鱼油引起。" }] },
        ],
      },
      {
        no: 7, title: "需要一直服用吗？",
        open: [
          { parts: [{ t: "应服用多久，未查到明确的期限。开始服用新药、准备手术、查出心脏问题，或日常吃鱼增多时，请携带瓶身重新咨询。" }] },
        ],
        more: [
          { parts: [{ t: "已读到的试验中，最长的持续七年多。", s: [1] }, { t: "更长时间的影响，没有读到资料。间歇服用也没有读到依据。" }] },
          { parts: [{ t: "如需手术，请尽早告知医生正在服用的所有药物和补剂，是否停用、何时停用由医生决定。", s: [7] }] },
          { parts: [{ t: "平时就诊时也可以询问：“我当初因为这个原因开始服用，现在是否还有需要？”" }] },
        ],
      },
      {
        no: 8, title: "标注 1000 和 1280，有什么区别？",
        open: [
          { parts: [{ t: "标注 1000 的，指一整粒鱼油的重量。你这一瓶标注的 1280，指两粒鱼油中 Omega-3 的含量。" }] },
        ],
        more: [
          { parts: [{ t: "一粒鱼油总重约 1000 毫克，其中 Omega-3 为 640 毫克。在这 640 毫克中，EPA 和 DHA 共 550 毫克。其余为其他脂肪，也会一并摄入。", s: [3], unverified: true }] },
          { figure: true },
          { parts: [{ t: "比较两瓶鱼油时，先看成分表顶部的 Serving Size（按几粒计算），再看 EPA 和 DHA。我们在标签库中查看了 11 瓶标注 1000 毫克的鱼油，每粒的 Omega-3 均为 300 毫克，其中九瓶未标注 EPA 和 DHA 的含量。", s: [8] }] },
          { parts: [{ t: "EPA 和 DHA 的含量高低，影响的是同样的量需要服用几粒，不能说明哪一瓶更好。" }] },
        ],
      },
      {
        no: 9, title: "参考资料与日期",
        open: [
          { parts: [{ t: "10 份资料，部分读了全文，部分只读了摘要，整理于 2026-12-23。尚未经药师审阅。" }] },
        ],
        more: [],
      },
    ],
    sources: [
      { name: "NIH NCCIH《Omega-3 补充剂须知》，2024 年 11 月更新", url: "https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know", read: "全文已读 · 它还引了 2019 年的一份汇总，里面心梗少一些，和 2021 年的一份，里面只有两项量大的试验中风少一些，还下不了结论", usedFor: "研究得最多的是 EPA 和 DHA，甘油三酯、冠心病、中风，甘油三酯偏高或有心脏病的人，试验最长 88 个月，记性，吃鱼和吃胶囊，常见不适" },
      { name: "MedlinePlus 医学百科《Omega-3 脂肪》", url: "https://medlineplus.gov/ency/patientinstructions/000767.htm", read: "全文已读 · 它对心脏和中风说得更乐观，还说能减少心律不齐，这几条跟第 1、5 份走", usedFor: "需要从饮食摄入。原文提到构成脑细胞需要它，这里未引用，以免误解为可以补脑" },
      { name: "美国 NIH 标签库 321716 号，Nordic Naturals Ultimate Omega", url: "https://api.ods.od.nih.gov/dsld/v9/label/321716", read: "记录全文已读 · 还没和你这瓶对过。提醒里写的是「血液稀释药」，没点名，华法林、阿司匹林是我们举的例子，1000 是约数", usedFor: "随餐，问医生的提醒，一粒里的三个数" },
      { name: "瓶子正面的照片", url: null, read: "已读", usedFor: "1280 是每两粒的数，鱼明胶，还有心脏、大脑和免疫那几个词。对鱼过敏先问，这条是我们加的" },
      { name: "Gencer 等，七项试验的汇总，Circulation 2021", url: "https://pubmed.ncbi.nlm.nih.gov/34612056/", read: "全文已读", usedFor: "房颤略多，量大的更明显。没有一项正好试过这瓶的量" },
      { name: "Cochrane 汇总 CD003177，2020 年，86 项试验", url: "https://pubmed.ncbi.nlm.nih.gov/32114706/", read: "只读了摘要，全文没能打开，所以不拿它下结论", usedFor: "能否延长寿命，暂不下结论" },
      { name: "NIH NCCIH《聪明地用补充剂》和补充剂停用与复查的研究笔记", url: "https://www.nccih.nih.gov/health/using-dietary-supplements-wisely", read: "全文已读", usedFor: "手术前早点告诉医生，没找到歇一阵的依据，也没找到固定的期限" },
      { name: "标签库里 11 瓶名叫 Fish Oil 1000 mg 的记录", url: "https://dsld.od.nih.gov/", read: "记录全文已读 · 搜索结果里靠前的 11 瓶，不是抽样", usedFor: "一粒 300 毫克 Omega-3，九瓶没列 EPA 和 DHA" },
      { name: "Abuknesha 等，35 项试验的汇总，2026", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13489779/", read: "全文已打开，读了方法、结果和局限 · 一位作者在卖 Omega-3 的公司任职", usedFor: "房颤：心脏风险高、量又大的人里明显变多，量小的没看到明显增加" },
      { name: "俄勒冈州立大学 Linus Pauling 研究所《必需脂肪酸》", url: "https://lpi.oregonstate.edu/mic/other-nutrients/essential-fatty-acids", read: "细胞膜、视网膜和合成几节已读", usedFor: "细胞膜里有这类油脂，大脑和眼睛里多，身体自己造得很少" },
    ],
    unread: "未读到的资料：NIH ODS 的鱼油说明（网站拒绝访问）、第 6 份的全文，以及这一瓶背面的标签。",
  },
  magnesium: {
    today: "肌肉活动和心跳都需要镁",
    ask: {
      title: "请先咨询",
      sheet: "肾功能不佳，请咨询医生。服用抗生素、骨质疏松或甲状腺药物，请问药师是否错开。胃药、泻药也可能含镁。",
      article: [
        { parts: [{ t: "肾功能不佳：请先咨询医生。镁过量时，肾功能不佳的人更容易出现问题。", s: [1] }] },
        { parts: [{ t: "正在服用抗生素，或治疗骨质疏松、甲状腺的药物：请咨询药师是否需要与镁错开时间。", s: [5,13] }] },
        { parts: [{ t: "复合维生素、胃药和泻药也可能含镁，请一并带去咨询药师。", s: [1,5,6] }] },
      ],
    },
    lead: "神经传导、肌肉收缩和心跳都需要镁。",
    rows: [
      { id: "sleep", part: 3, title: "帮助睡眠", lines: [{ t: "甘氨酸镁只读到一项试验，作用很小，尚无定论。" }] },
      { id: "cramp", part: 3, title: "防腿抽筋", lines: [{ t: "中老年人的试验中，多半无帮助。" }] },
      { id: "know", part: 4, title: "判断效果", lines: [{ t: "未必因为镁，未服用者也有改善。" }] },
      { id: "how", part: 5, title: "如何服用", lines: [{ t: "尚未核实，请看瓶身背面。" }] },
      { id: "long", part: 7, title: "服用多久", lines: [{ t: "问题解决或用新药，请再问。" }] },
    ],
    goals: [{ id: "sleep", label: "睡眠" }, { id: "cramp", label: "抽筋" }, { id: "other", label: "其他" }],
    answers: {
      doctor: { line: "先看如何服用，如有疑问请咨询医生。", rows: ["how", "long"], parts: [5, 6] },
      family: { line: "先看两种常见的说法是否有依据。", rows: ["sleep", "cramp"], parts: [3] },
      sleep: { line: "关于睡眠，请先看助眠的依据。", rows: ["sleep", "know"], parts: [3, 4], keys: ["sleep"] },
      cramp: { line: "关于抽筋，研究结果比睡眠更明确。", rows: ["cramp", "long"], parts: [3, 7], keys: ["cramp"] },
      other: { line: "仅细查睡眠和抽筋，其他请问药师。", rows: ["long"], parts: [2, 7] },
      general: { line: "绿叶菜、豆类和坚果中也含有镁。", rows: ["long"], parts: [1, 7], keys: ["food"] },
      unsure: { line: "可以先了解镁的作用。", rows: [], parts: [1] },
    },
    title: "镁能帮助睡眠、防止抽筋吗？",
    directionsUnread: true,
    parts: [
      {
        no: 1, title: "镁在身体中的作用",
        open: [
          { parts: [{ t: "肌肉收缩和放松都需要镁，心跳也是如此。神经传导和骨骼健康同样需要它。镁是一种矿物质，绿叶菜、豆类和坚果中都含有。", s: [1] }] },
        ],
        more: [
          { key: "need", parts: [{ t: "有些人日常摄入不足，但真正缺镁的情况少见。年龄增长后，吸收会有所下降。是否缺镁，请由医生判断。", s: [1] }] },
          { key: "food", parts: [{ t: "食物中的镁主要来自深绿色叶菜。香蕉、牛油果、杏仁、腰果、豆腐、糙米和牛奶中也含有。", s: [1] }] },
        ],
      },
      {
        no: 2, title: "常见的服用目的",
        open: [
          { parts: [{ t: "常见的说法是助眠和防抽筋。但这一瓶正面没有提到睡眠，标注的是肌肉放松和心情平衡。", s: [6] }] },
        ],
        more: [
          { parts: [{ t: "瓶身正面还标注了心血管健康。以上均为厂商的表述。美国面向公众的医学百科 MedlinePlus 指出，镁对高血压、心脏病和糖尿病的作用仍在研究中，目前不建议为这些疾病服用镁补充剂。", s: [1] }] },
          { parts: [{ t: "因这些原因服用的人，可以携带瓶身咨询医生。" }] },
        ],
      },
      {
        no: 3, title: "作用与依据",
        open: [
          { key: "sleep", lead: "帮助睡眠：", parts: [{ t: "专门针对甘氨酸镁的试验，只读到一项，作用很小，尚无定论。", s: [2] }] },
          { key: "cramp", lead: "防止腿抽筋：", parts: [{ t: "五项试验合并来看，参加者多为中老年人，镁多半没有帮助。", s: [3] }] },
        ],
        more: [
          { key: "sleep", parts: [{ t: "该试验纳入 155 名睡眠不佳的人，均无慢性病，最大 65 岁，服用四周。失眠程度按量表评分，满分 28 分，越低表示睡眠越好。服用镁的一组下降 3.9 分，服用不含镁胶囊的一组下降 2.3 分。", s: [2] }] },
          { key: "sleep", parts: [{ t: "其他形式的镁也有研究，但质量不高，结论不一。", s: [4] }, { t: "一份汇总纳入 151 名老年人，服用镁的人约早 17 分钟入睡，但试验质量低，不足以作为依据。", s: [10] }] },
          { key: "cramp", parts: [{ t: "在抽筋的试验中，四周后，服用与未服用镁的人每周抽筋次数相近。这一问题已有研究，未见明显作用。", s: [3] }] },
          { key: "cramp", parts: [{ t: "孕期抽筋需要另外看待，几项试验结果不一。如腿部经常抽筋，请专门告知医生。", s: [3] }] },
        ],
      },
      {
        no: 4, title: "睡眠改善，是镁的作用吗？",
        open: [
          { parts: [{ t: "不一定。在上述助眠试验中，服用不含镁胶囊的人睡眠也有改善，改善的分数超过镁组的一半。", s: [2] }] },
        ],
        more: [
          { parts: [{ t: "睡眠本来就时好时坏。如需观察，可以记录能够计数的内容：入睡所需时间、夜间醒来次数和抽筋次数。" }] },
          { parts: [{ t: "即使记录详细，也无法区分是镁的作用，还是天气转凉或下午少喝一杯茶的影响。但与医生沟通时，这些记录比“好像好一些”更有用。" }] },
          { parts: [{ t: "没有变化也是一种结果，如实告知医生即可。" }] },
        ],
      },
      {
        no: 5, title: "如何服用？",
        open: [
          { parts: [{ t: "每日用量和服用方式尚未核实。请以瓶身背面为准，如有疑问请咨询药师。瓶身正面标注的 250 毫克镁，是三粒的合计含量。", s: [6] }] },
        ],
        more: [
          { parts: [{ t: "厂商页面无法打开，瓶身背面的标签也尚未读到，因此暂时无法说明。" }] },
          { parts: [{ t: "必须在睡前服用吗？上述助眠试验安排在睡前服用，但没有与其他时间比较，无法判断睡前是否更好。请以标签为准，如有疑问请咨询药师。" }] },
        ],
      },
      {
        no: 6, title: "过量与不适",
        open: [
          { parts: [{ t: "最容易察觉的是腹泻、恶心和腹部绞痛。", s: [4] }, { t: "常有人说甘氨酸镁不伤肠胃，但真正做过比较的研究很少，人数也少，尚无定论。", s: [11,12] }] },
        ],
        more: [
          { parts: [{ t: "如肠胃持续不适，请携带瓶身咨询。镁的摄入量需要合并计算，包括这一瓶、复合维生素、胃药和泻药。" }] },
          { parts: [{ t: "摄入量极大时，会出现心律紊乱，严重时心跳停止。镁过量，多半是因为补充剂或含镁的泻药服用过多。", s: [1,4] }] },
          { parts: [{ t: "有几类药物需要咨询药师是否错开时间，例如环丙沙星（抗生素）、阿仑膦酸钠（治疗骨质疏松）和左甲状腺素（治疗甲状腺疾病）。请对照家中的药盒，名称不同的同类药物也需要咨询。", s: [5,13] }] },
        ],
      },
      {
        no: 7, title: "需要服用多久？",
        open: [
          { parts: [{ t: "上述助眠试验只持续四周，服用数年的影响没有读到资料。如最初的问题已经解决，请咨询是否还要服用。开始服用新药、肾功能有变化或准备手术时，也请咨询。" }] },
        ],
        more: [
          { parts: [{ t: "如问题仍在且没有改善，也可以询问医生：“它对我到底有没有用？”长期睡眠不佳，请单独就诊，不要只依靠镁。" }] },
          { parts: [{ t: "如豆类和绿叶菜比以前吃得多，也可以一并告知。" }] },
          { parts: [{ t: "服用几周、停用几周的说法，没找到依据。", s: [7] }] },
        ],
      },
      {
        no: 8, title: "三粒胶囊中都是镁吗？",
        open: [
          { parts: [{ t: "不全是。镁不会单独存在，需要与其他成分结合，在甘氨酸镁中就是甘氨酸。名称最后的“镁”字，指的才是镁。", s: [8] }] },
        ],
        more: [
          { parts: [{ t: "结合成分的重量不同。氧很轻，氧化镁中六成是镁。甘氨酸重得多，且一个镁需要结合两个甘氨酸，因此甘氨酸镁中的镁只占一成四。", s: [8] }] },
          { figure: true },
          { parts: [{ t: "这一瓶是否全部为甘氨酸镁，需要查看瓶身背面。可以携带瓶身询问药师：“其中有没有掺入其他形式的镁？”" }] },
          { parts: [{ t: "购买时，请确认标注的数字是镁的含量，还是包括结合成分的总重量。重量多少，不代表品质高低。" }] },
          { parts: [{ t: "瓶身正面还标注“高吸收”。比较不同形式镁的研究不多，结果也不一致。有一篇综述认为，与哪种成分结合，没有普遍认为的那么重要。", s: [9] }] },
        ],
      },
      {
        no: 9, title: "参考资料与日期",
        open: [
          { parts: [{ t: "12 份资料，以及我们的一份研究笔记，部分读了全文，部分只读了摘要，整理于 2026-12-23。尚未经药师审阅。" }] },
        ],
        more: [],
      },
    ],
    sources: [
      { name: "MedlinePlus 医学百科《饮食中的镁》，2025-01-21 审阅", url: "https://medlineplus.gov/ency/article/002423.htm", read: "全文已读", usedFor: "身体用镁做什么，食物，缺镁少见，不建议为心脏病等吃，肾，镁过多的来路" },
      { name: "Schuster 等，甘氨酸镁与睡眠的随机试验，2025", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12412596/", read: "全文已读 · 一位作者的公司接受保健品企业经费，肾不好的人没有参加，别的几项量表没看到差别", usedFor: "155 人、四周、3.9 分对 2.3 分、效果小。「一半多」是我们算的" },
      { name: "Cochrane 汇总 CD009402，2020 年，镁与抽筋", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8094171/", read: "全文已打开，读了结果和讨论 · 把握中等，用的是各种镁，不专指甘氨酸镁，其中一项是打点滴", usedFor: "中老年人的五项试验，孕期说法不一" },
      { name: "NIH NCCIH《睡眠问题须知》，镁一节", url: "https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches", read: "这一节已读", usedFor: "其他形式的镁与睡眠，腹泻、恶心、绞痛，摄入量极大时心律紊乱、心跳停止" },
      { name: "MedlinePlus 药物信息：环丙沙星、阿仑膦酸钠", url: "https://medlineplus.gov/druginfo/meds/a688016.html", read: "相关段落已读 · 两页都没点名镁补充剂", usedFor: "错开时间，问药师" },
      { name: "瓶子正面的照片，和标签库 295321 号（复合维生素）", url: "https://api.ods.od.nih.gov/dsld/v9/label/295321", read: "照片已读，记录全文已读，还没和瓶子对过", usedFor: "每三粒 250 毫克，肌肉放松、心情平衡、心血管，没提睡觉，高吸收。复合维生素里也有一点镁" },
      { name: "补充剂停用与复查的研究笔记", url: null, read: "研究笔记，列了各份资料的阅读情况", usedFor: "没找到歇一阵的依据，也没找到固定的期限" },
      { name: "PubChem 分子量记录：氧化镁、柠檬酸镁、甘氨酸镁", url: "https://pubchem.ncbi.nlm.nih.gov/", read: "记录已读 · 占比是我们自己算的", usedFor: "六成、一成四" },
      { name: "Schuchardt 与 Hahn，镁的吸收综述，2017", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5652077/", read: "全文已读 · 没有点名甘氨酸镁", usedFor: "与哪种成分结合，没有普遍认为的那么重要" },
      { name: "Mah 等，镁与老年人睡眠的汇总，2021", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8053283/", read: "全文已打开，读了结果和局限 · 质量低，有的很低", usedFor: "151 位老年人，入睡快了大约 17 分钟" },
      { name: "Schuette 等，甘氨酸镁和氧化镁的比较，1994", url: "https://pubmed.ncbi.nlm.nih.gov/7815675/", read: "只读了摘要 · 12 个做过肠道手术的人", usedFor: "不伤肠胃：在这一项研究中，不适比氧化镁少一些" },
      { name: "Pajuelo 等，几种镁的比较，2024", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11677548/", read: "读了讲不适的几节 · 40 个健康人，厂家出钱", usedFor: "不伤肠胃：在这一项研究中，服用甘氨酸镁后感到胃部沉重的人，比服用厂家自有产品的多" },
      { name: "DailyMed，左甲状腺素的药品说明", url: "https://dailymed.nlm.nih.gov/", read: "相关段落已读 · 点名的是含镁的胃药，没点名镁补充剂", usedFor: "治甲状腺的药，问药师要不要错开" },
    ],
    unread: "未读到的资料：这一瓶背面的标签和注意事项，以及厂商页面和 NIH ODS 的镁说明（均拒绝访问）。",
  },
  multivitamin: {
    today: "维生素用量很小，身体运转却离不开",
    ask: {
      title: "先问医生",
      sheet: "服用抗凝药（如华法林）、怀孕或备孕、吸烟或曾经吸烟、患有慢性疾病。",
      article: [
        { parts: [{ t: "正在服用抗凝药（如华法林）：复合维生素中常有维生素 K，可能影响药效。请先咨询医生或药师。", s: [1,3] }] },
        { parts: [{ t: "怀孕、备孕或哺乳：过量的维生素 A（视黄醇形式）会增加出生缺陷的风险。请让医生查看标签。", s: [1,6] }] },
        { parts: [{ t: "吸烟或曾经吸烟：少数研究发现，大剂量维生素 A 或 β-胡萝卜素与肺癌风险增加有关。", s: [1] }] },
        { parts: [{ t: "患有慢性疾病，或正在服用其他药物：公开标签提醒，请先告知专业人士。", s: [6] }] },
      ],
    },
    lead: "把多种维生素和矿物质放进一片，配方由厂家决定。",
    rows: [
      { id: "ev", part: 3, title: "作用与依据", lines: [{ key: "diet", t: "饮食中摄入不足时，可以考虑用它补足。" }, { key: "prevent", t: "预防心脏病或癌症：证据不足。" }] },
      { id: "know", part: 4, title: "判断效果", lines: [{ t: "没有感觉很常见，也说明不了是否有用。" }] },
      { id: "how", part: 5, title: "如何服用", lines: [{ t: "用量和服用方式请以瓶身为准。" }] },
      { id: "long", part: 7, title: "服用多久", lines: [{ t: "饮食改变、怀孕或用新药时，请再问。" }] },
    ],
    goals: [{ id: "diet", label: "饮食不均衡" }, { id: "energy", label: "精力" }, { id: "immune", label: "免疫" }, { id: "other", label: "其他" }],
    answers: {
      doctor: { line: "用量和服用时长请遵医嘱。", rows: ["how", "long"], parts: [5, 7] },
      family: { line: "家人推荐的补剂，也需要查看依据。", rows: ["ev"], parts: [3] },
      diet: { line: "先看哪些人可能用得上。", rows: ["ev"], parts: [3, 7], keys: ["diet"] },
      energy: { line: "关于精力，没有读到可靠的依据。", rows: ["ev", "know"], parts: [3, 4], keys: ["claim"] },
      immune: { line: "关于免疫，没有读到可靠的依据。", rows: ["ev"], parts: [3], keys: ["claim"] },
      other: { line: "你关注的问题，可能尚未查阅。", rows: ["ev"], parts: [3] },
      general: { line: "它不能代替多样的饮食。", rows: ["ev", "long"], parts: [3, 7], keys: ["prevent", "food"] },
      unsure: { line: "可以先了解其中有什么。", rows: [], parts: [1] },
    },
    title: "有必要服用复合维生素吗？",
    directionsUnread: true,
    parts: [
      {
        no: 1, title: "复合维生素是什么？",
        open: [
          { parts: [{ t: "它把多种维生素和矿物质放进一片。身体对每种维生素的需要量都很小，但生长和日常运转离不开它们。", s: [1,2] }] },
        ],
        more: [
          { parts: [{ t: "它们各有分工。例如维生素 K 参与凝血，叶酸与维生素 B12 一起帮助生成红细胞。", s: [2] }] },
          { parts: [{ t: "复合维生素没有统一配方，放哪些、放多少由厂家决定。因此名称相近的两瓶，内容可能不同，请以各自的标签为准。", s: [1] }] },
        ],
      },
      {
        no: 2, title: "常见的服用目的",
        open: [
          { parts: [{ t: "有人希望补足饮食，也有人为了免疫或精力。这一瓶正面标注的是免疫、能量和健康老去，这是厂商的表述。", s: [5] }] },
        ],
        more: [
          { parts: [{ t: "瓶身还标注适合 40 岁以上的女性。这是产品定位，不代表这个年龄的人都要服用。", s: [5] }] },
        ],
      },
      {
        no: 3, title: "作用与依据",
        open: [
          { key: "diet", lead: "可能用得上：", parts: [{ t: "饮食中摄入不足的人，例如吃得很少，或长期不吃某几类食物，可以考虑用它补足。部分身体状况下，医生也会安排补充。", s: [1] }] },
          { key: "prevent", lead: "依据不足：", parts: [{ t: "能否预防心脏病或癌症？美国预防服务工作组认为，现有证据不足以判断利弊。这一结论针对没有怀孕、也没有已知缺乏的成年人。", s: [4] }] },
          { key: "prevent", lead: "未见作用：", parts: [{ t: "九项试验合并后约五万人，服用者与未服用者的总死亡率没有明显差别。", s: [4] }] },
        ],
        more: [
          { key: "prevent", parts: [{ t: "多数研究发现，它对各种健康问题的影响很小，或没有影响。生活习惯较好的人也更常服用，因此这类研究不易分辨。", s: [1] }] },
          { key: "claim", parts: [{ t: "关于免疫和精力，没有读到针对这一瓶的可靠研究。瓶身的说法不能当作已经证实的效果。" }] },
          { key: "food", parts: [{ t: "食物中还有膳食纤维等成分，复合维生素不能代替多样的饮食。", s: [1] }] },
          { parts: [{ t: "记忆力和寿命方面另有两项研究，我们还没读到全文，先不下结论。", s: [9,10] }] },
        ],
      },
      {
        no: 4, title: "没有感觉，代表没有作用吗？",
        open: [
          { parts: [{ t: "没有感觉很常见，也说明不了是否有用。读到的资料没有提到，服用后会出现可以感觉到的变化。", s: [1] }] },
        ],
        more: [
          { parts: [{ t: "能够查证的是有没有缺乏。是否需要验血、查哪几项，可以请医生判断。" }] },
          { parts: [{ t: "如果觉得精神好了一些，也可能与睡眠、饮食或季节有关，单凭感觉分不清。" }] },
          { parts: [{ t: "可以这样问医生：“按我平时吃的东西，哪些营养可能不够？”" }] },
        ],
      },
      {
        no: 5, title: "如何服用？",
        open: [
          { parts: [{ t: "用量和服用方式请以瓶身为准。" }, { t: "公开标签库中，同名产品写明任何时间均可，空腹也可以。", s: [6], unverified: true }, { t: "这份资料尚未与你这一瓶核对。" }] },
        ],
        more: [
          { parts: [{ t: "维生素 A、D、E、K 与含油脂的食物同吃，更容易吸收。这是一般知识，不是这一瓶的要求。", s: [2] }] },
          { parts: [{ t: "放在早上，只是为了和其他补剂一起，少记一次。时间可以更改。" }] },
        ],
      },
      {
        no: 6, title: "可能的不适与风险",
        open: [
          { parts: [{ t: "NCCIH 认为，健康的人每天服用一份基础配方，不太可能带来健康风险。大剂量，或同时服用多种补剂，可能出现不良反应。", s: [1] }, { t: "同名产品还含有多种草本成分，是否属于“基础配方”，无法确认。", s: [6], unverified: true }] },
        ],
        more: [
          { parts: [{ t: "同一种营养素需要合并计算，包括其他补剂，以及添加了维生素的食品和饮料。", s: [1] }] },
          { parts: [{ t: "复合维生素服用过量时，铁和钙的影响最大。", s: [7] }, { t: "公开标签资料中，同名产品含少量钙，没有列出铁。", s: [6], unverified: true }] },
          { parts: [{ t: "维生素 A、D、E、K 会储存在体内，长期大量服用可能积累。", s: [2] }] },
          { parts: [{ t: "含铁的补剂是幼儿中毒的主要原因之一，请放在孩子拿不到的地方。", s: [1] }] },
        ],
      },
      {
        no: 7, title: "需要一直服用吗？",
        open: [
          { parts: [{ t: "没有读到明确的期限。饮食明显改变、怀孕或备孕、开始服用新药，或查出某种缺乏时，请重新咨询。" }] },
        ],
        more: [
          { parts: [{ t: "上述九项试验中，最大的一项随访时间约三年半。更长时间的资料，尚未逐一查阅。", s: [4] }] },
          { parts: [{ t: "如果当初是为了补足饮食，现在吃得更全面，也可以询问是否还有需要。" }] },
          { parts: [{ t: "如需手术，请尽早告知医生正在服用的所有药物和补剂。", s: [8] }] },
        ],
      },
      {
        no: 8, title: "标签上的草本成分是什么？",
        open: [
          { parts: [{ t: "公开标签库中，同名产品除维生素和矿物质外，还列出五组草本混合物。每组只写明总量，没有分别标注各成分的含量。", s: [6], unverified: true }] },
        ],
        more: [
          { parts: [{ t: "其中有圣洁莓、红车轴草、山楂、玛咖和五味子等。", s: [6], unverified: true }, { t: "它们与药物的关系尚未核对，不代表没有影响。" }] },
          { parts: [{ t: "如患有与激素有关的疾病，或正在服药，请把成分表一并带给医生或药师。" }] },
          { parts: [{ t: "叶酸按“膳食叶酸当量”标注，与普通的微克数不能直接相比。", s: [6], unverified: true }] },
        ],
      },
      {
        no: 9, title: "参考资料与日期",
        open: [
          { parts: [{ t: "10 份资料，部分读了全文，部分只读了摘要，整理于 2026-12-23。尚未经药师审阅。" }] },
        ],
        more: [],
      },
    ],
    sources: [
      { name: "NIH NCCIH《维生素和矿物质》", url: "https://www.nccih.nih.gov/health/vitamins-and-minerals", read: "全文已读", usedFor: "没有统一配方，哪些人可以考虑，多数研究影响很小，基础配方与大剂量，抗凝药，维生素 A 与怀孕、吸烟，幼儿误服铁" },
      { name: "MedlinePlus 医学百科《维生素》", url: "https://medlineplus.gov/ency/article/002399.htm", read: "全文已读", usedFor: "各种维生素的分工，与油脂同吃，脂溶性维生素会积累" },
      { name: "MedlinePlus 医学百科《维生素 K》", url: "https://medlineplus.gov/ency/article/002407.htm", read: "全文已读", usedFor: "维生素 K 与华法林一类药物" },
      { name: "美国预防服务工作组，维生素和矿物质补充剂，2022 年", url: "https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/vitamin-supplementation-to-prevent-cvd-and-cancer-preventive-medication", read: "全文已读", usedFor: "心脏病与癌症证据不足，九项试验 51550 人的总死亡率，最大一项随访 3.6 年（中位数）" },
      { name: "瓶子正面的照片", url: null, read: "已读", usedFor: "免疫、能量、健康老去，40 岁以上女性" },
      { name: "美国 NIH 标签库 295321 号，New Chapter Every Woman's One Daily 40+", url: "https://api.ods.od.nih.gov/dsld/v9/label/295321", read: "记录全文已读 · 还没和你这瓶对过。库中另有一个版本，部分含量不同", usedFor: "任何时间服用，标签上的提醒，钙和铁，草本混合物，叶酸的单位" },
      { name: "MedlinePlus 医学百科《复合维生素过量》", url: "https://medlineplus.gov/ency/article/002596.htm", read: "全文已读", usedFor: "过量时影响最大的是铁和钙" },
      { name: "NIH NCCIH《聪明地用补充剂》", url: "https://www.nccih.nih.gov/health/using-dietary-supplements-wisely", read: "全文已读", usedFor: "手术前早点告诉医生" },
      { name: "Vyas 等，复合维生素与认知，2024", url: "https://pubmed.ncbi.nlm.nih.gov/38244989/", read: "只读了摘要，所以不拿它下结论", usedFor: "记忆力，暂不下结论" },
      { name: "Loftfield 等，复合维生素与死亡率，2024", url: "https://pubmed.ncbi.nlm.nih.gov/38922615/", read: "只读了摘要，所以不拿它下结论", usedFor: "寿命，暂不下结论" },
    ],
    unread: "未读到的资料：这一瓶背面的标签，第 9、10 份的全文，以及 NIH ODS 的维生素说明（网站拒绝访问）。",
  },
  biosil: {
    today: "主要成分可能是硅，作用还没有定论",
    ask: {
      title: "请先确认",
      sheet: "先核对瓶身，确认是否为 BioSil。正在服药、患病、怀孕或哺乳，请先咨询医生。",
      article: [
        { parts: [{ t: "尚未确认这一瓶是否为 BioSil。请先核对瓶身名称，名称一致时，以下内容才适用。" }] },
        { parts: [{ t: "正在服用处方药，或患有疾病：公开标签提醒，请先咨询医生或药师。", s: [1] }] },
        { parts: [{ t: "怀孕、备孕或哺乳：许多补剂没有在这些人中研究过，请先咨询医生。", s: [7] }] },
      ],
    },
    lead: "公开标签显示，它含硅和胆碱，没有列出胶原蛋白。",
    rows: [
      { id: "ev", part: 3, title: "作用与依据", lines: [{ key: "look", t: "头发、皮肤和指甲：还没读到全文，先不下结论。" }, { key: "bone", t: "骨骼：一项试验，多数指标无明显差别。" }] },
      { id: "know", part: 4, title: "判断效果", lines: [{ t: "影响因素很多，难以归因于它。" }] },
      { id: "how", part: 5, title: "如何服用", lines: [{ t: "用量和服用方式请以瓶身为准。" }] },
      { id: "long", part: 7, title: "服用多久", lines: [{ t: "没有读到期限，请定期再问。" }] },
    ],
    goals: [{ id: "hair", label: "头发" }, { id: "skin", label: "皮肤" }, { id: "nails", label: "指甲" }, { id: "other", label: "其他" }],
    answers: {
      doctor: { line: "用量和服用时长请遵医嘱。", rows: ["how", "long"], parts: [5, 7] },
      family: { line: "可以先看成分，再看依据。", rows: ["ev"], parts: [1, 3] },
      hair: { line: "如近期脱发增多，请直接就诊。", rows: ["ev", "know"], parts: [3, 4], keys: ["look"] },
      skin: { line: "先看皮肤方面查到了什么。", rows: ["ev", "know"], parts: [3, 4], keys: ["look"] },
      nails: { line: "先看指甲方面查到了什么。", rows: ["ev", "know"], parts: [3, 4], keys: ["nails", "look"] },
      other: { line: "你关注的问题，可能尚未查阅。", rows: ["ev"], parts: [3] },
      general: { line: "先了解它含有什么。", rows: ["ev", "long"], parts: [1, 3] },
      unsure: { line: "可以先了解它是什么。", rows: [], parts: [1] },
    },
    title: "BioSil 对头发、皮肤和指甲有用吗？",
    directionsUnread: true,
    parts: [
      {
        no: 1, title: "BioSil 是什么？",
        open: [
          { parts: [{ t: "公开标签资料显示，同名产品含硅和胆碱，没有列出胶原蛋白。名称中的“胶原生成”，是厂商希望表达它能促进身体自己生成胶原。", s: [1], unverified: true }] },
        ],
        more: [
          { parts: [{ t: "硅在人体中具体起什么作用，权威资料的原文没能打开，暂时无法说明。" }] },
          { parts: [{ t: "美国国家科学院的参考表指出，没有理由在补剂中添加硅。这说的是硅，不是这一瓶。", s: [3] }] },
        ],
      },
      {
        no: 2, title: "常见的服用目的",
        open: [
          { parts: [{ t: "多半为了头发、皮肤和指甲，瓶身正面也是这样标注的，还写有“临床证明”。这是厂商的表述。", s: [2] }] },
        ],
        more: [
          { parts: [{ t: "“临床证明”只说明做过试验，看不出效果有多大，也看不出参加试验的是哪些人。" }] },
        ],
      },
      {
        no: 3, title: "作用与依据",
        open: [
          { key: "look", lead: "头发和皮肤：", parts: [{ t: "有两项小型试验，我们还没读到全文，先不下结论。这不代表它没有用，只是现在还无法说明。", s: [4,5] }] },
          { key: "bone", lead: "骨骼：", parts: [{ t: "一项为期一年的试验，请骨量偏低的女性在钙和维生素 D 之外加服硅。胶原生成的一项血液指标有差别，骨密度总体没有明显变化。", s: [6] }] },
        ],
        more: [
          { key: "nails", parts: [{ t: "指甲方面，其中一项小型试验也有涉及，同样还没读到全文，先不下结论。", s: [4] }] },
          { key: "bone", parts: [{ t: "骨骼试验有 184 人参加，136 人完成。产品由厂商提供，厂商也参与了试验安排。它没有考察头发、皮肤或指甲。", s: [6] }] },
          { key: "bone", parts: [{ t: "事后单独分析其中一部分人时，髋部有一处骨密度出现差别。这类分析只能作为线索，不能当作结论。", s: [6] }] },
        ],
      },
      {
        no: 4, title: "头发变好了，是它的作用吗？",
        open: [
          { parts: [{ t: "很难确定。年龄、季节、激素、饮食和护理方式都会影响头发、皮肤和指甲，仅凭观察无法归因于某一种补剂。" }] },
        ],
        more: [
          { parts: [{ t: "如需观察，可以在相同光线下定期拍照，并记下同一时期的其他变化。" }] },
          { parts: [{ t: "如近期脱发明显增多，或指甲形状、颜色改变，请直接就诊，不要等待补剂起效。" }] },
        ],
      },
      {
        no: 5, title: "如何服用？",
        open: [
          { parts: [{ t: "用量和服用方式请以瓶身为准。" }, { t: "公开标签没有说明是否随餐。", s: [1], unverified: true }, { t: "商品页面写随不随餐都可以。两者都尚未与你这一瓶核对。" }] },
        ],
        more: [
          { parts: [{ t: "公开标签来自 120 粒装，你这一瓶正面标注 90 粒，可能不是同一版标签。", s: [1,2] }] },
          { parts: [{ t: "安排在早晚各一次，是依照商品页面。具体几点，没有读到要求。" }] },
        ],
      },
      {
        no: 6, title: "可能的不适与风险",
        open: [
          { parts: [{ t: "美国国家科学院的参考表指出，硅没有被证明对人有不良影响。但因为数据不足，它没有为硅设定上限，并提醒需要更加谨慎。", s: [3] }] },
        ],
        more: [
          { parts: [{ t: "上述骨骼试验中，没有不良事件被判断为与产品有关。参加者除骨量偏低外基本健康，因此不能代表所有人。", s: [6] }] },
          { parts: [{ t: "这一瓶与药物的关系尚未核对，不代表没有影响。" }] },
          { parts: [{ t: "如服用后出现不适，请携带瓶身咨询医生或药师。" }] },
        ],
      },
      {
        no: 7, title: "需要服用多久？",
        open: [
          { parts: [{ t: "没有读到明确的期限。读过全文的试验持续一年，更长时间的情况不清楚。", s: [6] }] },
        ],
        more: [
          { parts: [{ t: "如果服用一段时间后看不出变化，可以询问药师是否还有必要。" }] },
          { parts: [{ t: "开始服用新药、准备手术、怀孕或备孕时，请重新咨询。" }] },
        ],
      },
      {
        no: 8, title: "它和胶原蛋白补剂一样吗？",
        open: [
          { parts: [{ t: "不一样。胶原蛋白是蛋白质，硅是一种元素。", s: [1] }, { t: "公开标签资料中，每粒含硅 5 毫克，成分表里没有胶原蛋白。", s: [1], unverified: true }] },
        ],
        more: [
          { parts: [{ t: "标签上的“ch-OSA”，指用胆碱稳定的原硅酸，是这种硅的名称。", s: [1,6] }] },
          { parts: [{ t: "如果你想补充的是胶原蛋白，可以先携带瓶身询问药师。" }] },
        ],
      },
      {
        no: 9, title: "参考资料与日期",
        open: [
          { parts: [{ t: "7 份资料，部分读了全文，部分只读了摘要，整理于 2026-12-23。尚未经药师审阅。" }] },
        ],
        more: [],
      },
    ],
    sources: [
      { name: "美国 NIH 标签库 334679 号，BioSil Collagen Generator", url: "https://api.ods.od.nih.gov/dsld/v9/label/334679", read: "记录全文已读 · 120 粒装，还没和你这瓶对过", usedFor: "成分、每粒含硅量、服用方法、标签上的提醒" },
      { name: "瓶子正面的照片", url: null, read: "已读", usedFor: "头发、皮肤、指甲，临床证明，90 粒" },
      { name: "美国国家科学院，膳食参考摄入量上限表", url: "https://www.nationalacademies.org/cdn/materials/9fb9faeb-1faf-41d1-b2f7-381c9b8bdbef", read: "全文已读 · 这份文件自称是未校对的预印稿", usedFor: "没有理由在补剂中添加硅，没有设定上限的原因" },
      { name: "Barel 等，皮肤、指甲和头发的试验，2005", url: "https://pubmed.ncbi.nlm.nih.gov/16205932/", read: "只读了摘要，所以不拿它下结论", usedFor: "皮肤、指甲和头发，暂不下结论" },
      { name: "Wickett 等，头发的试验，2007", url: "https://pubmed.ncbi.nlm.nih.gov/17960402/", read: "只读了摘要，所以不拿它下结论", usedFor: "头发，暂不下结论" },
      { name: "Spector 等，硅与骨骼的随机试验，2008", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2442067/", read: "全文已读 · 产品由厂商提供，分组也由厂商完成", usedFor: "骨骼指标、骨密度、持续一年、参加人数" },
      { name: "NIH NCCIH《聪明地用补充剂》", url: "https://www.nccih.nih.gov/health/using-dietary-supplements-wisely", read: "全文已读", usedFor: "许多补剂没有在怀孕或哺乳的人中研究过" },
    ],
    unread: "未读到的资料：这一瓶背面的标签，第 4、5 份的全文，以及美国和欧洲关于硅的两份专门报告（没能打开）。",
  },
  theanine: {
    today: "茶叶中的氨基酸，可能影响大脑信号",
    ask: {
      title: "先问医生",
      sheet: "服用降压药、安眠药或镇静药，怀孕、备孕或哺乳，患有疾病，或未满 18 岁。",
      article: [
        { parts: [{ t: "正在服用降压药：茶氨酸可能降低血压，同时服用时，血压可能过低。", s: [1] }] },
        { parts: [{ t: "正在服用安眠药或镇静药：有人担心困倦会加重。多数研究没有看到这一影响，但仍需谨慎。", s: [1] }] },
        { parts: [{ t: "怀孕、备孕或哺乳：可靠资料不足，MedlinePlus 的说法是避免使用。请先咨询医生。", s: [1] }] },
        { parts: [{ t: "未满 18 岁，或患有疾病：公开标签提醒，请先咨询专业人士。", s: [3] }] },
      ],
    },
    lead: "茶叶中天然含有它。常有人为放松、睡眠或专注服用。",
    rows: [
      { id: "ev", part: 3, title: "作用与依据", lines: [{ key: "focus", t: "专注：健康的人服用，可能有些帮助。" }, { key: "relax", t: "放松、焦虑：没有可靠的依据。" }, { key: "sleep", t: "睡眠：只有小型试验，尚无定论。" }] },
      { id: "know", part: 4, title: "判断效果", lines: [{ t: "放松也可能来自休息，难以区分。" }] },
      { id: "how", part: 5, title: "如何服用", lines: [{ t: "用量和服用方式请以瓶身为准。" }] },
      { id: "long", part: 7, title: "服用多久", lines: [{ t: "研究多为数周，更久的情况不清楚。" }] },
    ],
    goals: [{ id: "relax", label: "放松" }, { id: "sleep", label: "睡眠" }, { id: "focus", label: "专注" }, { id: "other", label: "其他" }],
    answers: {
      doctor: { line: "用量和服用时长请遵医嘱。", rows: ["how", "long"], parts: [5, 7] },
      family: { line: "家人推荐的补剂，也需要查看依据。", rows: ["ev"], parts: [3] },
      relax: { line: "先看放松方面的依据。", rows: ["ev", "know"], parts: [3, 4], keys: ["relax"] },
      sleep: { line: "先看睡眠方面的依据。", rows: ["ev", "know"], parts: [3, 4], keys: ["sleep"] },
      focus: { line: "先看专注方面的依据。", rows: ["ev"], parts: [3], keys: ["focus"] },
      other: { line: "你关注的问题，可能尚未查阅。", rows: ["ev"], parts: [3] },
      general: { line: "它不是人体必需的营养素。", rows: ["ev", "long"], parts: [1, 7] },
      unsure: { line: "可以先了解茶氨酸是什么。", rows: [], parts: [1] },
    },
    title: "茶氨酸能帮助放松和睡眠吗？",
    directionsUnread: true,
    parts: [
      {
        no: 1, title: "茶氨酸是什么？",
        open: [
          { parts: [{ t: "茶氨酸是茶叶和部分蘑菇中含有的一种氨基酸。它与谷氨酸相似，而谷氨酸参与大脑中的信号传递。", s: [1] }] },
        ],
        more: [
          { parts: [{ t: "它有时像谷氨酸一样起作用，有时又会阻挡谷氨酸，还可能影响大脑中的其他几种化学物质。", s: [1] }, { t: "这不等于服用后一定会有感觉。" }] },
          { parts: [{ t: "它与维生素不同，资料中没有提到缺少它会怎样。", s: [1] }] },
        ],
      },
      {
        no: 2, title: "常见的服用目的",
        open: [
          { parts: [{ t: "常见的目的是放松、助眠和提高专注。这一瓶正面标注“促进放松”，这是厂商的表述。", s: [4] }] },
        ],
        more: [
          { parts: [{ t: "也有人因家人推荐而服用。可以根据服用原因，先看相应的内容。" }] },
        ],
      },
      {
        no: 3, title: "作用与依据",
        open: [
          { key: "focus", lead: "可能有作用：", parts: [{ t: "健康的人服用后，可能更容易保持专注。MedlinePlus 的评级是“可能有效”，不是已经证实。", s: [1] }] },
          { key: "relax", lead: "依据不足：", parts: [{ t: "用于焦虑或减压，MedlinePlus 认为没有可靠的科学依据。", s: [1] }] },
          { key: "sleep", lead: "尚无定论：", parts: [{ t: "一项试验请 30 名健康的成年人每晚服用，共四周。睡眠问卷中有几个小项改善较多，总分与安慰剂相比没有明显差别。", s: [2] }] },
        ],
        more: [
          { key: "relax", parts: [{ t: "同一项试验中，抑郁和焦虑问卷的分数在服用后有所下降，但与安慰剂相比，差别不明显。", s: [2] }] },
          { key: "focus", parts: [{ t: "该试验也做了认知测试，全体参加者中没有看到明显差别。茶氨酸与咖啡因同服是否更好，目前也不清楚。", s: [1,2] }] },
          { key: "sleep", parts: [{ t: "试验使用厂商的产品，部分作者任职于该厂商，参加的人也少。", s: [2] }] },
          { parts: [{ t: "近年另有几份汇总，涉及认知、睡眠和精神疾病。我们还没读到全文，先不下结论。", s: [5,6,7,8] }] },
        ],
      },
      {
        no: 4, title: "感觉放松了，是它的作用吗？",
        open: [
          { parts: [{ t: "不一定。放松程度每天都会变化，休息、环境和期待都有影响，单凭感觉难以区分。" }] },
        ],
        more: [
          { parts: [{ t: "如需观察，可以记录能够计数的内容，例如入睡所需时间、夜间醒来次数和白天是否困倦。" }] },
          { parts: [{ t: "如长期焦虑或失眠，请单独就诊，不要只依靠补剂。" }] },
        ],
      },
      {
        no: 5, title: "如何服用？",
        open: [
          { parts: [{ t: "用量和服用方式请以瓶身为准。" }, { t: "公开标签资料写空腹服用，用水或果汁送服。", s: [3], unverified: true }, { t: "这份资料尚未与你这一瓶核对。" }] },
        ],
        more: [
          { parts: [{ t: "标签没有说明为什么要空腹。MedlinePlus 指出，它与食物没有已知的相互影响。", s: [1,3] }] },
          { parts: [{ t: "放在下午两餐之间，是为了空腹。时间可以更改。" }] },
        ],
      },
      {
        no: 6, title: "可能的不适与风险",
        open: [
          { parts: [{ t: "可能出现头痛或困倦，通常较轻。", s: [1] }, { t: "它也可能降低血压，正在服用降压药的人需要先咨询医生。", s: [1] }] },
        ],
        more: [
          { parts: [{ t: "与其他可能降血压的补剂一起服用，血压可能降得更多。", s: [1] }] },
          { parts: [{ t: "如出现头晕或白天明显困倦，请携带瓶身咨询医生或药师。" }] },
        ],
      },
      {
        no: 7, title: "可以长期服用吗？",
        open: [
          { parts: [{ t: "目前不清楚。已有研究多为四至八周，更长时间的情况，MedlinePlus 也没有答案。", s: [1] }] },
        ],
        more: [
          { parts: [{ t: "八周是研究持续的时间，不是服用期限，也不代表之后没有问题。" }] },
          { parts: [{ t: "开始服用降压药或助眠药、怀孕或备孕、准备手术时，请重新咨询。" }] },
          { parts: [{ t: "如果当初的压力或睡眠问题已经改善，可以询问是否还有需要。" }] },
        ],
      },
      {
        no: 8, title: "标签上的 L-theanine 是什么？",
        open: [
          { parts: [{ t: "就是茶氨酸最常见的形式，另一种称为 D-theanine。这一瓶标注的 200 毫克，是每粒的含量。", s: [1,4] }] },
        ],
        more: [
          { parts: [{ t: "苏氨酸的英文是 threonine，与 theanine 只差几个字母，却是另一种氨基酸。购买时请看清名称。", s: [1] }] },
        ],
      },
      {
        no: 9, title: "参考资料与日期",
        open: [
          { parts: [{ t: "8 份资料，部分读了全文，部分只读了摘要，整理于 2026-12-23。尚未经药师审阅。" }] },
        ],
        more: [],
      },
    ],
    sources: [
      { name: "MedlinePlus《茶氨酸》", url: "https://medlineplus.gov/druginfo/natural/1053.html", read: "全文已读", usedFor: "是什么，专注的评级，焦虑和压力，不适，降压药和镇静药，怀孕和哺乳，食物，研究持续的时间" },
      { name: "Hidese 等，茶氨酸的随机试验，2019", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6836118/", read: "全文已读 · 30 人，厂商的产品，部分作者任职于厂商", usedFor: "睡眠、情绪问卷和认知测试" },
      { name: "美国 NIH 标签库 307738 号，Jarrow Formulas Theanine 200 mg", url: "https://api.ods.od.nih.gov/dsld/v9/label/307738", read: "记录全文已读 · 还没和你这瓶对过", usedFor: "空腹，标签上的提醒" },
      { name: "瓶子正面的照片", url: null, read: "已读", usedFor: "每粒 200 毫克，促进放松" },
      { name: "Gerolymos 等，31 项试验的汇总，2026", url: "https://pubmed.ncbi.nlm.nih.gov/42410082/", read: "只读了摘要，所以不拿它下结论", usedFor: "认知和情绪，暂不下结论" },
      { name: "Bulman 等，茶氨酸与睡眠的汇总，2025", url: "https://pubmed.ncbi.nlm.nih.gov/40056718/", read: "只读了摘要，所以不拿它下结论", usedFor: "睡眠，暂不下结论" },
      { name: "Cotter 等，茶氨酸与睡眠的综述，2025", url: "https://pubmed.ncbi.nlm.nih.gov/41176609/", read: "只读了摘要，所以不拿它下结论", usedFor: "睡眠，暂不下结论" },
      { name: "Moshfeghinia 等，茶氨酸与精神疾病的综述，2024", url: "https://pubmed.ncbi.nlm.nih.gov/39633316/", read: "只读了摘要，所以不拿它下结论", usedFor: "精神疾病，暂不下结论" },
    ],
    unread: "未读到的资料：这一瓶背面的标签，以及第 5 至 8 份的全文。",
  },
};

export const EXPLAIN_IDS: string[] = Object.keys(CONTENT);

export function explanationOf(id: string): Explanation | null {
  return Object.hasOwn(CONTENT, id) ? CONTENT[id] : null;
}

/** Saved in `ItemState.whyDetail` when the question was put aside. */
export const WHY_SKIPPED = "skipped";

/** The five answers offered here, in order. A sixth one, 体检发现缺乏, can be given on the supplement's page. */
export const WHY_OFFERED: WhyStarted[] = ["doctor", "family", "goal", "general", "unsure"];

/** Which answer applies, or null: nothing answered, or a goal nobody named yet. */
export function lensKey(id: string, why: WhyStarted | undefined, detail: string | undefined): string | null {
  const e = explanationOf(id);
  if (!e || !why) return null;
  if (why === "goal") return e.goals.some((g) => g.id === detail) ? detail as string : null;
  return why === "deficiency" ? "doctor" : why;
}

function first<T>(all: T[], picked: T[]): T[] {
  return [...picked.filter((x) => all.includes(x)), ...all.filter((x) => !picked.includes(x))];
}

function byKeys<T extends object>(list: T[], keys: string[] | undefined): T[] {
  if (!keys) return list;
  const rank = (l: T) => { const i = "key" in l && typeof l.key === "string" ? keys.indexOf(l.key) : -1; return i < 0 ? keys.length : i; };
  return list.map((l, i) => ({ l, i })).sort((a, b) => rank(a.l) - rank(b.l) || a.i - b.i).map((x) => x.l);
}

export type Arranged = {
  lens: Lens | null;
  /** The answer 其实我也不知道 marks the first sentence. */
  leadMarked: boolean;
  rows: (SheetRow & { marked: boolean })[];
  parts: (Part & { marked: boolean })[];
};

/** The same explanation in the order that fits the answer. Every sentence is there for every answer. */
export function arrange(id: string, key: string | null): Arranged | null {
  const e = explanationOf(id);
  if (!e) return null;
  const lens = key !== null && Object.hasOwn(e.answers, key) ? e.answers[key] : null;
  const rows = first(e.rows.map((r) => r.id), lens?.rows ?? []).map((r) => e.rows.find((x) => x.id === r)!);
  const parts = first(e.parts.map((p) => p.no), lens?.parts ?? []).map((n) => e.parts.find((x) => x.no === n)!);
  return {
    lens,
    leadMarked: key === "unsure",
    rows: rows.map((r) => ({ ...r, lines: byKeys(r.lines, lens?.keys), marked: Boolean(lens?.rows.includes(r.id)) })),
    parts: parts.map((p) => ({ ...p, title: (OPTIONAL_PARTS.includes(p.no) ? OPTIONAL : "") + p.title, open: byKeys(p.open, lens?.keys), more: byKeys(p.more, lens?.keys), marked: Boolean(lens?.parts.includes(p.no)) })),
  };
}

export const lineText = (l: TextLine): string => (l.lead ?? "") + l.parts.map((p) => p.t).join("");
