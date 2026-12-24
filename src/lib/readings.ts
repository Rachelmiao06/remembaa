// The texts of reading.ts, one per kind of supplement. How to write one: docs/WRITING.md. reading.test.ts refuses the old mistakes.
import type { Reading, Source } from "./reading.ts";

const PMC = (id: number) => `https://pmc.ncbi.nlm.nih.gov/articles/PMC${id}/`;
const PM = (id: number) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
const mp = (name: string, path: string, about: string): Source => ({ name: `MedlinePlus：${name}`, url: `https://medlineplus.gov/${path}`, about });
const lpi = (name: string, path: string, about: string): Source => ({ name: `Linus Pauling 研究所：${name}`, url: `https://lpi.oregonstate.edu/mic/${path}`, about });
const nccih = (name: string, path: string, about: string): Source => ({ name: `美国 NCCIH：${name}`, url: `https://www.nccih.nih.gov/health/${path}`, about });
const CIPRO = mp("环丙沙星", "druginfo/meds/a688016.html", "与含矿物质的产品错开");

const MAGNESIUM: Reading = {
  kind: "镁",
  is: "镁是身体每天都要用到的一种矿物质。绿叶菜、坚果、豆类和全谷物里都有，这些吃得少，就容易不够。",
  uses: [
    { name: "让肌肉能收能放", text: "肌肉收紧靠钙，放松下来要靠镁帮忙。心跳平稳也离不开它。" },
    { name: "让神经安静一些", text: "镁能让兴奋的神经慢下来，所以很多人睡前吃它。睡不好的人可能会睡得好一点，但它不是安眠药。" },
    { name: "把食物变成力气", text: "吃进去的饭要变成身体能用的能量，中间很多步都需要镁。" },
  ],
  tip: { name: "瓶身上的“甘氨酸镁”是什么？", text: "就是镁和甘氨酸结合在一起。甘氨酸是一种氨基酸，也就是组成蛋白质的小零件。" },
  care: [
    { when: "肾不好？", then: "先问医生。多余的镁要靠肾排出去，排不掉会积在身体里。" },
    { when: "在吃抗生素（如环丙沙星）、骨质疏松药（如阿仑膦酸）或左甲状腺素？", then: "问药师怎么错开时间。镁会挡住这几种药的吸收，让药效变弱。", ask: "meds", covers: ["magnesium-meds", "kind:镁:meds"] },
    { when: "也在用含镁的胃药或泻药？", then: "请药师帮你把镁加在一起算，吃太多容易拉肚子。", covers: ["magnesium-otc", "kind:镁:otc"] },
    { when: "常常腿抽筋？", then: "镁的帮助可能不大，最好问问医生是什么原因。" },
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
  is: "鱼油是从海鱼里提取的油，里面最有用的是 EPA 和 DHA，也就是常说的 Omega-3。身体自己做不出多少，主要靠吃鱼得到。",
  uses: [
    { name: "降低甘油三酯", text: "甘油三酯是血液里的一种脂肪，太高对身体不好。鱼油能让肝脏少往血液里送这种脂肪。" },
    { name: "给大脑和眼睛提供原料", text: "大脑和眼睛的细胞里有很多 DHA。平时很少吃鱼的人，可以用鱼油补上一些。" },
  ],
  tip: { name: "为什么常说要跟饭一起吃？", text: "它是油，和有点油的饭菜一起吃，身体更容易吸收。" },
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
    { name: "Omega-3 用量与血脂的汇总，2023", url: PMC(10381976), about: "用量与甘油三酯" },
    { name: "Gencer 等，鱼油与房颤的汇总，2021", url: PMC(9109217), about: "房颤的风险增加" },
    { name: "美国 NIH 标签库 321716 号，一种鱼油的标签", url: "https://api.ods.od.nih.gov/dsld/v9/label/321716", about: "抗血栓药、手术、碘过敏的提醒" },
    { name: "澳大利亚与新西兰过敏学会：鱼过敏", url: "https://www.allergy.org.au/patients/food-allergy/ascia-dietary-avoidance-for-food-allergy/fish", about: "对鱼过敏的人先问医生" },
  ],
};

