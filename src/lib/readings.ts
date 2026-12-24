// The texts of reading.ts, one per kind of supplement. Every study was opened on 2026-12-23; `abstract` marks the ones of which
// only the summary was read. The rules for a sentence are at the top of reading.ts and tested in reading.test.ts.
import type { Bar, Reading, Source } from "./reading.ts";

const PMC = (id: number) => `https://pmc.ncbi.nlm.nih.gov/articles/PMC${id}/`;
const PM = (id: number) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
const mp = (name: string, path: string, about: string): Source => ({ name: `MedlinePlus：${name}`, url: `https://medlineplus.gov/${path}`, about });
const lpi = (name: string, path: string, about: string): Source => ({ name: `Linus Pauling 研究所：${name}`, url: `https://lpi.oregonstate.edu/mic/${path}`, about });
const nccih = (name: string, path: string, about: string): Source => ({ name: `美国 NCCIH：${name}`, url: `https://www.nccih.nih.gov/health/${path}`, about });
const CIPRO = mp("环丙沙星", "druginfo/meds/a688016.html", "与含矿物质的产品错开");
/** The supplement in yellow, what it was compared with in blue. */
const two = (name: string, a: number, other: string, b: number, unit: string, say = (v: number) => `${v}${unit}`): Bar[] => [
  { name, value: a, shown: say(a), tone: "butter" }, { name: other, value: b, shown: say(b), tone: "blue" },
];
const RCT = "随机双盲试验", MANY = "多项试验的汇总";

