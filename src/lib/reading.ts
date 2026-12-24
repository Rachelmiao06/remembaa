// The reading of one kind of supplement, in three levels: what it does and what to watch for, short pieces that each
// answer one question, and what the study behind a piece did. Four kinds so far; the others keep src/lib/explain.ts and kind-guide.ts.
//
// How a sentence is written here:
// - What a vitamin does in the body, what helps someone who lacks it, and what taking more of it did in a study are three
//   different statements. A piece never lets the first stand for the last.
// - A number is one that the source prints, or one worked out from it, and then `worked` says how.
// - No amount to take, no pause, no promise. What a study gave its people describes that study.
import { kindOfItem, type KindItem } from "./kind-guide.ts";

/** `mark`: the one number of a piece that gets the pencil ring. */
export type Run = string | { mark: string };
export type Tone = "butter" | "blue";
/** `to`: the source gives a range, from `value` up to `to`. */
export type Bar = { name: string; value: number; to?: number; shown: string; tone: Tone };
/** Bars drawn to scale from zero. */
export type Figure = { title: string; bars: Bar[]; note?: string; worked?: string };
export type Block = { p: Run[] } | { figure: Figure } | { care: string };
export type Study = {
  who: string; how: string; art?: boolean;
  /** The two groups side by side. Left out when the study does not print a number for each group. */
  result?: Figure;
  /** A single number instead, with what it means. */
  single?: { title: string; value: string; text: string };
  size: string; open: string[]; kind: string; url: string;
};
export type ArtId = "bed" | "cramp" | "partners" | "labels" | "fish" | "capsule" | "dinner" | "tube" | "gate" | "sun" | "bone" | "sheet" | "plaster" | "seesaw" | "greens" | "steps";
export type Question = { id: string; ask: string; art: ArtId; artTitle: string; body: Block[]; study?: Study; sources: string[]; /** Only for a name that has this in it. */ only?: RegExp };
export type Care = { when: string; then: string };
export type Source = { name: string; url: string; about: string };
export type Reading = { kind: string; /** For the row on Today, only where src/lib/kind-guide.ts has none. */ today?: string; what: string; does: string; care: Care[]; careSources: string[]; questions: Question[]; sources: Record<string, Source>; /** The pharmacist questions elsewhere in the app that `care` says in full. */ covers: string[] };

const p = (...runs: Run[]): Block => ({ p: runs });
const mark = (t: string) => ({ mark: t });
const PMC = (id: number) => `https://pmc.ncbi.nlm.nih.gov/articles/PMC${id}/`;