const VITAMIN_D: Reading = {
  kind: "维生素D",
  is: "维生素 D 是帮身体吸收钙的一种维生素。晒太阳时，皮肤自己会做一些，所以很少出门的人容易不够。",
  uses: [
    { name: "帮身体吸收钙", text: "吃进去的钙，要有维生素 D 帮忙，身体才容易吸收。" },
    { name: "让骨头结实", text: "钙吸收得够，骨头才硬得起来。长期缺维生素 D，骨头会变软、变脆。" },
  ],
  tip: { name: "为什么常说要跟饭一起吃？", text: "它是溶在油里的维生素，和有点油的饭菜一起吃，更容易吸收。" },
  care: [
    { when: "也在吃复合维生素或钙片？", then: "里面常常也有维生素 D，请药师加在一起看。长期吃太多，血钙会升高，伤到肾。" },
    { when: "有肾病、肾结石，或血钙偏高？", then: "先问医生，它会让血钙升得更高。" },
    { when: "在吃氢氯噻嗪这类利尿降压药？", then: "先问医生，血钙可能升得太高。", ask: "bp" },
    { when: "在吃地高辛、考来烯胺、奥利司他、抗癫痫药或利福平？", then: "先问医生或药师，它们会互相影响。", ask: "meds", covers: ["kind:维生素D:meds"] },
    { when: "想靠它预防骨折？", then: "平时不缺的话，只吃它帮助可能不大。多活动、防摔倒也很重要。" },
  ],
  sources: [
    { name: "VITAL 研究，维生素 D 与骨折，2022", url: PMC(9716639), about: "能预防骨折吗" },
    { name: "Chapuy 等，维生素 D3 加钙与髋部骨折，1992", url: PM(1331788), about: "和钙一起吃，对高龄女士有帮助吗" },
    mp("维生素 D", "ency/article/002405.htm", "帮助吸收钙，吃得太多会怎样"),
    lpi("维生素 D", "vitamins/vitamin-D", "与药物的关系"),
    { name: "美国 NIH ODS：维生素 D", url: "https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/", about: "与利尿药的关系" },
    { name: "Zhao 等，钙、维生素 D 与骨折的汇总，2017", url: PMC(5820727), about: "骨折" },
    { name: "Cochrane 汇总，维生素 D 与骨折，2014", url: PM(24729336), about: "减少的幅度，住在养老机构的老人" },
  ],
};

const VITAMIN_K: Reading = {
  kind: "维生素K", today: "帮助血液正常凝固",
  is: "维生素 K 是让血液能正常凝固的一种维生素。绿叶菜里有很多，纳豆和奶酪里也有。",
  uses: [
    { name: "受伤时帮忙止血", text: "血液凝固要用到几种蛋白，身体靠维生素 K 才能做好它们。缺了它，伤口不容易止血。" },
    { name: "帮骨头用好钙", text: "骨头里有几种蛋白，要靠它才能抓住钙。只是平时不缺的话，多吃对骨头的帮助可能不大。" },
  ],
  tip: { name: "K1 和 K2 有什么不同？", text: "是同一种维生素的两种形式。K1 主要来自绿叶菜，K2 主要来自纳豆、奶酪这类发酵的食物。" },
  care: [
    { when: "在吃华法林？", then: "先问医生。维生素 K 会减弱华法林的作用，不要自己加，已经在吃的也不要自己停。写着 K2、MK-7 的产品也算。", ask: "thinner", covers: ["kind:维生素K:thinner"] },
    { when: "在吃别的抗凝药，或分不清吃的是哪一种？", then: "带着药盒问药师。" },
  ],
  sources: [
    { name: "ECKO 研究，维生素 K1 与骨密度，2008", url: PMC(2566998), about: "对骨密度有帮助吗" },
    lpi("维生素 K", "vitamins/vitamin-K", "凝血，骨骼里的蛋白，K2 与华法林"),
    mp("维生素 K", "ency/article/002407.htm", "凝血，与华法林"),
  ],
};

const CALCIUM: Reading = {
  kind: "钙",
  is: "钙是身体里最多的矿物质，绝大部分都在骨头和牙齿里。牛奶、酸奶和绿叶菜里都有。",
  uses: [
    { name: "撑起骨头和牙齿", text: "钙是骨头的主要材料。吃得不够，身体会从骨头里拿钙来用，骨头就会慢慢变薄。" },
    { name: "让肌肉和神经工作", text: "肌肉收紧、神经传信号、血液凝固，都要用到一点钙。" },
  ],
  tip: { name: "为什么常和维生素 D 放在一起？", text: "没有维生素 D 帮忙，吃进去的钙不容易被身体吸收。" },
  care: [
    { when: "在吃甲状腺药、抗生素、骨质疏松药或地高辛？", then: "先问药师怎么错开。钙会减少一些药的吸收，大量的钙还可能让吃地高辛的人心律不齐。", ask: "meds", covers: ["kind:钙:meds"] },
    { when: "在吃氢氯噻嗪这类利尿降压药？", then: "先问医生，血钙可能升得太高。", ask: "bp", covers: ["kind:钙:bp"] },
    { when: "有肾病、肾结石或胃病？", then: "先问医生。" },
    { when: "想靠它预防骨折？", then: "只吃钙片帮助可能不大。多活动、防摔倒也很重要。" },
  ],
  sources: [
    { name: "Tai 等，钙与骨密度，2015", url: PMC(4784773), about: "能提高骨密度吗" },
    { name: "Zhao 等，钙、维生素 D 与骨折，2017", url: PMC(5820727), about: "能预防骨折吗" },
    mp("饮食中的钙", "ency/article/002412.htm", "作用，肾结石"),
    mp("碳酸钙", "druginfo/meds/a601032.html", "与其他药错开，肾病和胃病"),
    lpi("钙", "minerals/calcium", "与药物的关系"),
  ],
};

