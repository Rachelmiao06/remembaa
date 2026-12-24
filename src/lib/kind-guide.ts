// What the app can say about a KIND of supplement, for a bottle nobody looked up: "鱼油", not one fish oil.
// Rules (tested in kind-guide.test.ts):
// - It is about the kind in general, never about "这一瓶". It never says how much to take: the label does.
// - A kind is here only when a public page about it was opened and the passages used were read (2026-12-23).
//   No page, no guide: guideFor returns null, and the screen says that nobody looked it up.
// - No sentence names its source. `s` numbers point into `sources`, which the screen lists at the end.
// - The kind of a typed item is worked out carefully: two ingredients, or anything unknown in the name, is no kind.
import type { ExplainSource } from "./explain.ts";
import { isMulti, KINDS, NUTRIENTS } from "./kinds.ts";
import { labelOf, type SavedLabel } from "./label.ts";
import terms from "./product-terms.json" with { type: "json" };
import { askedOf, type Answers, type QuestionCheck } from "./schedule.ts";
import type { SeenOnPhoto } from "./find-bottles.ts";
import { SUPPLEMENTS, type PharmacistQuestion } from "./supplements.ts";

export type KindRow = { title: string; text: string; s?: number[] };
export type KindGuide = { kind: string; today: string; lead: string; rows: KindRow[]; questions: PharmacistQuestion[]; sources: ExplainSource[] };

export const KIND_ROWS = ["它是什么、在身体里做什么", "常见的服用原因", "有依据的作用（以及没有的）", "怎么判断有没有用", "需要留意", "服用多久、什么时候重新问"] as const;

const FULL = "全文已读";
const PART = "读了相关部分";
const mp = (name: string, path: string, usedFor: string, read = FULL): ExplainSource => ({ name: `MedlinePlus《${name}》`, url: `https://medlineplus.gov/${path}`, read, usedFor });
const nccih = (name: string, path: string, usedFor: string): ExplainSource => ({ name: `NIH NCCIH《${name}》`, url: `https://www.nccih.nih.gov/health/${path}`, read: FULL, usedFor });
const lpi = (name: string, path: string, usedFor: string): ExplainSource => ({ name: `美国俄勒冈州立大学 Linus Pauling 研究所《${name}》`, url: `https://lpi.oregonstate.edu/mic/${path}`, read: PART, usedFor });

/** One question. `medicine` is the short name of the medicine, for a list of them. */
type Q = { id: string; ask: PharmacistQuestion["ask"]; medicine: string; condition: string; text: string; from: number; otc?: true };
type Draft = Omit<KindGuide, "kind" | "rows" | "questions"> & { rows: [text: string, ...s: number[]][]; questions: Q[] };

const THINNER = "在吃抗凝药（比如华法林）";
const BP = "在吃降压药";