const MAGNESIUM: Reading = {
  kind: "镁",
  what: "镁有什么用？",
  does: "你迈出一步，肌肉收紧、神经传话，都有镁在帮忙。",
  care: [
    { when: "肾功能不好？", then: "先问医生。多余的镁要靠肾排出去。" },
    { when: "在吃抗生素（如环丙沙星）、骨质疏松药（如阿仑膦酸）或左甲状腺素？", then: "问药师要不要和镁错开。" },
    { when: "也在用含镁的胃药或泻药？", then: "请药师帮你算一下镁的总量。" },
  ],
  careSources: ["mg", "cipro", "alendronate", "thyroid"],
  covers: ["magnesium-meds", "magnesium-otc", "kind:镁:meds", "kind:镁:otc"],
  questions: [
    {
      id: "sleep", ask: "补镁能睡得更好吗？", art: "bed", artTitle: "小羊盖着蓝被子睡着了",
      body: [
        p("一项研究找来 155 位觉得自己睡不好的成年人，随机分成两组。一组睡前吃甘氨酸镁，另一组吃看起来一样、里面没有镁的胶囊。"),
        p("4 周后，两组人都觉得睡得好了一些。吃甘氨酸镁的那组，失眠评分平均多降了 ", mark("1.6"), " 分。满分是 28 分，这个差别不大。"),
        p("没吃到镁的人，为什么也睡得好了？睡眠本来就时好时坏，开始留心它，也可能睡得踏实些。所以研究要有第二组：把这部分减掉，剩下的才算甘氨酸镁的。"),
        p("顺便说一句，这项研究没有比较早上吃和睡前吃。什么时候吃，照瓶身或医生说的来。"),
      ],
      study: {
        who: "155 位成年人 · 4 周", art: true,
        how: "参加的人 18 到 65 岁，在德国，都说自己睡得不好。谁吃到的是镁，研究结束前大家都不知道。",
        result: {
          title: "失眠评分平均下降了多少？",
          bars: [{ name: "甘氨酸镁组", value: 3.9, shown: "3.9 分", tone: "butter" }, { name: "安慰剂组", value: 2.3, shown: "2.3 分", tone: "blue" }],
          note: "分数降得越多，失眠症状改善越多。",
        },
        size: "甘氨酸镁组平均多降了 1.6 分，差距较小。降了 6 分以上、算得上明显好转的，镁组有 26 位，安慰剂组有 15 位。",
        open: ["胶囊里有镁，也有甘氨酸。两样各出了多少力，这项研究分不出来。", "评分是每个人自己填的，没有用仪器测。同时填的其他睡眠问卷，两组没有明显差别。", "研究只做了 4 周，吃得更久会怎样，它没有看。", "一位作者的公司接受保健品企业的研究经费。"],
        kind: "2025 年 · 随机双盲试验", url: PMC(12412596),
      },
      sources: ["schuster"],
    },
    {
      id: "cramp", ask: "夜里腿抽筋，是因为缺镁吗？", art: "cramp", artTitle: "小羊扶着墙拉伸小腿",
      body: [
        p("半夜小腿突然硬得像石头，疼得人坐起来。很多人第一个想到的就是：是不是缺镁？"),
        p("缺镁缺得厉害，肌肉确实会抽筋，不过真正缺到这个地步的人很少。更常见的是年纪大了、白天腿太累、水喝少了，或者在吃他汀类降脂药、利尿药。也有不少抽筋，一直找不到原因。"),
        p("研究者把 5 项试验合在一起看。吃镁的人和没吃镁的人比，一周平均只少抽 ", mark("0.18"), " 次，小得分不清是镁的作用，还是碰巧。"),
        p("抽起来的时候，拉一拉、揉一揉小腿，或者扶稳了站起来，把重量放到那条腿上，可能会好受些。"),
        { care: "经常抽到睡不好、一次超过 10 分钟，或者腿肿、发麻，请去看医生。如果是换了新药以后才开始的，带着药盒去问药师，不要自己停药。" },
      ],
      study: {
        who: "11 项试验 · 735 人",
        how: "研究者把能找到的试验放到一起。其中 5 项是年纪较大、常抽筋的人，平均 61 到 69 岁。",
        single: { title: "一周少抽几次？", value: "0.18 次", text: "这是 5 项试验、307 人合起来，4 周时的平均差别。把误差算进去，可能少抽 0.84 次，也可能反而多抽 0.49 次。" },
        size: "抽筋少了四分之一以上的人，两组一样多。对年纪较大的人，研究者认为，靠补镁预防抽筋，不太可能有明显帮助。",
        open: ["孕期抽筋，各项试验的结果互相矛盾。运动时抽筋，还没有人做过这样的试验。", "吃镁的人更容易拉肚子、恶心：各项试验中是 11% 到 37%，没吃镁的是 10% 到 14%。"],
        kind: "2020 年 · 多项试验的汇总", url: PMC(8094171),
      },
      sources: ["cochrane", "cramps", "cramps2", "mg"],
    },
    {
      id: "glycine", only: /甘氨酸|glycinate/i, ask: "甘氨酸镁里的“甘氨酸”是谁？", art: "partners", artTitle: "一个镁，两边各牵着一个甘氨酸",
      body: [
        p("补剂里的镁不会单独待着，总要跟别的东西结合在一起。跟谁结合，名字里就写谁。"),
        p("一个镁牵着两个甘氨酸，叫甘氨酸镁。跟氧结合，叫氧化镁。还有一位你可能在药店见过：氢氧化镁。它会把水留在肠子里，所以被用来做泻药。"),
        p("甘氨酸也不神秘。它是最简单的一种氨基酸，身体自己会做，鱼、肉、豆子里也有。"),
        p("常听人说甘氨酸镁“更温和、更好吸收”。有一项研究真的把几种镁放在一起比，只有 40 个人，由厂家出资，没看出甘氨酸镁吸收得更好。所以“甘氨酸”这三个字，只告诉你镁的搭档是谁，没说哪一种更好。"),
      ],
      sources: ["pubchem", "mgoh", "glycine", "pajuelo"],
    },
    {
      id: "pills", ask: "为什么有的镁一粒，有的要三粒？", art: "labels", artTitle: "小羊在比较两张瓶身标签",
      body: [
        p("因为胶囊里装的不只是镁，还有它的搭档。搭档越重，占的地方越大。"),
        { figure: {
          title: "想装进 100 毫克镁，要多少粉末？",
          bars: [{ name: "氧化镁", value: 166, shown: "约 170 毫克", tone: "blue" }, { name: "甘氨酸镁", value: 709, shown: "约 710 毫克", tone: "butter" }],
          worked: "按两种成分里镁占的重量算出来的：氧化镁约六成，甘氨酸镁约一成四。实际产品还会加别的配料。",
        } },
        p("粉末多了，一粒装不下，就分成几粒。所以三粒不代表更强，一粒也不代表偷工减料。"),
        p("想比较两瓶镁，看标签上的两处：Serving Size，说的是一份等于几粒。Magnesium 后面的毫克数，才是一份里的镁。"),
      ],
      sources: ["pubchem"],
    },
  ],
  sources: {
    mg: { name: "MedlinePlus 医学百科：饮食中的镁", url: "https://medlineplus.gov/ency/article/002423.htm", about: "镁的作用，缺镁少见，缺镁与抽筋，肾" },
    schuster: { name: "Schuster 等，甘氨酸镁与睡眠的随机试验，2025", url: PMC(12412596), about: "睡眠：人数、时间、两组的评分" },
    cochrane: { name: "Cochrane 汇总，镁与抽筋，2020", url: PMC(8094171), about: "抽筋次数，肠胃不适" },
    cramps: { name: "英国 NHS：腿抽筋", url: "https://www.nhs.uk/conditions/leg-cramps/", about: "常见原因，缓解办法，什么时候看医生" },
    cramps2: { name: "苏格兰 NHS inform：腿抽筋", url: "https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/leg-cramps/", about: "新药之后开始的抽筋，不要自己停药" },
    pubchem: { name: "PubChem：氧化镁和甘氨酸镁的分子量", url: "https://pubchem.ncbi.nlm.nih.gov/compound/84645", about: "镁占的重量，比例由我们算出" },
    mgoh: { name: "MedlinePlus 药物信息：氢氧化镁", url: "https://medlineplus.gov/druginfo/meds/a601073.html", about: "为什么被用作泻药" },
    glycine: { name: "Razak 等，甘氨酸综述，2017", url: PMC(5350494), about: "甘氨酸是什么，食物来源" },
    pajuelo: { name: "Pajuelo 等，几种镁的比较，2024", url: PMC(11677548), about: "40 人的比较，由厂家出资" },
    cipro: { name: "MedlinePlus 药物信息：环丙沙星", url: "https://medlineplus.gov/druginfo/meds/a688016.html", about: "与含镁产品错开" },
    alendronate: { name: "MedlinePlus 药物信息：阿仑膦酸", url: "https://medlineplus.gov/druginfo/meds/a601011.html", about: "与补剂错开" },
    thyroid: { name: "DailyMed：左甲状腺素的药品说明", url: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4ddcaec1-a58f-340b-9bc1-bbe048b8c885", about: "与含镁的胃药错开" },
  },
};

const FISH: Reading = {
  kind: "鱼油",
  what: "鱼油有什么用？",
  does: "鱼油里有 EPA 和 DHA。这两种脂肪是细胞膜的材料，大脑和眼睛里的 DHA 特别多。",
  care: [
    { when: "在吃华法林、阿司匹林这类抗血栓药，或准备手术？", then: "先问医生。" },
    { when: "有房颤、别的心律不齐或心脏病？", then: "先问医生。试验里，吃鱼油的人得房颤的略多。" },
    { when: "对鱼、海鲜或碘过敏？", then: "先问医生。" },
  ],
  careSources: ["label", "gencer", "ascia"],
  covers: ["omega-thinner", "kind:鱼油:thinner"],
  questions: [
    {
      id: "dha", ask: "鱼油里的 DHA，在眼睛里做什么？", art: "fish", artTitle: "小羊举着放大镜看一条鱼",
      body: [
        p("你正在看这行字。光落在眼睛最里面的视网膜上，那里的细胞膜里就有很多 DHA。大脑神经细胞的膜里也是。"),
        p("细胞膜像一层会流动的油膜。膜里有哪些脂肪，会影响它有多柔软。感光的东西用过一次，要先复原，才接得住下一束光。DHA 也在旁边搭把手。"),
        p("身体自己做得很少，主要靠吃鱼这类食物得到。"),
        p("那多吃一点，眼睛会更舒服吗？一项研究请 535 位眼睛干涩的人吃了一年。吃鱼油的舒服了一些，拿来作对照、吃橄榄油的，也舒服了一些，", mark("两组差不多"), "。眼睛里有它是真的，多补一点就更舒服，这项研究没看到。"),
      ],
      study: {
        who: "535 位干眼的成年人 · 12 个月",
        how: "大家的干眼都是中度到重度。349 人吃鱼油，186 人吃橄榄油做的胶囊。",
        result: {
          title: "干眼评分平均下降了多少？",
          bars: [{ name: "鱼油组", value: 13.9, shown: "13.9 分", tone: "butter" }, { name: "橄榄油组", value: 12.5, shown: "12.5 分", tone: "blue" }],
          note: "评分从 0 到 100，降得越多，眼睛越舒服。",
        },
        size: "满分 100，两组只差一两分，分不出高下。",
        open: ["另一份汇总有 8 项研究，其中 2 项用的是滴眼液，结果偏向有帮助，不过作者提醒可能有偏差。干眼这件事，研究之间还没有说到一块儿去。", "拉肚子的人，鱼油组多一些：4.9% 对 1.6%。", "研究由美国政府出资，胶囊由厂家捐赠。"],
        kind: "2018 年 · 随机双盲试验", url: PMC(5952353),
      },
      sources: ["lpi", "dream", "nccih"],
    },
    {
      id: "label", ask: "写着 1000 毫克，里面全是 Omega-3 吗？", art: "capsule", artTitle: "一粒剖开的鱼油胶囊，里面一部分涂成黄色",
      body: [
        p("1000 毫克，是一整粒油的重量。Omega-3 只是油里的一部分，就像一杯拿铁，不全是咖啡。"),
        { figure: {
          title: "一粒“Fish Oil 1000 mg”里有多少？",
          bars: [{ name: "整粒鱼油", value: 1000, shown: "1000 毫克", tone: "blue" }, { name: "其中的 Omega-3", value: 300, shown: "300 毫克", tone: "butter" }],
          note: "我们在美国的公开标签库里看了 12 种这样命名的鱼油，11 种每粒写着 300 毫克，1 种写着 600 毫克。",
        } },
        p("剩下的，是鱼油里别的脂肪。有的产品经过浓缩，同样大小的一粒，Omega-3 会多一些。"),
        p("想看自己手上这瓶，翻到背面找 EPA 和 DHA，把两个数字加起来。再看一眼 Serving Size，因为那可能是两粒的量。"),
      ],
      sources: ["dsld"],
    },
    {
      id: "eat", ask: "经常吃鱼，还需要补鱼油吗？", art: "dinner", artTitle: "小羊坐在桌边，面前一盘鱼",
      body: [
        p("鱼油想带给你的 EPA 和 DHA，三文鱼、鲭鱼、沙丁鱼里本来就有。一盘鱼还带着蛋白质，也常常顶替掉了一盘更油腻的菜。"),
        p("美国有一项很大的研究，请了两万五千多位中老年人，一半吃鱼油，一半吃不含鱼油的胶囊（叫安慰剂），跟了五年多。每 1000 人里，发生心梗、中风或因心血管病去世的，鱼油组 ", mark("约 30 人"), "，安慰剂组约 32 人。差两个人，还不能算在鱼油头上。"),
        p("平时鱼吃得少的人，结果看起来好一点。研究者只把它当一条线索，还得专门再查。"),
        p("所以桌上常有鱼的话，这瓶鱼油是为了什么，值得问一句。医生让你吃的，先别自己停。"),
      ],
      study: {
        who: "25,871 位中老年人 · 约 5 年",
        how: "男士 50 岁以上，女士 55 岁以上，住在美国，参加时没有得过心血管病或癌症。",
        result: {
          title: "每 1000 人里，有多少人心血管出了大事？",
          bars: [{ name: "鱼油组", value: 29.8, shown: "约 30 人", tone: "butter" }, { name: "安慰剂组", value: 32.4, shown: "约 32 人", tone: "blue" }],
          note: "包括心梗、中风，和因心血管病去世。",
          worked: "由原文的人数换算：12,933 人中 386 人，12,938 人中 419 人。",
        },
        size: "每 1000 人里差两三个。这么小的差别，重做一次，未必还在。",
        open: ["单看心梗，鱼油组少一些：145 人对 200 人。中风和总的死亡人数，两组差不多。心梗是附带看的结果，所以研究者也说得很小心。", "它只用了一种剂量，参加的人都没有得过心脏病，说明不了已经有心脏病的人会怎样。"],
        kind: "2019 年 · 随机双盲试验", url: PMC(6392053),
      },
      sources: ["vital", "nccih"],
    },
    {
      id: "lipid", ask: "鱼油真的能降血脂吗？", art: "tube", artTitle: "小羊拿着一支采血管",
      body: [
        p("“血脂”是好几样东西的总称。鱼油能影响的，主要是其中一样：甘油三酯。"),
        p("23 项研究、四万多人合在一起看，甘油三酯平均低了 ", mark("15%"), " 左右。胆固醇那几项变化很小，“坏胆固醇”有时还会略微升高。"),
        p("所以下次听到“血脂高”，可以多问一句：高的是哪一项？化验单上都是分开写的。"),
        p("甘油三酯高，自己是感觉不出来的。有没有变化，要抽血才看得到。"),
        { care: "已经在吃降脂药的话，不要用鱼油代替，也不要自己加量。试验里，鱼油吃得越多，房颤（一种心跳不规律）也越多见。医生开的处方 Omega-3，和买来的补剂也不是一回事。" },
      ],
      study: {
        who: "23 项研究 · 43,998 人",
        how: "一边是多吃 EPA 和 DHA 的人，一边是没有多吃的人，把很多项研究的结果合起来比。",
        result: {
          title: "没有多吃的人算 100，多吃的人是多少？",
          bars: [{ name: "多吃 EPA 和 DHA", value: 85, shown: "约 85", tone: "butter" }, { name: "没有多吃", value: 100, shown: "100", tone: "blue" }],
          worked: "把“平均低约 15%”画成了 100 和 85，不是哪一个人的化验值。",
        },
        size: "这是鱼油研究里比较稳定的一个结果。后来 90 项试验、72,598 人的汇总也看到，吃得越多，甘油三酯降得越多。",
        open: ["化验单上的数字变好看，和少得心脏病，是两个问题。《经常吃鱼，还需要补鱼油吗？》里那项大研究，看的就是后者。", "很多试验的用量，比一般补剂大得多。"],
        kind: "2020 年 · 多项研究的汇总，由美国 NCCIH 整理", url: "https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know",
      },
      sources: ["nccih", "lipids", "gencer"],
    },
  ],
  sources: {
    lpi: { name: "Linus Pauling 研究所：必需脂肪酸", url: "https://lpi.oregonstate.edu/mic/other-nutrients/essential-fatty-acids", about: "细胞膜，视网膜和大脑，身体合成得很少" },
    dream: { name: "DREAM 研究，鱼油与干眼，2018", url: PMC(5952353), about: "干眼：人数、时间、两组的评分" },
    nccih: { name: "美国 NCCIH：Omega-3 补充剂须知", url: "https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know", about: "食物来源，甘油三酯，干眼的汇总，处方与补剂不同" },
    dsld: { name: "美国 NIH 补剂标签库", url: "https://dsld.od.nih.gov/", about: "12 种 Fish Oil 1000 mg 的标签，搜索结果中靠前的几种" },
    vital: { name: "VITAL 研究，鱼油与心血管，2019", url: PMC(6392053), about: "心血管：人数、时间、两组的结果" },
    lipids: { name: "Omega-3 用量与血脂的汇总，2023", url: PMC(10381976), about: "90 项试验，用量与甘油三酯" },
    gencer: { name: "Gencer 等，鱼油与房颤的汇总，2021", url: PMC(9109217), about: "房颤略多，用量越大越多" },
    label: { name: "美国 NIH 标签库 321716 号，一种鱼油的标签", url: "https://api.ods.od.nih.gov/dsld/v9/label/321716", about: "抗血栓药、手术、碘过敏的提醒" },
    ascia: { name: "澳大利亚与新西兰过敏学会：鱼过敏", url: "https://www.allergy.org.au/patients/food-allergy/ascia-dietary-avoidance-for-food-allergy/fish", about: "对鱼过敏的人，吃鱼油前先问医生" },
  },
};

const VITAMIN_D: Reading = {
  kind: "维生素D",
  what: "维生素 D 有什么用？",
  does: "它帮肠道把食物里的钙收进身体，骨头才有材料可用。",
  care: [
    { when: "也在吃复合维生素或钙片？", then: "里面常常也有维生素 D，请药师加在一起看。长期吃太多，血钙会升高，伤到肾。" },
    { when: "有肾病、肾结石，或血钙偏高？", then: "先问医生。" },
    { when: "在吃氢氯噻嗪这类利尿降压药？", then: "先问医生。和维生素 D 一起，血钙可能升得太高。" },
    { when: "在吃地高辛、考来烯胺、奥利司他、抗癫痫药或利福平？", then: "先问医生或药师。" },
  ],
  careSources: ["mp", "lpi", "ods"],
  covers: ["kind:维生素D:meds"],
  questions: [
    {
      id: "calcium", ask: "为什么补钙时总有人提到维生素 D？", art: "gate", artTitle: "小羊拉开一扇门，让钙进来",
      body: [
        p("把肠道想成一扇门，钙在门外排队。维生素 D，就是那个来开门的。"),
        p("门要是一直关着，身体等不到钙，就会去骨头里拿。所以严重缺维生素 D 的人，骨头会慢慢变软。"),
        p("那把门开得更大呢？有项研究请维生素 D 偏低的绝经后女士补了起来，有人吃得少，有人吃得多。补到够用以后，再往上加，吸收的钙只多了 ", mark("一点点"), "。"),
        p("门开到能过人就行，再使劲推，也宽不了多少。那骨头会更结实吗？也有人去查过，下一篇就是。"),
      ],
      sources: ["lpi", "ods"],
    },
    {
      id: "fracture", ask: "多吃维生素 D，骨头就不容易断吗？", art: "bone", artTitle: "小羊抱着一根大骨头",
      body: [
        p("听起来很顺：维生素 D 帮着收钙，钙是骨头的材料，那多吃一点，骨头应该更结实。"),
        p("有一项研究把这件事认真查了一遍。两万五千多位中老年人，一半吃维生素 D，一半吃不含维生素 D 的（叫安慰剂），跟了五年多。骨折的人，每 1000 人里是 ", mark("59 对 60"), "，几乎一样。"),
        p("一个可能的原因是，参加的人大多数本来就不缺。维生素 D 像是给钙开门的，门已经开着，再多来几个开门的，也进不来更多。研究者又把血里维生素 D 偏低的人单独拿出来看，骨折也没有变少。"),
        p("所以“多吃一点，保险一点”，在骨折这件事上没有看到。已经查出缺乏、有骨质疏松，或者医生让你吃的，情况不一样，照医生说的来。"),
      ],
      study: {
        who: "25,871 位中老年人 · 约 5 年",
        how: "男士 50 岁以上，女士 55 岁以上，住在美国。挑人时，没有特意找缺维生素 D 或骨质疏松的人。",
        result: {
          title: "每 1000 人里，有多少人骨折？",
          bars: [{ name: "维生素 D 组", value: 59.5, shown: "约 59 人", tone: "butter" }, { name: "安慰剂组", value: 60.4, shown: "约 60 人", tone: "blue" }],
          worked: "由原文的人数换算：12,927 人中 769 人，12,944 人中 782 人。",
        },
        size: "几乎没有差别。",
        open: ["明显缺维生素 D 的只有 401 人。他们补了，骨折也没有变少，不过人太少，下不了结论。", "已经有骨质疏松的人，也不能直接套用这个结果。", "四成多的人自己也在吃少量维生素 D，两组都有。"],
        kind: "2022 年 · 随机双盲试验", url: PMC(9716639),
      },
      sources: ["vital"],
    },
    {
      id: "check", ask: "怎么知道自己缺不缺？", art: "sheet", artTitle: "小羊拿着一张化验单",
      body: [
        p("靠感觉猜，很难猜准。累、腿酸、没精神，背后的原因太多了。"),
        p("医生看的是抽血的一项，叫“25-羟维生素 D”。化验单上，找的就是这个名字。"),
        p("不是每个人都要去查。很少出门、出门总是包得严严实实、肠胃吸收不好，或者有骨质疏松，可以主动跟医生提一句。"),
        { care: "维生素 D 会在身体里存着。长期吃得太多，血里的钙会升高，可能恶心、没力气、糊涂，严重时伤到肾。几瓶补剂里都有它的时候，最容易不知不觉吃多。" },
      ],
      sources: ["ods", "mp", "nhs", "lpi"],
    },
    {
      id: "sun", ask: "隔着窗户晒太阳，算数吗？", art: "sun", artTitle: "小羊站在窗边，太阳在窗外",
      body: [
        p("皮肤里有一种原料，碰到阳光里的紫外线 B，就会变成维生素 D。你在散步，皮肤在悄悄开工。"),
        p("隔着窗户晒就不行了。身上照样暖洋洋的，可是紫外线 B 穿不过 ", mark("玻璃"), "，皮肤等不到它。"),
        p("同样的太阳，每个人做出来的也不一样多。年纪大些、肤色深些、穿得严实，都会少一点。冬天和阴天也会少。"),
        p("还有一个有意思的地方：晒太阳，不会把维生素 D 晒过量。吃补剂，却有可能吃过量。"),
        p("也不用为了它去暴晒，晒久了会伤皮肤，增加皮肤癌的风险。三文鱼、鲱鱼这类多脂的鱼和蛋黄里，也有一些维生素 D。"),
      ],
      sources: ["ods", "nice", "nhs"],
    },
  ],
  sources: {
    mp: { name: "MedlinePlus 医学百科：维生素 D", url: "https://medlineplus.gov/ency/article/002405.htm", about: "帮助吸收钙，吃得太多会怎样，血液检查" },
    lpi: { name: "Linus Pauling 研究所：维生素 D", url: "https://lpi.oregonstate.edu/mic/vitamins/vitamin-D", about: "钙与骨头，多补以后钙吸收的变化，哪些人容易缺，与药物的关系" },
    ods: { name: "美国 NIH ODS：维生素 D", url: "https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/", about: "促进钙吸收，紫外线 B 与玻璃，血液指标，与利尿药的关系" },
    nice: { name: "英国 NICE：晒太阳的好处和风险", url: "https://www.nice.org.uk/guidance/ng34/chapter/supporting-information-for-practitioners", about: "紫外线 B 穿不过玻璃" },
    nhs: { name: "英国 NHS：维生素 D", url: "https://www.nhs.uk/conditions/vitamins-and-minerals/vitamin-d/", about: "晒太阳不会过量，食物来源，吃得太多会怎样" },
    vital: { name: "VITAL 研究，维生素 D 与骨折，2022", url: PMC(9716639), about: "骨折：人数、时间、两组的结果" },
  },
};

const VITAMIN_K: Reading = {
  kind: "维生素K",
  today: "帮助血液正常凝固",
  what: "维生素 K 有什么用？",
  does: "手指划破以后，血能慢慢止住，就有它的一份功劳。",
  care: [
    { when: "在吃华法林？", then: "先问医生。维生素 K 会减弱华法林的作用，所以不要自己加。已经在吃的，也不要自己停。写着 K2、MK-7 的产品和纳豆也算。" },
    { when: "在吃别的抗凝药，或者分不清自己吃的是哪一种？", then: "带着药盒问药师。" },
  ],
  careSources: ["mp", "warfarin", "lpi"],
  covers: ["kind:维生素K:thinner"],
  questions: [
    {
      id: "clot", ask: "手指划破以后，血怎么会自己止住？", art: "plaster", artTitle: "小羊看着自己贴了创可贴的蹄子",
      body: [
        p("切菜时划了一下，按住几分钟，血就不流了。这几分钟里，伤口上其实很忙。"),
        p("先是血小板赶过来，堵住口子。接着，血里的几种蛋白一个叫醒一个，织出一张细细的网，把口子封牢。"),
        p("其中有 ", mark("四种"), " 蛋白，要先经过维生素 K 加工，才会干活。少了它，网就织不好。"),
        p("K 这个字母也是这么来的：它取自丹麦语里的“凝血”，写作 koagulation。"),
        p("大人缺维生素 K 的不多。绿叶菜里就有，身体还会把用过的收回来再用。本来不缺的人，多吃也不会让血变得更容易结块。"),
        { care: "身上常常莫名青一块紫一块，或者流鼻血、牙龈出血止不住，请去看医生，不要靠自己补维生素 K。" },
      ],
      sources: ["lpi", "mp"],
    },
    {
      id: "warfarin", ask: "吃华法林的人，青菜还能吃吗？", art: "seesaw", artTitle: "跷跷板两头，一头是药片，一头是青菜",
      body: [
        p("华法林是一种防血栓的药。它的办法，是不让身体把用过的维生素 K 收回来，血就没那么容易结块。"),
        p("所以这两样像坐在跷跷板的两头。维生素 K 忽然多了，药的作用就被压下去。忽然少了，又容易出血。"),
        p("那青菜还能吃吗？能。要紧的是每个星期吃得 ", mark("差不多"), "，别忽然吃很多，也别忽然不吃，因为医生是照着你平时的样子调药的。"),
        p("纳豆和写着 K2、MK-7 的补剂要特别小心。这一种维生素 K，很少的量就可能让华法林变得不稳。"),
        { care: "在吃华法林的话，加任何一瓶补剂之前，先问医生或药师。阿哌沙班、利伐沙班这类药走的是另一条路，吃菜不受影响，但加补剂也要先问一声。" },
      ],
      sources: ["warfarin", "lpi", "doac", "apixaban"],
    },
    {
      id: "k1k2", ask: "K2 是 K1 的升级版吗？", art: "greens", artTitle: "小羊看着一把青菜和一盒纳豆",
      body: [
        p("2 不是 1 的升级版。数字只用来分种类，不分高低，可以按它们从哪里来记。K1 来自绿叶菜，菠菜、羽衣甘蓝里都有。K2 有的来自细菌发酵，比如纳豆、奶酪，有的来自奶和肉。"),
        p("K2 还分好几种，写在瓶子上就是 MK-4、MK-7。纳豆里的主要是 MK-7。"),
        p("顺便看看手边的钙片和维生素 D：有些产品会把 K2 加在一起。家里有人吃华法林的话，这一行小字要留意。"),
      ],
      sources: ["lpi"],
    },
    {
      id: "bone", ask: "吃维生素 K，骨头会更结实吗？", art: "steps", artTitle: "两只小羊站在一样高的台阶上",
      body: [
        p("骨头里也有几种蛋白，要靠维生素 K 加工。于是有人想：那多吃一些，绝经后骨头是不是就流失得慢一点？"),
        p("加拿大的研究者请 440 位绝经后、骨量偏低的女士试了两年。一半吃维生素 K1，一半吃不含维生素 K 的（叫安慰剂）。结果两组腰椎的骨密度都降了一点，降得", mark("几乎一样多"), "。"),
        p("K2 也有人试过。把 K1、K2 的试验放在一起看，骨密度没有变好，骨折倒是少一些。只是各项试验差别太大，研究者自己也不敢下结论。"),
        p("担心骨头的话，更值得问医生的是：我要不要做一次骨密度检查？"),
      ],
      study: {
        who: "440 位绝经后女士 · 2 年",
        how: "大家的骨量都偏低，还没到骨质疏松。两组都同时补钙和维生素 D。吃的 K1 是每天 5 毫克，是平时饮食推荐量的约 50 倍。",
        result: {
          title: "腰椎骨密度下降了多少？",
          bars: [{ name: "维生素 K1 组", value: 1.28, shown: "1.28%", tone: "butter" }, { name: "安慰剂组", value: 1.22, shown: "1.22%", tone: "blue" }],
          note: "降得越少越好。",
        },
        size: "两组几乎一样，髋部的骨密度也没有明显差别。",
        open: ["有一部分人跟到了第 4 年。骨折的人，K1 组是 9 位，安慰剂组是 20 位。看起来差不少，但总人数太少，研究者认为要更大的研究才能确定。", "它试的是 K1，说明不了 K2。", "药片由一家维生素公司提供。"],
        kind: "2008 年 · 随机双盲试验", url: PMC(2566998),
      },
      sources: ["ecko", "lpi"],
    },
  ],
  sources: {
    lpi: { name: "Linus Pauling 研究所：维生素 K", url: "https://lpi.oregonstate.edu/mic/vitamins/vitamin-K", about: "四种凝血蛋白，K1 和 K2，纳豆，少量 MK-7 与华法林，K2 与骨头" },
    mp: { name: "MedlinePlus 医学百科：维生素 K", url: "https://medlineplus.gov/ency/article/002407.htm", about: "凝血，食物来源，与华法林" },
    warfarin: { name: "MedlinePlus 药物信息：华法林", url: "https://medlineplus.gov/druginfo/meds/a682277.html", about: "每周吃得差不多" },
    doac: { name: "英国 Guy's and St Thomas' 医院：直接口服抗凝药", url: "https://www.guysandstthomas.nhs.uk/health-information/direct-oral-anticoagulants", about: "阿哌沙班、利伐沙班，不用改变饮食" },
    apixaban: { name: "英国 NHS：阿哌沙班", url: "https://www.nhs.uk/medicines/apixaban/", about: "加补剂前先告诉医生或药师" },
    ecko: { name: "ECKO 研究，维生素 K1 与骨密度，2008", url: PMC(2566998), about: "骨密度：人数、时间、两组的结果" },
  },
};

export const READINGS: Reading[] = [MAGNESIUM, FISH, VITAMIN_D, VITAMIN_K];

const SAMPLES: Record<string, Reading> = { magnesium: MAGNESIUM, omega: FISH };

/** The reading of one supplement, with only the questions that fit its name. Null: it keeps the earlier explanation. */
export function readingFor(id: string, item: KindItem): Reading | null {
  const own = item.custom ? null : Object.hasOwn(SAMPLES, id) ? SAMPLES[id] : null;
  const kind = own || !item.custom ? null : kindOfItem(item);
  const r = own ?? READINGS.find((x) => x.kind === kind) ?? null;
  if (!r) return null;
  const name = own ? "甘氨酸镁" : `${item.name} ${item.label?.facts?.name ?? ""}`;
  return { ...r, questions: r.questions.filter((q) => !q.only || q.only.test(name)) };
}