const MULTI: Reading = {
  kind: "复合维生素",
  is: "复合维生素是把多种维生素和矿物质放在一起。每个牌子放哪些、放多少都不一样，要看瓶身。",
  uses: [
    { name: "补上饮食里缺的", text: "吃得少、挑食或胃口不好的人，可以用它补一补。平时吃得均衡，额外的好处就不多。" },
    { name: "对记忆力可能有一点帮助", text: "上了年纪的人天天吃，记忆力可能会好一点，但帮助不大。" },
  ],
  tip: { name: "能代替蔬菜水果吗？", text: "不能。蔬菜水果里还有膳食纤维等很多东西，瓶子里没有。" },
  care: [
    { when: "在吃华法林？", then: "先问医生。复合维生素常含维生素 K，会影响华法林的作用。", ask: "thinner", covers: ["multivitamin-thinner", "kind:复合维生素:thinner"] },
    { when: "在吃抗生素（如环丙沙星）？", then: "问药师怎么错开，里面的钙、铁、锌会影响药的吸收。", ask: "meds", covers: ["kind:复合维生素:meds"] },
    { when: "怀孕、备孕，或者吸烟、以前吸烟？", then: "先问医生，看看里面的维生素 A 有多少。" },
    { when: "还在吃别的维生素或矿物质？", then: "请药师把几瓶加在一起看。" },
    { when: "里面含铁？", then: "放在孩子拿不到的地方。" },
  ],
  sources: [
    { name: "Vyas 等，COSMOS 研究，复合维生素与认知，2024", url: PMC(11103094), about: "对记忆力有帮助吗" },
    nccih("维生素和矿物质", "vitamins-and-minerals", "是什么，维生素 A，维生素 K 与抗凝药，铁"),
    CIPRO,
  ],
};

const PROBIOTIC: Reading = {
  kind: "益生菌",
  is: "益生菌是对身体有好处的活细菌，有些酸奶里也有。人的肠道里，本来就住着很多细菌。",
  uses: [
    { name: "帮肠道保持平衡", text: "有些细菌能帮忙消化食物，也能对付让人生病的细菌。" },
    { name: "吃抗生素时少拉肚子", text: "抗生素会把好的细菌也杀掉，所以容易拉肚子。有些益生菌能减少这种情况。" },
    { name: "便秘时可能有帮助", text: "经常便秘的人吃了，可能会顺畅一些。" },
  ],
  tip: { name: "瓶身上那串外文名是什么？", text: "是细菌的名字，也叫“菌株”。不同的菌株用处不一样，所以要看清是哪一种。" },
  care: [
    { when: "免疫力低下、病得很重、正在化疗，或在吃抑制免疫的药？", then: "先问医生，益生菌引起严重感染的风险更高。", ask: "meds", covers: ["kind:益生菌:immune"] },
    { when: "在吃抗生素？", then: "问药师两样怎么错开时间。", ask: "meds", covers: ["kind:益生菌:meds"] },
    { when: "想给早产儿吃？", then: "不要自己给，可能引起致命的感染。" },
    { when: "一直腹泻、便血或体重下降？", then: "直接看医生。" },
  ],
  sources: [
    { name: "Goodman 等，益生菌与抗生素相关腹泻，2021", url: PMC(8362734), about: "能预防抗生素引起的腹泻吗" },
    { name: "益生菌与慢性便秘的汇总，2022", url: PM(36372047), about: "对便秘有帮助吗" },
    nccih("益生菌须知", "probiotics-usefulness-and-safety", "是什么，菌株，感染风险"),
    mp("嗜酸乳杆菌", "druginfo/natural/790.html", "与抗生素的关系"),
  ],
};

const Q10: Reading = {
  kind: "辅酶Q10",
  is: "辅酶 Q10 是身体自己就会做的一种东西，细胞产生能量时要用到它。",
  uses: [
    { name: "帮细胞产生能量", text: "吃进去的饭要变成能量，最后几步离不开它。心脏一直在跳，特别需要能量。" },
    { name: "给心脏帮一点忙", text: "心力衰竭的人，在医生开的药之外加上它，可能会好一些。它不能代替药。" },
  ],
  tip: { name: "为什么吃他汀的人常听说它？", text: "他汀是降胆固醇的药，会让血液里的 Q10 变少，所以有人会一起吃。" },
  care: [
    { when: "在吃华法林？", then: "先问医生，两样可能互相影响。", ask: "thinner", covers: ["kind:辅酶Q10:thinner"] },
    { when: "在用胰岛素，或正在接受癌症治疗？", then: "先问医生，它可能影响治疗。", ask: "meds", covers: ["kind:辅酶Q10:meds"] },
    { when: "吃他汀后肌肉一直痛？", then: "告诉医生，不要自己停药。Q10 对这种痛帮助可能不大。" },
  ],
  sources: [
    { name: "Q-SYMBIO 研究，辅酶 Q10 与心衰，2014", url: PM(25282031), about: "对心力衰竭有帮助吗" },
    { name: "Kennedy 等，辅酶 Q10 与他汀相关肌肉痛，2020", url: PM(32179207), about: "能缓解他汀引起的肌肉痛吗" },
    lpi("辅酶 Q10", "dietary-factors/coenzyme-Q10", "身体自己合成，产生能量"),
    nccih("辅酶 Q10", "coenzyme-q10", "华法林、胰岛素和癌症治疗"),
    { name: "Cochrane 汇总，辅酶 Q10 与心衰，2021", url: PM(35608922), about: "11 项试验放在一起看" },
  ],
};