const GUIDES: Record<string, Draft> = {
  鱼油: {
    today: "含 EPA 和 DHA，身体合成得很少",
    lead: "鱼油提供 EPA 和 DHA，这两种 Omega-3 脂肪酸主要来自鱼类。",
    rows: [
      ["EPA 和 DHA 是细胞膜的组成成分，在大脑和眼睛中尤其多。身体自己合成得很少，主要依靠饮食。", 6],
      ["常见的原因是血脂、心脏，也有人为了大脑、眼睛或关节。", 1],
      ["可以降低甘油三酯。对冠心病可能有小幅帮助，预防中风未见明显作用。对抑郁和干眼，研究结果不一致。", 1],
      ["通常没有明显感觉。甘油三酯的变化需要验血才能看到，由医生判断。", 1],
      ["可能有口气、烧心、恶心或腹泻。几项大型试验中，服用者发生房颤（一种心律不齐）的略多。如有心脏或心律问题，请先咨询医生。", 1, 4],
      ["没有公认的期限。准备手术、开始服用新药，或再次查血脂时，请重新咨询。", 1, 5],
    ],
    questions: [{ id: "thinner", ask: "thinner", medicine: "抗凝药", condition: THINNER, text: "有的鱼油标签提醒，服用血液稀释药前先咨询医生。如正在服用，请先问医生或药师。", from: 3 }],
    sources: [
      nccih("Omega-3 补充剂须知", "omega3-supplements-what-you-need-to-know", "是什么，甘油三酯，冠心病，中风，抑郁和干眼，不适"),
      mp("Omega-3 脂肪", "ency/patientinstructions/000767.htm", "食物来源，已有心脏病或甘油三酯偏高时询问医生"),
      { name: "美国 NIH 标签库 321716 号，一种鱼油的标签", url: "https://api.ods.od.nih.gov/dsld/v9/label/321716", read: "记录全文已读 · 只代表这一种产品", usedFor: "服用血液稀释药前先咨询医生" },
      { name: "Gencer 等，鱼油与房颤的试验汇总，2021", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9109217/", read: PART, usedFor: "房颤略多" },
      nccih("聪明地用补充剂", "using-dietary-supplements-wisely", "手术前告诉医生"),
      lpi("必需脂肪酸", "other-nutrients/essential-fatty-acids", "细胞膜，大脑和眼睛，身体合成得很少"),
    ],
  },
  复合维生素: {
    today: "多种维生素合在一起，配方各不相同",
    lead: "把多种维生素和矿物质放进一片，放哪些、放多少由厂家决定。",
    rows: [
      ["维生素和矿物质参与生长和日常运转，需要量很小，但身体离不开它们。复合维生素没有统一配方。", 1, 2],
      ["多数人想补足饮食，也有人为了免疫或精力。", 1],
      ["饮食中摄入不足的人，可以考虑用它补足。能否预防心脏病或癌症，现有证据不足以判断利弊。多数研究中，它对各种健康问题的影响很小，或没有影响。", 1, 3],
      ["没有感觉很常见，也说明不了是否有用。是否缺乏某种营养素，可以请医生判断是否需要检查。"],
      ["怀孕时，过量的维生素 A（视黄醇形式）会增加出生缺陷的风险。吸烟或曾经吸烟的人，不宜大剂量服用维生素 A。含铁的产品请放在孩子拿不到的地方。", 1],
      ["没有找到明确的期限。饮食明显改变、怀孕或备孕、开始服用新药时，请重新咨询。"],
    ],
    questions: [
      { id: "thinner", ask: "thinner", medicine: "抗凝药", condition: THINNER, text: "复合维生素常含维生素 K，可能影响华法林一类药物的效果。请先问医生或药师。", from: 1 },
      { id: "meds", ask: "meds", medicine: "某些抗生素", condition: "在吃抗生素（比如环丙沙星）", text: "含钙、铁、锌等矿物质的复合维生素，可能需要与某些抗生素错开服用。请问药师如何安排。", from: 4 },
    ],
    sources: [
      nccih("维生素和矿物质", "vitamins-and-minerals", "没有统一配方，多数研究影响很小，维生素 A，维生素 K 与抗凝药，铁"),
      mp("维生素", "ency/article/002399.htm", "维生素的作用"),
      { name: "美国预防服务工作组，维生素和矿物质补充剂，2022 年", url: "https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/vitamin-supplementation-to-prevent-cvd-and-cancer-preventive-medication", read: FULL, usedFor: "心脏病与癌症证据不足" },
      mp("环丙沙星", "druginfo/meds/a688016.html", "与含矿物质的复合维生素错开", PART),
    ],
  },
  维生素D: {
    today: "帮助身体吸收钙，关系到骨骼",
    lead: "维生素 D 帮助身体吸收钙。皮肤晒到阳光时，也会自己合成一些。",
    rows: [
      ["它帮助身体吸收钙，使骨骼保持健康。严重缺乏时，骨骼会变软、变脆。", 1],
      ["常见的原因是骨骼、日照少，或检查发现偏低。", 1],
      ["缺乏时，补充有依据。为了预防骨折，一般居家的绝经后女性服用低剂量维生素 D 加钙，没有看到好处。其他人群和更高剂量，证据不足。", 1, 2],
      ["通常没有感觉。血液中 25-羟维生素 D 的检查可以看出水平，是否需要查，请医生判断。", 1],
      ["长期过量会使血钙升高，可能引起恶心、意识混乱、肾结石或肾脏损伤。如有肾脏问题，请先咨询医生。复合维生素和钙片里也常有它，请合并查看。", 1],
      ["如因缺乏而服用，请由医生安排复查。开始服用新药时，也请重新咨询。"],
    ],
    questions: [{ id: "meds", ask: "meds", medicine: "某些降脂药、减重药、抗癫痫药和地高辛", condition: "在吃考来烯胺、奥利司他、抗癫痫药、利福平或地高辛", text: "有些药会减少维生素 D 的吸收，或加快它的消耗。维生素 D 过量引起的高血钙，也可能使服用地高辛的人心律不齐。请先问医生或药师。", from: 3 }],
    sources: [
      mp("维生素 D", "ency/article/002405.htm", "帮助吸收钙，缺乏，血液检查，过量"),
      { name: "美国预防服务工作组，维生素 D、钙与骨折，2018 年", url: "https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/vitamin-d-calcium-or-combined-supplementation-for-the-primary-prevention-of-fractures-in-adults-preventive-medication", read: FULL, usedFor: "预防骨折" },
      lpi("维生素 D", "vitamins/vitamin-D", "与药物的关系"),
    ],
  },
  钙: {
    today: "骨骼和牙齿的主要成分之一",
    lead: "钙是骨骼和牙齿的主要成分，也参与肌肉、神经和凝血。",
    rows: [
      ["它构成骨骼和牙齿，也参与肌肉收缩、神经传递和血液凝固。", 1],
      ["多数人为了骨骼，或觉得饮食中的钙不够。", 1],
      ["饮食不足时，可以用它补足，优先从食物获得。为了预防骨折，一般居家的绝经后女性服用低剂量钙加维生素 D，没有看到好处。其他人群和更高剂量，证据不足。", 1, 2],
      ["通常没有感觉。骨密度检查可以反映骨骼状况，是否需要做，请医生判断。"],
      ["可能有便秘、打嗝或胃部不适。长期摄入过多，可能增加一部分人患肾结石的风险。如有肾脏病、肾结石或胃病，请先咨询医生。", 1, 3],
      ["没有找到明确的期限。饮食改变、查出肾结石，或开始服用新药时，请重新咨询。"],
    ],
    questions: [
      { id: "meds", ask: "meds", medicine: "甲状腺药、某些抗生素、骨质疏松药和地高辛", condition: "在吃甲状腺药、抗生素、骨质疏松药或地高辛", text: "钙可能减少一些药物的吸收，通常需要错开服用。大剂量的钙还可能使服用地高辛的人心律不齐。请问药师如何安排。", from: 4 },
      { id: "bp", ask: "bp", medicine: "噻嗪类利尿药", condition: BP, text: "有一类降压药（噻嗪类利尿药）与钙片同服，血钙可能过高。请先问医生或药师。", from: 4 },
    ],
    sources: [
      mp("饮食中的钙", "ency/article/002412.htm", "作用，优先从食物获得，肾结石"),
      { name: "美国预防服务工作组，维生素 D、钙与骨折，2018 年", url: "https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/vitamin-d-calcium-or-combined-supplementation-for-the-primary-prevention-of-fractures-in-adults-preventive-medication", read: FULL, usedFor: "预防骨折，肾结石" },
      mp("碳酸钙", "druginfo/meds/a601032.html", "不适，与其他药物错开，肾脏病和胃病"),
      lpi("钙", "minerals/calcium", "与药物的关系"),
    ],
  },
  镁: {
    today: "参与肌肉、神经等三百多种反应",
    lead: "镁是一种矿物质，参与身体中三百多种化学反应。",
    rows: [
      ["肌肉和神经的正常工作、平稳的心跳和骨骼健康都需要它。", 1],
      ["常见的原因是助眠、放松和抽筋。", 2, 3],
      ["缺镁时，补充有依据，但真正缺乏很少见。助眠的研究很少，质量不高，结论不一致。对年长者的夜间抽筋，不太可能有明显帮助。", 1, 2, 3],
      ["睡眠和抽筋每天都有变化，可以记录次数再作比较，单凭感觉难以确定。"],
      ["补剂中的镁过多，可能引起腹泻、恶心和腹部绞痛。肾功能明显下降的人，镁不易排出，请先咨询医生。", 1, 2],
      ["没有找到明确的期限。肾功能有变化、肠胃持续不适，或开始服用新药时，请重新咨询。"],
    ],
    questions: [
      { id: "meds", ask: "meds", medicine: "某些抗生素和骨质疏松药", condition: "在吃抗生素或治骨质疏松的药", text: "某些含镁的产品需要与这些药错开服用。请问药师如何安排。", from: 4 },
      { id: "otc", ask: "meds", otc: true, medicine: "含镁的胃药和泻药", condition: "在用含镁的胃药或泻药", text: "补剂和这些药里的镁会加在一起。请带着药盒和瓶子问药师。", from: 1 },
    ],
    sources: [
      mp("饮食中的镁", "ency/article/002423.htm", "作用，缺乏少见，肾功能，含镁的泻药"),
      { name: "NIH NCCIH《睡眠问题须知》，镁一节", url: "https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches", read: PART, usedFor: "助眠，不适" },
      { name: "Cochrane，镁与抽筋的汇总，2020", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8094171/", read: PART, usedFor: "年长者的夜间抽筋" },
      mp("环丙沙星", "druginfo/meds/a688016.html", "含镁的产品与抗生素错开", PART),
      mp("阿仑膦酸", "druginfo/meds/a601011.html", "骨质疏松药与补剂错开", PART),
    ],
  },
  益生菌: {
    today: "活的微生物，不同菌株作用不同",
    lead: "益生菌是活的微生物。不同菌株的作用不同，不能互相代替。",
    rows: [
      ["它们可能帮助肠道菌群保持或恢复平衡，也可能影响免疫反应。", 1],
      ["常见的原因是腹泻、便秘和肠道不适。", 1],
      ["对服用抗生素引起的腹泻，可能有帮助。对便秘的帮助很小。哪种菌株、服用多久最合适，目前并不清楚。", 1, 2],
      ["可以记录排便次数和性状，再与服用前比较。持续腹泻、便血或体重下降，请直接就诊。"],
      ["副作用的详细研究还不够。重病、免疫力低下的人和早产儿，发生严重感染的风险更高，请先咨询医生。", 1],
      ["没有公认的期限。抗生素疗程结束、症状已经缓解，或身体状况改变时，请重新咨询。"],
    ],
    questions: [
      { id: "meds", ask: "meds", medicine: "抗生素", condition: "在吃抗生素", text: "抗生素可能减弱益生菌的作用。请问药师如何安排时间。", from: 2 },
      { id: "immune", ask: "meds", medicine: "抑制免疫的药", condition: "在吃抑制免疫的药，或正在接受化疗", text: "免疫力低下时，益生菌引起感染的风险更高。请先问医生。", from: 1 },
    ],
    sources: [
      nccih("益生菌须知", "probiotics-usefulness-and-safety", "是什么，腹泻，便秘，菌株，感染风险"),
      mp("嗜酸乳杆菌", "druginfo/natural/790.html", "与抗生素的关系，抗生素引起的腹泻"),
    ],
  },
  辅酶Q10: {
    today: "身体自己也会产生，心脏中较多",
    lead: "辅酶 Q10 是身体中本来就有的物质，心脏、肝、肾和胰腺中较多。",
    rows: [
      ["它在身体中有重要的作用，部分疾病患者体内的含量较低。含量低不等于补充后就有好处。", 1],
      ["常见的原因是心脏、血压，或服用降脂药后肌肉酸痛。", 1],
      ["对预防心脏病和心力衰竭，研究尚无定论。对他汀类药物引起的肌肉酸痛，现有证据不支持它有效。对血压大概没有明显作用。", 1],
      ["没有找到可以自行判断的方法。胸闷、气短或肌肉持续疼痛，请直接就诊，不要只依靠补剂。"],
      ["可能有失眠或肠胃不适，通常较轻。正在接受癌症治疗的人，请先咨询医生。", 1],
      ["没有找到明确的期限。开始服用新药或准备手术时，请重新咨询。"],
    ],
    questions: [
      { id: "thinner", ask: "thinner", medicine: "抗凝药", condition: THINNER, text: "辅酶 Q10 可能与华法林互相影响。请先问医生或药师。", from: 1 },
      { id: "meds", ask: "meds", medicine: "胰岛素和部分癌症药物", condition: "在用胰岛素，或正在接受癌症治疗", text: "辅酶 Q10 可能与胰岛素互相影响，也可能不适合与部分癌症治疗一起使用。请先问医生。", from: 1 },
    ],
    sources: [
      nccih("辅酶 Q10", "coenzyme-q10", "是什么，心脏，肌肉酸痛，血压，不适，华法林、胰岛素和癌症治疗"),
      mp("华法林", "druginfo/meds/a682277.html", "点名了辅酶 Q10"),
    ],
  },
  维生素C: {
    today: "参与合成胶原，也帮助吸收铁",
    lead: "维生素 C 参与合成胶原和伤口愈合，身体不能自己制造。",
    rows: [
      ["它参与合成胶原、伤口愈合和骨骼维护，也帮助身体吸收铁。", 1],
      ["多数人为了预防感冒、皮肤，或补足饮食。", 1],
      ["不能减少一般人感冒的次数。平时规律服用的人，感冒可能略短一些。感冒后才开始服用，没有看到帮助。", 1],
      ["感冒长短每次不同，单凭一两次难以判断。"],
      ["摄入过多可能引起胃部不适和腹泻，少数情况下可能形成肾结石。怀孕时不建议大剂量服用。它还可能干扰部分化验结果，验血前请告诉医生。", 1, 2],
      ["饮食中的蔬菜和水果充足后，可以询问是否还需要。怀孕、准备化验或开始服用新药时，也请咨询。"],
    ],
    questions: [
      { id: "thinner", ask: "thinner", medicine: "抗凝药", condition: THINNER, text: "大剂量维生素 C 可能减弱华法林的作用，这一点仍有争议。请先问医生或药师。", from: 2 },
      { id: "meds", ask: "meds", medicine: "癌症药物", condition: "正在接受化疗", text: "化疗期间是否适合服用，请先问肿瘤科医生。", from: 2 },
    ],
    sources: [
      mp("维生素 C", "ency/article/002404.htm", "作用，感冒，过量，怀孕"),
      lpi("维生素 C", "vitamins/vitamin-C", "华法林，化疗，化验"),
    ],
  },
  铁: {
    today: "制造血红蛋白，帮助运送氧气",
    lead: "铁是血红蛋白的组成部分，红细胞靠它运送氧气。",
    rows: [
      ["身体用铁制造血红蛋白，把氧气带到全身。", 1],
      ["常见的原因是缺铁、贫血、月经量多或怀孕。", 1],
      ["确认缺铁时，补铁有依据。没有查出缺铁时，疲倦不一定与铁有关，请先请医生判断。", 1],
      ["验血可以看出是否缺铁，也能看出补充后的变化，由医生安排。"],
      ["可能有便秘、恶心、胃痛，或牙齿染色。血色病患者不应服用铁补剂。含铁的产品可能使幼儿严重中毒，请放在孩子拿不到的地方。", 1, 2],
      ["铁会在体内积累，不宜在没有复查的情况下一直服用。何时复查、何时停用，请医生决定。", 1],
    ],
    questions: [{ id: "meds", ask: "meds", medicine: "甲状腺药、某些抗生素、骨质疏松药和左旋多巴", condition: "在吃甲状腺药、抗生素、骨质疏松药或左旋多巴", text: "铁可能减少这些药物的吸收，通常需要错开服用。请问药师如何安排。", from: 3 }],
    sources: [
      mp("饮食中的铁", "ency/article/002422.htm", "血红蛋白，容易缺铁的人，血色病，幼儿中毒"),
      mp("铁补充剂", "druginfo/meds/a682778.html", "不适，与抗生素错开"),
      lpi("铁", "minerals/iron", "与药物的关系"),
    ],
  },
  叶酸: {
    today: "帮助生成红细胞和 DNA",
    lead: "叶酸是一种 B 族维生素，参与生成红细胞和 DNA。",
    rows: [
      ["它帮助组织生长、生成红细胞和 DNA。身体储存得不多，需要经常从饮食中获得。", 1],
      ["最常见的原因是备孕和怀孕，也有人因贫血服用。", 1],
      ["怀孕前和怀孕早期补充，可以降低胎儿神经管缺陷的风险，这一点依据充分。其他用途的依据，尚未逐一查证。", 1, 2],
      ["它的预防作用感觉不到。是否缺乏，可以请医生通过验血判断。"],
      ["大量服用可能掩盖维生素 B12 缺乏，使神经损伤不易被发现。如有贫血或手脚麻木，请先请医生检查。", 1],
      ["备孕、怀孕和产后的安排不同，每个阶段都请咨询医生。"],
    ],
    questions: [{ id: "meds", ask: "meds", medicine: "抗癫痫药和甲氨蝶呤", condition: "在吃抗癫痫药或甲氨蝶呤", text: "这些药与叶酸有关系，是否补充、如何安排，请先问开药的医生。", from: 3 }],
    sources: [
      mp("饮食中的叶酸", "ency/article/002408.htm", "作用，神经管缺陷，掩盖维生素 B12 缺乏"),
      { name: "美国预防服务工作组，叶酸与神经管缺陷，2023 年", url: "https://uspstf.ahrq.gov/uspstf/recommendation/folic-acid-for-the-prevention-of-neural-tube-defects-preventive-medication", read: FULL, usedFor: "备孕和怀孕早期的依据" },
      lpi("叶酸", "vitamins/folate", "抗癫痫药，甲氨蝶呤"),
    ],
  },
  维生素B12: {
    today: "帮助生成红细胞，维护神经",
    lead: "维生素 B12 帮助生成红细胞，也维护神经系统。它主要来自动物性食物。",
    rows: [
      ["它帮助生成红细胞，维护神经系统。肝脏可以储存够用几年的量。", 1],
      ["常见的原因是素食、年长、做过胃肠手术，或检查发现偏低。", 1],
      ["缺乏时，补充有依据。没有缺乏的人服用后能否更有精力，没有找到依据。", 1],
      ["验血可以看出是否缺乏，由医生判断。贫血、手脚麻木或走路不稳，请直接就诊。", 1],
      ["缺乏的原因可能是吸收不了，这时口服是否足够，需要医生判断。", 1],
      ["如果是长期素食或吸收问题，可能需要长期安排，请医生决定并安排复查。"],
    ],
    questions: [{ id: "meds", ask: "meds", medicine: "二甲双胍和抑制胃酸的药", condition: "长期在吃二甲双胍或抑制胃酸的药", text: "这些药长期服用，可能减少维生素 B12 的吸收。可以问医生是否需要检查，请不要自行停药。", from: 2 }],
    sources: [
      mp("维生素 B12", "ency/article/002403.htm", "作用，食物来源，容易缺乏的人，缺乏的表现"),
      lpi("维生素 B12", "vitamins/vitamin-B12", "二甲双胍和抑制胃酸的药"),
    ],
  },
  叶黄素: {
    today: "眼底黄斑中的一种色素",
    lead: "叶黄素是一种植物色素，也存在于眼底的黄斑中。",
    rows: [
      ["它集中在眼底的黄斑，可能帮助过滤部分光线。深绿色蔬菜和蛋黄中含有它。", 1],
      ["多数人为了保护视力，或缓解用眼疲劳。", 1],
      ["对老年性黄斑变性，可能改善部分症状，但不能阻止它发展。在大型试验中，加入叶黄素总体上没有额外的好处。对白内障是否有用，目前不清楚。", 1, 2],
      ["视力变化需要眼科检查，单凭感觉难以判断。视力下降、视物变形，请尽快就诊。"],
      ["与药物的关系，目前还不清楚，不代表没有影响。怀孕或哺乳时，请先咨询医生。", 1],
      ["没有找到明确的期限。如有眼病，请在眼科复查时询问是否还需要。"],
    ],
    questions: [],
    sources: [
      mp("叶黄素", "druginfo/natural/754.html", "是什么，黄斑变性，白内障，与药物的关系"),
      { name: "美国国家眼科研究所，AREDS2 试验", url: "https://www.nei.nih.gov/research-and-training/research-news/nih-study-provides-clarity-supplements-protection-against-blinding-eye-disease", read: FULL, usedFor: "总体上没有额外的好处" },
    ],
  },
  氨糖: {
    today: "软骨中的成分，对关节的作用不确定",
    lead: "氨糖（氨基葡萄糖）是软骨中本来就有的成分，常与软骨素一起出售。",
    rows: [
      ["它是关节软骨的组成成分之一。服用后能否到达关节并起作用，还不确定。", 1, 2],
      ["多数人为了膝关节疼痛或骨关节炎。", 1],
      ["对膝骨关节炎的疼痛，研究结果不一致，专业机构的结论也互相矛盾。有的评估认为硫酸氨糖可能有效，有的认为仍不确定。", 1, 2],
      ["可以记录疼痛程度和行走距离，再与服用前比较。关节红肿、发热或突然加重，请直接就诊。"],
      ["部分产品来自虾蟹的壳，对贝类过敏的人请先咨询医生。它可能加重哮喘，也可能升高眼压，青光眼患者请先咨询。怀孕或哺乳期应避免使用。", 2],
      ["没有找到明确的期限。如果一段时间后疼痛没有变化，可以询问医生是否还有必要。"],
    ],
    questions: [
      { id: "thinner", ask: "thinner", medicine: "华法林", condition: THINNER, text: "氨糖会增强华法林的作用，可能引起严重瘀伤和出血，不应与华法林同时服用。如正在同时服用，请尽快联系医生或药师，不要自行停用华法林。", from: 2 },
      { id: "meds", ask: "meds", medicine: "部分癌症药物", condition: "正在接受癌症治疗", text: "氨糖可能减弱部分癌症药物的作用。请先问肿瘤科医生。", from: 2 },
    ],
    sources: [
      nccih("氨糖和软骨素与骨关节炎", "glucosamine-and-chondroitin-for-osteoarthritis-what-you-need-to-know", "膝骨关节炎的研究，结论互相矛盾"),
      mp("硫酸氨糖", "druginfo/natural/807.html", "华法林，癌症药物，哮喘，青光眼，贝类过敏，怀孕和哺乳", PART),
    ],
  },
  褪黑素: {
    today: "调节睡眠节律的激素",
    lead: "褪黑素是大脑在黑暗中分泌的激素，帮助调节睡眠的时间。",
    rows: [
      ["它告诉身体现在是夜晚，与睡眠节律有关。它是激素，不是营养素。", 1],
      ["多数人为了倒时差、入睡困难或睡得太晚。", 1],
      ["对时差和睡眠时间后移，可能有帮助。对长期失眠，证据不足。", 1, 2],
      ["可以记录上床和入睡的时间，再作比较。失眠持续数周，请就诊查找原因。"],
      ["可能有头痛、头晕、恶心或困倦，服用后几小时内不要开车。年长者的困倦可能持续到白天。癫痫患者需要在医生指导下使用，痴呆患者不建议使用。产品的实际含量常与标签不符。", 1, 2],
      ["短期使用的研究较多，长期是否有影响还不清楚。如需连续服用，请先咨询医生。怀孕、备孕或哺乳时，也请先问。", 1],
    ],
    questions: [
      { id: "thinner", ask: "thinner", medicine: "抗凝药", condition: THINNER, text: "服用抗凝药的人，需要在医生指导下使用褪黑素。请先问医生。", from: 1 },
      { id: "bp", ask: "bp", medicine: "降压药", condition: BP, text: "褪黑素可能使部分服药者血压升高，也可能使血压过低。请先问医生或药师。", from: 2 },
      { id: "otc", ask: "meds", otc: true, medicine: "助眠药", condition: "在吃安眠或镇静类的药", text: "一起服用可能过度困倦，并影响呼吸。自己买的助眠药也算，请先问医生或药师。", from: 2 },
      { id: "meds", ask: "meds", medicine: "抗癫痫药、降糖药、抑制免疫的药和避孕药", condition: "在吃抗癫痫药、降糖药、抑制免疫的药或避孕药", text: "褪黑素可能与这些药互相影响。请先问医生或药师。", from: 2 },
    ],
    sources: [
      nccih("褪黑素须知", "melatonin-what-you-need-to-know", "是什么，时差，失眠，标签与含量不符，癫痫，抗凝药，年长者，长期使用"),
      mp("褪黑素", "druginfo/natural/940.html", "不适，开车，与药物的关系", PART),
    ],
  },
  茶氨酸: {
    today: "茶叶中的氨基酸，可能影响大脑信号",
    lead: "茶氨酸是茶叶和部分蘑菇中含有的一种氨基酸。",
    rows: [
      ["它与谷氨酸相似，谷氨酸参与大脑的信号传递。它可能因此影响一些信号。", 1],
      ["常见的原因是放松、助眠和专注。", 1],
      ["健康的人服用后，可能更容易保持专注，但尚未证实。用于减压或缓解焦虑，没有可靠的科学依据。对睡眠，只有小型试验，尚无定论。", 1, 2],
      ["放松程度每天都有变化，单凭感觉难以区分。可以记录入睡时间和夜间醒来的次数。"],
      ["可能有头痛或困倦。它可能降低血压。怀孕和哺乳期可靠的研究不足，应避免使用。", 1],
      ["已有研究多为几周，更长时间的情况不清楚。长期焦虑或失眠，请单独就诊。", 1],
    ],
    questions: [
      { id: "bp", ask: "bp", medicine: "降压药", condition: BP, text: "茶氨酸可能降低血压，同时服用时血压可能过低。请先问医生或药师。", from: 1 },
      { id: "otc", ask: "meds", otc: true, medicine: "助眠药", condition: "在吃安眠或镇静类的药", text: "一起服用可能更困倦，自己买的助眠药也算。请先问医生或药师。", from: 1 },
    ],
    sources: [
      mp("茶氨酸", "druginfo/natural/1053.html", "是什么，专注，焦虑和压力，不适，降压药和镇静药，怀孕和哺乳"),
      { name: "Hidese 等，茶氨酸的随机试验，2019", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6836118/", read: "全文已读 · 30 人，厂商的产品", usedFor: "睡眠" },
    ],
  },
};

export const GUIDE_KINDS: string[] = Object.keys(GUIDES);

/** What is known about a kind in general. null: nobody looked it up, and the screen says so. */
export function guideFor(kind: string): KindGuide | null {
  const g = Object.hasOwn(GUIDES, kind) ? GUIDES[kind] : null;
  if (!g) return null;
  return {
    kind, today: g.today, lead: g.lead, sources: g.sources,
    rows: g.rows.map(([text, ...s], i) => ({ title: KIND_ROWS[i], text, ...(s.length > 0 ? { s } : {}) })),
    questions: g.questions.map((q) => {
      const from = g.sources[q.from - 1];
      return { id: `kind:${kind}:${q.id}`, ask: q.ask, ...(q.otc ? { otc: true } : {}), condition: q.condition, text: q.text, source: from.name, url: from.url as string, status: "unverified", sourceRead: true };
    }),
  };
}

// ---------------------------------------------------------------------------
// Which kind a typed item is
// ---------------------------------------------------------------------------

export type KindItem = { name: string; custom?: boolean; label?: SavedLabel; seen?: SeenOnPhoto };

/** Goals and loose words. They help a search, but say nothing about what is in the bottle. */
const NOT_A_NAME = new Set(["护眼", "关节", "维他命", "软骨素", "酶", "酵素", "护肝", "养肝", "liver", "multi", "辅酶", "opc"]);
/** Omega-3 may be algae, flax or krill oil. It is fish oil only when the name or the label also says fish. */
const OMEGA = "om";
const nameOfCode = new Map(terms.kinds.map((k) => [k.code, KINDS.find((x) => x.name === k.zh)?.name ?? null]));

const plain = (t: string) => t.normalize("NFKC").toLowerCase().replace(/ビタミン/g, "维生素").replace(/[^\p{L}\p{N}.]+/gu, " ").replace(/\s+/g, " ").trim();
const isLatin = (t: string) => /^[a-z0-9 .]+$/.test(t);
const escape = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Latin words match whole ("iron" is not in "environ"); Chinese matches anywhere. A space in a name may be missing. */
const pattern = (word: string) => (isLatin(word) ? `(?<![a-z0-9])${escape(word).replace(/ /g, " ?")}(?![a-z0-9])` : escape(word));

type Word = { word: string; code: string };
const WORDS: Word[] = [
  ...terms.kinds.flatMap((k) => [k.zh, ...k.aliases].map((w) => ({ word: plain(w), code: k.code }))),
  ...terms.forms.flatMap((f) => f.aliases.map((w) => ({ word: plain(w), code: f.code }))),
  ...KINDS.flatMap((k) => {
    const code = terms.kinds.find((x) => x.zh === k.name)?.code;
    // Omega words are listed under 鱼油 there, for the search. Here they stay omega.
    return code && k.name !== "鱼油" ? k.aliases.map((w) => ({ word: plain(w), code })) : [];
  }),
].filter((x) => x.word && !NOT_A_NAME.has(x.word)).sort((a, b) => b.word.length - a.word.length);
const FIND = new RegExp(WORDS.map((x) => pattern(x.word)).join("|"), "gu");
const codeOf = new Map(WORDS.map((x) => [x.word.replace(/ /g, ""), x.code]).reverse() as [string, string][]);

const BRANDS = [...terms.brands.flatMap((b) => [b.zh, b.match]), ...terms.absent.flatMap((b) => [b.zh, ...b.names])].map(plain).filter(Boolean).sort((a, b) => b.length - a.length);
const BRAND = new RegExp(BRANDS.map(pattern).join("|"), "gu");
/** What may stand beside the name without changing what it is: the shape, the strength, the salt, the size. */
const SHAPE = /软胶囊|胶囊|凝胶糖果|软糖|咀嚼片|泡腾片|缓释片|含片|滴剂|口服液|颗粒|冻干粉|粉剂|营养片|片剂|片|粒|粉|丸|剂|(?<![a-z])(?:softgels?|soft gels?|capsules?|caps?|tablets?|tabs?|gumm(?:y|ies)|liquid|drops?|powder|chewables?|supplements?|vitamins?|dietary|high strength|extra strength|high potency)(?![a-z])/gu;
const SALT = /甘氨酸|柠檬酸|苏糖酸|碳酸|葡萄糖酸|乳酸|双甘氨酸|氧化|硫酸|盐酸|富马酸|螯合|活性|天然|高纯度|高浓度|浓缩|深海|还原型|进口|女士|男士|女性|男性|元素|矿物质|补充剂|营养素|(?<![a-z])(?:glycinate|bisglycinate|citrate|threonate|oxide|carbonate|sulfate|chelated|natural|pure|ultra|triple strength|women s|men s|womens|mens|and minerals?|with minerals?|minerals?)(?![a-z])/gu;
const STRENGTH = /\d+(?:\.\d+)? ?(?:mg|mcg|ug|iu|g|ml|ct|count|毫克|微克|克|国际单位|单位|亿|万|倍)?/gu;

/** Codes in a name, and whether anything was left that nobody recognises. */
function readName(name: string): { codes: Set<string>; /** Found by a word of two letters or more: 铁 alone may be 铁皮石斛. */ plainly: Set<string>; rest: string } {
  const codes = new Set<string>();
  const plainly = new Set<string>();
  const rest = plain(name).replace(BRAND, " ").replace(FIND, (m) => {
    const code = codeOf.get(m.replace(/ /g, "")) as string;
    codes.add(code);
    if (m.length > 1) plainly.add(code);
    return " ";
  }).replace(SHAPE, " ").replace(SALT, " ").replace(STRENGTH, " ").replace(/[\s.]+/g, "");
  return { codes, plainly, rest };
}

/** Fish oil says omega-3 as well. Any other pair is two ingredients. */
function single(codes: Set<string>): string | null {
  const list = codes.has("fo") ? [...codes].filter((c) => c !== OMEGA) : [...codes];
  return list.length === 1 && list[0] !== OMEGA ? list[0] : null;
}

/**
 * The kind of a typed item, or null. A wrong kind is worse than none, so the name must hold exactly one ingredient
 * and nothing unrecognised. With a saved label the name on the label decides, and the typed name may not contradict it.
 */
export const kindOfItem = (item: KindItem): string | null => nameOfCode.get(codeOfItem(item) ?? "") ?? null;

/** The same, as the code in product-terms.json: it also knows names that are no kind here, such as 奶蓟. */
export function codeOfItem(item: KindItem): string | null {
  const typed = readName(item.name);
  const label = labelOf(item);
  if (label) {
    const own = new Set(label.facts.own);
    // "Ultimate Omega": the panel says that the omega-3 comes from fish.
    if (own.has(OMEGA) && label.facts.inside.includes("fo")) own.add("fo");
    const code = single(own);
    if (!code || typed.codes.size > 0 && [...typed.codes].some((c) => c !== code && !(code === "fo" && c === OMEGA))) return null;
    return code;
  }
  return typed.rest === "" ? single(typed.codes) : null;
}

/** Names that belong to one ingredient or one product and to nothing else. BioAstin: every label of that brand lists astaxanthin. */
const TRADE: [RegExp, string][] = [[/(?<![a-z])bio ?sil(?![a-z])/gu, "biosil"], [/(?<![a-z])bio ?astin(?![a-z])/gu, "ax"]];
/** "无铁复合维生素", "fish oil alternative": the word that follows or stands before is what is NOT in it. What is only free of sugar or gluten does not count. */
const HARMLESS = /免疫|免煮|无糖|无麸质|无添加|无腥味?|无味|无机|非变性|非转基因|(?:sugar|gluten|dairy|soy|lactose|allergen|gmo) free|non gmo|no sugar|无蔗糖/gu;
const NEGATED = /不含|无|免|非|替代|代替|(?<![a-z])(?:without|free|no|non|alternative|substitute|replacement)(?![a-z])/u;
/** Between two ingredients. */
const JOINER = /[加和与及]|(?<![a-z])(?:and|plus|with)(?![a-z])/gu;
/** "D3K2", written as one word on many bottles. */
const D_AND_K = /(?<![a-z])(d3?)(k[12])(?![a-z0-9])/gu;
/** Omega-3 says no source by itself. These do. */
const OILS = ["fo", "kr", "cl", "fx"];

export type Contents = {
  /** Codes of product-terms.json, or "biosil". Empty: nothing is established. */
  codes: string[];
  /** Part of the name was not recognised, so there may be more in it. */
  more: boolean;
  /** Why nothing is established, when something was found: only omega-3, a name that says what is left out, or a name and a label that disagree. */
  open: "omega" | "negated" | "clash" | null;
};

/** Without what is said already: a multivitamin is one thing, and so is a B complex or a fish oil that also says omega-3. */
function tidy(found: Iterable<string>): Pick<Contents, "codes" | "open" | "more"> {
  let codes = [...new Set(found)];
  if (codes.includes("mv")) return { codes: ["mv"], open: null, more: false };
  /* BioSil is sold with the word collagen on it. What it holds is silicon and choline. */
  if (codes.includes("biosil")) codes = codes.filter((c) => c !== "co" && c !== "ch");
  if (codes.includes("vb")) codes = codes.filter((c) => !/^b[1-6z]$/.test(c));
  const omega = codes.includes(OMEGA) && !codes.some((c) => OILS.includes(c));
  codes = codes.filter((c) => c !== OMEGA);
  return { codes, open: omega && codes.length === 0 ? "omega" : null, more: omega && codes.length > 0 };
}

/**
 * Which ingredients an item is established to be about, whoever made it: the brand decides nothing. A saved label decides; without one,
 * the full name of an ingredient does. A word that could mean several things (Omega-3, 护眼) establishes nothing, and neither does a photo
 * until the person picked the product. This is only for general knowledge about an ingredient. It says nothing about an amount or a formula.
 */
export function contentsOf(item: KindItem): Contents {
  const read = (name: string) => {
    let text = plain(name).replace(D_AND_K, "$1 $2");
    const trade = TRADE.flatMap(([word, code]) => { const cut = text.replace(word, " "); const hit = cut !== text; text = cut; return hit ? [code] : []; });
    const { codes, plainly, rest } = readName(text.replace(JOINER, " "));
    const whole = rest === "";
    return { all: [...trade, ...(whole ? codes : plainly)], whole, negated: NEGATED.test(text.replace(HARMLESS, " ")) };
  };
  const typed = read(item.name);
  const label = labelOf(item);
  if (label) {
    const { own, inside, brand, name } = label.facts;
    const trade = read(`${brand} ${name}`).all.filter((c) => c === "biosil");
    /* A name that is only a brand ("BioAstin 12 mg"): a short facts panel says what it is. */
    const multi = own.length === 0 && isMulti(label.facts);
    let codes = trade.length ? trade : own.length ? own : multi ? ["mv"] : inside.length <= 3 ? inside : [];
    if (codes.includes(OMEGA)) codes = [...codes, ...OILS.filter((c) => inside.includes(c)).slice(0, 1)];
    const holds = new Set([...codes, ...own, ...inside, ...(trade.length ? ["co", "ch"] : [])]);
    /* The app itself named it 复合维生素 from its panel. Other things in it (a greens powder) are said to be there. */
    if (multi && !typed.all.some((c) => !holds.has(c))) return { codes: ["mv"], more: inside.some((c) => !NUTRIENTS.has(c)), open: null };
    if (typed.all.some((c) => c !== OMEGA && !holds.has(c))) return { codes: [], more: false, open: "clash" };
    if (codes.length) return tidy(codes);
  }
  if (typed.negated) return { codes: [], more: false, open: typed.all.length ? "negated" : null };
  const seen = seenOf(item);
  const from = typed.all.length ? typed.all : seen?.chosen && seen.ids.length === 1 ? seen.own : [];
  const out = tidy(from);
  return { ...out, more: out.codes.length > 0 && (out.more || !typed.whole) };
}

/** The name of an ingredient as the app writes it. */
export const nameOf = (code: string): string => nameOfCode.get(code) ?? terms.kinds.find((k) => k.code === code)?.zh ?? code;

/** What was read of its bottle on a photo, for as long as the name it goes by does not say something else. */
export function seenOf(item: KindItem): SeenOnPhoto | null {
  const seen = item.seen;
  if (!seen || !Array.isArray(seen.own) || !Array.isArray(seen.inside)) return null;
  if (seen.named && item.name.includes(seen.named)) return seen;
  const like = SUPPLEMENTS.find((x) => x.id === seen.like);
  const known = new Set([...seen.own, ...seen.inside, ...(like ? readName(like.nameZh).codes : []), ...(seen.own.includes(OMEGA) ? ["fo"] : [])]);
  return known.size === 0 || [...readName(item.name).codes].every((c) => known.has(c)) ? seen : null;
}

/**
 * Every ingredient a typed item is known to hold, for the medicine questions only. "钙镁锌" has no guide, because no page
 * is about that mixture, but what calcium and magnesium do with a medicine still has to be asked. So is a name that is only
 * partly understood ("儿童鱼油"): one question too many is the smaller mistake here.
 */
export function kindsNamed(item: KindItem): string[] {
  const one = kindOfItem(item);
  if (one) return [one];
  const typed = readName(item.name);
  const label = labelOf(item);
  const codes = label ? [...label.facts.own, ...contentsOf(item).codes] : [...(/^[加和与及]*$/.test(typed.rest) ? typed.codes : typed.plainly), ...(seenOf(item)?.own ?? [])];
  return [...new Set(codes.map((c) => nameOfCode.get(c)).filter((k): k is string => !!k && guideFor(k) !== null))];
}
/** Vitamin K has no guide, but it often stands beside vitamin D or calcium, and what it does with warfarin was read. */
const VITAMIN_K = /维生素 ?k|维他命 ?k|维k|(?<![a-z])(?:vitamin|vit) k(?![a-z])|(?<![bcf-z])k ?[12](?!\d)|(?<![a-z])mk ?[47](?!\d)|(?<=d3? ?)k(?![a-z0-9])|menaquinone|phylloquinone|甲萘醌/u;
/**
 * Ingredients without a guide whose effect on medicines was read about. They are asked about wherever they are, also deep in a mixture,
 * unless `named`: then only where the product is named after it, because a little of it is in most multivitamins and oils.
 * `words`: for one that has no code. To add one: open a page, then add a line. `text` says who should ask, and never that something is safe.
 */
type AskFirst = { kind: string; code?: string; named?: true; words?: RegExp; source: string; url: string; asks: { ask: PharmacistQuestion["ask"]; condition: string; text: string }[] };
const MEDS = "在吃医生开的药";
const CENTER = (name: string, path: string) => ({ source: `NIH NCCIH：${name}`, url: `https://www.nccih.nih.gov/health/${path}` });
const PLUS = (name: string, n: number) => ({ source: `MedlinePlus：${name}`, url: `https://medlineplus.gov/druginfo/natural/${n}.html` });
const ASK_FIRST: AskFirst[] = [
  { kind: "维生素K", code: "vk", words: VITAMIN_K, source: "MedlinePlus 医学百科：维生素 K", url: "https://medlineplus.gov/ency/article/002407.htm", asks: [{ ask: "thinner", condition: THINNER, text: "维生素 K 可能影响华法林一类药物的效果。如正在服用，请先问医生或药师。" }] },
  { kind: "虾青素", code: "ax", source: "Santiyanon 等，华法林与虾青素，一例报告，2019", url: "https://pubmed.ncbi.nlm.nih.gov/31073352/", asks: [{ ask: "thinner", condition: THINNER, text: "有人在吃华法林时加了虾青素，随后出现出血。如正在服用这类药，请先问医生或药师。" }] },
  { kind: "圣约翰草", code: "sj", ...CENTER("St. John’s Wort", "st-johns-wort"), asks: [
    { ask: "meds", condition: MEDS, text: "圣约翰草会让很多药的效果变弱，包括避孕药、抗抑郁药、心脏药和抗排斥药。和抗抑郁药一起吃，还可能引起严重反应。在吃任何药，请先问医生或药师。" },
    { ask: "thinner", condition: THINNER, text: "圣约翰草会减弱华法林的作用。如正在服用，请先问医生。" }] },
  { kind: "红曲", code: "ry", ...CENTER("Red Yeast Rice", "red-yeast-rice"), asks: [{ ask: "meds", condition: MEDS, text: "红曲里可能有和降脂药洛伐他汀一样的成分，也会有类似的副作用和药物影响。在吃降脂药或其他药，请先问医生或药师。" }] },
  { kind: "银杏叶", code: "gk", ...CENTER("Ginkgo", "ginkgo"), asks: [{ ask: "thinner", condition: THINNER, text: "银杏叶和华法林这类抗凝药一起吃，可能更容易出血。如正在服用，请先问医生。" }, { ask: "meds", condition: MEDS, text: "银杏叶也可能影响其他药。请先问医生或药师。" }] },
  { kind: "大蒜", code: "ga", named: true, ...CENTER("Garlic", "garlic"), asks: [{ ask: "thinner", condition: THINNER, text: "大蒜补剂可能增加出血的风险。在吃抗凝药或阿司匹林，请先问医生或药师。" }] },
  { kind: "人参", code: "gs", ...CENTER("Asian Ginseng", "asian-ginseng"), asks: [{ ask: "thinner", condition: THINNER, text: "人参可能影响凝血。在吃抗凝药，请先问医生或药师。" }, { ask: "meds", condition: MEDS, text: "人参可能降低血糖，也可能影响一些药。有糖尿病或在吃药，请先问医生或药师。" }] },
  { kind: "南非醉茄", code: "as", ...CENTER("Ashwagandha", "ashwagandha"), asks: [{ ask: "bp", condition: BP, text: "南非醉茄可能影响降压药。请先问医生或药师。" }, { ask: "meds", condition: MEDS, text: "南非醉茄可能影响降糖药、甲状腺药、镇静药、抗癫痫药和抑制免疫的药。有甲状腺或自身免疫问题的人，也请先问医生。" }] },
  { kind: "缬草", code: "vl", ...CENTER("Valerian", "valerian"), asks: [{ ask: "meds", condition: MEDS, text: "缬草不要和镇静药、助眠药或酒一起用。在吃任何药，请先问医生或药师。" }] },
  { kind: "维生素E", code: "ve", named: true, source: "NIH 膳食补充剂办公室：维生素 E", url: "https://ods.od.nih.gov/factsheets/VitaminE-Consumer/", asks: [{ ask: "thinner", condition: THINNER, text: "单独吃维生素 E，可能让吃抗凝药的人更容易出血。如正在服用，请先问医生或药师。" }] },
  { kind: "钾", code: "po", named: true, source: "NIH 膳食补充剂办公室：钾", url: "https://ods.od.nih.gov/factsheets/Potassium-Consumer/", asks: [
    { ask: "bp", condition: BP, text: "有些降压药会让血钾升高，再补钾可能过高。如正在服用，请先问医生。" },
    { ask: "meds", condition: MEDS, text: "有些利尿药和心脏药会影响血钾。有肾脏问题或在吃这类药，请先问医生。" }] },
  { kind: "纳豆激酶", words: /nattokinase|纳豆激?酶?/u, source: "Memorial Sloan Kettering 癌症中心：Nattokinase", url: "https://www.mskcc.org/cancer-care/integrative-medicine/herbs/nattokinase", asks: [{ ask: "thinner", condition: THINNER, text: "纳豆激酶和抗凝药或阿司匹林一起吃，可能增加出血的风险。不要自己拿它代替医生开的药，请先问医生。" }] },
  { kind: "卡瓦", words: /(?<![a-z])kava(?![a-z])|卡瓦胡椒|卡瓦醉椒/u, ...CENTER("Kava", "kava"), asks: [{ ask: "meds", condition: MEDS, text: "卡瓦不要和镇静药、助眠药或酒一起用，也有过少数伤肝的报告。在吃任何药，请先问医生或药师。" }] },
  { kind: "北美黄连", words: /goldenseal|北美黄连|白毛茛/u, ...CENTER("Goldenseal", "goldenseal"), asks: [{ ask: "meds", condition: MEDS, text: "北美黄连会影响身体处理很多药，包括降糖药二甲双胍。请先问医生或药师。" }] },
  { kind: "色氨酸", words: /(?<!hydroxy)tryptophan|(?<!羟基?)色氨酸/u, ...PLUS("L-Tryptophan", 326), asks: [{ ask: "meds", condition: MEDS, text: "色氨酸会增加血清素，也会让人犯困。和镇静药、抗抑郁药一起吃，可能引起严重反应。请先问医生或药师。" }] },
  { kind: "5-HTP", words: /(?<![a-z0-9])5 ?htp(?![a-z])|hydroxytryptophan|羟基?色氨酸/u, ...PLUS("5-HTP", 794), asks: [{ ask: "meds", condition: MEDS, text: "5-HTP 会增加血清素。和抗抑郁药、镇静药一起吃，可能引起严重反应。请先问医生或药师。" }] },
  { kind: "小檗碱", words: /berberine|小檗碱|黄连素/u, ...PLUS("Berberine", 1126), asks: [
    { ask: "meds", condition: MEDS, text: "小檗碱会影响不少药，包括降糖药和抗排斥药环孢素。请先问医生或药师。" },
    { ask: "bp", condition: BP, text: "小檗碱可能降低血压。在吃降压药，请先问医生或药师。" },
    { ask: "thinner", condition: THINNER, text: "小檗碱可能减慢凝血。在吃抗凝药，请先问医生或药师。" }] },
];
/** Short names of the medicines the questions are about, by question id. */
const SHORT = { thinner: "抗凝药", bp: "降压药", meds: "医生开的药" };
export const KIND_MEDICINE: Record<string, string> = Object.fromEntries([
  ...ASK_FIRST.flatMap((x) => x.asks.map((q) => [`kind:${x.kind}:${q.ask}`, SHORT[q.ask]])),
  ...Object.entries(GUIDES).flatMap(([kind, g]) => g.questions.map((q) => [`kind:${kind}:${q.id}`, q.medicine])),
]);
const holds = (item: KindItem, x: AskFirst): boolean => {
  const facts = labelOf(item)?.facts, seen = facts ?? seenOf(item);
  if (x.words && [item.name, facts?.name ?? ""].some((n) => x.words!.test(plain(n)))) return true;
  return !!x.code && (readName(item.name).codes.has(x.code) || TRADE.some(([word, code]) => code === x.code && plain(item.name).search(word) >= 0) || !!seen && [...seen.own, ...(x.named ? [] : seen.inside)].includes(x.code));
};
const askFirst = (item: KindItem): PharmacistQuestion[] => ASK_FIRST.filter((x) => holds(item, x)).flatMap(({ kind, source, url, asks }) =>
  asks.map((q) => ({ id: `kind:${kind}:${q.ask}`, ...q, source, url, status: "unverified", sourceRead: true })));

/**
 * Ingredients that one of these items is named after and another one holds too, as far as the label data says. Only for a sentence that sends
 * the person to the bottles and the pharmacist: no amount is known here.
 */
export function sharedNamed(items: (KindItem & { id: string })[]): { name: string; ids: string[] }[] {
  const holds = items.map((x) => { const f = labelOf(x)?.facts ?? seenOf(x); const own = new Set([...readName(x.name).codes, ...(f?.own ?? [])]); /* "A multivitamin" is a kind of product, not something inside another one. */
    return { id: x.id, own, all: new Set([...own, ...(f?.inside ?? []).filter((c) => c !== "mv")]) }; });
  const fish = (c: string) => c === OMEGA && holds.some((h) => h.all.has("fo"));
  return [...new Set(holds.flatMap((h) => [...h.own]))].filter((c) => !fish(c)).flatMap((c) => {
    const ids = holds.filter((h) => h.all.has(c)).map((h) => h.id);
    const name = terms.kinds.find((k) => k.code === c)?.zh;
    return ids.length > 1 && name ? [{ name, ids }] : [];
  });
}

/** Every medicine question of a typed item, whatever was answered. */
export const questionsNamed = (item: KindItem): PharmacistQuestion[] => {
  /* Omega-3 without a word about its source is asked about like fish oil. */
  const asked = [...kindsNamed(item), ...(contentsOf(item).open === "omega" ? ["鱼油"] : [])].flatMap((k) => guideFor(k)?.questions ?? []);
  /* The guide of a multivitamin asks about vitamin K already. */
  const k = asked.some((q) => q.ask === "thinner" && q.text.includes("维生素 K"));
  return [...asked, ...askFirst(item).filter((q) => !asked.some((o) => o.id === q.id) && !(k && q.id === "kind:维生素K:thinner"))];
};

/** The kind a general question is about, from its id. */
export const kindOfQuestion = (id: string): string | null => (id.startsWith("kind:") ? id.split(":")[1] : null);

/** Which of these items have a question about this kind of medicine, whatever was answered. Setup asks about a medicine only then. */
export const itemsAsking = <T extends KindItem>(items: T[], ask: PharmacistQuestion["ask"]): T[] =>
  items.filter((x) => questionsNamed(x).some((q) => q.ask === ask));

/**
 * The questions of the kinds of these items, by the same rules as applicableQuestions. An item without a guide, or
 * whose guide has no question, stands in `notResearched`. One of which only a part was looked up stands in `partly`.
 */
export function kindQuestions(items: (KindItem & { id: string })[], a: Answers): QuestionCheck & { partly: string[] } {
  const named = items.map((x) => ({ id: x.id, nameZh: x.name, questions: questionsNamed(x) }));
  return { ...askedOf(named, a), partly: items.filter((x, i) => named[i].questions.length > 0 && kindOfItem(x) === null).map((x) => x.id) };
}
