// The explanations of fish oil and magnesium glycinate, revision 3.3: the one place their wording lives.
// Three depths: `today` (one line), the sheet (ask.sheet, lead, rows) and the article (ask.article, nine parts).
// Text: docs/editorial/03-fish-oil-and-magnesium.md. Why each claim is worded as it is: docs/editorial/07 and 08.
//
// Rules (tested in explain.test.ts):
// - The safety box comes first at both depths and never folds.
// - The answer to "你当初为什么开始吃它？" moves and marks lines. It never adds, removes or rewrites one.
// - What was not verified is not stated: it is left out, or it is a question for a pharmacist.
// - A source read only as an abstract never carries a finding: it is an open question, or a question for a
//   doctor or pharmacist when it is a possible harm (tested in explain-evidence.test.ts).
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
  /** How to take it was not verified anywhere: no number and no meal is shown until the person copied them from the bottle. */
  directionsUnread?: true;
  parts: Part[];
  sources: ExplainSource[];
  unread: string;
};

export const TODAY_MAX = 20;
export const SHEET_MAX = 180;

export const EXPLAIN = {
  why: "你当初为什么开始吃它？",
  pick: "选一个",
  skip: "跳过",
  clear: "不选了",
  change: "改",
  back: "返回",
  later: "当初为什么吃，想说再点",
  goal: "想改善哪一件？",
  readAll: "读整篇",
  more: "展开",
  less: "收起",
  compiled: "资料整理于 2026-12-23，药师还没看过",
  /** On every article. It stays until a pharmacist has read the text. */
  notReviewed: "这一篇还没有药师看过。拿不准的，带着瓶子去问药师。",
  /** Takes the place of the direction once the person copied it from the bottle. */
  howConfirmed: "你对着瓶身核对过了，照瓶身写的来。",
  /** Where an amount would stand while `directionsUnread` holds. */
  directionsUnread: "一次几粒、怎么吃，还没核实到。以瓶子背面为准。",
  usedFor: "用在：",
} as const;