const VITAMIN_C: Reading = {
  kind: "维生素C",
  is: "维生素 C 是身体自己做不出来的维生素，要从新鲜的蔬菜和水果里得到。",
  uses: [
    { name: "帮伤口长好", text: "皮肤、血管和伤口愈合都要用到胶原蛋白，身体做胶原蛋白离不开维生素 C。" },
    { name: "帮忙吸收铁", text: "和蔬菜、豆类一起吃，里面的铁更容易被身体吸收。" },
    { name: "感冒可能好得快一点", text: "平时一直在吃的人，感冒可能会早一点好。它不能让人不感冒。" },
  ],
  care: [
    { when: "在吃华法林？", then: "先问医生，大量维生素 C 可能减弱它的作用。", ask: "thinner", covers: ["kind:维生素C:thinner"] },
    { when: "正在化疗？", then: "先问肿瘤科医生，它可能影响治疗。", ask: "meds", covers: ["kind:维生素C:meds"] },
    { when: "得过肾结石，或者怀孕？", then: "不要大量吃，先问医生。" },
    { when: "准备验血？", then: "告诉医生你在吃，它可能干扰一些结果。" },
  ],
  sources: [
    { name: "Cochrane 汇总，维生素 C 与感冒，2013", url: PMC(8078152), about: "对感冒有帮助吗" },
    mp("维生素 C", "ency/article/002404.htm", "作用，肾结石，怀孕"),
    lpi("维生素 C", "vitamins/vitamin-C", "华法林，化疗，化验"),
  ],
};

const IRON: Reading = {
  kind: "铁",
  is: "铁是造血要用的矿物质，红肉、动物肝脏和豆类里都有。来月经的女性比较容易缺。",
  uses: [
    { name: "帮血液运氧气", text: "血液里运氧气的东西叫血红蛋白，铁是它的原料。铁不够，人会贫血、没力气。" },
    { name: "缺铁的人会没那么累", text: "铁不够的时候，还没到贫血也可能总觉得累，补上以后会好一些。" },
  ],
  tip: { name: "为什么吃了大便会变黑？", text: "没被吸收的铁会让大便颜色变深，这很常见。如果大便又黑又黏，像柏油一样，要马上看医生。" },
  care: [
    { when: "没有查过是否缺铁？", then: "先验血，铁会在身体里积累，不要长期自己吃。" },
    { when: "有血色病（身体里铁太多的一种病）？", then: "不要吃铁剂。" },
    { when: "有胃溃疡、消化道出血或溶血性贫血？", then: "先问医生。" },
    { when: "在吃甲状腺药、抗生素、骨质疏松药或左旋多巴？", then: "问药师怎么错开，铁会减少这些药的吸收。", ask: "meds", covers: ["kind:铁:meds"] },
    { when: "家里有小孩？", then: "放在孩子拿不到的地方，误吃可能严重中毒。" },
  ],
  sources: [
    { name: "Cochrane 汇总，月经期女性每天补铁，2016", url: PMC(10182438), about: "对贫血有帮助吗" },
    { name: "Vaucher 等，补铁与疲劳，2012", url: PMC(3414597), about: "没有贫血，能缓解疲劳吗" },
    mp("饮食中的铁", "ency/article/002422.htm", "血红蛋白，血色病，幼儿中毒"),
    mp("铁补充剂", "druginfo/meds/a682778.html", "不适，与抗生素错开"),
    lpi("铁", "minerals/iron", "与药物的关系"),
  ],
};

const FOLATE: Reading = {
  kind: "叶酸",
  is: "叶酸是 B 族维生素的一种，也叫维生素 B9。绿叶菜和豆类里都有。",
  uses: [
    { name: "帮宝宝长好大脑和脊柱", text: "怀孕最早的几周，宝宝的大脑和脊柱正在成形，特别需要叶酸，所以要在怀孕前就开始准备。" },
    { name: "帮身体造新的细胞", text: "身体每天都在长新细胞，包括红细胞，造它们要用到叶酸。" },
    { name: "可能让中风少一些", text: "有高血压、平时叶酸又吃得少的人，在降压药之外加上它，中风可能会少一些。" },
  ],
  care: [
    { when: "在吃抗癫痫药或甲氨蝶呤？", then: "先问开药的医生，它们会互相影响。", ask: "meds", covers: ["kind:叶酸:meds"] },
    { when: "有贫血，或手脚发麻？", then: "先请医生查维生素 B12，大量叶酸会掩盖 B12 缺乏。" },
    { when: "备孕或怀孕？", then: "怀孕前就问医生该吃多少，宝宝的神经管在怀孕头一个月就长好了。" },
  ],
  sources: [
    { name: "英国医学研究委员会，叶酸与神经管缺陷，1991", url: PM(1677062), about: "怀孕前后吃，对宝宝有帮助吗" },
    { name: "CSPPT 研究，叶酸与首次中风，2015", url: PM(25771069), about: "能预防中风吗" },
    mp("饮食中的叶酸", "ency/article/002408.htm", "作用，掩盖 B12 缺乏"),
    lpi("叶酸", "vitamins/folate", "抗癫痫药，甲氨蝶呤"),
  ],
};