const MAGNESIUM: Reading = {
  kind: "镁",
  does: "镁是身体每天都要用的一种矿物质，帮助肌肉和神经正常工作。",
  plain: {
    is: "镁是身体每天都要用到的一种矿物质。绿叶菜、坚果、豆类和全谷物里都有，这些吃得少，就容易不够。",
    uses: [
      { name: "让肌肉能收能放", text: "肌肉收紧靠钙，放松下来要靠镁帮忙。心跳平稳也离不开它。" },
      { name: "让神经安静一些", text: "镁能让兴奋的神经慢下来，所以很多人睡前吃它。睡不好的人可能会睡得好一点，但它不是安眠药。" },
      { name: "把食物变成力气", text: "吃进去的饭要变成身体能用的能量，中间很多步都需要镁。" },
    ],
    tip: { name: "瓶身上的“甘氨酸镁”是什么？", text: "就是镁和甘氨酸结合在一起。甘氨酸是一种氨基酸，也就是组成蛋白质的小零件。" },
  },
  benefits: [],
  care: [
    { when: "肾不好？", then: "先问医生。多余的镁要靠肾排出去，排不掉会积在身体里。" },
    { when: "在吃抗生素（如环丙沙星）、骨质疏松药（如阿仑膦酸）或左甲状腺素？", then: "问药师怎么错开时间。镁会挡住这几种药的吸收，让药效变弱。", ask: "meds", covers: ["magnesium-meds", "kind:镁:meds"] },
    { when: "也在用含镁的胃药或泻药？", then: "请药师帮你把镁加在一起算，吃太多容易拉肚子。", covers: ["magnesium-otc", "kind:镁:otc"] },
    { when: "常常腿抽筋？", then: "镁帮不上太多，最好问问医生是什么原因。" },
  ],
  sources: [
    { name: "Schuster 等，甘氨酸镁与睡眠，2025", url: PMC(12412596), about: "睡眠" },
    { name: "Cochrane 汇总，镁与抽筋，2020", url: PMC(8094171), about: "腿抽筋" },
    mp("饮食中的镁", "ency/article/002423.htm", "镁的作用，肾，含镁的泻药"),
    lpi("镁", "minerals/magnesium", "能量代谢"),
    CIPRO,
    mp("阿仑膦酸", "druginfo/meds/a601011.html", "与补剂错开"),
    { name: "DailyMed：左甲状腺素的药品说明", url: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4ddcaec1-a58f-340b-9bc1-bbe048b8c885", about: "与含镁的胃药错开" },
  ],
};

const FISH: Reading = {
  kind: "鱼油",
  does: "鱼油是从鱼里提取的油脂，提供 EPA 和 DHA，大脑、眼睛和细胞都要用到它们。",
  plain: {
    is: "鱼油是从海鱼里提取的油，里面最有用的是 EPA 和 DHA，也就是常说的 Omega-3。身体自己做不出多少，主要靠吃鱼得到。",
    uses: [
      { name: "降低甘油三酯", text: "甘油三酯是血液里的一种脂肪，太高对身体不好。鱼油能让肝脏少往血液里送这种脂肪。" },
      { name: "给大脑和眼睛提供原料", text: "大脑和眼睛的细胞里有很多 DHA。平时很少吃鱼的人，可以用鱼油补上一些。" },
    ],
    tip: { name: "为什么常说要跟饭一起吃？", text: "它是油，和有点油的饭菜一起吃，身体更容易吸收。" },
  },
  benefits: [],
  care: [
    { when: "在吃华法林、阿司匹林这类抗血栓药？", then: "先问医生，鱼油吃得多，可能更容易出血。", ask: "thinner", covers: ["omega-thinner", "kind:鱼油:thinner"] },
    { when: "有房颤、心律不齐或心脏病？", then: "先问医生，鱼油可能让房颤更容易发生，吃得越多越明显。" },
    { when: "准备手术，或对鱼、海鲜、碘过敏？", then: "先问医生。" },
    { when: "想靠它预防心脏病？", then: "只吃鱼油不够，医生开的药要照常吃。" },
  ],
  sources: [
    { name: "美国 NCCIH：Omega-3 补充剂须知", url: "https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know", about: "甘油三酯" },
    { name: "VITAL 研究，鱼油与心血管，2019", url: PMC(6392053), about: "心脏病" },
    { name: "Harris 等，Omega-3 为什么能降低甘油三酯，2006", url: PM(16832161), about: "肝脏少送出甘油三酯" },
    { name: "Davidson 等，和有油的饭菜一起吃时的吸收，2012", url: PM(23312053), about: "随餐吃" },
    lpi("必需脂肪酸", "other-nutrients/essential-fatty-acids", "细胞膜，大脑和眼睛"),
    { name: "Omega-3 用量与血脂的汇总，2023", url: PMC(10381976), about: "90 项试验，用量与甘油三酯" },
    { name: "Gencer 等，鱼油与房颤的汇总，2021", url: PMC(9109217), about: "房颤的风险增加" },
    { name: "美国 NIH 标签库 321716 号，一种鱼油的标签", url: "https://api.ods.od.nih.gov/dsld/v9/label/321716", about: "抗血栓药、手术、碘过敏的提醒" },
    { name: "澳大利亚与新西兰过敏学会：鱼过敏", url: "https://www.allergy.org.au/patients/food-allergy/ascia-dietary-avoidance-for-food-allergy/fish", about: "对鱼过敏的人先问医生" },
  ],
};

const VITAMIN_D: Reading = {
  kind: "维生素D",
  does: "维生素 D 帮助身体吸收食物里的钙，维持骨骼健康。",
  benefits: [
    {
      id: "fracture", ask: "能预防骨折吗？",
      answer: "25,871 位中老年人参加了约五年的研究，骨折的比例，维生素 D 组和安慰剂组几乎一样。",
      study: {
        who: "25,871 位中老年人 · 约 5 年",
        how: "男士 50 岁以上，女士 55 岁以上，住在美国。挑人时，没有特意找缺维生素 D 或骨质疏松的人。",
        result: {
          title: "每 1000 人里，有多少人骨折？",
          bars: two("维生素 D 组", 59.5, "安慰剂组", 60.4, "", (v) => (v < 60 ? "约 59 人" : "约 60 人")),
          worked: "由原文的人数换算：12,927 人中 769 人，12,944 人中 782 人。",
        },
        size: "几乎没有差别。",
        limits: ["参加的人大多不缺维生素 D。明显缺乏的只有 401 人，补了以后骨折也没有变少，不过人太少，下不了结论。", "已经有骨质疏松的人，不能直接套用这个结果。"],
        kind: `2022 年 · ${RCT}`, paper: "VITAL 研究，维生素 D 与骨折，2022", url: PMC(9716639),
      },
    },
    {
      id: "elderly", ask: "和钙一起吃，对高龄女士有帮助吗？",
      answer: "3270 位平均 84 岁的女士参加了研究，同时补维生素 D 和钙、坚持一年半的人，髋部骨折比安慰剂组少 43%。",
      study: {
        who: "3270 位女士 · 18 个月",
        how: "平均 84 岁，身体健康、能自己走动。一半同时补维生素 D3 和钙，一半吃安慰剂。",
        single: { title: "髋部骨折少了多少？", value: "43%", text: "脊柱以外的骨折总共少了 32%。" },
        size: "这是坚持到第 18 个月的人的结果。把所有参加的人算进去，结果相近。",
        limits: ["补的是维生素 D 加钙，分不出是哪一样起的作用。", "后来的一份汇总里，髋部骨折减少的幅度小得多，约 16%，主要见于住在养老机构的老人。", "后来 33 项试验、住在家里的 50 岁以上成年人合起来看，钙、维生素 D 或两样一起补，都没有让骨折变少。"],
        kind: `1992 年 · ${RCT}`, paper: "Chapuy 等，维生素 D3 加钙与髋部骨折，1992", url: PM(1331788), abstract: true,
      },
    },
  ],
  care: [
    { when: "也在吃复合维生素或钙片？", then: "里面常常也有维生素 D，请药师加在一起看。长期吃太多，血钙会升高，伤到肾。" },
    { when: "有肾病、肾结石，或血钙偏高？", then: "先问医生。" },
    { when: "在吃氢氯噻嗪这类利尿降压药？", then: "先问医生，血钙可能升得太高。", ask: "bp" },
    { when: "在吃地高辛、考来烯胺、奥利司他、抗癫痫药或利福平？", then: "先问医生或药师。", ask: "meds", covers: ["kind:维生素D:meds"] },
  ],
  sources: [
    mp("维生素 D", "ency/article/002405.htm", "帮助吸收钙，吃得太多会怎样"),
    lpi("维生素 D", "vitamins/vitamin-D", "与药物的关系"),
    { name: "美国 NIH ODS：维生素 D", url: "https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/", about: "与利尿药的关系" },
    { name: "Zhao 等，钙、维生素 D 与骨折的汇总，2017", url: PMC(5820727), about: "33 项试验" },
    { name: "Cochrane 汇总，维生素 D 与骨折，2014", url: PM(24729336), about: "减少的幅度，住在养老机构的老人" },
  ],
};

const VITAMIN_K: Reading = {
  kind: "维生素K", today: "帮助血液正常凝固",
  does: "维生素 K 帮助血液正常凝固，骨骼里的几种蛋白也要靠它才能工作。",
  benefits: [
    {
      id: "bone", ask: "对骨密度有帮助吗？",
      answer: "440 位绝经后女士参加了两年的研究，吃维生素 K1 的人，腰椎骨密度下降得和安慰剂组几乎一样多。",
      study: {
        who: "440 位绝经后女士 · 2 年",
        how: "大家的骨量都偏低，还没到骨质疏松。两组都同时补钙和维生素 D，其中一组再加维生素 K1。",
        result: { title: "腰椎骨密度下降了多少？", bars: two("维生素 K1 组", 1.28, "安慰剂组", 1.22, "%"), note: "降得越少越好。" },
        size: "两组几乎一样，髋部的骨密度也没有明显差别。",
        limits: ["它试的是 K1，不能说明 K2。", "有一部分人跟到了第 4 年。骨折的人，K1 组 9 位，安慰剂组 20 位，但总人数太少，要更大的研究才能确定。"],
        kind: `2008 年 · ${RCT}`, paper: "ECKO 研究，维生素 K1 与骨密度，2008", url: PMC(2566998),
      },
    },
    {
      id: "valve", ask: "K2 能减慢心脏瓣膜钙化吗？",
      answer: "365 位心脏主动脉瓣已经钙化的男士参加了两年的研究，吃 K2 加维生素 D 的人，钙化加重的程度和安慰剂组没有明显差别。",
      study: {
        who: "365 位男士 · 2 年",
        how: "平均 71 岁，心脏的主动脉瓣已经有钙化。一组每天吃 K2（MK-7）加维生素 D，一组吃安慰剂。",
        result: { title: "钙化评分增加了多少？", bars: two("K2 加维生素 D 组", 275, "安慰剂组", 292, " 分"), note: "增加得越少越好。" },
        size: "两组差 17 分，可能只是碰巧。冠状动脉的钙化也没有明显差别。",
        limits: ["只有男士参加，而且都已经有钙化。"],
        kind: `2022 年 · ${RCT}`, paper: "Diederichsen 等，K2 加维生素 D 与主动脉瓣钙化，2022", url: PMC(9047644), abstract: true,
      },
    },
  ],
  care: [
    { when: "在吃华法林？", then: "先问医生。维生素 K 会减弱华法林的作用，不要自己加，已经在吃的也不要自己停。写着 K2、MK-7 的产品也算。", ask: "thinner", covers: ["kind:维生素K:thinner"] },
    { when: "在吃别的抗凝药，或分不清吃的是哪一种？", then: "带着药盒问药师。" },
  ],
  sources: [
    lpi("维生素 K", "vitamins/vitamin-K", "凝血，骨骼里的蛋白，K2 与华法林"),
    mp("维生素 K", "ency/article/002407.htm", "凝血，与华法林"),
  ],
};

const CALCIUM: Reading = {
  kind: "钙",
  does: "钙是骨骼和牙齿的主要成分，也参与肌肉收缩和神经传递。",
  benefits: [
    {
      id: "density", ask: "能提高骨密度吗？",
      answer: "51 项试验、12,257 位 50 岁以上的人合起来看，吃钙片一年后，骨密度比不吃的人高约 1% 到 2%，之后差距不再拉大。",
      study: {
        who: "51 项试验 · 12,257 人",
        how: "参加的人都在 50 岁以上。一组吃钙片，有的还加维生素 D，一组不吃，比较骨密度的变化。",
        single: { title: "骨密度比不吃的人高多少？", value: "0.7% 到 1.8%", text: "测了五个部位，每个部位的数字不同。" },
        size: "第一年拉开的这点差距，到两年、两年半以后还是差不多。这大约相当于少流失一两年的骨量，不能让流失停下来。研究者认为，这么小的变化不太可能明显减少骨折。",
        limits: ["多吃含钙的食物，效果也差不多，只有前臂除外。"],
        kind: `2015 年 · ${MANY}`, paper: "Tai 等，钙与骨密度，2015", url: PMC(4784773), abstract: true,
      },
    },
    {
      id: "fracture", ask: "能预防骨折吗？",
      answer: "33 项试验、51,145 位住在家里的 50 岁以上成年人合起来看，补钙没有让骨折变少。",
      study: {
        who: "33 项试验 · 51,145 人",
        how: "把补钙、补维生素 D 或两样一起补的人，和吃安慰剂或什么都不补的人比较。",
        size: "髋部、脊柱和其他部位的骨折，都没有明显差别。两样一起补也一样。",
        limits: ["参加的人都住在家里，不能说明住养老院的高龄老人会怎样。"],
        kind: `2017 年 · ${MANY}`, paper: "Zhao 等，钙、维生素 D 与骨折，2017", url: PMC(5820727), abstract: true,
      },
    },
  ],
  care: [
    { when: "在吃甲状腺药、抗生素、骨质疏松药或地高辛？", then: "先问药师怎么错开。钙会减少一些药的吸收，大量的钙还可能让吃地高辛的人心律不齐。", ask: "meds", covers: ["kind:钙:meds"] },
    { when: "在吃氢氯噻嗪这类利尿降压药？", then: "先问医生，血钙可能升得太高。", ask: "bp", covers: ["kind:钙:bp"] },
    { when: "有肾病、肾结石或胃病？", then: "先问医生。" },
  ],
  sources: [
    mp("饮食中的钙", "ency/article/002412.htm", "作用，肾结石"),
    mp("碳酸钙", "druginfo/meds/a601032.html", "与其他药错开，肾病和胃病"),
    lpi("钙", "minerals/calcium", "与药物的关系"),
  ],
};

const MULTI: Reading = {
  kind: "复合维生素",
  does: "复合维生素把多种维生素和矿物质放在一起，用来补足饮食里缺少的部分。",
  benefits: [
    {
      id: "memory", ask: "对记忆力有帮助吗？",
      answer: "三项研究、约 5200 位 60 岁以上的人合起来看，每天吃复合维生素的人，记忆力比安慰剂组好一点。",
      study: {
        who: "三项研究 · 5203 人",
        how: "都来自美国的同一个大型试验。随机分组，一组每天吃复合维生素，一组吃安慰剂，用记忆和思考的测验来比较。",
        single: { title: "相当于少老化多少？", value: "约 2 年", text: "这是研究者的换算。测验分数的差别是 0.07 个标准差，单看记忆是 0.06 个，都很小。" },
        size: "单看其中到场测验的 573 人，记忆比安慰剂组好一点，注意力和执行能力没有明显差别。",
        limits: ["参加的都是美国老年人，不能说明年轻人会怎样。", "它看的是测验分数，不是能不能预防失智。"],
        kind: "2024 年 · 同一个随机双盲试验里三项研究的汇总", paper: "Vyas 等，COSMOS 研究，复合维生素与认知，2024", url: PMC(11103094), abstract: true,
      },
    },
    {
      id: "cancer", ask: "能预防癌症吗？",
      answer: "14,641 位男医生参加了约 11 年的研究，吃复合维生素的人患癌少约 8%，但原本没得过癌的人，差别不明显。",
      study: {
        who: "14,641 位男医生 · 约 11 年",
        how: "参加时都在 50 岁以上，住在美国。一组每天吃复合维生素，一组吃安慰剂。",
        result: { title: "每 1000 人一年里，有多少人患癌？", bars: two("复合维生素组", 17, "安慰剂组", 18.3, " 人", (v) => `${v.toFixed(1)} 人`) },
        size: "每 1000 人一年里差 1 个多，刚刚算得上有差别。前列腺癌、肠癌分开看，都没有明显差别。因癌症去世的人也没有明显减少。",
        limits: ["其中 1312 人以前得过癌症，减少主要见于他们。", "参加的都是男医生，不能直接套用到女士和其他人身上。"],
        kind: `2012 年 · ${RCT}`, paper: "Physicians' Health Study II，复合维生素与癌症，2012", url: PMC(3517179), abstract: true,
      },
    },
    {
      id: "life", ask: "能让人更长寿吗？",
      answer: "39 万多位健康成年人被跟踪了 20 多年，每天吃复合维生素的人没有更长寿，死亡风险还略高，约 4%。",
      study: {
        who: "390,124 位成年人 · 20 多年",
        how: "研究者没有分配谁吃谁不吃，只是记录大家自己的习惯，再比较去世的人数。",
        size: "把年龄、吸烟等差别算进去以后，每天吃的人死亡风险高约 4%，差别很小。跟踪的后半段，这点差别可能只是碰巧。",
        limits: ["这是观察，不是试验。吃和不吃的人，生活习惯本来就不一样。"],
        kind: "2024 年 · 观察性研究", paper: "Loftfield 等，复合维生素与死亡率，2024", url: PMC(11208972), abstract: true,
      },
    },
  ],
  care: [
    { when: "在吃华法林？", then: "先问医生。复合维生素常含维生素 K，会影响华法林的作用。", ask: "thinner", covers: ["multivitamin-thinner", "kind:复合维生素:thinner"] },
    { when: "在吃抗生素（如环丙沙星）？", then: "问药师怎么错开，里面的钙、铁、锌会影响药的吸收。", ask: "meds", covers: ["kind:复合维生素:meds"] },
    { when: "怀孕、备孕，或者吸烟、以前吸烟？", then: "先问医生，看看里面的维生素 A 有多少。" },
    { when: "还在吃别的维生素或矿物质？", then: "请药师把几瓶加在一起看。" },
    { when: "里面含铁？", then: "放在孩子拿不到的地方。" },
  ],
  sources: [
    nccih("维生素和矿物质", "vitamins-and-minerals", "是什么，维生素 A，维生素 K 与抗凝药，铁"),
    CIPRO,
  ],
};

const PROBIOTIC: Reading = {
  kind: "益生菌",
  does: "益生菌是活的微生物，可能帮助肠道菌群保持平衡，不同种类（也叫“菌株”）作用不一样。",
  benefits: [
    {
      id: "antibiotic", ask: "能预防抗生素引起的腹泻吗？",
      answer: "42 项研究、11,305 位成年人合起来看，吃抗生素时加上益生菌，腹泻的风险低了 37%，但只有一部分菌株有效。",
      study: {
        who: "42 项研究 · 11,305 人",
        how: "参加的都是正在吃抗生素的成年人。一组同时吃益生菌，一组不吃，或者吃安慰剂。",
        single: { title: "腹泻的风险低了多少？", value: "37%", text: "实际的幅度大概在 27% 到 46% 之间。" },
        size: "大约每 20 个人吃，少 1 个人腹泻。有效的主要是乳杆菌和双歧杆菌里的一些菌株。本来就不容易腹泻的人，没有看到差别。",
        limits: ["各项研究用的菌株和用量不同，看不出哪一瓶最好。"],
        kind: `2021 年 · ${MANY}`, paper: "Goodman 等，益生菌与抗生素相关腹泻，2021", url: PMC(8362734), abstract: true,
      },
    },
    {
      id: "constipation", ask: "对便秘有帮助吗？",
      answer: "一份汇总了 30 项试验的研究发现，吃益生菌的慢性便秘患者有 57% 好转，对照组是 44%。",
      study: {
        who: "30 项试验 · 慢性便秘的成年人",
        how: "一组吃益生菌，一组吃安慰剂，比较有多少人好转。报告了这个结果的共有 1214 人。",
        result: { title: "有多少人好转？", bars: two("益生菌组", 57, "对照组", 44, "%"), worked: "647 人中 369 人，567 人中 252 人。" },
        size: "排便次数多了一些，大便的软硬没有明显变化。",
        limits: ["各项试验的结果差别很大，质量也参差不齐。", "排便次数增加，主要见于乳双歧杆菌，其他几种没有看到。"],
        kind: `2022 年 · ${MANY}`, paper: "益生菌与慢性便秘的汇总，2022", url: PM(36372047), abstract: true,
      },
    },
  ],
  care: [
    { when: "免疫力低下、病得很重、正在化疗，或在吃抑制免疫的药？", then: "先问医生，益生菌引起严重感染的风险更高。", ask: "meds", covers: ["kind:益生菌:immune"] },
    { when: "在吃抗生素？", then: "问药师两样怎么错开时间。", ask: "meds", covers: ["kind:益生菌:meds"] },
    { when: "想给早产儿吃？", then: "不要自己给，可能引起致命的感染。" },
    { when: "一直腹泻、便血或体重下降？", then: "直接看医生。" },
  ],
  sources: [
    nccih("益生菌须知", "probiotics-usefulness-and-safety", "是什么，菌株，感染风险"),
    mp("嗜酸乳杆菌", "druginfo/natural/790.html", "与抗生素的关系"),
  ],
};

const Q10: Reading = {
  kind: "辅酶Q10",
  does: "辅酶 Q10 是身体自己会合成的物质，帮助细胞产生能量。",
  benefits: [
    {
      id: "heart", ask: "对心力衰竭有帮助吗？",
      answer: "420 位中重度心衰患者在常规治疗外加吃辅酶 Q10，两年里 15% 出现严重的心脏问题或去世，安慰剂组是 26%。",
      study: {
        who: "420 位心衰患者 · 2 年",
        how: "大家都照常接受心衰治疗。一组加吃辅酶 Q10，一组加吃安慰剂。",
        result: { title: "有多少人出现严重的心脏问题或去世？", bars: two("辅酶 Q10 组", 15, "安慰剂组", 26, "%") },
        size: "两年里因心血管病去世的，辅酶 Q10 组是 9%，安慰剂组是 16%。头 16 周的心功能和步行测试没有明显差别。",
        limits: ["这么大的差别主要来自这一项试验。2021 年的一份汇总收了 11 项试验，认为它很可能减少去世和住院，但还要更大的研究来确认。", "它是加在常规治疗上的，不能代替心衰的药。"],
        kind: `2014 年 · ${RCT}`, paper: "Q-SYMBIO 研究，辅酶 Q10 与心衰，2014", url: PM(25282031), abstract: true,
      },
    },
    {
      id: "statin", ask: "能缓解他汀引起的肌肉痛吗？",
      answer: "7 项试验、321 位吃他汀后肌肉痛的人合起来看，吃辅酶 Q10 并不比吃安慰剂更能止痛。",
      study: {
        who: "7 项试验 · 321 人",
        how: "参加的人都在吃他汀类降脂药，并且肌肉酸痛。一组加吃辅酶 Q10，一组加吃安慰剂。",
        size: "疼痛评分的差别很小，可能只是碰巧。继续吃他汀的人数，两组也差不多。",
        limits: ["每项试验都不大，只有 37 到 76 人。其中两项单独看是有帮助的。"],
        kind: `2020 年 · ${MANY}`, paper: "Kennedy 等，辅酶 Q10 与他汀相关肌肉痛，2020", url: PM(32179207), abstract: true,
      },
    },
  ],
  care: [
    { when: "在吃华法林？", then: "先问医生，两样可能互相影响。", ask: "thinner", covers: ["kind:辅酶Q10:thinner"] },
    { when: "在用胰岛素，或正在接受癌症治疗？", then: "先问医生。", ask: "meds", covers: ["kind:辅酶Q10:meds"] },
    { when: "吃他汀后肌肉一直痛？", then: "告诉医生，不要自己停药。" },
  ],
  sources: [
    lpi("辅酶 Q10", "dietary-factors/coenzyme-Q10", "身体自己合成，产生能量"),
    nccih("辅酶 Q10", "coenzyme-q10", "华法林、胰岛素和癌症治疗"),
    { name: "Cochrane 汇总，辅酶 Q10 与心衰，2021", url: PM(35608922), about: "11 项试验放在一起看" },
  ],
};

const VITAMIN_C: Reading = {
  kind: "维生素C",
  does: "维生素 C 参与合成胶原蛋白，帮助伤口愈合和铁的吸收。",
  benefits: [
    {
      id: "cold", ask: "对感冒有帮助吗？",
      answer: "29 项试验、11,306 人合起来看，每天吃维生素 C 不会让一般人少得感冒，但成年人感冒的天数短约 8%，7 天大约短半天。",
      study: {
        who: "29 项试验 · 11,306 人",
        how: "一组每天吃维生素 C，一组吃安慰剂，比较感冒的次数和天数。",
        single: { title: "成年人的感冒短了多少？", value: "8%", text: "如果一次感冒要 7 天，大约短半天。儿童短了 14%。" },
        size: "没感冒时就每天吃，才看到缩短。感冒以后才开始吃，没有看到稳定的效果。",
        limits: ["在严寒或剧烈运动中的人（马拉松选手、滑雪者、士兵，共 598 人），感冒少了约一半，这不能套用到日常生活。"],
        kind: `2013 年 · ${MANY}`, paper: "Cochrane 汇总，维生素 C 与感冒，2013", url: PMC(8078152), abstract: true,
      },
    },
    {
      id: "iron", ask: "和铁剂一起吃，补血更快吗？",
      answer: "440 位缺铁性贫血的成年人里，铁剂加维生素 C 的人，两周后血红蛋白升高得和只吃铁剂的人几乎一样多。",
      study: {
        who: "440 位缺铁性贫血的成年人 · 8 周",
        how: "平均 38 岁，绝大多数是女士，在中国上海。一组吃铁剂加维生素 C，一组只吃铁剂。",
        result: { title: "两周后血红蛋白升高了多少？", bars: two("铁剂加维生素 C", 20, "只吃铁剂", 18.4, " 克/升") },
        size: "差别很小，研究者认为两种吃法效果相当。八周后的铁储备也差不多。",
        limits: ["大家都知道自己吃的是什么，没有用安慰剂。", "参加的人几乎都是女士。"],
        kind: "2020 年 · 随机试验", paper: "Li 等，维生素 C 与口服铁剂，2020", url: PMC(7607440), abstract: true,
      },
    },
  ],
  care: [
    { when: "在吃华法林？", then: "先问医生，大量维生素 C 可能减弱它的作用。", ask: "thinner", covers: ["kind:维生素C:thinner"] },
    { when: "正在化疗？", then: "先问肿瘤科医生。", ask: "meds", covers: ["kind:维生素C:meds"] },
    { when: "得过肾结石，或者怀孕？", then: "不要大量吃，先问医生。" },
    { when: "准备验血？", then: "告诉医生你在吃，它可能干扰一些结果。" },
  ],
  sources: [
    mp("维生素 C", "ency/article/002404.htm", "作用，肾结石，怀孕"),
    lpi("维生素 C", "vitamins/vitamin-C", "华法林，化疗，化验"),
  ],
};

const IRON: Reading = {
  kind: "铁",
  does: "铁是制造血红蛋白的原料，红细胞靠血红蛋白把氧气送到全身。",
  benefits: [
    {
      id: "anaemia", ask: "对贫血有帮助吗？",
      answer: "10 项试验、3273 位有月经的女性合起来看，每天补铁的人，贫血的风险低了约六成。",
      study: {
        who: "10 项试验 · 3273 位女性",
        how: "参加的都是有月经的女性。一组每天补铁，一组不补，比较最后有多少人贫血。",
        single: { title: "贫血的风险低了多少？", value: "61%", text: "实际的幅度大概在 40% 到 75% 之间。" },
        size: "51 项试验合起来看，血红蛋白平均多升高 5.3 克/升。",
        limits: ["补铁的人便秘、拉肚子和肠胃不适更多，大约是不补的人的两倍。"],
        kind: `2016 年 · ${MANY}`, paper: "Cochrane 汇总，月经期女性每天补铁，2016", url: PMC(10182438), abstract: true,
      },
    },
    {
      id: "fatigue", ask: "没有贫血，能缓解疲劳吗？",
      answer: "198 位铁储备偏低、总觉得累的女性补铁 12 周后，疲劳评分降了 48%，安慰剂组降了 29%。",
      study: {
        who: "198 位女性 · 12 周",
        how: "18 到 53 岁，说不清原因地觉得累，没有贫血，但铁蛋白低于 50。一组补铁，一组吃安慰剂。",
        result: { title: "疲劳评分下降了多少？", bars: two("补铁组", 47.7, "安慰剂组", 28.8, "%") },
        size: "疲劳多降了约 19 个百分点。生活质量、情绪和焦虑没有明显差别。",
        limits: ["参加的人都验过血，铁储备偏低。不缺铁的人，不能套用这个结果。"],
        kind: "2012 年 · 随机试验，有安慰剂对照", paper: "Vaucher 等，补铁与疲劳，2012", url: PMC(3414597), abstract: true,
      },
    },
  ],
  care: [
    { when: "没有查过是否缺铁？", then: "先验血，铁会在身体里积累，不要长期自己吃。" },
    { when: "有血色病（身体里铁太多的一种病）？", then: "不要吃铁剂。" },
    { when: "有胃溃疡、消化道出血或溶血性贫血？", then: "先问医生。" },
    { when: "在吃甲状腺药、抗生素、骨质疏松药或左旋多巴？", then: "问药师怎么错开，铁会减少这些药的吸收。", ask: "meds", covers: ["kind:铁:meds"] },
    { when: "家里有小孩？", then: "放在孩子拿不到的地方，误吃可能严重中毒。" },
  ],
  sources: [
    mp("饮食中的铁", "ency/article/002422.htm", "血红蛋白，血色病，幼儿中毒"),
    mp("铁补充剂", "druginfo/meds/a682778.html", "不适，与抗生素错开"),
    lpi("铁", "minerals/iron", "与药物的关系"),
  ],
};

const FOLATE: Reading = {
  kind: "叶酸",
  does: "叶酸是一种 B 族维生素，帮助身体生成 DNA 和红细胞。",
  benefits: [
    {
      id: "pregnancy", ask: "怀孕前后吃，对宝宝有帮助吗？",
      answer: "1817 位怀过神经管缺陷（大脑或脊柱没长好）宝宝的女性参加了试验，怀孕前后吃叶酸的人，再次发生的风险低了 72%。",
      study: {
        who: "1817 位女性 · 1195 次怀孕",
        how: "神经管缺陷是胎儿的大脑或脊柱没有长好。参加的女性都有过一次这样的怀孕，随机分到吃叶酸或不吃叶酸的组。",
        result: { title: "有多少个宝宝发生神经管缺陷？", bars: two("吃叶酸", 6, "没吃叶酸", 21, " 个"), note: "这是 1195 次怀孕里的总数。" },
        size: "风险低了 72%。同时试的其他七种维生素，没有明显的预防作用。",
        limits: ["参加的都是风险特别高的女性。一般人的风险本来就低得多，减少的人数也会少得多。", "得过一次这种情况的女性，医生建议的量比一般备孕的人大得多，不要自己照着吃。"],
        kind: `1991 年 · ${RCT}`, paper: "英国医学研究委员会，叶酸与神经管缺陷，1991", url: PM(1677062), abstract: true,
      },
    },
    {
      id: "stroke", ask: "能预防中风吗？",
      answer: "20,702 位中国高血压患者参加了约四年半的研究，降压药加叶酸的人 2.7% 中风，只吃降压药的人是 3.4%。",
      study: {
        who: "20,702 位高血压患者 · 约 4.5 年",
        how: "参加的人没有得过中风或心梗，都吃同一种降压药（依那普利），其中一半的药片里加了叶酸。",
        result: { title: "有多少人第一次中风？", bars: two("降压药加叶酸", 2.7, "只吃降压药", 3.4, "%") },
        size: "每 1000 人里少约 7 个人中风。心梗和总的死亡人数没有明显差别。",
        limits: ["参加的都是中国的高血压患者。在面粉里普遍添加叶酸的国家，结果可能不同。"],
        kind: `2015 年 · ${RCT}`, paper: "CSPPT 研究，叶酸与首次中风，2015", url: PM(25771069), abstract: true,
      },
    },
  ],
  care: [
    { when: "在吃抗癫痫药或甲氨蝶呤？", then: "先问开药的医生。", ask: "meds", covers: ["kind:叶酸:meds"] },
    { when: "有贫血，或手脚发麻？", then: "先请医生查维生素 B12，大量叶酸会掩盖 B12 缺乏。" },
    { when: "备孕或怀孕？", then: "怀孕前就问医生该吃多少，宝宝的神经管在怀孕头一个月就长好了。" },
  ],
  sources: [
    mp("饮食中的叶酸", "ency/article/002408.htm", "作用，掩盖 B12 缺乏"),
    lpi("叶酸", "vitamins/folate", "抗癫痫药，甲氨蝶呤"),
  ],
};

const B12: Reading = {
  kind: "维生素B12",
  does: "维生素 B12 帮助身体生成红细胞，维护神经健康。",
  benefits: [
    {
      id: "deficient", ask: "缺 B12 时，口服有用吗？",
      answer: "3 项试验、153 位缺 B12 的人合起来看，大剂量口服三四个月，血液里的 B12 和打针差不多，症状有没有好转没有测。",
      study: {
        who: "3 项试验 · 153 人",
        how: "参加的人都缺维生素 B12，平均 39 到 72 岁。一组口服，一组打针，用了三到四个月。",
        size: "两项试验里，口服和打针的结果没有要紧的差别。另一项用了更大的口服量，血液水平比打针还高。",
        limits: ["三项试验都没有报告手脚麻木、乏力这些症状有没有好转。", "人数很少，研究质量不高。", "试验用的口服量很大，和一般补剂不一样。"],
        kind: `2018 年 · ${MANY}`, paper: "Cochrane 汇总，口服与注射 B12，2018", url: PMC(6494183), abstract: true,
      },
    },
    {
      id: "brain", ask: "不缺的人吃，对记忆和情绪有帮助吗？",
      answer: "16 项试验、6276 位没有明显缺乏的人合起来看，补 B12 没有让记忆力或情绪变好。",
      study: {
        who: "16 项试验 · 6276 人",
        how: "参加的人没有明显缺 B12，也没有严重的神经疾病。有的只补 B12，有的和叶酸、B6 一起补。",
        size: "记忆、思考和抑郁评分，都没有看到差别。",
        limits: ["是否能缓解疲劳，只有一项试验看过，没法合起来分析。"],
        kind: `2021 年 · ${MANY}`, paper: "Markun 等，B12 与认知、情绪、疲劳，2021", url: PMC(8000524), abstract: true,
      },
    },
  ],
  care: [
    { when: "手脚麻木、走路不稳或贫血？", then: "直接看医生，不要只靠补剂。" },
    { when: "长期在吃二甲双胍或抑制胃酸的药？", then: "问医生要不要查 B12，不要自己停药。", ask: "meds", covers: ["kind:维生素B12:meds"] },
  ],
  sources: [
    mp("维生素 B12", "ency/article/002403.htm", "作用，缺乏的表现"),
    lpi("维生素 B12", "vitamins/vitamin-B12", "二甲双胍和抑制胃酸的药"),
  ],
};

const LUTEIN: Reading = {
  kind: "叶黄素",
  does: "叶黄素是一种色素，集中在眼底的黄斑（看清细节的地方），能吸收一部分蓝光。",
  benefits: [
    {
      id: "amd", ask: "能延缓黄斑变性吗？",
      answer: "4203 位已有黄斑病变的人参加了约五年的研究，加吃叶黄素等成分后，29% 的眼睛恶化到晚期，没加的是 31%，差别不明显。",
      study: {
        who: "4203 人 · 约 5 年",
        how: "50 到 85 岁，眼睛已经有恶化成晚期黄斑变性的风险。大家基本都在吃一种护眼配方，其中一部分人再加叶黄素和玉米黄质，玉米黄质是和叶黄素相近的一种色素。",
        result: { title: "5 年里恶化到晚期的眼睛有多少？", bars: two("加叶黄素和玉米黄质", 29, "没有加", 31, "%"), note: "按眼睛算，不是按人算。" },
        size: "五年时的差别可能只是碰巧。跟到第十年，当初分到叶黄素的人恶化的风险低 9%，不过后五年大家都吃了叶黄素。",
        limits: ["参加的人眼睛已经有问题，不能说明健康的眼睛会怎样。"],
        kind: `2013 年 · ${RCT}`, paper: "AREDS2 研究，叶黄素与黄斑变性，2013", url: PM(23644932), abstract: true,
      },
    },
    {
      id: "screen", ask: "能缓解看屏幕的眼疲劳吗？",
      answer: "70 位每天看屏幕六小时以上的人吃了半年，泪液检查比安慰剂组好，但自己感觉到的眼疲劳没有差别。",
      study: {
        who: "70 位成年人 · 6 个月",
        how: "18 到 65 岁，每天看屏幕超过 6 小时。一组吃叶黄素和玉米黄质，一组吃安慰剂。",
        size: "叶黄素组的眼泪更多，眼睛表面保持湿润的时间更长，被强光照过后也恢复得更快。自己给眼疲劳、睡眠和注意力打的分，两组没有差别。",
        limits: ["只有 70 人，由生产叶黄素的公司出资。"],
        kind: `2025 年 · ${RCT}`, paper: "Lopresti 等，叶黄素与屏幕使用者，2025", url: PMC(11830589), abstract: true,
      },
    },
  ],
  care: [
    { when: "视力突然下降，或看东西变形？", then: "尽快看眼科。" },
    { when: "吸烟，或以前吸烟？", then: "护眼产品的标签上有 β-胡萝卜素的，先问医生，这种成分会增加肺癌的风险。" },
    { when: "怀孕、哺乳，或在吃处方药？", then: "先问医生或药师。", ask: "meds" },
  ],
  sources: [
    lpi("类胡萝卜素", "dietary-factors/phytochemicals/carotenoids", "黄斑，蓝光"),
    mp("叶黄素", "druginfo/natural/754.html", "怀孕和哺乳，与药物的关系"),
    { name: "AREDS2 十年随访，2022", url: PMC(9164119), about: "第十年的结果，β-胡萝卜素与肺癌" },
  ],
};

const GLUCOSAMINE: Reading = {
  kind: "氨糖",
  does: "氨糖是关节软骨里本来就有的成分，补剂多用于关节疼痛。",
  benefits: [
    {
      id: "pain", ask: "能缓解膝关节疼痛吗？",
      answer: "1583 位膝关节炎患者参加了 24 周的研究，吃盐酸氨糖的人 64% 疼痛减轻，安慰剂组是 60%，差别不明显。",
      study: {
        who: "1583 位膝关节炎患者 · 24 周",
        how: "平均 59 岁。随机分成五组，分别吃氨糖、软骨素、两样一起、止痛药塞来昔布，或安慰剂。",
        result: { title: "有多少人疼痛减轻了两成以上？", bars: two("氨糖组", 64, "安慰剂组", 60.1, "%", (v) => `${v.toFixed(1)}%`) },
        size: "氨糖组多 3.9 个百分点，可能只是碰巧。氨糖加软骨素是 66.6%，也没有明显差别。",
        limits: ["它试的是盐酸氨糖。美国国家医学图书馆的资料认为，硫酸氨糖能减轻一些疼痛，盐酸氨糖好像不太有效。", "疼得比较厉害的那部分人里，氨糖加软骨素组有 79% 减轻，安慰剂组是 54%，这部分人数不多，还要再确认。"],
        kind: `2006 年 · ${RCT}`, paper: "GAIT 研究，氨糖、软骨素与膝关节痛，2006", url: PM(16495392), abstract: true,
      },
    },
    {
      id: "joint", ask: "能保护关节软骨吗？",
      answer: "6 项大型试验用 X 光片量过，氨糖没有明显减慢软骨磨损，关节间隙变窄的程度和安慰剂组几乎一样。",
      study: {
        who: "6 项大型试验",
        how: "这份汇总一共收了 10 项试验、3803 人，都有膝或髋关节炎，其中 6 项量了关节间隙。用 X 光片量关节间隙，间隙越窄，说明软骨磨损越多。",
        size: "关节间隙的差别非常小，可能只是碰巧。疼痛评分（满分 10 分）多降了 0.4 分，研究者认为差 0.9 分才算感觉得到。",
        limits: ["厂家出资的试验，看到的效果比独立的试验大。"],
        kind: `2010 年 · ${MANY}`, paper: "Wandel 等，氨糖、软骨素与关节炎，2010", url: PM(20847017), abstract: true,
      },
    },
  ],
  care: [
    { when: "在吃华法林？", then: "不要和氨糖一起吃，可能引起严重出血。已经一起吃了，尽快联系医生，不要自己停华法林。", ask: "thinner", covers: ["kind:氨糖:thinner"] },
    { when: "正在接受癌症治疗？", then: "先问肿瘤科医生。", ask: "meds", covers: ["kind:氨糖:meds"] },
    { when: "对虾蟹过敏，或有哮喘、青光眼？", then: "先问医生。" },
    { when: "怀孕或哺乳？", then: "不要吃。" },
  ],
  sources: [
    mp("氨糖", "druginfo/natural/807.html", "是什么，华法林，癌症药物，过敏，哮喘，青光眼，怀孕"),
  ],
};

const MELATONIN: Reading = {
  kind: "褪黑素",
  does: "褪黑素是大脑在天黑后分泌的一种激素，帮助调节入睡的时间。",
  benefits: [
    {
      id: "sleep", ask: "能更快睡着吗？",
      answer: "19 项试验、1683 位有睡眠问题的人合起来看，吃褪黑素的人入睡平均快 7 分钟，一晚多睡 8 分钟。",
      study: {
        who: "19 项试验 · 1683 人",
        how: "参加的有成年人也有儿童，都诊断有睡眠障碍。一组吃褪黑素，一组吃安慰剂。",
        single: { title: "入睡快了多少？", value: "约 7 分钟", text: "总睡眠时间多了约 8 分钟，睡眠质量的评分也好一点。" },
        size: "实际的幅度，入睡大概快 4 到 10 分钟，多睡 2 到 15 分钟。",
        limits: ["各种睡眠问题混在一起，不能说明哪一种最适合。", "长期失眠的人，美国的指南不推荐靠它，而是先做失眠的认知行为治疗。"],
        kind: `2013 年 · ${MANY}`, paper: "Ferracioli-Oda 等，褪黑素与睡眠障碍，2013", url: PMC(3656905), abstract: true,
      },
    },
    {
      id: "jet", ask: "对倒时差有帮助吗？",
      answer: "10 项试验里有 9 项发现，飞越五个以上时区的人，到达后在当地睡前吃褪黑素，时差反应会减轻。",
      study: {
        who: "10 项试验 · 长途飞行的人",
        how: "比较吃褪黑素和吃安慰剂的旅客，在到达后几天里的时差反应。",
        single: { title: "有多少项看到帮助？", value: "10 项里 9 项", text: "研究者估算，每 2 个吃的人里，约有 1 个因此受益。" },
        size: "向东飞、跨的时区越多，帮助越大。在白天吃错了时间，反而会困，也更难适应当地时间。",
        limits: ["这份汇总是 2002 年的，参加试验的人数摘要里没有写。"],
        kind: `2002 年 · ${MANY}`, paper: "Cochrane 汇总，褪黑素与时差，2002", url: PM(12076414), abstract: true,
      },
    },
  ],
  care: [
    { when: "在吃抗凝药（如华法林）？", then: "先问医生。", ask: "thinner", covers: ["kind:褪黑素:thinner"] },
    { when: "在吃降压药？", then: "先问医生，血压可能变高或变低。", ask: "bp", covers: ["kind:褪黑素:bp"] },
    { when: "在吃安眠或镇静类的药？", then: "先问医生或药师，一起吃可能过度困倦、影响呼吸。自己买的也算。", covers: ["kind:褪黑素:otc"] },
    { when: "在吃抗癫痫药、降糖药、抑制免疫的药或避孕药？", then: "先问医生或药师。", ask: "meds", covers: ["kind:褪黑素:meds"] },
    { when: "怀孕、备孕或哺乳？", then: "不要吃。" },
    { when: "有癫痫、痴呆或抑郁？", then: "先问医生，不要自己吃。" },
    { when: "吃完要开车？", then: "几小时内不要开车。" },
  ],
  sources: [
    nccih("褪黑素须知", "melatonin-what-you-need-to-know", "是什么，癫痫，痴呆，抗凝药"),
    mp("褪黑素", "druginfo/natural/940.html", "开车，与药物的关系"),
  ],
};

const THEANINE: Reading = {
  kind: "茶氨酸",
  does: "茶氨酸是茶叶里的一种氨基酸，可能影响大脑里传递信号的几种物质。",
  benefits: [
    {
      id: "sleep", ask: "对睡眠有帮助吗？",
      answer: "19 项试验、897 人合起来看，吃茶氨酸的人觉得自己睡得好了一些，但很多产品还加了别的成分。",
      study: {
        who: "19 项试验 · 897 人",
        how: "一组吃茶氨酸，一组吃安慰剂，用问卷让大家给自己的睡眠打分。",
        size: "睡眠质量的评分有小到中等的改善，入睡快慢的差别很小。",
        limits: ["很多试验用的产品还加了别的成分，分不出是不是茶氨酸的作用。", "看到改善的，都是自己填的问卷。"],
        kind: `2025 年 · ${MANY}`, paper: "Bulman 等，茶氨酸与睡眠，2025", url: PM(40056718), abstract: true,
      },
    },
    {
      id: "focus", ask: "能提高注意力吗？",
      answer: "11 项试验合起来看，茶氨酸和咖啡因一起吃，两小时内会更清醒、注意力更好，其中咖啡因的影响可能更大。",
      study: {
        who: "11 项试验",
        how: "比较吃下去以后几小时内的清醒程度和注意力测验。摘要里没有写一共有多少人。",
        size: "清醒程度和切换注意力的准确度，有中等程度的提高，主要在头两小时。",
        limits: ["看到效果的是茶氨酸加咖啡因，不是单独吃茶氨酸。", "咖啡因的量越大，效果有更明显的趋势。"],
        kind: `2014 年 · ${MANY}`, paper: "Camfield 等，茶氨酸、咖啡因与注意力，2014", url: PM(24946991), abstract: true,
      },
    },
  ],
  care: [
    { when: "在吃降压药？", then: "先问医生或药师，血压可能过低。", ask: "bp", covers: ["theanine-bp", "kind:茶氨酸:bp"] },
    { when: "在吃安眠或镇静类的药？", then: "先问医生或药师，一起吃可能更困。自己买的也算。", covers: ["theanine-meds", "kind:茶氨酸:otc"] },
    { when: "怀孕或哺乳？", then: "不要吃。" },
  ],
  sources: [
    mp("茶氨酸", "druginfo/natural/1053.html", "是什么，降压药和镇静药，怀孕和哺乳"),
  ],
};

const B_COMPLEX: Reading = {
  kind: "维生素B族", today: "帮助把食物变成能量",
  does: "B 族是八种维生素的统称，帮助身体把食物转化成能量，维护神经健康。",
  benefits: [
    {
      id: "stress", ask: "能缓解压力吗？",
      answer: "多项试验、958 人合起来看，每天吃 B 族维生素至少四周的人，压力感比安慰剂组减轻了一点。",
      study: {
        who: "958 人 · 至少 4 周",
        how: "参加的有健康的人，也有情绪或营养风险较高的人。一组每天吃三种以上的 B 族维生素，一组吃安慰剂。",
        size: "压力感的差别较小。抑郁评分的差别不明显，焦虑没有差别。",
        limits: ["各项试验的配方不同，有的还加了其他维生素。", "整份汇总有 16 项试验、2015 人，能合起来算压力的是其中 958 人。"],
        kind: `2019 年 · ${MANY}`, paper: "Young 等，B 族维生素与情绪，2019", url: PMC(6770181), abstract: true,
      },
    },
  ],
  care: [
    { when: "手脚发麻或走路不稳？", then: "看医生，并带上瓶子。长期大量吃维生素 B6 会伤到神经。" },
    { when: "在吃左旋多巴、苯妥英或苯巴比妥？", then: "先问医生，大量 B6 会减弱这些药的作用。", ask: "meds" },
    { when: "还在吃别的维生素？", then: "请药师把各瓶里的 B6 加在一起看。" },
  ],
  sources: [
    { name: "英国 NHS：B 族维生素和叶酸", url: "https://www.nhs.uk/conditions/vitamins-and-minerals/vitamin-b/", about: "八种 B 族维生素和它们的作用" },
    mp("维生素 B6", "ency/article/002402.htm", "过量的表现"),
    lpi("维生素 B6", "vitamins/vitamin-B6", "神经损伤，与药物的关系"),
  ],
};

const VITAMIN_E: Reading = {
  kind: "维生素E", today: "保护细胞的抗氧化物质",
  does: "维生素 E 是一种抗氧化物质，帮助保护细胞，也参与免疫。",
  benefits: [
    {
      id: "heart", ask: "能预防心梗和中风吗？",
      answer: "39,876 位 45 岁以上的健康女性参加了约十年的研究，吃维生素 E 的人，心梗和中风没有明显减少。",
      study: {
        who: "39,876 位女性 · 约 10 年",
        how: "都在 45 岁以上，住在美国，身体健康。一半吃维生素 E，一半吃安慰剂。",
        result: { title: "一共发生了多少起严重心血管事件？", bars: two("维生素 E 组", 482, "安慰剂组", 517, " 起"), note: "包括心梗、中风和因心血管病去世，两组人数相近。" },
        size: "两组的差别可能只是碰巧。因心血管病去世的人少了 24%，但总的死亡人数没有减少。",
        limits: ["参加的都是健康女性，不能说明已经有心脏病的人会怎样。"],
        kind: `2005 年 · ${RCT}`, paper: "Women's Health Study，维生素 E，2005", url: PM(15998891), abstract: true,
      },
    },
    {
      id: "cancer", ask: "能预防癌症吗？",
      answer: "35,533 位男士参加的研究发现，每 1000 人里，吃维生素 E 的约 71 人得前列腺癌，安慰剂组约 61 人，反而更多。",
      study: {
        who: "35,533 位男士",
        how: "50 或 55 岁以上，参加时没有前列腺癌的迹象。分成四组：维生素 E、硒、两样一起，或安慰剂。",
        result: { title: "每 1000 人里，有多少人得前列腺癌？", bars: two("维生素 E 组", 71, "安慰剂组", 60.8, "", (v) => `约 ${Math.round(v)} 人`), worked: "由原文的人数换算：8737 人中 620 人，8696 人中 529 人。" },
        size: "每 1000 人里多约 10 个人，按风险算是高 17%。维生素 E 和硒一起吃的那组，没有明显增加。",
        limits: ["另一项 39,876 位女性的研究里，癌症没有增加，也没有减少。"],
        kind: `2011 年 · ${RCT}`, paper: "SELECT 研究，维生素 E 与前列腺癌，2011", url: PMC(4169010), abstract: true,
      },
    },
    {
      id: "liver", ask: "对脂肪性肝炎有帮助吗？",
      answer: "247 位没有糖尿病的脂肪性肝炎患者参加了近两年的试验，吃大剂量维生素 E 的人 43% 好转，安慰剂组是 19%。",
      study: {
        who: "247 位患者 · 96 周",
        how: "都做过肝穿刺确诊，没有糖尿病。分别吃维生素 E、一种降糖药（吡格列酮），或安慰剂，由医生跟踪。",
        result: { title: "有多少人的肝炎好转？", bars: two("维生素 E 组", 43, "安慰剂组", 19, "%") },
        size: "肝里的脂肪和炎症减轻了，纤维化（肝脏变硬）没有明显改善。",
        limits: ["这是医生管理下的治疗，用量远远大于日常所需，不要照着自己吃。", "有糖尿病或已经肝硬化的人没有参加。"],
        kind: `2010 年 · ${RCT}`, paper: "PIVENS 研究，维生素 E 与脂肪性肝炎，2010", url: PMC(2928471), abstract: true,
      },
    },
  ],
  care: [
    { when: "在吃华法林、阿司匹林、氯吡格雷，或常吃布洛芬？", then: "先问医生，维生素 E 可能增加出血的风险。", ask: "thinner" },
    { when: "想大量吃？", then: "先问医生，大量吃可能增加脑出血的风险。" },
    { when: "男士想长期吃？", then: "先问医生，试验里前列腺癌多了一些。" },
  ],
  sources: [
    mp("维生素 E", "ency/article/002406.htm", "作用，大量吃与脑出血"),
    lpi("维生素 E", "vitamins/vitamin-E", "抗血栓药和止痛药"),
  ],
};

const ZINC: Reading = {
  kind: "锌", today: "参与免疫和伤口愈合",
  does: "锌参与免疫和伤口愈合，也帮助维持味觉和嗅觉。",
  benefits: [
    {
      id: "treat", ask: "感冒后吃，能好得快一些吗？",
      answer: "8 项试验、972 人合起来看，感冒后吃锌的人平均早好约两天，但各项试验结果差别很大，吃锌后不舒服的人也更多。",
      study: {
        who: "8 项试验 · 972 人",
        how: "刚感冒的人，一组吃锌，多数是含在嘴里的锌片，一组吃安慰剂。",
        single: { title: "平均早好多少天？", value: "约 2 天", text: "实际的幅度大概在半天到四天多之间。" },
        size: "症状的轻重没有看到差别。不严重的不适，吃锌的人多约三分之一。有没有严重的不适，这些试验没有报告。",
        limits: ["研究者对这个结果的把握不大：试验的质量参差不齐，用的锌也不一样。"],
        kind: `2024 年 · ${MANY}`, paper: "Cochrane 汇总，锌与感冒，2024", url: PMC(11078591), abstract: true,
      },
    },
    {
      id: "prevent", ask: "平时吃，能少得感冒吗？",
      answer: "9 项试验、1449 人合起来看，平时吃锌的人，得感冒的风险和安慰剂组差不多。",
      study: {
        who: "9 项试验 · 1449 人",
        how: "没感冒的人，一组平时吃锌，一组吃安慰剂，看之后有多少人感冒。",
        size: "风险低 7%，可能只是碰巧。",
        limits: ["研究者对这个结果的把握也不大。"],
        kind: `2024 年 · ${MANY}`, paper: "Cochrane 汇总，锌与感冒，2024", url: PMC(11078591), abstract: true,
      },
    },
  ],
  care: [
    { when: "在吃抗生素（四环素类、喹诺酮类）或青霉胺？", then: "问药师怎么错开，两样会互相影响吸收。", ask: "meds" },
    { when: "想长期吃？", then: "先问医生，长期吃太多会缺铜。" },
    { when: "用喷鼻子的锌？", then: "不要用，可能失去嗅觉。" },
  ],
  sources: [
    mp("饮食中的锌", "ency/article/002416.htm", "作用，过量，喷鼻的锌与嗅觉"),
    lpi("锌", "minerals/zinc", "缺铜，与抗生素和青霉胺"),
  ],
};

const COLLAGEN: Reading = {
  kind: "胶原蛋白", today: "由动物胶原分解成的小段蛋白质",
  does: "胶原蛋白补剂是动物胶原分解成的小段蛋白质，胶原本身是皮肤、软骨和骨骼的组成部分。",
  benefits: [
    {
      id: "skin", ask: "对皮肤有帮助吗？",
      answer: "23 项试验、1474 人合起来看，皮肤的水分、弹性和皱纹有改善，但这种改善只出现在厂家出资的试验里。",
      study: {
        who: "23 项试验 · 1474 人",
        how: "一组吃胶原蛋白，一组吃安慰剂。研究者再按谁出资、质量高低，把试验分开来看。",
        size: "厂家出资的试验看到明显改善，没有厂家出资的没有看到。质量高的试验也没有看到。",
        limits: ["研究者的结论是，目前没有临床依据支持用它预防或改善皮肤老化。"],
        kind: `2025 年 · ${MANY}`, paper: "Myung 等，胶原蛋白与皮肤，2025", url: PM(40324552), abstract: true,
      },
    },
    {
      id: "knee", ask: "对膝关节疼痛有帮助吗？",
      answer: "4 项试验、507 位膝关节炎患者合起来看，吃胶原蛋白的人疼痛减轻得更多，但试验设计不够严格，效果可能被高估。",
      study: {
        who: "4 项试验 · 507 人",
        how: "参加的都是膝关节炎患者。一组吃胶原肽，一组吃安慰剂，比较疼痛评分。",
        size: "疼痛的差别是中等程度。吃胶原肽的人不适稍多一些，可能只是碰巧。",
        limits: ["4 项试验都有较大的漏洞，需要更好的研究来确认。"],
        kind: `2023 年 · ${MANY}`, paper: "胶原肽与膝关节炎疼痛的汇总，2023", url: PMC(10505327), abstract: true,
      },
    },
  ],
  care: [
    { when: "怀孕或哺乳？", then: "先不要吃。" },
    { when: "对某种动物或鱼过敏？", then: "看清标签上胶原的来源，先问医生。" },
  ],
  sources: [
    mp("胶原肽", "druginfo/natural/1606.html", "是什么，动物来源，怀孕和哺乳"),
  ],
};

const KRILL: Reading = {
  kind: "磷虾油", today: "来自磷虾的 EPA 和 DHA",
  does: "磷虾油和鱼油一样提供 EPA 和 DHA 两种 Omega-3 脂肪，它们是细胞膜的组成成分。",
  benefits: [
    {
      id: "knee", ask: "能缓解膝关节疼痛吗？",
      answer: "262 位膝关节炎患者参加了 24 周的研究，磷虾油组和安慰剂组的疼痛减轻得几乎一样多。",
      study: {
        who: "262 位膝关节炎患者 · 24 周",
        how: "平均 62 岁，膝盖明显疼痛，并且有炎症积液。一半吃磷虾油，一半吃安慰剂。",
        result: { title: "疼痛评分平均下降了多少？", bars: two("磷虾油组", 19.9, "安慰剂组", 20.2, " 分"), note: "满分 100 分，降得越多越好。" },
        size: "两组只差 0.3 分。",
        limits: ["参加的人关节里都有积液，不能代表所有膝盖痛的人。"],
        kind: `2024 年 · ${RCT}`, paper: "Laslett 等，磷虾油与膝关节炎，2024", url: PMC(11112499), abstract: true,
      },
    },
    {
      id: "lipid", ask: "对血脂有帮助吗？",
      answer: "14 项试验、1458 人合起来看，吃磷虾油的人胆固醇和甘油三酯都降低了，主要见于不到八周的短期试验。",
      study: {
        who: "14 项试验 · 1458 人",
        how: "一组吃磷虾油，一组不吃或吃别的油，比较血脂、血压、血糖和体重。",
        size: "总胆固醇、坏胆固醇和甘油三酯都低了一些，摘要里没有写低了多少。血压、血糖和体重没有差别。",
        limits: ["下降主要见于八周以内的试验和不胖的人。", "另一份 5 项试验的汇总，参加的是膝盖痛的人，没有看到血脂改善。", "它没有看心梗或中风有没有减少。"],
        kind: `2023 年 · ${MANY}`, paper: "Huang 等，磷虾油与血脂，2023", url: PM(38039646), abstract: true,
      },
    },
  ],
  care: [
    { when: "对虾、蟹等甲壳类过敏？", then: "不要自己吃，先问医生。" },
    { when: "在吃华法林、阿司匹林这类抗血栓药？", then: "先问医生。", ask: "thinner" },
    { when: "准备手术，或有房颤、心脏病？", then: "先问医生。" },
  ],
  sources: [
    { name: "美国 NIH ODS：Omega-3 脂肪酸", url: "https://ods.od.nih.gov/factsheets/omega3fattyacids-healthprofessional/", about: "磷虾油含 EPA 和 DHA，房颤，抗凝药" },
    lpi("必需脂肪酸", "other-nutrients/essential-fatty-acids", "细胞膜"),
    { name: "美国 NIH 标签库 179775 号，一种磷虾油的标签", url: "https://dsld.od.nih.gov/label/179775", about: "甲壳类过敏、抗血栓药、手术的提醒" },
    { name: "磷虾油与膝关节痛的汇总，2024", url: PM(39126570), about: "膝盖痛的人的血脂" },
  ],
};

const HEP_C: Reading["benefits"][number] = {
  id: "hepatitis", ask: "奶蓟对慢性丙肝有帮助吗？",
  answer: "154 位慢性丙肝患者参加了 24 周的研究，吃奶蓟提取物的人，肝功能指标好转的比例和安慰剂组一样，都是约 4%。",
  study: {
    who: "154 位慢性丙肝患者 · 24 周",
    how: "大家之前用干扰素治疗没有成功，转氨酶偏高。分成三组：较小剂量、较大剂量的奶蓟提取物，或安慰剂。",
    result: { title: "有多少人的转氨酶明显好转？", bars: [{ name: "较大剂量组", value: 3.8, shown: "3.8%", tone: "butter" }, { name: "较小剂量组", value: 4, shown: "4.0%", tone: "butter" }, { name: "安慰剂组", value: 3.8, shown: "3.8%", tone: "blue" }], note: "每组都只有 2 个人。" },
    size: "三组没有差别，血液里的病毒量也没有差别。",
    limits: ["参加的都是治疗过但没成功的患者。", "用量比一般补剂大。"],
    kind: `2012 年 · ${RCT}`, paper: "Fried 等，水飞蓟素与慢性丙肝，2012", url: PMC(3683986), abstract: true,
  },
};
const NASH: Reading["benefits"][number] = {
  id: "fatty", ask: "奶蓟对脂肪性肝炎有帮助吗？",
  answer: "99 位脂肪性肝炎患者参加了 48 周的研究，奶蓟组 33% 的人肝炎评分降了三成以上，安慰剂组是 26%，差别不明显。",
  study: {
    who: "99 位患者 · 48 周",
    how: "都做过肝穿刺确诊，在马来西亚的一家医院。一组吃水飞蓟素，一组吃安慰剂，最后再做一次肝穿刺。",
    result: { title: "有多少人的肝炎评分降了三成以上？", bars: two("水飞蓟素组", 32.7, "安慰剂组", 26, "%", (v) => `${v.toFixed(1)}%`) },
    size: "肝炎评分的差别可能只是碰巧。另外看了肝纤维化（肝脏变硬），水飞蓟素组有 22.4% 的人减轻，安慰剂组是 6.0%，这一点还要更大的研究来确认。",
    limits: ["只有 99 人，来自一家医院。", "用量比一般补剂大得多。"],
    kind: `2017 年 · ${RCT}`, paper: "Wah Kheong 等，水飞蓟素与脂肪性肝炎，2017", url: PM(28419855), abstract: true,
  },
};
const MILK_CARE: Reading["care"] = [
  { when: "有肝病或转氨酶偏高？", then: "先看医生，不要用它代替治疗。" },
  { when: "在吃任何处方药？", then: "先问医生或药师。", ask: "meds" },
  { when: "对豚草、菊花、金盏花过敏？", then: "先问医生，奶蓟也可能引起过敏。" },
];
const MILK_SOURCE = nccih("奶蓟", "milk-thistle", "是什么，过敏，与药物");
const MILK: Reading = {
  kind: "奶蓟", today: "一种菊科植物的提取物",
  does: "奶蓟（水飞蓟）是一种植物，提取物的主要成分叫水飞蓟素，补剂多用于肝脏。",
  benefits: [HEP_C, NASH], care: MILK_CARE, sources: [MILK_SOURCE],
};
const LIVER: Reading = {
  kind: "护肝片", today: "成分因产品而异，请看瓶身",
  does: "“护肝片”是一类产品的名字，有的是含柴胡、茵陈、五味子的中成药，有的是奶蓟补剂，要看瓶身的成分。",
  benefits: [HEP_C, NASH],
  care: [{ when: "瓶身写着柴胡、茵陈、五味子？", then: "这是辅助治疗慢性肝炎和早期肝硬化的处方中成药。它也可能伤肝，不要自己长期吃，要按医生说的定期查肝功能。" }, ...MILK_CARE],
  sources: [
    { name: "四川省药品监督管理局：“护肝片”吃不对反伤肝", url: "http://yjj.sc.gov.cn/scyjj/c103124/2019/1/14/3f36d2f418ec4b35a5d4d806abd9c32d.shtml", about: "中成药护肝片的成分、用途，可能伤肝" },
    MILK_SOURCE,
  ],
};

const BIOSIL: Reading = {
  kind: "BioSil", today: "提供硅和胆碱的补剂",
  does: "BioSil 提供硅和胆碱，不含胶原蛋白，其中的硅可能参与形成皮肤、头发和骨骼里起支撑作用的组织。",
  benefits: [
    {
      id: "hair", ask: "对头发有帮助吗？",
      answer: "48 位头发细的女性参加了九个月的研究，安慰剂组的头发变得更容易拉断，吃这种硅的人没有明显变化。",
      study: {
        who: "48 位女性 · 9 个月",
        how: "都是头发细软的女性。一半吃 BioSil 里的那种硅，一半吃安慰剂，前后各测一次头发。",
        result: { title: "头发的强度下降了多少？", bars: two("硅组", 2.2, "安慰剂组", 10.8, "%"), note: "降得越少越好。" },
        size: "这是各组和自己开始时比。两组直接比，差别明显的是头发的弹性。硅组的头发还比开始时粗了一点。",
        limits: ["只有 48 人，作者里有开发这种硅的人。", "它测的是头发的强度，没有测掉发或发量。"],
        kind: `2007 年 · ${RCT}`, paper: "Wickett 等，原硅酸与细发，2007", url: PM(17960402), abstract: true,
      },
    },
    {
      id: "skin", ask: "对皮肤有帮助吗？",
      answer: "50 位脸部皮肤被晒老的女性参加了 20 周的研究，吃这种硅的人前臂皮肤粗糙度降了 16%，安慰剂组升了 8%。",
      study: {
        who: "50 位女性 · 20 周",
        how: "脸上的皮肤都有日晒造成的老化。一半吃这种硅，一半吃安慰剂，用仪器量前臂皮肤的粗糙度。",
        size: "几项粗糙度指标里，有两项的差别明显。头发和指甲容易断的程度，吃硅的人自己打分比开始时好。",
        limits: ["只有 50 人，作者里有开发这种硅的人。", "指甲和头发是自己打分，而且是和自己开始时比，不是和安慰剂组比。"],
        kind: `2005 年 · ${RCT}`, paper: "Barel 等，原硅酸与皮肤、头发、指甲，2005", url: PM(16205932), abstract: true,
      },
    },
    {
      id: "bone", ask: "对骨密度有帮助吗？",
      answer: "184 位骨量偏低的女性参加了一年的研究，在钙和维生素 D 之外加吃这种硅，腰椎骨密度没有明显变化。",
      study: {
        who: "184 位女性 · 12 个月",
        how: "大家都补钙和维生素 D，其中三组再加不同剂量的硅，一组加安慰剂。有 136 人做完了全程。",
        size: "一项和骨胶原形成有关的血液指标升高了，骨密度总体没有明显变化。",
        limits: ["四分之一的人没有做完。", "研究由生产这种硅的公司出资，作者里有开发它的人。"],
        kind: `2008 年 · ${RCT}`, paper: "Spector 等，原硅酸与骨骼，2008", url: PMC(2442067),
      },
    },
  ],
  care: [
    { when: "还没确认这一瓶是不是 BioSil？", then: "先核对瓶身的名称，名称一致，这里的内容才适用。" },
    { when: "在吃处方药、有疾病，或者怀孕、哺乳？", then: "先问医生。", ask: "meds" },
  ],
  sources: [
    { name: "美国 NIH 标签库 334679 号，同名产品的标签", url: "https://api.ods.od.nih.gov/dsld/v9/label/334679", about: "含硅和胆碱，先问医生的提醒" },
  ],
};

export const READINGS: Reading[] = [
  MAGNESIUM, FISH, VITAMIN_D, VITAMIN_K, CALCIUM, MULTI, PROBIOTIC, Q10, VITAMIN_C, B_COMPLEX, B12, VITAMIN_E, FOLATE, IRON, ZINC,
  LUTEIN, GLUCOSAMINE, MELATONIN, COLLAGEN, THEANINE, KRILL, LIVER, MILK, BIOSIL,
];

/** The five sample supplements, by their id. */
export const SAMPLE_READINGS: Record<string, Reading> = { magnesium: MAGNESIUM, omega: FISH, multivitamin: MULTI, theanine: THEANINE, biosil: BIOSIL };