const CONTENT: Record<string, Explanation> = {
  omega: {
    today: "细胞外面那层膜，要用到这类油脂来搭",
    ask: {
      title: "先问医生",
      sheet: "在吃防血栓的药（华法林、阿司匹林），快做手术，对鱼或碘过敏，有过心跳不齐。",
      article: [
        { parts: [{ t: "在吃防血栓的药（华法林、阿司匹林这类），快做手术，或者对碘过敏。", s: [3] }] },
        { parts: [{ t: "对鱼过敏：里面的油、外面的胶囊壳（鱼明胶），都来自鱼。", s: [4] }] },
        { parts: [{ t: "有过心跳不齐，或者心脏有过毛病。", s: [5] }] },
      ],
    },
    lead: "鱼油里有一类油脂，叫 Omega-3。细胞外面那层膜要用它。常有人为心脏、血脂吃它。",
    rows: [
      { id: "ev", part: 3, title: "哪些靠得住", lines: [{ key: "tg", t: "甘油三酯（一种血脂）能降一些。" }, { key: "heart", t: "冠心病，好处很小。" }, { key: "stroke", t: "防中风，没看到明显用处。" }] },
      { id: "know", part: 4, title: "没感觉？", lines: [{ t: "凭感觉说不准，血脂得化验。" }] },
      { id: "how", part: 5, title: "怎么吃", lines: [{ t: "公开标签资料：一天两粒，随餐。没对过你这一瓶。" }] },
      { id: "long", part: 7, title: "要吃多久", lines: [{ t: "开新药、做手术，都先问。" }] },
    ],
    goals: [{ id: "heart", label: "心脏" }, { id: "tg", label: "血脂" }, { id: "memory", label: "记性" }, { id: "other", label: "别的事" }],
    answers: {
      doctor: { line: "吃多少、吃多久，都听医生的。", rows: ["how", "long"], parts: [5, 7] },
      family: { line: "家里人惦记你，好处也得查一查。", rows: ["ev"], parts: [2, 3] },
      heart: { line: "和心脏有关的，都排到前面了。", rows: ["ev", "know"], parts: [3, 4], keys: ["heart", "stroke"] },
      tg: { line: "血脂的事，先看甘油三酯。", rows: ["ev", "know"], parts: [3, 4], keys: ["tg"] },
      memory: { line: "帮不帮得上记性，还没有定论。", rows: ["ev"], parts: [3], keys: ["memory"] },
      other: { line: "你想的那件，我们也许还没查到。", rows: ["ev"], parts: [3] },
      general: { line: "有些事上，吃鱼比吃胶囊更有依据。", rows: ["ev", "long"], parts: [3, 7], keys: ["food"] },
      unsure: { line: "说不上来也行，从头认识它。", rows: [], parts: [1] },
    },
    title: "鱼油吃了没感觉，怎么知道有没有用？",
    parts: [
      {
        no: 1, title: "它到底是什么？",
        open: [
          { parts: [{ t: "鱼油里有一类油脂，叫 Omega-3，海鱼里多。细胞外面那层膜要用它来搭，大脑和眼睛里尤其多。身体自己造得很少，主要靠吃进来。", s: [2,10] }] },
        ],
        more: [
          { parts: [{ t: "听见「大脑」两个字，可别盼着多吃就更聪明。记性的事查到哪儿了，写在「哪些好处靠得住」里。" }] },
          { parts: [{ t: "Omega-3 有好几种。鱼油里研究得最多的是 EPA 和 DHA，看标签时认得这两个名字就行。亚麻籽、核桃里的是另一种，叫 ALA。", s: [1] }] },
        ],
      },
      {
        no: 2, title: "大家冲着什么吃？",
        open: [
          { parts: [{ t: "这瓶正面写着心脏、大脑和免疫，那是厂家的话。平时常听人提的，还有血脂。", s: [4] }] },
        ],
        more: [
          { parts: [{ t: "原话是「为了心脏、大脑和免疫健康」，没说能治什么。" }] },
          { parts: [{ t: "也有人是医生让吃的，有人是孩子塞到手里的。为什么吃，就先看哪一条。" }] },
        ],
      },
      {
        no: 3, title: "哪些好处靠得住？",
        open: [
          { key: "tg", lead: "看得比较清楚的：", parts: [{ t: "血里的甘油三酯（一种血脂）会降一些，平均大约 15%。胆固醇和别的血脂，没看到变化。", s: [1] }, { t: "正吃着降脂药的，别拿鱼油顶替。", s: [1] }] },
          { key: "heart", lead: "很小的：", parts: [{ t: "有份汇总看了 86 项试验，补了一到七年，冠心病发作的人略少一点。这一条，依据还有限。", s: [1] }] },
          { key: "stroke", lead: "没看到的：", parts: [{ t: "防中风，没看到明显用处。", s: [1] }, { t: "能不能活得更久？有研究在看这件事，我们还没读到全文，先不下结论。", s: [6] }] },
        ],
        more: [
          { key: "tg", parts: [{ t: "甘油三酯那条，你这瓶能降多少，说不准。有的处方药也是 Omega-3 做的，成分和补充剂不一样，药的效果不能照搬过来。有资料说，本来就偏高的人可能用得上，这要和医生商量。", s: [1] }] },
          { key: "heart", parts: [{ t: "冠心病那条，是把十六万多人放在一起看出来的。有资料说，已经有心脏病的人可能得益，依据还有限，要由医生来看。", s: [1] }] },
          { key: "memory", parts: [{ t: "帮不帮得上记性，还没有定论。有的汇总在没病的人里看到一点苗头。另一份看的是已经得了阿尔茨海默病的人，没看到用处。", s: [1] }] },
          { key: "food", parts: [{ t: "多吃点鱼行不行？在有些健康问题上，吃海鲜的依据比吃胶囊更强。鱼里不光有油，端上桌的鱼，往往还顶掉了一盘别的菜。", s: [1] }] },
        ],
      },
      {
        no: 4, title: "没感觉，是没用吗？",
        open: [
          { parts: [{ t: "光凭感觉，说不准它有用还是没用。甘油三酯降没降，验了血才知道。眼睛干、关节痛也有人研究过，结果不一，还下不了结论。", s: [1] }] },
        ],
        more: [
          { parts: [{ t: "验血的数字降了，也先别急着给它记功。那阵子吃得清淡了、瘦了几斤、在吃别的药，都会让这个数动一动。" }] },
          { parts: [{ t: "手头有化验单，就带给医生看，问一句：「照我的血脂，鱼油对我有没有用？」" }] },
          { parts: [{ t: "自己能留意的，是有没有不舒服：嘴里返腥味、烧心、拉肚子。" }] },
        ],
      },
      {
        no: 5, title: "怎么吃？",
        open: [
          { parts: [{ t: "公开的标签库里，同名产品的记录写着：一天两粒，随餐。", s: [3], unverified: true }, { t: "这是公开标签资料，没对过你这一瓶。以瓶身为准。" }] },
        ],
        more: [
          { parts: [{ t: "写「未核对」，是因为两边对不上。瓶子正面写着鱼明胶胶囊，记录里只写了明胶，也许不是同一版标签。翻到瓶子背面看一眼，就清楚了。" }] },
          { parts: [{ t: "跟早饭还是跟晚饭，记录没说。医生另外交代过的，听医生的。" }] },
        ],
      },
      {
        no: 6, title: "会不会伤身？",
        open: [
          { parts: [{ t: "常见的是嘴里有腥味、烧心、拉肚子，多半不重。", s: [1] }, { t: "心跳的事要当真：几项大试验里，吃的人房颤（心跳乱了节奏的一种）略多一点，量大的更明显。", s: [5] }] },
        ],
        more: [
          { parts: [{ t: "上面说的「略多」，是七项大试验合起来的结果。", s: [5] }, { t: "到了 2026 年，又有一份更大的汇总，收了 35 项试验。房颤明显变多的，是心脏风险本来就高、量又大的人。量小的那些没看到明显增加，也没法说完全没有。这份汇总的作者里，有人在卖 Omega-3 的公司任职。", s: [9] }] },
          { parts: [{ t: "有过心跳问题的人，先问再吃。" }] },
          { parts: [{ t: "觉得心慌、心跳忽快忽慢，别自己猜是不是鱼油，去看医生。" }] },
        ],
      },
      {
        no: 7, title: "要一直吃下去吗？",
        open: [
          { parts: [{ t: "该吃多久，没查到现成的期限。开了新药、要做手术、查出心脏有事，或者家里吃鱼吃得多了，就拿着瓶子再去问一遍。" }] },
        ],
        more: [
          { parts: [{ t: "读到的试验里，最长的做了七年多。", s: [1] }, { t: "再往后会怎样，没读到。至于吃一阵、歇一阵，也没读到依据。" }] },
          { parts: [{ t: "要做手术的话，早点把正在吃的都告诉医生，停不停、哪天停，由他们定。", s: [7] }] },
          { parts: [{ t: "平时去看病也能顺口问：「我当初是为了这个吃的，现在还用得着吗？」" }] },
        ],
      },
      {
        no: 8, title: "有的瓶子写 1000，你这瓶写 1280？",
        open: [
          { parts: [{ t: "写 1000 的，称的是一整粒油。你这瓶的 1280，数的是两粒油里的 Omega-3。一粒鱼油，好比一碗馄饨。" }] },
        ],
        more: [
          { parts: [{ t: "整碗连汤称，是一粒油的分量，约 1000 毫克。把馄饨捞出来称，才是 Omega-3，640 毫克。馅是 EPA 加 DHA，550 毫克。汤是别的脂肪，也一起喝进肚子。", s: [3], unverified: true }] },
          { figure: true },
          { parts: [{ t: "下回比两瓶鱼油，先看成分表最上头那行 Serving Size，意思是「按几粒算」，再找 EPA 和 DHA。我们在标签库里翻到 11 瓶写着 1000 毫克的，一粒里的 Omega-3 都是 300 毫克，有九瓶没写馅是多少。", s: [8] }] },
          { parts: [{ t: "馅多馅少，差的是同样的量要吞几粒，看不出哪瓶更好。" }] },
        ],
      },
      {
        no: 9, title: "这些话从哪儿来？",
        open: [
          { parts: [{ t: "10 份资料，有的读了全文，有的只读了摘要，2026-12-23 整理。还没给药师看过。" }] },
        ],
        more: [],
      },
    ],
    sources: [
      { name: "NIH NCCIH《Omega-3 补充剂须知》，2024 年 11 月更新", url: "https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know", read: "全文已读 · 它还引了 2019 年的一份汇总，里面心梗少一些，和 2021 年的一份，里面只有两项量大的试验中风少一些，还下不了结论", usedFor: "研究得最多的是 EPA 和 DHA，甘油三酯、冠心病、中风，甘油三酯偏高或有心脏病的人，试验最长 88 个月，记性，吃鱼和吃胶囊，常见不适" },
      { name: "MedlinePlus 医学百科《Omega-3 脂肪》", url: "https://medlineplus.gov/ency/patientinstructions/000767.htm", read: "全文已读 · 它对心脏和中风说得更乐观，还说能减少心律不齐，这几条跟第 1、5 份走", usedFor: "得靠吃进来。它说搭脑细胞要用，这里不照搬，免得听成吃了补脑" },
      { name: "美国 NIH 标签库 321716 号，Nordic Naturals Ultimate Omega", url: "https://api.ods.od.nih.gov/dsld/v9/label/321716", read: "记录全文已读 · 还没和你这瓶对过。提醒里写的是「血液稀释药」，没点名，华法林、阿司匹林是我们举的例子，1000 是约数", usedFor: "一天两粒、随餐，问医生的提醒，一粒里的三个数" },
      { name: "瓶子正面的照片", url: null, read: "已读", usedFor: "1280 是每两粒的数，鱼明胶，还有心脏、大脑和免疫那几个词。对鱼过敏先问，这条是我们加的" },
      { name: "Gencer 等，七项试验的汇总，Circulation 2021", url: "https://pubmed.ncbi.nlm.nih.gov/34612056/", read: "全文已读", usedFor: "房颤略多，量大的更明显。没有一项正好试过这瓶的量" },
      { name: "Cochrane 汇总 CD003177，2020 年，86 项试验", url: "https://pubmed.ncbi.nlm.nih.gov/32114706/", read: "只读了摘要，全文没能打开，所以不拿它下结论", usedFor: "能不能活得更久，这一条先空着" },
      { name: "NIH NCCIH《聪明地用补充剂》和补充剂停用与复查的研究笔记", url: "https://www.nccih.nih.gov/health/using-dietary-supplements-wisely", read: "全文已读", usedFor: "手术前早点告诉医生，没找到歇一阵的依据，也没找到固定的期限" },
      { name: "标签库里 11 瓶名叫 Fish Oil 1000 mg 的记录", url: "https://dsld.od.nih.gov/", read: "记录全文已读 · 搜索结果里靠前的 11 瓶，不是抽样", usedFor: "一粒 300 毫克 Omega-3，九瓶没列 EPA 和 DHA" },
      { name: "Abuknesha 等，35 项试验的汇总，2026", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13489779/", read: "全文已打开，读了方法、结果和局限 · 一位作者在卖 Omega-3 的公司任职", usedFor: "房颤：心脏风险高、量又大的人里明显变多，量小的没看到明显增加" },
      { name: "俄勒冈州立大学 Linus Pauling 研究所《必需脂肪酸》", url: "https://lpi.oregonstate.edu/mic/other-nutrients/essential-fatty-acids", read: "细胞膜、视网膜和合成几节已读", usedFor: "细胞膜里有这类油脂，大脑和眼睛里多，身体自己造得很少" },
    ],
    unread: "没读到的：NIH ODS 的鱼油说明（网站拒绝访问），第 6 份的全文，还有这瓶背面的标签。",
  },
  magnesium: {
    today: "抬手、走路、心跳，肌肉干活都要用镁",
    ask: {
      title: "先问一声",
      sheet: "肾不太好，问医生。在吃抗生素、治骨质疏松或甲状腺的药，问药师要不要错开。胃药、泻药也可能含镁。",
      article: [
        { parts: [{ t: "肾不太好：先问医生。镁多了，肾不好的人更容易出问题。", s: [1] }] },
        { parts: [{ t: "在吃抗生素，或者治骨质疏松、治甲状腺的药：问药师要不要和镁错开时间。", s: [5,13] }] },
        { parts: [{ t: "复合维生素、胃药、泻药里也可能有镁，一起带去问药师。", s: [1,5,6] }] },
      ],
    },
    lead: "神经传话、肌肉收放、心跳平稳，都要用镁。",
    rows: [
      { id: "sleep", part: 3, title: "都说助眠", lines: [{ t: "甘氨酸镁只读到一项试验，好处很小，还没定论。" }] },
      { id: "cramp", part: 3, title: "都说防抽筋", lines: [{ t: "中老年人的试验里，多半帮不上忙。" }] },
      { id: "know", part: 4, title: "睡好了？", lines: [{ t: "未必算它的，没吃镁的也好了些。" }] },
      { id: "how", part: 5, title: "怎么吃", lines: [{ t: "还没核实到，看瓶子背面。" }] },
      { id: "long", part: 7, title: "要吃多久", lines: [{ t: "当初的事没了，或开了新药，再问。" }] },
    ],
    goals: [{ id: "sleep", label: "睡眠" }, { id: "cramp", label: "抽筋" }, { id: "other", label: "别的事" }],
    answers: {
      doctor: { line: "先看怎么吃，有疑问再找医生。", rows: ["how", "long"], parts: [5, 6] },
      family: { line: "心意收下，再看那两个说法准不准。", rows: ["sleep", "cramp"], parts: [3] },
      sleep: { line: "想睡得好，先看助眠这一条。", rows: ["sleep", "know"], parts: [3, 4], keys: ["sleep"] },
      cramp: { line: "抽筋这件事，查得比睡觉清楚。", rows: ["cramp", "long"], parts: [3, 7], keys: ["cramp"] },
      other: { line: "细查过的就这两件，别的问药师。", rows: ["long"], parts: [2, 7] },
      general: { line: "绿叶菜、豆子、坚果里也有镁。", rows: ["long"], parts: [1, 7], keys: ["food"] },
      unsure: { line: "那正好，先认识认识镁。", rows: [], parts: [1] },
    },
    title: "都说镁助眠、防抽筋，真的吗？",
    directionsUnread: true,
    parts: [
      {
        no: 1, title: "镁在身体里忙什么？",
        open: [
          { parts: [{ t: "抬手、走路、心跳，肌肉一收一放都要用镁。神经传话、骨头结实，也有它的份。它是一种矿物质，绿叶菜、豆子、坚果里就有。", s: [1] }] },
        ],
        more: [
          { key: "need", parts: [{ t: "平时吃得不太够的人有，真正缺镁的少见。年纪大了，吸收会差一些。缺没缺，让医生来判断。", s: [1] }] },
          { key: "food", parts: [{ t: "饭菜里的镁，大头在深绿色的叶菜。香蕉、牛油果、杏仁、腰果、豆腐、糙米、牛奶里也有。", s: [1] }] },
        ],
      },
      {
        no: 2, title: "大家为什么买它？",
        open: [
          { parts: [{ t: "常听人说它助眠、防抽筋。可这瓶正面一个字没提睡觉，写的是肌肉放松和心情平衡。", s: [6] }] },
        ],
        more: [
          { parts: [{ t: "正面还写着心血管健康。这些都是厂家的话。美国有部给普通人看的医学百科，叫 MedlinePlus，上面说镁对高血压、心脏病、糖尿病的作用还在研究，目前不建议为这些病吃镁补充剂。", s: [1] }] },
          { parts: [{ t: "为这几样吃着它的，可以带着瓶子问问医生。" }] },
        ],
      },
      {
        no: 3, title: "两个说法，查过了",
        open: [
          { key: "sleep", lead: "助眠：", parts: [{ t: "专门用甘氨酸镁做的试验，只读到一项，好处很小，还没有定论。", s: [2] }] },
          { key: "cramp", lead: "防腿抽筋：", parts: [{ t: "五项试验合起来看，参加的多是中老年人，镁多半帮不上忙。", s: [3] }] },
        ],
        more: [
          { key: "sleep", parts: [{ t: "那项试验找了 155 个睡不好的人，都没有慢性病，最大 65 岁，吃了四周。失眠轻重用一张表打分，满分 28，越低睡得越好。吃镁的降了 3.9 分，吃不含镁胶囊的降了 2.3 分。", s: [2] }] },
          { key: "sleep", parts: [{ t: "别种镁也有人试过，研究质量不高，说法还打架。", s: [4] }, { t: "有份汇总看了 151 位老年人，吃镁的大约早 17 分钟睡着，可试验质量低，作不了准。", s: [10] }] },
          { key: "cramp", parts: [{ t: "抽筋那几项，四周下来，吃镁的和没吃镁的，每周抽的次数差不多。这算查过了，没看到明显用处。", s: [3] }] },
          { key: "cramp", parts: [{ t: "怀孕时的抽筋是另一回事，几项试验结果不一。腿要是总抽筋，专门跟医生说一声。", s: [3] }] },
        ],
      },
      {
        no: 4, title: "睡好了，是它的功劳吗？",
        open: [
          { parts: [{ t: "不一定。那项助眠试验里，吃不含镁胶囊的人也睡好了一些，好转的分数有吃镁那组的一半多。", s: [2] }] },
        ],
        more: [
          { parts: [{ t: "睡觉本来就一阵好一阵坏。真想留意，就记几样数得清的：躺下多久睡着，夜里醒几回，腿抽了几次。" }] },
          { parts: [{ t: "只是记得再细，也分不清是镁，是天凉了，还是下午少喝了一杯茶。跟医生说起来，倒是比「好像好点了」有用。" }] },
          { parts: [{ t: "什么变化都没有，也是一个答案，照实说就行。" }] },
        ],
      },
      {
        no: 5, title: "怎么吃？",
        open: [
          { parts: [{ t: "一天几粒、怎么吃，我们还没核实到。照瓶子背面写的来，有疑问就问药师。正面写的 250 毫克镁，是三粒加起来的。", s: [6] }] },
        ],
        more: [
          { parts: [{ t: "厂家的页面打不开，瓶子背面的标签也还没读到，所以这里先空着。" }] },
          { parts: [{ t: "非得睡前吃吗？那项助眠试验是让人睡前吃的，可没和别的时间比过，睡前是不是更好，说不准。按标签来，有疑问就问药师。" }] },
        ],
      },
      {
        no: 6, title: "吃多了会怎样？",
        open: [
          { parts: [{ t: "最容易察觉的是拉肚子、恶心、肚子绞痛。", s: [4] }, { t: "都说甘氨酸镁不伤肠胃，可真比过的研究没几项，人也少，还说不准。", s: [11,12] }] },
        ],
        more: [
          { parts: [{ t: "肠胃要是一直不舒服，就带着瓶子去问。镁要加在一起算，这一瓶、复合维生素、胃药、泻药里的都算。" }] },
          { parts: [{ t: "吃得极多，心跳会乱，严重时会停跳。镁过多，多半是补充剂或者含镁的泻药吃得太多。", s: [1,4] }] },
          { parts: [{ t: "有几类药要问药师错不错开，比如环丙沙星（抗生素）、阿仑膦酸钠（治骨质疏松）、左甲状腺素（治甲状腺）。对着家里的药盒找找，名字不同的同类药也要问。", s: [5,13] }] },
        ],
      },
      {
        no: 7, title: "要吃到什么时候？",
        open: [
          { parts: [{ t: "那项助眠试验只做了四周，吃上几年会怎样，没读到。当初想解决的事要是已经没了，就问问还要不要吃。开了新药、肾有变化、要做手术，也都要问。" }] },
        ],
        more: [
          { parts: [{ t: "事情还在，一点没见好，也可以问医生：「它对我到底有没有用？」睡不好拖久了，单独去看一次，别全指望一瓶镁。" }] },
          { parts: [{ t: "豆子、绿叶菜吃得比从前多了，也可以提一句。" }] },
          { parts: [{ t: "吃几周、歇几周的说法，没找到依据。", s: [7] }] },
        ],
      },
      {
        no: 8, title: "三粒胶囊，装的都是镁吗？",
        open: [
          { parts: [{ t: "不全是。镁不单独待着，总要带个搭档，甘氨酸镁带的就是甘氨酸。名字最后那个「镁」字，说的才是镁。", s: [8] }] },
        ],
        more: [
          { parts: [{ t: "搭档有轻有重。氧很轻，氧化镁的粉里六成是镁。甘氨酸重得多，一个镁还要带两个，粉里的镁只占一成四。", s: [8] }] },
          { figure: true },
          { parts: [{ t: "这瓶里是不是全是甘氨酸镁，要看背面。可以拿着瓶子问药师：「里面有没有掺别的镁？」" }] },
          { parts: [{ t: "买镁的时候，看清那个数说的是镁，还是连搭档一起。粉多粉少，不分高下。" }] },
          { parts: [{ t: "正面还印着「高吸收」。比过几种镁的研究不多，结果也不一样。有篇综述说，带哪种搭档，没大家想的那么要紧。", s: [9] }] },
        ],
      },
      {
        no: 9, title: "依据和日期",
        open: [
          { parts: [{ t: "12 份资料，加我们自己的一份笔记，有的读了全文，有的只读了摘要，2026-12-23 整理。还没给药师看过。" }] },
        ],
        more: [],
      },
    ],
    sources: [
      { name: "MedlinePlus 医学百科《饮食中的镁》，2025-01-21 审阅", url: "https://medlineplus.gov/ency/article/002423.htm", read: "全文已读", usedFor: "身体用镁做什么，食物，缺镁少见，不建议为心脏病等吃，肾，镁过多的来路" },
      { name: "Schuster 等，甘氨酸镁与睡眠的随机试验，2025", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12412596/", read: "全文已读 · 一位作者的公司接受保健品企业经费，肾不好的人没有参加，别的几项量表没看到差别", usedFor: "155 人、四周、3.9 分对 2.3 分、效果小。「一半多」是我们算的" },
      { name: "Cochrane 汇总 CD009402，2020 年，镁与抽筋", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8094171/", read: "全文已打开，读了结果和讨论 · 把握中等，用的是各种镁，不专指甘氨酸镁，其中一项是打点滴", usedFor: "中老年人的五项试验，孕期说法不一" },
      { name: "NIH NCCIH《睡眠问题须知》，镁一节", url: "https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches", read: "这一节已读", usedFor: "别种镁和睡眠，拉肚子、恶心、绞痛，极大量时心跳乱、停跳" },
      { name: "MedlinePlus 药物信息：环丙沙星、阿仑膦酸钠", url: "https://medlineplus.gov/druginfo/meds/a688016.html", read: "相关段落已读 · 两页都没点名镁补充剂", usedFor: "错开时间，问药师" },
      { name: "瓶子正面的照片，和标签库 295321 号（复合维生素）", url: "https://api.ods.od.nih.gov/dsld/v9/label/295321", read: "照片已读，记录全文已读，还没和瓶子对过", usedFor: "每三粒 250 毫克，肌肉放松、心情平衡、心血管，没提睡觉，高吸收。复合维生素里也有一点镁" },
      { name: "补充剂停用与复查的研究笔记", url: null, read: "研究笔记，列了各份资料的阅读情况", usedFor: "没找到歇一阵的依据，也没找到固定的期限" },
      { name: "PubChem 分子量记录：氧化镁、柠檬酸镁、甘氨酸镁", url: "https://pubchem.ncbi.nlm.nih.gov/", read: "记录已读 · 占比是我们自己算的", usedFor: "六成、一成四" },
      { name: "Schuchardt 与 Hahn，镁的吸收综述，2017", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5652077/", read: "全文已读 · 没有点名甘氨酸镁", usedFor: "搭档是哪种，没大家想的那么要紧" },
      { name: "Mah 等，镁与老年人睡眠的汇总，2021", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8053283/", read: "全文已打开，读了结果和局限 · 质量低，有的很低", usedFor: "151 位老年人，入睡快了大约 17 分钟" },
      { name: "Schuette 等，甘氨酸镁和氧化镁的比较，1994", url: "https://pubmed.ncbi.nlm.nih.gov/7815675/", read: "只读了摘要 · 12 个做过肠道手术的人", usedFor: "不伤肠胃：这一项里，比氧化镁好受些" },
      { name: "Pajuelo 等，几种镁的比较，2024", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11677548/", read: "读了讲不适的几节 · 40 个健康人，厂家出钱", usedFor: "不伤肠胃：这一项里，吃甘氨酸镁的觉得胃里发沉的，比吃厂家自己产品的多" },
      { name: "DailyMed，左甲状腺素的药品说明", url: "https://dailymed.nlm.nih.gov/", read: "相关段落已读 · 点名的是含镁的胃药，没点名镁补充剂", usedFor: "治甲状腺的药，问药师要不要错开" },
    ],
    unread: "没读到的：这瓶背面的标签和它自己的提醒，还有厂家页面、NIH ODS 的镁说明（都拒绝访问）。",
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
    parts: parts.map((p) => ({ ...p, open: byKeys(p.open, lens?.keys), more: byKeys(p.more, lens?.keys), marked: Boolean(lens?.parts.includes(p.no)) })),
  };
}

export const lineText = (l: TextLine): string => (l.lead ?? "") + l.parts.map((p) => p.t).join("");