const B12: Reading = {
  kind: "维生素B12",
  is: "维生素 B12 主要在肉、鱼、蛋、奶里，蔬菜里几乎没有，所以长期吃素的人容易缺。",
  uses: [
    { name: "帮忙造红细胞", text: "缺了它，红细胞造不好，人会贫血、没力气。" },
    { name: "保护神经", text: "神经外面有一层保护膜，要靠它来维持。缺久了，手脚会发麻。" },
  ],
  tip: { name: "为什么年纪大了容易缺？", text: "食物里的 B12 要靠胃酸才能放出来。年纪大了，胃酸可能变少，就不容易吸收。" },
  care: [
    { when: "手脚麻木、走路不稳或贫血？", then: "直接看医生，不要只靠补剂。" },
    { when: "长期在吃二甲双胍或抑制胃酸的药？", then: "问医生要不要查 B12，不要自己停药。", ask: "meds", covers: ["kind:维生素B12:meds"] },
    { when: "想靠它提神、增强记忆力？", then: "原本不缺的话，多吃帮助可能不大。" },
  ],
  sources: [
    { name: "Cochrane 汇总，口服与注射 B12，2018", url: PMC(6494183), about: "缺 B12 时，口服有用吗" },
    { name: "Markun 等，B12 与认知、情绪、疲劳，2021", url: PMC(8000524), about: "不缺的人吃，对记忆和情绪有帮助吗" },
    mp("维生素 B12", "ency/article/002403.htm", "作用，缺乏的表现"),
    lpi("维生素 B12", "vitamins/vitamin-B12", "二甲双胍和抑制胃酸的药"),
  ],
};

const LUTEIN: Reading = {
  kind: "叶黄素",
  is: "叶黄素是一种黄色的色素，菠菜、玉米和蛋黄里都有。眼睛里本来就有它。",
  uses: [
    { name: "帮眼睛挡住一些蓝光", text: "它集中在眼底的黄斑，也就是看清细节的地方，能吸收一部分进到眼睛里的蓝光。" },
    { name: "给黄斑补充原料", text: "吃进去的叶黄素会到黄斑那里。已经有黄斑病变的人，先问眼科医生适不适合吃。" },
  ],
  tip: { name: "看手机眼睛累，吃它有用吗？", text: "帮助可能不大。隔一会儿看看远处，让眼睛歇一歇。" },
  care: [
    { when: "视力突然下降，或看东西变形？", then: "尽快看眼科。" },
    { when: "吸烟，或以前吸烟？", then: "护眼产品的标签上有 β-胡萝卜素的，先问医生，这种成分会增加肺癌的风险。" },
    { when: "怀孕、哺乳，或在吃处方药？", then: "先问医生或药师。", ask: "meds" },
  ],
  sources: [
    { name: "AREDS2 研究，叶黄素与黄斑变性，2013", url: PM(23644932), about: "能延缓黄斑变性吗" },
    { name: "Lopresti 等，叶黄素与屏幕使用者，2025", url: PMC(11830589), about: "能缓解看屏幕的眼疲劳吗" },
    lpi("类胡萝卜素", "dietary-factors/phytochemicals/carotenoids", "黄斑，蓝光"),
    mp("叶黄素", "druginfo/natural/754.html", "怀孕和哺乳，与药物的关系"),
    { name: "AREDS2 十年随访，2022", url: PMC(9164119), about: "第十年的结果，β-胡萝卜素与肺癌" },
  ],
};

const GLUCOSAMINE: Reading = {
  kind: "氨糖",
  is: "氨糖是身体里本来就有的一种成分，用来造关节里的软骨。补剂大多用虾蟹的壳做成。",
  uses: [
    { name: "软骨的一种原料", text: "软骨垫在关节的骨头之间，让关节活动顺畅，氨糖是造它的材料之一。" },
    { name: "关节痛的人常会吃它", text: "有人吃了觉得舒服一些，不过帮助可能不大，也不能让软骨磨损得慢一些。" },
  ],
  care: [
    { when: "在吃华法林？", then: "不要和氨糖一起吃，可能引起严重出血。已经一起吃了，尽快联系医生，不要自己停华法林。", ask: "thinner", covers: ["kind:氨糖:thinner"] },
    { when: "正在接受癌症治疗？", then: "先问肿瘤科医生，它可能影响治疗。", ask: "meds", covers: ["kind:氨糖:meds"] },
    { when: "对虾蟹过敏，或有哮喘、青光眼？", then: "先问医生。" },
    { when: "怀孕或哺乳？", then: "不要吃。" },
  ],
  sources: [
    { name: "GAIT 研究，氨糖、软骨素与膝关节痛，2006", url: PM(16495392), about: "能缓解膝关节疼痛吗" },
    { name: "Wandel 等，氨糖、软骨素与关节炎，2010", url: PM(20847017), about: "能保护关节软骨吗" },
    mp("氨糖", "druginfo/natural/807.html", "是什么，华法林，癌症药物，过敏，哮喘，青光眼，怀孕"),
  ],
};

const MELATONIN: Reading = {
  kind: "褪黑素",
  is: "褪黑素是天黑以后大脑自己会放出的一种激素，告诉身体该睡觉了。",
  uses: [
    { name: "帮身体分清白天和晚上", text: "天黑了它会变多，人就开始犯困。晚上灯光太亮，它会变少。" },
    { name: "倒时差", text: "坐飞机去很远的地方，到了以后在当地睡前吃，身体能更快跟上新的时间。" },
    { name: "早一点睡着", text: "睡不着的人，吃了可能会快一点睡着，不过只快一点点。" },
  ],
  care: [
    { when: "在吃抗凝药（如华法林）？", then: "先问医生，可能更容易出血。", ask: "thinner", covers: ["kind:褪黑素:thinner"] },
    { when: "在吃降压药？", then: "先问医生，血压可能变高或变低。", ask: "bp", covers: ["kind:褪黑素:bp"] },
    { when: "在吃安眠或镇静类的药？", then: "先问医生或药师，一起吃可能过度困倦、影响呼吸。自己买的也算。", covers: ["kind:褪黑素:otc"] },
    { when: "在吃抗癫痫药、降糖药、抑制免疫的药或避孕药？", then: "先问医生或药师。", ask: "meds", covers: ["kind:褪黑素:meds"] },
    { when: "怀孕、备孕或哺乳？", then: "不要吃。" },
    { when: "有癫痫、痴呆或抑郁？", then: "先问医生，不要自己吃。" },
    { when: "吃完要开车？", then: "几小时内不要开车。" },
  ],
  sources: [
    { name: "Ferracioli-Oda 等，褪黑素与睡眠障碍，2013", url: PMC(3656905), about: "能更快睡着吗" },
    { name: "Cochrane 汇总，褪黑素与时差，2002", url: PM(12076414), about: "对倒时差有帮助吗" },
    nccih("褪黑素须知", "melatonin-what-you-need-to-know", "是什么，癫痫，痴呆，抗凝药"),
    mp("褪黑素", "druginfo/natural/940.html", "开车，与药物的关系"),
  ],
};

const THEANINE: Reading = {
  kind: "茶氨酸",
  is: "茶氨酸是茶叶里的一种氨基酸，氨基酸是组成蛋白质的小零件。",
  uses: [
    { name: "让人放松一点", text: "它会影响大脑里传信号的几种物质，有人吃了觉得没那么紧张。" },
    { name: "可能睡得好一点", text: "有人吃了觉得睡得好一些，但它不是安眠药。" },
    { name: "和咖啡一起，更容易专心", text: "和咖啡因一起时，人会更清醒、更专心，不过主要可能是咖啡因的作用。" },
  ],
  care: [
    { when: "在吃降压药？", then: "先问医生或药师，血压可能过低。", ask: "bp", covers: ["theanine-bp", "kind:茶氨酸:bp"] },
    { when: "在吃安眠或镇静类的药？", then: "先问医生或药师，一起吃可能更困。自己买的也算。", covers: ["theanine-meds", "kind:茶氨酸:otc"] },
    { when: "怀孕或哺乳？", then: "不要吃。" },
  ],
  sources: [
    { name: "Bulman 等，茶氨酸与睡眠，2025", url: PM(40056718), about: "对睡眠有帮助吗" },
    { name: "Camfield 等，茶氨酸、咖啡因与注意力，2014", url: PM(24946991), about: "能提高注意力吗" },
    mp("茶氨酸", "druginfo/natural/1053.html", "是什么，降压药和镇静药，怀孕和哺乳"),
  ],
};

const B_COMPLEX: Reading = {
  kind: "维生素B族", today: "帮助把食物变成能量",
  is: "B 族是八种维生素的统称，常见的有 B1、B2、B6、B12 和叶酸。它们分散在肉、蛋、奶、全谷物和蔬菜里。",
  uses: [
    { name: "把食物变成力气", text: "吃进去的饭要变成能量，得靠它们帮忙。平时不缺的话，多吃也不会更有劲。" },
    { name: "保护神经", text: "神经要靠它们才能正常传信号。缺久了，手脚可能会发麻。" },
    { name: "帮忙造红细胞", text: "红细胞负责把氧气送到全身。造它要用到 B6、B12 和叶酸。" },
  ],
  tip: { name: "为什么吃了以后尿会变黄？", text: "多余的维生素 B2 会从尿里排出去，它本来就是黄色的，这很正常。" },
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
  is: "维生素 E 是溶在油里的一种维生素，坚果、种子和植物油里都有。",
  uses: [
    { name: "保护细胞", text: "身体每天都会产生一些伤害细胞的东西，维生素 E 能挡住一部分，这就是常说的“抗氧化”。" },
    { name: "帮免疫力正常工作", text: "身体对付病毒和细菌时，也要用到它。" },
  ],
  care: [
    { when: "在吃华法林、阿司匹林、氯吡格雷，或常吃布洛芬？", then: "先问医生，维生素 E 可能增加出血的风险。", ask: "thinner" },
    { when: "想大量吃？", then: "先问医生，大量吃可能增加脑出血的风险。" },
    { when: "男士想长期吃？", then: "先问医生，长期大量吃，可能更容易得前列腺癌。" },
    { when: "想靠它保护心脏？", then: "帮助可能不大，医生开的药要照常吃。" },
  ],
  sources: [
    { name: "Women's Health Study，维生素 E，2005", url: PM(15998891), about: "能预防心梗和中风吗" },
    { name: "SELECT 研究，维生素 E 与前列腺癌，2011", url: PMC(4169010), about: "能预防癌症吗" },
    mp("维生素 E", "ency/article/002406.htm", "作用，大量吃与脑出血"),
    lpi("维生素 E", "vitamins/vitamin-E", "抗血栓药和止痛药"),
  ],
};

const ZINC: Reading = {
  kind: "锌", today: "参与免疫和伤口愈合",
  is: "锌是全身细胞都要用到的矿物质，肉类、坚果和豆类里比较多。",
  uses: [
    { name: "帮免疫力正常工作", text: "身体对付病毒和细菌，要有足够的锌。" },
    { name: "帮伤口长好", text: "长新的皮肤要用到锌，味觉和嗅觉也离不开它。" },
    { name: "感冒可能好得快一点", text: "感冒以后吃，可能会早点好，但有人会胃不舒服、嘴里有怪味。平时吃，不能让人少感冒。" },
  ],
  care: [
    { when: "在吃抗生素（四环素类、喹诺酮类）或青霉胺？", then: "问药师怎么错开，两样会互相影响吸收。", ask: "meds" },
    { when: "想长期吃？", then: "先问医生，长期吃太多会缺铜。" },
    { when: "用喷鼻子的锌？", then: "不要用，可能失去嗅觉。" },
  ],
  sources: [
    { name: "Cochrane 汇总，锌与感冒，2024", url: PMC(11078591), about: "感冒后吃，能好得快一些吗" },
    mp("饮食中的锌", "ency/article/002416.htm", "作用，过量，喷鼻的锌与嗅觉"),
    lpi("锌", "minerals/zinc", "缺铜，与抗生素和青霉胺"),
  ],
};

const COLLAGEN: Reading = {
  kind: "胶原蛋白", today: "由动物胶原分解成的小段蛋白质",
  is: "胶原蛋白是撑起皮肤、骨头和软骨的一种蛋白质。补剂是把动物的胶原蛋白切成很小的小段。",
  uses: [
    { name: "对皮肤可能有一点帮助", text: "有人吃一段时间后，皮肤会润一点、有弹性一点，不过帮助可能不大。" },
    { name: "对膝盖痛可能有一点帮助", text: "膝关节不舒服的人，可能会轻松一点，帮助也可能不大。" },
  ],
  tip: { name: "吃胶原蛋白，就会补到皮肤里吗？", text: "不一定。它和别的蛋白质一样会先被消化，身体再决定用到哪里。" },
  care: [
    { when: "怀孕或哺乳？", then: "先不要吃。" },
    { when: "对某种动物或鱼过敏？", then: "看清标签上胶原的来源，先问医生。" },
  ],
  sources: [
    { name: "Myung 等，胶原蛋白与皮肤，2025", url: PM(40324552), about: "对皮肤有帮助吗" },
    { name: "胶原肽与膝关节炎疼痛的汇总，2023", url: PMC(10505327), about: "对膝关节疼痛有帮助吗" },
    mp("胶原肽", "druginfo/natural/1606.html", "是什么，动物来源，怀孕和哺乳"),
  ],
};

const KRILL: Reading = {
  kind: "磷虾油", today: "来自磷虾的 EPA 和 DHA",
  is: "磷虾是海里一种很小、长得像虾的动物。磷虾油和鱼油一样，含有 EPA 和 DHA，也就是常说的 Omega-3。",
  uses: [
    { name: "可能降低甘油三酯", text: "甘油三酯是血液里的一种脂肪，太高对身体不好。磷虾油可能让它降低一些。" },
    { name: "给大脑和眼睛提供原料", text: "大脑和眼睛的细胞里有很多 DHA。平时很少吃鱼的人，可以用它补上一些。" },
  ],
  tip: { name: "它和鱼油有什么不同？", text: "有用的成分差不多，只是来自不同的动物。两种一起吃，等于吃了双份。" },
  care: [
    { when: "对虾、蟹等甲壳类过敏？", then: "不要自己吃，先问医生。" },
    { when: "在吃华法林、阿司匹林这类抗血栓药？", then: "先问医生，可能更容易出血。", ask: "thinner" },
    { when: "准备手术，或有房颤、心脏病？", then: "先问医生。" },
    { when: "想靠它缓解膝盖痛？", then: "帮助可能不大，膝盖一直痛要看医生。" },
  ],
  sources: [
    { name: "Laslett 等，磷虾油与膝关节炎，2024", url: PMC(11112499), about: "能缓解膝关节疼痛吗" },
    { name: "Huang 等，磷虾油与血脂，2023", url: PM(38039646), about: "对血脂有帮助吗" },
    { name: "美国 NIH ODS：Omega-3 脂肪酸", url: "https://ods.od.nih.gov/factsheets/omega3fattyacids-healthprofessional/", about: "磷虾油含 EPA 和 DHA，房颤，抗凝药" },
    lpi("必需脂肪酸", "other-nutrients/essential-fatty-acids", "细胞膜"),
    { name: "美国 NIH 标签库 179775 号，一种磷虾油的标签", url: "https://dsld.od.nih.gov/label/179775", about: "甲壳类过敏、抗血栓药、手术的提醒" },
    { name: "磷虾油与膝关节痛的汇总，2024", url: PM(39126570), about: "膝盖痛的人的血脂" },
  ],
};

const MILK_CARE: Reading["care"] = [
  { when: "有肝病或转氨酶偏高？", then: "先看医生，不要用它代替治疗。" },
  { when: "在吃任何处方药？", then: "先问医生或药师。", ask: "meds" },
  { when: "对豚草、菊花、金盏花过敏？", then: "先问医生，奶蓟也可能引起过敏。" },
];
const MILK_SOURCE = nccih("奶蓟", "milk-thistle", "是什么，过敏，与药物");
const MILK_PAPERS: Source[] = [
    { name: "Fried 等，水飞蓟素与慢性丙肝，2012", url: PMC(3683986), about: "奶蓟对慢性丙肝有帮助吗" },
    { name: "Wah Kheong 等，水飞蓟素与脂肪性肝炎，2017", url: PM(28419855), about: "奶蓟对脂肪性肝炎有帮助吗" },
];
const MILK: Reading = {
  kind: "奶蓟", today: "一种菊科植物的提取物",
  is: "奶蓟是一种开紫花的植物，也叫水飞蓟。补剂用的是它的提取物，主要成分叫水飞蓟素。",
  uses: [
    { name: "很多人拿它护肝", text: "人们很早就用它来护肝，现在很多护肝产品里也有它。不过已经有肝病的话，它的帮助可能不大。" },
  ],
  tip: { name: "平时怎么护肝？", text: "少喝酒、控制体重、不乱吃药，这些更要紧。" },
  care: MILK_CARE,
  sources: [MILK_SOURCE, ...MILK_PAPERS],
};
const LIVER: Reading = {
  kind: "护肝片", today: "成分因产品而异，请看瓶身",
  is: "“护肝片”不是一种成分，而是一类产品的名字。有的是中成药，有的是奶蓟补剂，要看瓶身上写的成分。",
  uses: [
    { name: "中成药的护肝片", text: "里面有柴胡、茵陈、五味子，是医生用来辅助治疗慢性肝炎的药，不是日常保健品。" },
    { name: "奶蓟做的护肝片", text: "奶蓟是一种植物，人们很早就用它来护肝。不过已经有肝病的话，它的帮助可能不大。" },
  ],
  tip: { name: "平时怎么护肝？", text: "少喝酒、控制体重、不乱吃药，这些更要紧。" },
  care: [{ when: "瓶身写着柴胡、茵陈、五味子？", then: "这是辅助治疗慢性肝炎和早期肝硬化的处方中成药。它也可能伤肝，不要自己长期吃，要按医生说的定期查肝功能。" }, ...MILK_CARE],
  sources: [
    { name: "四川省药品监督管理局：“护肝片”吃不对反伤肝", url: "http://yjj.sc.gov.cn/scyjj/c103124/2019/1/14/3f36d2f418ec4b35a5d4d806abd9c32d.shtml", about: "中成药护肝片的成分、用途，可能伤肝" },
    MILK_SOURCE, ...MILK_PAPERS,
  ],
};

const BIOSIL: Reading = {
  kind: "BioSil", today: "提供硅和胆碱的补剂",
  is: "BioSil 是一个牌子，提供硅和胆碱。它本身不含胶原蛋白。",
  uses: [
    { name: "帮身体自己做胶原蛋白", text: "皮肤和骨头都靠胶原蛋白撑着，硅可能会参与做胶原蛋白的过程。" },
    { name: "头发可能结实一点", text: "头发细的人吃几个月，头发可能没那么容易断，不过帮助可能不大。" },
    { name: "皮肤可能细一点", text: "皮肤可能会没那么粗糙，帮助也可能不大。" },
  ],
  care: [
    { when: "还没确认这一瓶是不是 BioSil？", then: "先核对瓶身的名称，名称一致，这里的内容才适用。" },
    { when: "在吃处方药、有疾病，或者怀孕、哺乳？", then: "先问医生。", ask: "meds" },
    { when: "想靠它让骨头变结实？", then: "帮助可能不大。骨量偏低的话，先看医生。" },
  ],
  sources: [
    { name: "Wickett 等，原硅酸与细发，2007", url: PM(17960402), about: "对头发有帮助吗" },
    { name: "Barel 等，原硅酸与皮肤、头发、指甲，2005", url: PM(16205932), about: "对皮肤有帮助吗" },
    { name: "Spector 等，原硅酸与骨骼，2008", url: PMC(2442067), about: "对骨密度有帮助吗" },
    { name: "美国 NIH 标签库 334679 号，同名产品的标签", url: "https://api.ods.od.nih.gov/dsld/v9/label/334679", about: "含硅和胆碱，先问医生的提醒" },
  ],
};

export const READINGS: Reading[] = [
  MAGNESIUM, FISH, VITAMIN_D, VITAMIN_K, CALCIUM, MULTI, PROBIOTIC, Q10, VITAMIN_C, B_COMPLEX, B12, VITAMIN_E, FOLATE, IRON, ZINC,
  LUTEIN, GLUCOSAMINE, MELATONIN, COLLAGEN, THEANINE, KRILL, LIVER, MILK, BIOSIL,
];

/** The five sample supplements, by their id. */
export const SAMPLE_READINGS: Record<string, Reading> = { magnesium: MAGNESIUM, omega: FISH, multivitamin: MULTI, theanine: THEANINE, biosil: BIOSIL };
