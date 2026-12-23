# For a pharmacist: what to check before a public release

Nobody with a professional licence has reviewed any of this. Until somebody has, the app is a prototype for its owner.
The list has 277 statements, the most consequential first: A is what can keep somebody from harm, B is benefit and longer use, C is the general guides per kind.
For each one, the question is the same: is it correct, is anything important missing, and is the wording understood the way it is meant?

Line numbers are those of 2026-12-23, in `src/lib/`. The text is exact. "none: our own wording" marks general advice that no page was cited for.

## Decide these first

1. **氨糖 and warfarin.** The page that was read says not to combine them. The app repeats that and adds "不要自行停用华法林". Is that the right order of words?
2. **Fish oil and blood thinners.** The only page read that says so is a maker's label. The warfarin page that was read does not name fish oil. The question stays. Is it worded strongly enough?
3. **Magnesium glycinate and antibiotics or alendronate.** The pages name magnesium hydroxide and supplements in general, not glycinate.
4. **B12 with metformin or acid reducers, folate with methotrexate or anticonvulsants, vitamin D or calcium with digoxin.** These rest on one review site each.
5. **Theanine in pregnancy and breastfeeding:** "应避免使用".
6. **Fish oil and atrial fibrillation:** the thresholds of 1 g and 1.5 g a day come from trials. Is "请先咨询医生" enough?
7. **What is missing.** No interaction between two supplements was looked up. The app says "尚未核对，不代表没有影响".

## The statements

### A1. Medicine questions of the five products

| Where | Text | Source |
|---|---|---|
| supplements.ts:235 | **复合维生素**，在吃抗凝药（比如华法林）：可能含维生素 K，含量待核对。在吃抗凝药（比如华法林）的话，先问医生或药师。 | [MedlinePlus 医学百科：维生素 K](https://medlineplus.gov/ency/article/002407.htm) |
| supplements.ts:270 | **鱼油**，在吃抗凝药（比如华法林）：同名产品的公开标签提醒，服用血液稀释药前先咨询医生。在吃抗凝药（比如华法林）的话，先问医生或药师。 | [美国 NIH 标签库 321716 号，同名产品的公开标签](https://api.ods.od.nih.gov/dsld/v9/label/321716) |
| supplements.ts:324 | **甘氨酸镁**，在吃别的药（比如某些抗生素、治骨质疏松的药）：在吃抗生素或治骨质疏松的药的话，问药师要不要和镁错开时间。 | [MedlinePlus 环丙沙星（另见阿仑膦酸）](https://medlineplus.gov/druginfo/meds/a688016.html) |
| supplements.ts:335 | **甘氨酸镁**，在用含镁的胃药或泻药：镁过量多见于补剂或含镁的泻药服用过多。在用含镁的胃药或泻药的话，带着瓶子问药师。 | [MedlinePlus 医学百科：饮食中的镁](https://medlineplus.gov/ency/article/002423.htm) |
| supplements.ts:366 | **茶氨酸**，在吃降压药：茶氨酸可能让血压降低。在吃降压药的话，先问医生或药师。 | [MedlinePlus 茶氨酸](https://medlineplus.gov/druginfo/natural/1053.html) |
| supplements.ts:377 | **茶氨酸**，在吃安眠或镇静类的药：在吃安眠或镇静类的药（自己买的助眠药也算），先问医生或药师。 | [MedlinePlus 茶氨酸](https://medlineplus.gov/druginfo/natural/1053.html) |

### A2. Medicine questions of a kind

| Where | Text | Source |
|---|---|---|
| kind-guide.ts:45 | **鱼油**，在吃抗凝药（比如华法林）：有的鱼油标签提醒，服用血液稀释药前先咨询医生。如正在服用，请先问医生或药师。 | [美国 NIH 标签库 321716 号，一种鱼油的标签](https://api.ods.od.nih.gov/dsld/v9/label/321716) |
| kind-guide.ts:67 | **复合维生素**，在吃抗凝药（比如华法林）：复合维生素常含维生素 K，可能影响华法林一类药物的效果。请先问医生或药师。 | [NIH NCCIH《维生素和矿物质》](https://www.nccih.nih.gov/health/vitamins-and-minerals) |
| kind-guide.ts:68 | **复合维生素**，在吃抗生素（比如环丙沙星）：含钙、铁、锌等矿物质的复合维生素，可能需要与某些抗生素错开服用。请问药师如何安排。 | [MedlinePlus《环丙沙星》](https://medlineplus.gov/druginfo/meds/a688016.html) |
| kind-guide.ts:88 | **维生素D**，在吃考来烯胺、奥利司他、抗癫痫药、利福平或地高辛：有些药会减少维生素 D 的吸收，或加快它的消耗。维生素 D 过量引起的高血钙，也可能使服用地高辛的人心律不齐。请先问医生或药师。 | [美国俄勒冈州立大学 Linus Pauling 研究所《维生素 D》](https://lpi.oregonstate.edu/mic/vitamins/vitamin-D) |
| kind-guide.ts:107 | **钙**，在吃甲状腺药、抗生素、骨质疏松药或地高辛：钙可能减少一些药物的吸收，通常需要错开服用。大剂量的钙还可能使服用地高辛的人心律不齐。请问药师如何安排。 | [美国俄勒冈州立大学 Linus Pauling 研究所《钙》](https://lpi.oregonstate.edu/mic/minerals/calcium) |
| kind-guide.ts:108 | **钙**，在吃降压药：有一类降压药（噻嗪类利尿药）与钙片同服，血钙可能过高。请先问医生或药师。 | [美国俄勒冈州立大学 Linus Pauling 研究所《钙》](https://lpi.oregonstate.edu/mic/minerals/calcium) |
| kind-guide.ts:129 | **镁**，在吃抗生素或治骨质疏松的药：某些含镁的产品需要与这些药错开服用。请问药师如何安排。 | [MedlinePlus《环丙沙星》](https://medlineplus.gov/druginfo/meds/a688016.html) |
| kind-guide.ts:130 | **镁**，在用含镁的胃药或泻药：补剂和这些药里的镁会加在一起。请带着药盒和瓶子问药师。 | [MedlinePlus《饮食中的镁》](https://medlineplus.gov/ency/article/002423.htm) |
| kind-guide.ts:152 | **益生菌**，在吃抗生素：抗生素可能减弱益生菌的作用。请问药师如何安排时间。 | [MedlinePlus《嗜酸乳杆菌》](https://medlineplus.gov/druginfo/natural/790.html) |
| kind-guide.ts:153 | **益生菌**，在吃抑制免疫的药，或正在接受化疗：免疫力低下时，益生菌引起感染的风险更高。请先问医生。 | [NIH NCCIH《益生菌须知》](https://www.nccih.nih.gov/health/probiotics-usefulness-and-safety) |
| kind-guide.ts:172 | **辅酶Q10**，在吃抗凝药（比如华法林）：辅酶 Q10 可能与华法林互相影响。请先问医生或药师。 | [NIH NCCIH《辅酶 Q10》](https://www.nccih.nih.gov/health/coenzyme-q10) |
| kind-guide.ts:173 | **辅酶Q10**，在用胰岛素，或正在接受癌症治疗：辅酶 Q10 可能与胰岛素互相影响，也可能不适合与部分癌症治疗一起使用。请先问医生。 | [NIH NCCIH《辅酶 Q10》](https://www.nccih.nih.gov/health/coenzyme-q10) |
| kind-guide.ts:192 | **维生素C**，在吃抗凝药（比如华法林）：大剂量维生素 C 可能减弱华法林的作用，这一点仍有争议。请先问医生或药师。 | [美国俄勒冈州立大学 Linus Pauling 研究所《维生素 C》](https://lpi.oregonstate.edu/mic/vitamins/vitamin-C) |
| kind-guide.ts:193 | **维生素C**，正在接受化疗：化疗期间是否适合服用，请先问肿瘤科医生。 | [美国俄勒冈州立大学 Linus Pauling 研究所《维生素 C》](https://lpi.oregonstate.edu/mic/vitamins/vitamin-C) |
| kind-guide.ts:211 | **铁**，在吃甲状腺药、抗生素、骨质疏松药或左旋多巴：铁可能减少这些药物的吸收，通常需要错开服用。请问药师如何安排。 | [美国俄勒冈州立大学 Linus Pauling 研究所《铁》](https://lpi.oregonstate.edu/mic/minerals/iron) |
| kind-guide.ts:229 | **叶酸**，在吃抗癫痫药或甲氨蝶呤：这些药与叶酸有关系，是否补充、如何安排，请先问开药的医生。 | [美国俄勒冈州立大学 Linus Pauling 研究所《叶酸》](https://lpi.oregonstate.edu/mic/vitamins/folate) |
| kind-guide.ts:247 | **维生素B12**，长期在吃二甲双胍或抑制胃酸的药：这些药长期服用，可能减少维生素 B12 的吸收。可以问医生是否需要检查，请不要自行停药。 | [美国俄勒冈州立大学 Linus Pauling 研究所《维生素 B12》](https://lpi.oregonstate.edu/mic/vitamins/vitamin-B12) |
| kind-guide.ts:282 | **氨糖**，在吃抗凝药（比如华法林）：氨糖会增强华法林的作用，可能引起严重瘀伤和出血，不应与华法林同时服用。如正在同时服用，请尽快联系医生或药师，不要自行停用华法林。 | [MedlinePlus《硫酸氨糖》](https://medlineplus.gov/druginfo/natural/807.html) |
| kind-guide.ts:283 | **氨糖**，正在接受癌症治疗：氨糖可能减弱部分癌症药物的作用。请先问肿瘤科医生。 | [MedlinePlus《硫酸氨糖》](https://medlineplus.gov/druginfo/natural/807.html) |
| kind-guide.ts:302 | **褪黑素**，在吃抗凝药（比如华法林）：服用抗凝药的人，需要在医生指导下使用褪黑素。请先问医生。 | [NIH NCCIH《褪黑素须知》](https://www.nccih.nih.gov/health/melatonin-what-you-need-to-know) |
| kind-guide.ts:303 | **褪黑素**，在吃降压药：褪黑素可能使部分服药者血压升高，也可能使血压过低。请先问医生或药师。 | [MedlinePlus《褪黑素》](https://medlineplus.gov/druginfo/natural/940.html) |
| kind-guide.ts:304 | **褪黑素**，在吃安眠或镇静类的药：一起服用可能过度困倦，并影响呼吸。自己买的助眠药也算，请先问医生或药师。 | [MedlinePlus《褪黑素》](https://medlineplus.gov/druginfo/natural/940.html) |
| kind-guide.ts:305 | **褪黑素**，在吃抗癫痫药、降糖药、抑制免疫的药或避孕药：褪黑素可能与这些药互相影响。请先问医生或药师。 | [MedlinePlus《褪黑素》](https://medlineplus.gov/druginfo/natural/940.html) |
| kind-guide.ts:324 | **茶氨酸**，在吃降压药：茶氨酸可能降低血压，同时服用时血压可能过低。请先问医生或药师。 | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html) |
| kind-guide.ts:325 | **茶氨酸**，在吃安眠或镇静类的药：一起服用可能更困倦，自己买的助眠药也算。请先问医生或药师。 | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html) |

### A3. Who should ask a doctor first

| Where | Text | Source |
|---|---|---|
| explain.ts:86 | **鱼油** 正在服用抗血栓药物（如华法林、阿司匹林），准备手术，或对碘过敏。 | [美国 NIH 标签库 321716 号，Nordic Naturals Ultimate Omega](https://api.ods.od.nih.gov/dsld/v9/label/321716) |
| explain.ts:87 | **鱼油** 对鱼过敏：鱼油和胶囊壳（鱼明胶）均来自鱼。 | 瓶子正面的照片 |
| explain.ts:88 | **鱼油** 曾有心律不齐或心脏疾病。 | [Gencer 等，七项试验的汇总，Circulation 2021](https://pubmed.ncbi.nlm.nih.gov/34612056/) |
| explain.ts:229 | **甘氨酸镁** 肾功能不佳：请先咨询医生。镁过量时，肾功能不佳的人更容易出现问题。 | [MedlinePlus 医学百科《饮食中的镁》，2025-01-21 审阅](https://medlineplus.gov/ency/article/002423.htm) |
| explain.ts:230 | **甘氨酸镁** 正在服用抗生素，或治疗骨质疏松、甲状腺的药物：请咨询药师是否需要与镁错开时间。 | [MedlinePlus 药物信息：环丙沙星、阿仑膦酸钠](https://medlineplus.gov/druginfo/meds/a688016.html)<br>[DailyMed，左甲状腺素的药品说明](https://dailymed.nlm.nih.gov/) |
| explain.ts:231 | **甘氨酸镁** 复合维生素、胃药和泻药也可能含镁，请一并带去咨询药师。 | [MedlinePlus 医学百科《饮食中的镁》，2025-01-21 审阅](https://medlineplus.gov/ency/article/002423.htm)<br>[MedlinePlus 药物信息：环丙沙星、阿仑膦酸钠](https://medlineplus.gov/druginfo/meds/a688016.html)<br>[瓶子正面的照片，和标签库 295321 号（复合维生素）](https://api.ods.od.nih.gov/dsld/v9/label/295321) |
| explain.ts:375 | **复合维生素** 正在服用抗凝药（如华法林）：复合维生素中常有维生素 K，可能影响药效。请先咨询医生或药师。 | [NIH NCCIH《维生素和矿物质》](https://www.nccih.nih.gov/health/vitamins-and-minerals)<br>[MedlinePlus 医学百科《维生素 K》](https://medlineplus.gov/ency/article/002407.htm) |
| explain.ts:376 | **复合维生素** 怀孕、备孕或哺乳：过量的维生素 A（视黄醇形式）会增加出生缺陷的风险。请让医生查看标签。 | [NIH NCCIH《维生素和矿物质》](https://www.nccih.nih.gov/health/vitamins-and-minerals)<br>[美国 NIH 标签库 295321 号，New Chapter Every Woman's One Daily 40+](https://api.ods.od.nih.gov/dsld/v9/label/295321) |
| explain.ts:377 | **复合维生素** 吸烟或曾经吸烟：少数研究发现，大剂量维生素 A 或 β-胡萝卜素与肺癌风险增加有关。 | [NIH NCCIH《维生素和矿物质》](https://www.nccih.nih.gov/health/vitamins-and-minerals) |
| explain.ts:378 | **复合维生素** 患有慢性疾病，或正在服用其他药物：同名产品的标签提醒，请先告知专业人士。 | [美国 NIH 标签库 295321 号，New Chapter Every Woman's One Daily 40+](https://api.ods.od.nih.gov/dsld/v9/label/295321) |
| explain.ts:518 | **BioSil 胶原** 尚未确认这一瓶是否为 BioSil。请先核对瓶身名称，名称一致时，以下内容才适用。 | none: our own wording |
| explain.ts:519 | **BioSil 胶原** 正在服用处方药，或患有疾病：同名产品的标签提醒，请先咨询医生或药师。 | [美国 NIH 标签库 334679 号，BioSil Collagen Generator](https://api.ods.od.nih.gov/dsld/v9/label/334679) |
| explain.ts:520 | **BioSil 胶原** 怀孕、备孕或哺乳：许多补剂没有在这些人中研究过，请先咨询医生。 | [NIH NCCIH《聪明地用补充剂》](https://www.nccih.nih.gov/health/using-dietary-supplements-wisely) |
| explain.ts:651 | **茶氨酸** 正在服用降压药：茶氨酸可能降低血压，同时服用时，血压可能过低。 | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html) |
| explain.ts:652 | **茶氨酸** 正在服用安眠药或镇静药：有人担心困倦会加重。多数研究没有看到这一影响，但仍需谨慎。 | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html) |
| explain.ts:653 | **茶氨酸** 怀孕、备孕或哺乳：可靠的研究不足，应避免使用。请先咨询医生。 | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html) |
| explain.ts:654 | **茶氨酸** 未满 18 岁，或患有疾病：同名产品的标签提醒，请先咨询专业人士。 | [美国 NIH 标签库 307738 号，Jarrow Formulas Theanine 200 mg](https://api.ods.od.nih.gov/dsld/v9/label/307738) |

### A4. Discomfort and risk

| Where | Text | Source |
|---|---|---|
| explain.ts:170 | **鱼油** 常见的有口中腥味、烧心和腹泻，多半较轻。心律问题需要重视：几项大型试验中，服用者出现房颤（一种心律不齐）的人数略多，剂量较大时更明显。 | [NIH NCCIH《Omega-3 补充剂须知》，2024 年 11 月更新](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know)<br>[Gencer 等，七项试验的汇总，Circulation 2021](https://pubmed.ncbi.nlm.nih.gov/34612056/) |
| explain.ts:173 | **鱼油** 上述“略多”，是七项大型试验合并后的结果。2026 年，一份更大的汇总纳入了 35 项试验。房颤明显增加的，是原本心脏风险较高且剂量较大的人。剂量较小者未见明显增加，但也不能完全排除。该汇总有作者在销售 Omega-3 的公司任职。 | [Gencer 等，七项试验的汇总，Circulation 2021](https://pubmed.ncbi.nlm.nih.gov/34612056/)<br>[Abuknesha 等，35 项试验的汇总，2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13489779/) |
| explain.ts:174 | **鱼油** 曾有心律问题的人，服用前请先咨询医生。 | none: our own wording |
| explain.ts:175 | **鱼油** 如感到心慌或心跳忽快忽慢，请就医，不要自行判断是否由鱼油引起。 | none: our own wording |
| explain.ts:312 | **甘氨酸镁** 最容易察觉的是腹泻、恶心和腹部绞痛。常有人说甘氨酸镁不伤肠胃，但真正做过比较的研究很少，人数也少，尚无定论。 | [NIH NCCIH《睡眠问题须知》，镁一节](https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches)<br>[Schuette 等，甘氨酸镁和氧化镁的比较，1994](https://pubmed.ncbi.nlm.nih.gov/7815675/)<br>[Pajuelo 等，几种镁的比较，2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11677548/) |
| explain.ts:315 | **甘氨酸镁** 如肠胃持续不适，请携带瓶身咨询。镁的摄入量需要合并计算，包括这一瓶、复合维生素、胃药和泻药。 | none: our own wording |
| explain.ts:316 | **甘氨酸镁** 摄入量极大时，会出现心律紊乱，严重时心跳停止。镁过量，多半是因为补充剂或含镁的泻药服用过多。 | [MedlinePlus 医学百科《饮食中的镁》，2025-01-21 审阅](https://medlineplus.gov/ency/article/002423.htm)<br>[NIH NCCIH《睡眠问题须知》，镁一节](https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches) |
| explain.ts:317 | **甘氨酸镁** 有几类药物需要咨询药师是否错开时间，例如环丙沙星（抗生素）、阿仑膦酸钠（治疗骨质疏松）和左甲状腺素（治疗甲状腺疾病）。请对照家中的药盒，名称不同的同类药物也需要咨询。 | [MedlinePlus 药物信息：环丙沙星、阿仑膦酸钠](https://medlineplus.gov/druginfo/meds/a688016.html)<br>[DailyMed，左甲状腺素的药品说明](https://dailymed.nlm.nih.gov/) |
| explain.ts:459 | **复合维生素** 健康的人每天服用一份基础配方，不太可能带来健康风险。大剂量，或同时服用多种补剂，可能出现不良反应。同名产品还含有多种草本成分，是否属于“基础配方”，无法确认。 | [NIH NCCIH《维生素和矿物质》](https://www.nccih.nih.gov/health/vitamins-and-minerals)<br>[美国 NIH 标签库 295321 号，New Chapter Every Woman's One Daily 40+](https://api.ods.od.nih.gov/dsld/v9/label/295321) |
| explain.ts:462 | **复合维生素** 同一种营养素需要合并计算，包括其他补剂，以及添加了维生素的食品和饮料。 | [NIH NCCIH《维生素和矿物质》](https://www.nccih.nih.gov/health/vitamins-and-minerals) |
| explain.ts:463 | **复合维生素** 复合维生素服用过量时，铁和钙的影响最大。同名产品的标签上有少量钙，没有列出铁。 | [MedlinePlus 医学百科《复合维生素过量》](https://medlineplus.gov/ency/article/002596.htm)<br>[美国 NIH 标签库 295321 号，New Chapter Every Woman's One Daily 40+](https://api.ods.od.nih.gov/dsld/v9/label/295321) |
| explain.ts:464 | **复合维生素** 维生素 A、D、E、K 会储存在体内，长期大量服用可能积累。 | [MedlinePlus 医学百科《维生素》](https://medlineplus.gov/ency/article/002399.htm) |
| explain.ts:465 | **复合维生素** 含铁的补剂是幼儿中毒的主要原因之一，请放在孩子拿不到的地方。 | [NIH NCCIH《维生素和矿物质》](https://www.nccih.nih.gov/health/vitamins-and-minerals) |
| explain.ts:598 | **BioSil 胶原** 硅没有被证明对人有不良影响。但因为数据不足，目前没有公开的上限，服用时需要更加谨慎。 | [美国国家科学院，膳食参考摄入量上限表](https://www.nationalacademies.org/cdn/materials/9fb9faeb-1faf-41d1-b2f7-381c9b8bdbef) |
| explain.ts:601 | **BioSil 胶原** 上述骨骼试验中，没有不良事件被判断为与产品有关。参加者除骨量偏低外基本健康，因此不能代表所有人。 | [Spector 等，硅与骨骼的随机试验，2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2442067/) |
| explain.ts:602 | **BioSil 胶原** 这一瓶与药物的关系尚未核对，不代表没有影响。 | none: our own wording |
| explain.ts:603 | **BioSil 胶原** 如服用后出现不适，请携带瓶身咨询医生或药师。 | none: our own wording |
| explain.ts:734 | **茶氨酸** 可能出现头痛或困倦，通常较轻。它也可能降低血压，正在服用降压药的人需要先咨询医生。 | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html) |
| explain.ts:737 | **茶氨酸** 与其他可能降血压的补剂一起服用，血压可能降得更多。 | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html) |
| explain.ts:738 | **茶氨酸** 如出现头晕或白天明显困倦，请携带瓶身咨询医生或药师。 | none: our own wording |

### A5. Surgery, pregnancy, breastfeeding, bleeding, a new medicine

| Where | Text | Source |
|---|---|---|
| review.ts:87 | 有些补充剂可能增加出血风险或影响麻醉。记得尽早告诉手术的医生你在吃「鱼油」，手术前后怎么安排，请医生来定。 | [NIH NCCIH：明智地使用膳食补充剂](https://www.nccih.nih.gov/health/using-dietary-supplements-wisely) |
| review.ts:91 | 手术前把在吃的补充剂都告诉医生。「复合维生素」、「BioSil 胶原」、「甘氨酸镁」、「茶氨酸」也一起告诉医生。 | [NIH NCCIH：明智地使用膳食补充剂](https://www.nccih.nih.gov/health/using-dietary-supplements-wisely) |
| review.ts:103 | 怀孕期间摄入过量的视黄醇形式的维生素 A，会增加出生缺陷的风险。「复合维生素」：它的背面标签还没读，有没有维生素 A、是哪种形式、有多少，现在都不知道。带着瓶子问医生或药师。 | [NIH NCCIH：维生素和矿物质](https://www.nccih.nih.gov/health/vitamins-and-minerals) |
| review.ts:108 | 怀孕和哺乳期用茶氨酸，可靠的研究不足，应避免使用。「茶氨酸」要不要用，请先问医生或药师。 | [MedlinePlus：茶氨酸](https://medlineplus.gov/druginfo/natural/1053.html) |
| review.ts:112 | 许多补剂没有在怀孕或哺乳的人中研究过。把「鱼油」、「BioSil 胶原」、「甘氨酸镁」带去问医生。 | [NIH NCCIH：明智地使用膳食补充剂](https://www.nccih.nih.gov/health/using-dietary-supplements-wisely) |
| review.ts:108 | 怀孕和哺乳期用茶氨酸，可靠的研究不足，应避免使用。「茶氨酸」要不要用，请先问医生或药师。 | [MedlinePlus：茶氨酸](https://medlineplus.gov/druginfo/natural/1053.html) |
| review.ts:112 | 许多补剂没有在怀孕或哺乳的人中研究过。把「复合维生素」、「鱼油」、「BioSil 胶原」、「甘氨酸镁」带去问医生。 | [NIH NCCIH：明智地使用膳食补充剂](https://www.nccih.nih.gov/health/using-dietary-supplements-wisely) |
| review.ts:120 | 月经量多的人更容易缺铁。「复合维生素」有没有铁还不知道，背面标签没读。出血量明显变了这件事，和要不要查铁，都请告诉医生，由医生来判断。 | [MedlinePlus 医学百科：饮食中的铁](https://medlineplus.gov/ency/article/002422.htm) |
| review.ts:126 | 补剂可能与药物互相影响。把在吃的「复合维生素」、「鱼油」、「BioSil 胶原」、「甘氨酸镁」、「茶氨酸」告诉开药的医生或药师，请他们看看有没有要留意的。 | [NIH NCCIH：明智地使用膳食补充剂](https://www.nccih.nih.gov/health/using-dietary-supplements-wisely) |

### A6. 我的补剂搭配

| Where | Text | Source |
|---|---|---|
| combo.ts:93 | 镁补充过量可能引起腹泻、恶心。肾功能不佳时，请先咨询医生。 | see the source on the page, and EVIDENCE.md |
| combo.ts:179 | 如有心脏或心律问题，请先咨询医生。 | see the source on the page, and EVIDENCE.md |
| combo.ts:80 | 这不是上限，也没有评估心律方面的风险。 | see the source on the page, and EVIDENCE.md |
| combo.ts:102 | 部分补剂可能增加出血风险，或影响麻醉。 | see the source on the page, and EVIDENCE.md |
| combo.ts:103 | 孕期部分成分不宜过量，部分成分资料不足。 | see the source on the page, and EVIDENCE.md |
| combo.ts:104 | 备孕和孕期，部分成分不宜过量，部分成分资料不足。 | see the source on the page, and EVIDENCE.md |
| combo.ts:105 | 部分成分在哺乳期的资料不足。 | see the source on the page, and EVIDENCE.md |
| combo.ts:106 | 月经量多时更容易缺铁，是否需要检查由医生判断。 | see the source on the page, and EVIDENCE.md |
| combo.ts:183 | 参考值不适用于怀孕、哺乳、未满 19 岁或肾功能不佳的人，请另行咨询医生。 | see the source on the page, and EVIDENCE.md |

### B1. What it does, and what is not supported

| Where | Text | Source |
|---|---|---|
| explain.ts:135 | **鱼油** 依据较明确：血液中的甘油三酯（一种血脂）会有所下降，平均约 15%。胆固醇和其他血脂未见变化。正在服用降脂药的人，不要用鱼油代替药物。 | [NIH NCCIH《Omega-3 补充剂须知》，2024 年 11 月更新](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know) |
| explain.ts:136 | **鱼油** 作用很小：一份汇总纳入 86 项试验，补充一至七年后，冠心病发作的人数略少。这一结果的依据仍然有限。 | [NIH NCCIH《Omega-3 补充剂须知》，2024 年 11 月更新](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know) |
| explain.ts:137 | **鱼油** 未见作用：预防中风方面，未见明显作用。能否延长寿命？已有研究关注这一问题，我们还没读到全文，先不下结论。 | [NIH NCCIH《Omega-3 补充剂须知》，2024 年 11 月更新](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know)<br>[Cochrane 汇总 CD003177，2020 年，86 项试验](https://pubmed.ncbi.nlm.nih.gov/32114706/) |
| explain.ts:140 | **鱼油** 关于甘油三酯，这一瓶能降低多少无法确定。部分处方药也由 Omega-3 制成，但成分与补充剂不同，药物的效果不能直接套用。原本偏高的人可能适用，请与医生商量。 | [NIH NCCIH《Omega-3 补充剂须知》，2024 年 11 月更新](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know) |
| explain.ts:141 | **鱼油** 关于冠心病，结果来自十六万多人的合并数据。已有心脏病的人可能受益，但依据仍然有限，需要由医生评估。 | [NIH NCCIH《Omega-3 补充剂须知》，2024 年 11 月更新](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know) |
| explain.ts:142 | **鱼油** 是否有助于记忆力，尚无定论。有的汇总在未患病的人群中观察到初步迹象。另一份汇总针对已患阿尔茨海默病的人，未见作用。 | [NIH NCCIH《Omega-3 补充剂须知》，2024 年 11 月更新](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know) |
| explain.ts:143 | **鱼油** 改为多吃鱼可以吗？在部分健康问题上，吃海鲜的依据强于服用胶囊。鱼类不只含有油脂，吃鱼时往往还会替代其他菜肴。 | [NIH NCCIH《Omega-3 补充剂须知》，2024 年 11 月更新](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know) |
| explain.ts:278 | **甘氨酸镁** 帮助睡眠：专门针对甘氨酸镁的试验，只读到一项，作用很小，尚无定论。 | [Schuster 等，甘氨酸镁与睡眠的随机试验，2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12412596/) |
| explain.ts:279 | **甘氨酸镁** 防止腿抽筋：五项试验合并来看，参加者多为中老年人，镁多半没有帮助。 | [Cochrane 汇总 CD009402，2020 年，镁与抽筋](https://pmc.ncbi.nlm.nih.gov/articles/PMC8094171/) |
| explain.ts:282 | **甘氨酸镁** 该试验纳入 155 名睡眠不佳的人，均无慢性病，最大 65 岁，服用四周。失眠程度按量表评分，满分 28 分，越低表示睡眠越好。服用镁的一组下降 3.9 分，服用不含镁胶囊的一组下降 2.3 分。 | [Schuster 等，甘氨酸镁与睡眠的随机试验，2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12412596/) |
| explain.ts:283 | **甘氨酸镁** 其他形式的镁也有研究，但质量不高，结论不一。一份汇总纳入 151 名老年人，服用镁的人约早 17 分钟入睡，但试验质量低，不足以作为依据。 | [NIH NCCIH《睡眠问题须知》，镁一节](https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches)<br>[Mah 等，镁与老年人睡眠的汇总，2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8053283/) |
| explain.ts:284 | **甘氨酸镁** 在抽筋的试验中，四周后，服用与未服用镁的人每周抽筋次数相近。这一问题已有研究，未见明显作用。 | [Cochrane 汇总 CD009402，2020 年，镁与抽筋](https://pmc.ncbi.nlm.nih.gov/articles/PMC8094171/) |
| explain.ts:285 | **甘氨酸镁** 孕期抽筋需要另外看待，几项试验结果不一。如腿部经常抽筋，请专门告知医生。 | [Cochrane 汇总 CD009402，2020 年，镁与抽筋](https://pmc.ncbi.nlm.nih.gov/articles/PMC8094171/) |
| explain.ts:424 | **复合维生素** 可能用得上：饮食中摄入不足的人，例如吃得很少，或长期不吃某几类食物，可以考虑用它补足。部分身体状况下，医生也会安排补充。 | [NIH NCCIH《维生素和矿物质》](https://www.nccih.nih.gov/health/vitamins-and-minerals) |
| explain.ts:425 | **复合维生素** 依据不足：能否预防心脏病或癌症？现有证据不足以判断利弊。这一结论针对没有怀孕、也没有已知缺乏的成年人。 | [美国预防服务工作组，维生素和矿物质补充剂，2022 年](https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/vitamin-supplementation-to-prevent-cvd-and-cancer-preventive-medication) |
| explain.ts:426 | **复合维生素** 未见作用：九项试验合并后约五万人，服用者与未服用者的总死亡率没有明显差别。 | [美国预防服务工作组，维生素和矿物质补充剂，2022 年](https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/vitamin-supplementation-to-prevent-cvd-and-cancer-preventive-medication) |
| explain.ts:429 | **复合维生素** 多数研究发现，它对各种健康问题的影响很小，或没有影响。生活习惯较好的人也更常服用，因此这类研究不易分辨。 | [NIH NCCIH《维生素和矿物质》](https://www.nccih.nih.gov/health/vitamins-and-minerals) |
| explain.ts:430 | **复合维生素** 关于免疫和精力，没有找到针对这一瓶的可靠研究。瓶身的说法不能当作已经证实的效果。 | none: our own wording |
| explain.ts:431 | **复合维生素** 食物中还有膳食纤维等成分，复合维生素不能代替多样的饮食。 | [NIH NCCIH《维生素和矿物质》](https://www.nccih.nih.gov/health/vitamins-and-minerals) |
| explain.ts:432 | **复合维生素** 记忆力和寿命方面另有两项研究，我们还没读到全文，先不下结论。 | [Vyas 等，复合维生素与认知，2024](https://pubmed.ncbi.nlm.nih.gov/38244989/)<br>[Loftfield 等，复合维生素与死亡率，2024](https://pubmed.ncbi.nlm.nih.gov/38922615/) |
| explain.ts:566 | **BioSil 胶原** 头发和皮肤：有两项小型试验，我们还没读到全文，先不下结论。这不代表它没有用，只是现在还无法说明。 | [Barel 等，皮肤、指甲和头发的试验，2005](https://pubmed.ncbi.nlm.nih.gov/16205932/)<br>[Wickett 等，头发的试验，2007](https://pubmed.ncbi.nlm.nih.gov/17960402/) |
| explain.ts:567 | **BioSil 胶原** 骨骼：一项为期一年的试验，请骨量偏低的女性在钙和维生素 D 之外加服硅。胶原生成的一项血液指标有差别，骨密度总体没有明显变化。 | [Spector 等，硅与骨骼的随机试验，2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2442067/) |
| explain.ts:570 | **BioSil 胶原** 指甲方面，其中一项小型试验也有涉及，同样还没读到全文，先不下结论。 | [Barel 等，皮肤、指甲和头发的试验，2005](https://pubmed.ncbi.nlm.nih.gov/16205932/) |
| explain.ts:571 | **BioSil 胶原** 骨骼试验有 184 人参加，136 人完成。产品由厂商提供，厂商也参与了试验安排。它没有考察头发、皮肤或指甲。 | [Spector 等，硅与骨骼的随机试验，2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2442067/) |
| explain.ts:572 | **BioSil 胶原** 事后单独分析其中一部分人时，髋部有一处骨密度出现差别。这类分析只能作为线索，不能当作结论。 | [Spector 等，硅与骨骼的随机试验，2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2442067/) |
| explain.ts:700 | **茶氨酸** 可能有作用：健康的人服用后，可能更容易保持专注，但尚未证实。 | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html) |
| explain.ts:701 | **茶氨酸** 依据不足：用于焦虑或减压，没有可靠的科学依据。 | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html) |
| explain.ts:702 | **茶氨酸** 尚无定论：一项试验请 30 名健康的成年人每晚服用，共四周。睡眠问卷中有几个小项改善较多，总分与安慰剂相比没有明显差别。 | [Hidese 等，茶氨酸的随机试验，2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6836118/) |
| explain.ts:705 | **茶氨酸** 同一项试验中，抑郁和焦虑问卷的分数在服用后有所下降，但与安慰剂相比，差别不明显。 | [Hidese 等，茶氨酸的随机试验，2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6836118/) |
| explain.ts:706 | **茶氨酸** 该试验也做了认知测试，全体参加者中没有看到明显差别。茶氨酸与咖啡因同服是否更好，目前也不清楚。 | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html)<br>[Hidese 等，茶氨酸的随机试验，2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6836118/) |
| explain.ts:707 | **茶氨酸** 试验使用厂商的产品，部分作者任职于该厂商，参加的人也少。 | [Hidese 等，茶氨酸的随机试验，2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6836118/) |
| explain.ts:708 | **茶氨酸** 近年另有几份汇总，涉及认知、睡眠和精神疾病。我们还没读到全文，先不下结论。 | [Gerolymos 等，31 项试验的汇总，2026](https://pubmed.ncbi.nlm.nih.gov/42410082/)<br>[Bulman 等，茶氨酸与睡眠的汇总，2025](https://pubmed.ncbi.nlm.nih.gov/40056718/)<br>[Cotter 等，茶氨酸与睡眠的综述，2025](https://pubmed.ncbi.nlm.nih.gov/41176609/)<br>[Moshfeghinia 等，茶氨酸与精神疾病的综述，2024](https://pubmed.ncbi.nlm.nih.gov/39633316/) |

### B2. Longer-term use

| Where | Text | Source |
|---|---|---|
| explain.ts:181 | **鱼油** 应服用多久，未查到明确的期限。开始服用新药、准备手术、查出心脏问题，或日常吃鱼增多时，请携带瓶身重新咨询。 | none: our own wording |
| explain.ts:184 | **鱼油** 已读到的试验中，最长的持续七年多。更长时间的影响还不清楚，间歇服用也没有找到依据。 | [NIH NCCIH《Omega-3 补充剂须知》，2024 年 11 月更新](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know) |
| explain.ts:185 | **鱼油** 如需手术，请尽早告知医生正在服用的所有药物和补剂，是否停用、何时停用由医生决定。 | [NIH NCCIH《聪明地用补充剂》和补充剂停用与复查的研究笔记](https://www.nccih.nih.gov/health/using-dietary-supplements-wisely) |
| explain.ts:186 | **鱼油** 平时就诊时也可以询问：“我当初因为这个原因开始服用，现在是否还有需要？” | none: our own wording |
| explain.ts:323 | **甘氨酸镁** 上述助眠试验只持续四周，服用数年的影响还不清楚。如最初的问题已经解决，请咨询是否还要服用。开始服用新药、肾功能有变化或准备手术时，也请咨询。 | none: our own wording |
| explain.ts:326 | **甘氨酸镁** 如问题仍在且没有改善，也可以询问医生：“它对我到底有没有用？”长期睡眠不佳，请单独就诊，不要只依靠镁。 | none: our own wording |
| explain.ts:327 | **甘氨酸镁** 如豆类和绿叶菜比以前吃得多，也可以一并告知。 | none: our own wording |
| explain.ts:328 | **甘氨酸镁** 服用几周、停用几周的说法，没找到依据。 | 补充剂停用与复查的研究笔记 |
| explain.ts:471 | **复合维生素** 没有找到明确的期限。饮食明显改变、怀孕或备孕、开始服用新药，或查出某种缺乏时，请重新咨询。 | none: our own wording |
| explain.ts:474 | **复合维生素** 上述九项试验中，最大的一项随访时间约三年半。更长时间的情况，尚未逐一查证。 | [美国预防服务工作组，维生素和矿物质补充剂，2022 年](https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/vitamin-supplementation-to-prevent-cvd-and-cancer-preventive-medication) |
| explain.ts:475 | **复合维生素** 如果当初是为了补足饮食，现在吃得更全面，也可以询问是否还有需要。 | none: our own wording |
| explain.ts:476 | **复合维生素** 如需手术，请尽早告知医生正在服用的所有药物和补剂。 | [NIH NCCIH《聪明地用补充剂》](https://www.nccih.nih.gov/health/using-dietary-supplements-wisely) |
| explain.ts:609 | **BioSil 胶原** 没有找到明确的期限。现有试验持续一年，更长时间的情况不清楚。 | [Spector 等，硅与骨骼的随机试验，2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2442067/) |
| explain.ts:612 | **BioSil 胶原** 如果服用一段时间后看不出变化，可以询问药师是否还有必要。 | none: our own wording |
| explain.ts:613 | **BioSil 胶原** 开始服用新药、准备手术、怀孕或备孕时，请重新咨询。 | none: our own wording |
| explain.ts:744 | **茶氨酸** 目前不清楚。已有研究多为四至八周，更长时间的情况没有答案。 | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html) |
| explain.ts:747 | **茶氨酸** 八周是研究持续的时间，不是服用期限，也不代表之后没有问题。 | none: our own wording |
| explain.ts:748 | **茶氨酸** 开始服用降压药或助眠药、怀孕或备孕、准备手术时，请重新咨询。 | none: our own wording |
| explain.ts:749 | **茶氨酸** 如果当初的压力或睡眠问题已经改善，可以询问是否还有需要。 | none: our own wording |

### B3. The eight safety answers

| Where | Text | Source |
|---|---|---|
| safety.ts:114 | **复合维生素** 健康的人每天服用一份基础配方的复合维生素，不太可能带来健康风险。大剂量，或同时服用多种补剂，可能出现不良反应。这一瓶是否属于基础配方，背面标签尚未读到，目前不知道。 | [NIH NCCIH：维生素和矿物质](https://www.nccih.nih.gov/health/vitamins-and-minerals) |
| safety.ts:115 | **复合维生素** 复合维生素中的任何一种成分，大量服用都可能有害，其中铁和钙的影响最大。这一瓶是否含铁、各成分有多少，背面标签尚未读到，目前不知道。 | [MedlinePlus 医学百科：复合维生素过量](https://medlineplus.gov/ency/article/002596.htm) |
| safety.ts:116 | **复合维生素** 按标签服用时可能有哪些不适，没有找到具体说明。背面标签尚未读到，瓶身上的提醒目前也不知道。 | 瓶身背面标签（还没读） |
| safety.ts:117 | **复合维生素** 维生素 A、D、E、K 是脂溶性的，会储存在体内，长期大量服用可能积累并带来不良影响。这一瓶各含多少，背面标签尚未读到。 | [MedlinePlus 医学百科：维生素](https://medlineplus.gov/ency/article/002399.htm) |
| safety.ts:118 | **复合维生素** 吸烟或吸过烟的人，需要留意维生素 A 含量高的产品。含铁的补剂要放在孩子拿不到的地方。这一瓶是否含有这些成分，需要查看背面标签。 | [NIH NCCIH：维生素和矿物质](https://www.nccih.nih.gov/health/vitamins-and-minerals) |
| safety.ts:119 | **复合维生素** 各成分有多少，背面标签尚未读到，所以它与药物会不会互相影响，目前不知道。与维生素 K 有关的提醒在「带去问药师」里，与甘氨酸镁重复的镁在「成分对照」里。 | 瓶身背面标签（还没读） |
| safety.ts:120 | **复合维生素** 怀孕期间摄入过量的视黄醇形式的维生素 A，会增加出生缺陷的风险。这一瓶是否含维生素 A、含多少，背面标签尚未读到，目前不知道。备孕、怀孕或哺乳时，请携带瓶身咨询医生。月经方面，没有找到具体说明。 | [NIH NCCIH：维生素和矿物质](https://www.nccih.nih.gov/health/vitamins-and-minerals) |
| safety.ts:124 | **鱼油** Omega-3 补剂的副作用通常较轻，例如口气、烧心、恶心和腹泻，但没有写明是多大的量。心律方面另有需要留意的发现，见「长期吃」。与药物、手术有关的内容见下面几条。 | [NIH NCCIH：Omega-3 补充剂须知](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know) |
| safety.ts:125 | **鱼油** 大量服用会怎样，目前不清楚。EPA 与 DHA 合计没有公开的限量，这不代表多少都可以。对照见「成分对照」。 | [NIH NCCIH：Omega-3 补充剂须知](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know) |
| safety.ts:126 | **鱼油** 可能有口中有异味、口气、汗味变重、头痛，以及烧心、恶心、腹泻等肠胃不适。 | [NIH NCCIH：Omega-3 补充剂须知](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know) |
| safety.ts:127 | **鱼油** 几项持续数年的大型试验合并后，服用鱼油的人发生房颤（一种心律不齐）的略多：每天超过 1 克的更明显，不超过 1 克的也略多。2026 年一份更大的汇总中，明显增多的是心脏风险较高、每天服用 1.5 克以上的人，较低用量仍不确定。如有心脏或心律问题，请携带瓶身咨询医生。 | [鱼油与房颤的两份试验汇总（Gencer 2021、Abuknesha 2026）](https://pmc.ncbi.nlm.nih.gov/articles/PMC9109217/) |
| safety.ts:128 | **鱼油** 有心脏病或甘油三酯偏高的人，可以询问医生鱼油补剂是否合适。服用抗凝药需要留意的内容，在「带去问药师」里。 | [MedlinePlus 医学百科：Omega-3 脂肪](https://medlineplus.gov/ency/patientinstructions/000767.htm) |
| safety.ts:129 | **鱼油** 与抗凝药有关的提醒在「带去问药师」里，来自同名产品的标签，尚未与你这一瓶核对。与其他补剂之间，没有找到具体说明，没写到不等于没有。 | [美国 NIH 标签库 321716 号，Nordic Naturals Ultimate Omega](https://api.ods.od.nih.gov/dsld/v9/label/321716) |
| safety.ts:130 | **鱼油** 孕期和哺乳期补充 Omega-3，对孩子认知发育的好处，证据有限。孕期如何服用，没有找到说明。月经方面，没有找到具体说明。怀孕、备孕或哺乳时，请携带瓶身咨询医生。 | [NIH NCCIH：Omega-3 补充剂须知](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know) |
| safety.ts:134 | **BioSil 胶原** 硅没有被证明对人有不良影响，但也没有充分的理由在补剂中添加硅。没有公开的上限，是因为数据不足，这时更要谨慎。这说的是硅，这一瓶具体有什么成分，需要查看背面标签。 | [美国国家科学院：膳食参考摄入量上限表](https://www.nationalacademies.org/cdn/materials/9fb9faeb-1faf-41d1-b2f7-381c9b8bdbef) |
| safety.ts:135 | **BioSil 胶原** 因为数据不足，硅没有公开的上限，没有上限时更要谨慎。服用过多具体会怎样，目前不知道。 | [美国国家科学院：膳食参考摄入量上限表](https://www.nationalacademies.org/cdn/materials/9fb9faeb-1faf-41d1-b2f7-381c9b8bdbef) |
| safety.ts:136 | **BioSil 胶原** 可能的副作用，没有找到可靠的依据，背面标签也尚未读到。这里是不知道，不是没有。 | 瓶身背面标签（还没读） |
| safety.ts:137 | **BioSil 胶原** 一项骨骼试验持续了一年，更长时间的研究没有找到。长期服用会怎样，目前不知道。 | [关于硅的权威原文（没能打开）](https://nap.nationalacademies.org/catalog/10026) |
| safety.ts:138 | **BioSil 胶原** 哪些人需要特别留意，没有找到说明，瓶身上的提醒也尚未读到。可以携带瓶身询问药师。 | 瓶身背面标签（还没读） |
| safety.ts:139 | **BioSil 胶原** 这一瓶和药物的关系尚未核对，所以没有列出提醒。这不代表没有影响。 | 瓶身背面标签（还没读） |
| safety.ts:140 | **BioSil 胶原** 针对这一瓶，没有找到具体说明。许多补剂没有在怀孕或哺乳的人中研究过。怀孕、备孕或哺乳时，请携带瓶身咨询医生。 | [NIH NCCIH：明智地使用膳食补充剂](https://www.nccih.nih.gov/health/using-dietary-supplements-wisely) |
| safety.ts:144 | **甘氨酸镁** 镁摄入较多时，副作用并不常见，肾功能明显下降的人除外。身体通常会排出多余的镁。这说的是一般人，没有写明是多大的量，过量的情况见下一条。 | [MedlinePlus 医学百科：饮食中的镁](https://medlineplus.gov/ency/article/002423.htm) |
| safety.ts:145 | **甘氨酸镁** 镁过量多见于补剂或含镁的泻药服用过多。补剂中的镁，美国和欧洲各有一个公开的参考上限，计算范围不同。对照见「成分对照」。 | [MedlinePlus 医学百科：饮食中的镁](https://medlineplus.gov/ency/article/002423.htm) |
| safety.ts:146 | **甘氨酸镁** 补剂或药物中的镁过多时，可能引起腹泻、恶心和腹部绞痛，摄入量非常大时可能有严重后果。这里可能不完整。 | [NIH NCCIH：睡眠问题须知，镁一节](https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches) |
| safety.ts:147 | **甘氨酸镁** 长期服用镁补剂会怎样，没有找到专门的说明。目前不知道。 | [NIH 镁说明（没能打开）](https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/) |
| safety.ts:148 | **甘氨酸镁** 肾功能明显下降的人需要特别留意。如有这种情况，或不清楚自己的肾功能，请告诉医生。 | [MedlinePlus 医学百科：饮食中的镁](https://medlineplus.gov/ency/article/002423.htm) |
| safety.ts:149 | **甘氨酸镁** 环丙沙星与含氢氧化镁的抗酸药需要错开服用。甘氨酸镁是否同样需要错开，没有找到说明，请询问药师。具体提醒在「带去问药师」里，与复合维生素重复的镁在「成分对照」里。 | [MedlinePlus：环丙沙星](https://medlineplus.gov/druginfo/meds/a688016.html) |
| safety.ts:150 | **甘氨酸镁** 孕期和哺乳期的镁有公开的参考摄入量，那是饮食的参考值，不是这一瓶的用量。孕期服用镁补剂需要留意什么、与月经有没有关系，没有找到具体说明。怀孕、备孕或哺乳时，请携带瓶身咨询医生。 | [MedlinePlus 医学百科：饮食中的镁](https://medlineplus.gov/ency/article/002423.htm) |
| safety.ts:154 | **茶氨酸** 短期口服的研究，最多为每天 900 毫克、持续 8 周，可能有头痛、困倦等轻微不适。更长时间会怎样，还不清楚。 | [MedlinePlus：茶氨酸](https://medlineplus.gov/druginfo/natural/1053.html) |
| safety.ts:155 | **茶氨酸** 服用过多会怎样，目前不清楚。每天 900 毫克、8 周是研究用过的范围，不是给个人的用量。 | [MedlinePlus：茶氨酸](https://medlineplus.gov/druginfo/natural/1053.html) |
| safety.ts:154 | **茶氨酸** 可能有头痛、困倦等轻微不适。 | [MedlinePlus：茶氨酸](https://medlineplus.gov/druginfo/natural/1053.html) |
| safety.ts:157 | **茶氨酸** 研究最长持续 8 周，更长时间服用会怎样，还不清楚。这是“不知道”，不是“没问题”，也不是一个期限。 | [MedlinePlus：茶氨酸](https://medlineplus.gov/druginfo/natural/1053.html) |
| safety.ts:158 | **茶氨酸** 怀孕和哺乳期的可靠的研究不足，应避免使用。儿童只有短期研究。服用降压药或镇静药需要留意的内容，在「带去问药师」里。 | [MedlinePlus：茶氨酸](https://medlineplus.gov/druginfo/natural/1053.html) |
| safety.ts:159 | **茶氨酸** 与降压药、镇静药有关的两条在「带去问药师」里。与其他可能降血压的补剂一起服用，血压可能降得更多。它与食物没有已知的相互影响。 | [MedlinePlus：茶氨酸](https://medlineplus.gov/druginfo/natural/1053.html) |
| safety.ts:160 | **茶氨酸** 怀孕和哺乳期使用茶氨酸的可靠的研究不足，应避免使用。与月经的关系，没有找到说明。怀孕、备孕或哺乳时，请先咨询医生。 | [MedlinePlus：茶氨酸](https://medlineplus.gov/druginfo/natural/1053.html) |

### C. Kind guides

| Where | Text | Source |
|---|---|---|
| kind-guide.ts:36 | **鱼油** 鱼油提供 EPA 和 DHA，这两种 Omega-3 脂肪酸主要来自鱼类。（含 EPA 和 DHA，身体合成得很少） | [NIH NCCIH《Omega-3 补充剂须知》](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know) |
| kind-guide.ts:38 | **鱼油**，它是什么、在身体里做什么：EPA 和 DHA 是细胞膜的组成成分，在大脑和眼睛中尤其多。身体自己合成得很少，主要依靠饮食。 | [美国俄勒冈州立大学 Linus Pauling 研究所《必需脂肪酸》](https://lpi.oregonstate.edu/mic/other-nutrients/essential-fatty-acids) |
| kind-guide.ts:39 | **鱼油**，常见的服用原因：常见的原因是血脂、心脏，也有人为了大脑、眼睛或关节。 | [NIH NCCIH《Omega-3 补充剂须知》](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know) |
| kind-guide.ts:40 | **鱼油**，有依据的作用（以及没有的）：可以降低甘油三酯。对冠心病可能有小幅帮助，预防中风未见明显作用。对抑郁和干眼，研究结果不一致。 | [NIH NCCIH《Omega-3 补充剂须知》](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know) |
| kind-guide.ts:41 | **鱼油**，怎么判断有没有用：通常没有明显感觉。甘油三酯的变化需要验血才能看到，由医生判断。 | [NIH NCCIH《Omega-3 补充剂须知》](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know) |
| kind-guide.ts:42 | **鱼油**，需要留意：可能有口气、烧心、恶心或腹泻。几项大型试验中，服用者发生房颤（一种心律不齐）的略多。如有心脏或心律问题，请先咨询医生。 | [NIH NCCIH《Omega-3 补充剂须知》](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know)<br>[Gencer 等，鱼油与房颤的试验汇总，2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC9109217/) |
| kind-guide.ts:43 | **鱼油**，服用多久、什么时候重新问：没有公认的期限。准备手术、开始服用新药，或再次查血脂时，请重新咨询。 | [NIH NCCIH《Omega-3 补充剂须知》](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know)<br>[NIH NCCIH《聪明地用补充剂》](https://www.nccih.nih.gov/health/using-dietary-supplements-wisely) |
| kind-guide.ts:57 | **复合维生素** 把多种维生素和矿物质放进一片，放哪些、放多少由厂家决定。（多种维生素合在一起，配方各不相同） | [NIH NCCIH《维生素和矿物质》](https://www.nccih.nih.gov/health/vitamins-and-minerals) |
| kind-guide.ts:59 | **复合维生素**，它是什么、在身体里做什么：维生素和矿物质参与生长和日常运转，需要量很小，但身体离不开它们。复合维生素没有统一配方。 | [NIH NCCIH《维生素和矿物质》](https://www.nccih.nih.gov/health/vitamins-and-minerals)<br>[MedlinePlus《维生素》](https://medlineplus.gov/ency/article/002399.htm) |
| kind-guide.ts:60 | **复合维生素**，常见的服用原因：多数人想补足饮食，也有人为了免疫或精力。 | [NIH NCCIH《维生素和矿物质》](https://www.nccih.nih.gov/health/vitamins-and-minerals) |
| kind-guide.ts:61 | **复合维生素**，有依据的作用（以及没有的）：饮食中摄入不足的人，可以考虑用它补足。能否预防心脏病或癌症，现有证据不足以判断利弊。多数研究中，它对各种健康问题的影响很小，或没有影响。 | [NIH NCCIH《维生素和矿物质》](https://www.nccih.nih.gov/health/vitamins-and-minerals)<br>[美国预防服务工作组，维生素和矿物质补充剂，2022 年](https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/vitamin-supplementation-to-prevent-cvd-and-cancer-preventive-medication) |
| kind-guide.ts:62 | **复合维生素**，怎么判断有没有用：没有感觉很常见，也说明不了是否有用。是否缺乏某种营养素，可以请医生判断是否需要检查。 | none: our own wording |
| kind-guide.ts:63 | **复合维生素**，需要留意：怀孕时，过量的维生素 A（视黄醇形式）会增加出生缺陷的风险。吸烟或曾经吸烟的人，不宜大剂量服用维生素 A。含铁的产品请放在孩子拿不到的地方。 | [NIH NCCIH《维生素和矿物质》](https://www.nccih.nih.gov/health/vitamins-and-minerals) |
| kind-guide.ts:64 | **复合维生素**，服用多久、什么时候重新问：没有找到明确的期限。饮食明显改变、怀孕或备孕、开始服用新药时，请重新咨询。 | none: our own wording |
| kind-guide.ts:79 | **维生素D** 维生素 D 帮助身体吸收钙。皮肤晒到阳光时，也会自己合成一些。（帮助身体吸收钙，关系到骨骼） | [MedlinePlus《维生素 D》](https://medlineplus.gov/ency/article/002405.htm) |
| kind-guide.ts:81 | **维生素D**，它是什么、在身体里做什么：它帮助身体吸收钙，使骨骼保持健康。严重缺乏时，骨骼会变软、变脆。 | [MedlinePlus《维生素 D》](https://medlineplus.gov/ency/article/002405.htm) |
| kind-guide.ts:82 | **维生素D**，常见的服用原因：常见的原因是骨骼、日照少，或检查发现偏低。 | [MedlinePlus《维生素 D》](https://medlineplus.gov/ency/article/002405.htm) |
| kind-guide.ts:83 | **维生素D**，有依据的作用（以及没有的）：缺乏时，补充有依据。为了预防骨折，一般居家的绝经后女性服用低剂量维生素 D 加钙，没有看到好处。其他人群和更高剂量，证据不足。 | [MedlinePlus《维生素 D》](https://medlineplus.gov/ency/article/002405.htm)<br>[美国预防服务工作组，维生素 D、钙与骨折，2018 年](https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/vitamin-d-calcium-or-combined-supplementation-for-the-primary-prevention-of-fractures-in-adults-preventive-medication) |
| kind-guide.ts:84 | **维生素D**，怎么判断有没有用：通常没有感觉。血液中 25-羟维生素 D 的检查可以看出水平，是否需要查，请医生判断。 | [MedlinePlus《维生素 D》](https://medlineplus.gov/ency/article/002405.htm) |
| kind-guide.ts:85 | **维生素D**，需要留意：长期过量会使血钙升高，可能引起恶心、意识混乱、肾结石或肾脏损伤。如有肾脏问题，请先咨询医生。复合维生素和钙片里也常有它，请合并查看。 | [MedlinePlus《维生素 D》](https://medlineplus.gov/ency/article/002405.htm) |
| kind-guide.ts:86 | **维生素D**，服用多久、什么时候重新问：如因缺乏而服用，请由医生安排复查。开始服用新药时，也请重新咨询。 | none: our own wording |
| kind-guide.ts:97 | **钙** 钙是骨骼和牙齿的主要成分，也参与肌肉、神经和凝血。（骨骼和牙齿的主要成分之一） | [MedlinePlus《饮食中的钙》](https://medlineplus.gov/ency/article/002412.htm) |
| kind-guide.ts:99 | **钙**，它是什么、在身体里做什么：它构成骨骼和牙齿，也参与肌肉收缩、神经传递和血液凝固。 | [MedlinePlus《饮食中的钙》](https://medlineplus.gov/ency/article/002412.htm) |
| kind-guide.ts:100 | **钙**，常见的服用原因：多数人为了骨骼，或觉得饮食中的钙不够。 | [MedlinePlus《饮食中的钙》](https://medlineplus.gov/ency/article/002412.htm) |
| kind-guide.ts:101 | **钙**，有依据的作用（以及没有的）：饮食不足时，可以用它补足，优先从食物获得。为了预防骨折，一般居家的绝经后女性服用低剂量钙加维生素 D，没有看到好处。其他人群和更高剂量，证据不足。 | [MedlinePlus《饮食中的钙》](https://medlineplus.gov/ency/article/002412.htm)<br>[美国预防服务工作组，维生素 D、钙与骨折，2018 年](https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/vitamin-d-calcium-or-combined-supplementation-for-the-primary-prevention-of-fractures-in-adults-preventive-medication) |
| kind-guide.ts:102 | **钙**，怎么判断有没有用：通常没有感觉。骨密度检查可以反映骨骼状况，是否需要做，请医生判断。 | none: our own wording |
| kind-guide.ts:103 | **钙**，需要留意：可能有便秘、打嗝或胃部不适。长期摄入过多，可能增加一部分人患肾结石的风险。如有肾脏病、肾结石或胃病，请先咨询医生。 | [MedlinePlus《饮食中的钙》](https://medlineplus.gov/ency/article/002412.htm)<br>[MedlinePlus《碳酸钙》](https://medlineplus.gov/druginfo/meds/a601032.html) |
| kind-guide.ts:104 | **钙**，服用多久、什么时候重新问：没有找到明确的期限。饮食改变、查出肾结石，或开始服用新药时，请重新咨询。 | none: our own wording |
| kind-guide.ts:119 | **镁** 镁是一种矿物质，参与身体中三百多种化学反应。（参与肌肉、神经等三百多种反应） | [MedlinePlus《饮食中的镁》](https://medlineplus.gov/ency/article/002423.htm) |
| kind-guide.ts:121 | **镁**，它是什么、在身体里做什么：肌肉和神经的正常工作、平稳的心跳和骨骼健康都需要它。 | [MedlinePlus《饮食中的镁》](https://medlineplus.gov/ency/article/002423.htm) |
| kind-guide.ts:122 | **镁**，常见的服用原因：常见的原因是助眠、放松和抽筋。 | [NIH NCCIH《睡眠问题须知》，镁一节](https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches)<br>[Cochrane，镁与抽筋的汇总，2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC8094171/) |
| kind-guide.ts:123 | **镁**，有依据的作用（以及没有的）：缺镁时，补充有依据，但真正缺乏很少见。助眠的研究很少，质量不高，结论不一致。对年长者的夜间抽筋，不太可能有明显帮助。 | [MedlinePlus《饮食中的镁》](https://medlineplus.gov/ency/article/002423.htm)<br>[NIH NCCIH《睡眠问题须知》，镁一节](https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches)<br>[Cochrane，镁与抽筋的汇总，2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC8094171/) |
| kind-guide.ts:124 | **镁**，怎么判断有没有用：睡眠和抽筋每天都有变化，可以记录次数再作比较，单凭感觉难以确定。 | none: our own wording |
| kind-guide.ts:125 | **镁**，需要留意：补剂中的镁过多，可能引起腹泻、恶心和腹部绞痛。肾功能明显下降的人，镁不易排出，请先咨询医生。 | [MedlinePlus《饮食中的镁》](https://medlineplus.gov/ency/article/002423.htm)<br>[NIH NCCIH《睡眠问题须知》，镁一节](https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches) |
| kind-guide.ts:126 | **镁**，服用多久、什么时候重新问：没有找到明确的期限。肾功能有变化、肠胃持续不适，或开始服用新药时，请重新咨询。 | none: our own wording |
| kind-guide.ts:142 | **益生菌** 益生菌是活的微生物。不同菌株的作用不同，不能互相代替。（活的微生物，不同菌株作用不同） | [NIH NCCIH《益生菌须知》](https://www.nccih.nih.gov/health/probiotics-usefulness-and-safety) |
| kind-guide.ts:144 | **益生菌**，它是什么、在身体里做什么：它们可能帮助肠道菌群保持或恢复平衡，也可能影响免疫反应。 | [NIH NCCIH《益生菌须知》](https://www.nccih.nih.gov/health/probiotics-usefulness-and-safety) |
| kind-guide.ts:145 | **益生菌**，常见的服用原因：常见的原因是腹泻、便秘和肠道不适。 | [NIH NCCIH《益生菌须知》](https://www.nccih.nih.gov/health/probiotics-usefulness-and-safety) |
| kind-guide.ts:146 | **益生菌**，有依据的作用（以及没有的）：对服用抗生素引起的腹泻，可能有帮助。对便秘的帮助很小。哪种菌株、服用多久最合适，目前并不清楚。 | [NIH NCCIH《益生菌须知》](https://www.nccih.nih.gov/health/probiotics-usefulness-and-safety)<br>[MedlinePlus《嗜酸乳杆菌》](https://medlineplus.gov/druginfo/natural/790.html) |
| kind-guide.ts:147 | **益生菌**，怎么判断有没有用：可以记录排便次数和性状，再与服用前比较。持续腹泻、便血或体重下降，请直接就诊。 | none: our own wording |
| kind-guide.ts:148 | **益生菌**，需要留意：副作用的详细研究还不够。重病、免疫力低下的人和早产儿，发生严重感染的风险更高，请先咨询医生。 | [NIH NCCIH《益生菌须知》](https://www.nccih.nih.gov/health/probiotics-usefulness-and-safety) |
| kind-guide.ts:149 | **益生菌**，服用多久、什么时候重新问：没有公认的期限。抗生素疗程结束、症状已经缓解，或身体状况改变时，请重新咨询。 | none: our own wording |
| kind-guide.ts:162 | **辅酶Q10** 辅酶 Q10 是身体中本来就有的物质，心脏、肝、肾和胰腺中较多。（身体自己也会产生，心脏中较多） | [NIH NCCIH《辅酶 Q10》](https://www.nccih.nih.gov/health/coenzyme-q10) |
| kind-guide.ts:164 | **辅酶Q10**，它是什么、在身体里做什么：它在身体中有重要的作用，部分疾病患者体内的含量较低。含量低不等于补充后就有好处。 | [NIH NCCIH《辅酶 Q10》](https://www.nccih.nih.gov/health/coenzyme-q10) |
| kind-guide.ts:165 | **辅酶Q10**，常见的服用原因：常见的原因是心脏、血压，或服用降脂药后肌肉酸痛。 | [NIH NCCIH《辅酶 Q10》](https://www.nccih.nih.gov/health/coenzyme-q10) |
| kind-guide.ts:166 | **辅酶Q10**，有依据的作用（以及没有的）：对预防心脏病和心力衰竭，研究尚无定论。对他汀类药物引起的肌肉酸痛，现有证据不支持它有效。对血压大概没有明显作用。 | [NIH NCCIH《辅酶 Q10》](https://www.nccih.nih.gov/health/coenzyme-q10) |
| kind-guide.ts:167 | **辅酶Q10**，怎么判断有没有用：没有找到可以自行判断的方法。胸闷、气短或肌肉持续疼痛，请直接就诊，不要只依靠补剂。 | none: our own wording |
| kind-guide.ts:168 | **辅酶Q10**，需要留意：可能有失眠或肠胃不适，通常较轻。正在接受癌症治疗的人，请先咨询医生。 | [NIH NCCIH《辅酶 Q10》](https://www.nccih.nih.gov/health/coenzyme-q10) |
| kind-guide.ts:169 | **辅酶Q10**，服用多久、什么时候重新问：没有找到明确的期限。开始服用新药或准备手术时，请重新咨询。 | none: our own wording |
| kind-guide.ts:182 | **维生素C** 维生素 C 参与合成胶原和伤口愈合，身体不能自己制造。（参与合成胶原，也帮助吸收铁） | [MedlinePlus《维生素 C》](https://medlineplus.gov/ency/article/002404.htm) |
| kind-guide.ts:184 | **维生素C**，它是什么、在身体里做什么：它参与合成胶原、伤口愈合和骨骼维护，也帮助身体吸收铁。 | [MedlinePlus《维生素 C》](https://medlineplus.gov/ency/article/002404.htm) |
| kind-guide.ts:185 | **维生素C**，常见的服用原因：多数人为了预防感冒、皮肤，或补足饮食。 | [MedlinePlus《维生素 C》](https://medlineplus.gov/ency/article/002404.htm) |
| kind-guide.ts:186 | **维生素C**，有依据的作用（以及没有的）：不能减少一般人感冒的次数。平时规律服用的人，感冒可能略短一些。感冒后才开始服用，没有看到帮助。 | [MedlinePlus《维生素 C》](https://medlineplus.gov/ency/article/002404.htm) |
| kind-guide.ts:187 | **维生素C**，怎么判断有没有用：感冒长短每次不同，单凭一两次难以判断。 | none: our own wording |
| kind-guide.ts:188 | **维生素C**，需要留意：摄入过多可能引起胃部不适和腹泻，少数情况下可能形成肾结石。怀孕时不建议大剂量服用。它还可能干扰部分化验结果，验血前请告诉医生。 | [MedlinePlus《维生素 C》](https://medlineplus.gov/ency/article/002404.htm)<br>[美国俄勒冈州立大学 Linus Pauling 研究所《维生素 C》](https://lpi.oregonstate.edu/mic/vitamins/vitamin-C) |
| kind-guide.ts:189 | **维生素C**，服用多久、什么时候重新问：饮食中的蔬菜和水果充足后，可以询问是否还需要。怀孕、准备化验或开始服用新药时，也请咨询。 | none: our own wording |
| kind-guide.ts:202 | **铁** 铁是血红蛋白的组成部分，红细胞靠它运送氧气。（制造血红蛋白，帮助运送氧气） | [MedlinePlus《饮食中的铁》](https://medlineplus.gov/ency/article/002422.htm) |
| kind-guide.ts:204 | **铁**，它是什么、在身体里做什么：身体用铁制造血红蛋白，把氧气带到全身。 | [MedlinePlus《饮食中的铁》](https://medlineplus.gov/ency/article/002422.htm) |
| kind-guide.ts:205 | **铁**，常见的服用原因：常见的原因是缺铁、贫血、月经量多或怀孕。 | [MedlinePlus《饮食中的铁》](https://medlineplus.gov/ency/article/002422.htm) |
| kind-guide.ts:206 | **铁**，有依据的作用（以及没有的）：确认缺铁时，补铁有依据。没有查出缺铁时，疲倦不一定与铁有关，请先请医生判断。 | [MedlinePlus《饮食中的铁》](https://medlineplus.gov/ency/article/002422.htm) |
| kind-guide.ts:207 | **铁**，怎么判断有没有用：验血可以看出是否缺铁，也能看出补充后的变化，由医生安排。 | none: our own wording |
| kind-guide.ts:208 | **铁**，需要留意：可能有便秘、恶心、胃痛，或牙齿染色。血色病患者不应服用铁补剂。含铁的产品可能使幼儿严重中毒，请放在孩子拿不到的地方。 | [MedlinePlus《饮食中的铁》](https://medlineplus.gov/ency/article/002422.htm)<br>[MedlinePlus《铁补充剂》](https://medlineplus.gov/druginfo/meds/a682778.html) |
| kind-guide.ts:209 | **铁**，服用多久、什么时候重新问：铁会在体内积累，不宜在没有复查的情况下一直服用。何时复查、何时停用，请医生决定。 | [MedlinePlus《饮食中的铁》](https://medlineplus.gov/ency/article/002422.htm) |
| kind-guide.ts:220 | **叶酸** 叶酸是一种 B 族维生素，参与生成红细胞和 DNA。（帮助生成红细胞和 DNA） | [MedlinePlus《饮食中的叶酸》](https://medlineplus.gov/ency/article/002408.htm) |
| kind-guide.ts:222 | **叶酸**，它是什么、在身体里做什么：它帮助组织生长、生成红细胞和 DNA。身体储存得不多，需要经常从饮食中获得。 | [MedlinePlus《饮食中的叶酸》](https://medlineplus.gov/ency/article/002408.htm) |
| kind-guide.ts:223 | **叶酸**，常见的服用原因：最常见的原因是备孕和怀孕，也有人因贫血服用。 | [MedlinePlus《饮食中的叶酸》](https://medlineplus.gov/ency/article/002408.htm) |
| kind-guide.ts:224 | **叶酸**，有依据的作用（以及没有的）：怀孕前和怀孕早期补充，可以降低胎儿神经管缺陷的风险，这一点依据充分。其他用途的依据，尚未逐一查证。 | [MedlinePlus《饮食中的叶酸》](https://medlineplus.gov/ency/article/002408.htm)<br>[美国预防服务工作组，叶酸与神经管缺陷，2023 年](https://uspstf.ahrq.gov/uspstf/recommendation/folic-acid-for-the-prevention-of-neural-tube-defects-preventive-medication) |
| kind-guide.ts:225 | **叶酸**，怎么判断有没有用：它的预防作用感觉不到。是否缺乏，可以请医生通过验血判断。 | none: our own wording |
| kind-guide.ts:226 | **叶酸**，需要留意：大量服用可能掩盖维生素 B12 缺乏，使神经损伤不易被发现。如有贫血或手脚麻木，请先请医生检查。 | [MedlinePlus《饮食中的叶酸》](https://medlineplus.gov/ency/article/002408.htm) |
| kind-guide.ts:227 | **叶酸**，服用多久、什么时候重新问：备孕、怀孕和产后的安排不同，每个阶段都请咨询医生。 | none: our own wording |
| kind-guide.ts:238 | **维生素B12** 维生素 B12 帮助生成红细胞，也维护神经系统。它主要来自动物性食物。（帮助生成红细胞，维护神经） | [MedlinePlus《维生素 B12》](https://medlineplus.gov/ency/article/002403.htm) |
| kind-guide.ts:240 | **维生素B12**，它是什么、在身体里做什么：它帮助生成红细胞，维护神经系统。肝脏可以储存够用几年的量。 | [MedlinePlus《维生素 B12》](https://medlineplus.gov/ency/article/002403.htm) |
| kind-guide.ts:241 | **维生素B12**，常见的服用原因：常见的原因是素食、年长、做过胃肠手术，或检查发现偏低。 | [MedlinePlus《维生素 B12》](https://medlineplus.gov/ency/article/002403.htm) |
| kind-guide.ts:242 | **维生素B12**，有依据的作用（以及没有的）：缺乏时，补充有依据。没有缺乏的人服用后能否更有精力，没有找到依据。 | [MedlinePlus《维生素 B12》](https://medlineplus.gov/ency/article/002403.htm) |
| kind-guide.ts:243 | **维生素B12**，怎么判断有没有用：验血可以看出是否缺乏，由医生判断。贫血、手脚麻木或走路不稳，请直接就诊。 | [MedlinePlus《维生素 B12》](https://medlineplus.gov/ency/article/002403.htm) |
| kind-guide.ts:244 | **维生素B12**，需要留意：缺乏的原因可能是吸收不了，这时口服是否足够，需要医生判断。 | [MedlinePlus《维生素 B12》](https://medlineplus.gov/ency/article/002403.htm) |
| kind-guide.ts:245 | **维生素B12**，服用多久、什么时候重新问：如果是长期素食或吸收问题，可能需要长期安排，请医生决定并安排复查。 | none: our own wording |
| kind-guide.ts:255 | **叶黄素** 叶黄素是一种植物色素，也存在于眼底的黄斑中。（眼底黄斑中的一种色素） | [MedlinePlus《叶黄素》](https://medlineplus.gov/druginfo/natural/754.html) |
| kind-guide.ts:257 | **叶黄素**，它是什么、在身体里做什么：它集中在眼底的黄斑，可能帮助过滤部分光线。深绿色蔬菜和蛋黄中含有它。 | [MedlinePlus《叶黄素》](https://medlineplus.gov/druginfo/natural/754.html) |
| kind-guide.ts:258 | **叶黄素**，常见的服用原因：多数人为了保护视力，或缓解用眼疲劳。 | [MedlinePlus《叶黄素》](https://medlineplus.gov/druginfo/natural/754.html) |
| kind-guide.ts:259 | **叶黄素**，有依据的作用（以及没有的）：对老年性黄斑变性，可能改善部分症状，但不能阻止它发展。在大型试验中，加入叶黄素总体上没有额外的好处。对白内障是否有用，目前不清楚。 | [MedlinePlus《叶黄素》](https://medlineplus.gov/druginfo/natural/754.html)<br>[美国国家眼科研究所，AREDS2 试验](https://www.nei.nih.gov/research-and-training/research-news/nih-study-provides-clarity-supplements-protection-against-blinding-eye-disease) |
| kind-guide.ts:260 | **叶黄素**，怎么判断有没有用：视力变化需要眼科检查，单凭感觉难以判断。视力下降、视物变形，请尽快就诊。 | none: our own wording |
| kind-guide.ts:261 | **叶黄素**，需要留意：与药物的关系，目前还不清楚，不代表没有影响。怀孕或哺乳时，请先咨询医生。 | [MedlinePlus《叶黄素》](https://medlineplus.gov/druginfo/natural/754.html) |
| kind-guide.ts:262 | **叶黄素**，服用多久、什么时候重新问：没有找到明确的期限。如有眼病，请在眼科复查时询问是否还需要。 | none: our own wording |
| kind-guide.ts:272 | **氨糖** 氨糖（氨基葡萄糖）是软骨中本来就有的成分，常与软骨素一起出售。（软骨中的成分，对关节的作用不确定） | [NIH NCCIH《氨糖和软骨素与骨关节炎》](https://www.nccih.nih.gov/health/glucosamine-and-chondroitin-for-osteoarthritis-what-you-need-to-know) |
| kind-guide.ts:274 | **氨糖**，它是什么、在身体里做什么：它是关节软骨的组成成分之一。服用后能否到达关节并起作用，还不确定。 | [NIH NCCIH《氨糖和软骨素与骨关节炎》](https://www.nccih.nih.gov/health/glucosamine-and-chondroitin-for-osteoarthritis-what-you-need-to-know)<br>[MedlinePlus《硫酸氨糖》](https://medlineplus.gov/druginfo/natural/807.html) |
| kind-guide.ts:275 | **氨糖**，常见的服用原因：多数人为了膝关节疼痛或骨关节炎。 | [NIH NCCIH《氨糖和软骨素与骨关节炎》](https://www.nccih.nih.gov/health/glucosamine-and-chondroitin-for-osteoarthritis-what-you-need-to-know) |
| kind-guide.ts:276 | **氨糖**，有依据的作用（以及没有的）：对膝骨关节炎的疼痛，研究结果不一致，专业机构的结论也互相矛盾。有的评估认为硫酸氨糖可能有效，有的认为仍不确定。 | [NIH NCCIH《氨糖和软骨素与骨关节炎》](https://www.nccih.nih.gov/health/glucosamine-and-chondroitin-for-osteoarthritis-what-you-need-to-know)<br>[MedlinePlus《硫酸氨糖》](https://medlineplus.gov/druginfo/natural/807.html) |
| kind-guide.ts:277 | **氨糖**，怎么判断有没有用：可以记录疼痛程度和行走距离，再与服用前比较。关节红肿、发热或突然加重，请直接就诊。 | none: our own wording |
| kind-guide.ts:278 | **氨糖**，需要留意：部分产品来自虾蟹的壳，对贝类过敏的人请先咨询医生。它可能加重哮喘，也可能升高眼压，青光眼患者请先咨询。怀孕或哺乳期应避免使用。 | [MedlinePlus《硫酸氨糖》](https://medlineplus.gov/druginfo/natural/807.html) |
| kind-guide.ts:279 | **氨糖**，服用多久、什么时候重新问：没有找到明确的期限。如果一段时间后疼痛没有变化，可以询问医生是否还有必要。 | none: our own wording |
| kind-guide.ts:292 | **褪黑素** 褪黑素是大脑在黑暗中分泌的激素，帮助调节睡眠的时间。（调节睡眠节律的激素） | [NIH NCCIH《褪黑素须知》](https://www.nccih.nih.gov/health/melatonin-what-you-need-to-know) |
| kind-guide.ts:294 | **褪黑素**，它是什么、在身体里做什么：它告诉身体现在是夜晚，与睡眠节律有关。它是激素，不是营养素。 | [NIH NCCIH《褪黑素须知》](https://www.nccih.nih.gov/health/melatonin-what-you-need-to-know) |
| kind-guide.ts:295 | **褪黑素**，常见的服用原因：多数人为了倒时差、入睡困难或睡得太晚。 | [NIH NCCIH《褪黑素须知》](https://www.nccih.nih.gov/health/melatonin-what-you-need-to-know) |
| kind-guide.ts:296 | **褪黑素**，有依据的作用（以及没有的）：对时差和睡眠时间后移，可能有帮助。对长期失眠，证据不足。 | [NIH NCCIH《褪黑素须知》](https://www.nccih.nih.gov/health/melatonin-what-you-need-to-know)<br>[MedlinePlus《褪黑素》](https://medlineplus.gov/druginfo/natural/940.html) |
| kind-guide.ts:297 | **褪黑素**，怎么判断有没有用：可以记录上床和入睡的时间，再作比较。失眠持续数周，请就诊查找原因。 | none: our own wording |
| kind-guide.ts:298 | **褪黑素**，需要留意：可能有头痛、头晕、恶心或困倦，服用后几小时内不要开车。年长者的困倦可能持续到白天。癫痫患者需要在医生指导下使用，痴呆患者不建议使用。产品的实际含量常与标签不符。 | [NIH NCCIH《褪黑素须知》](https://www.nccih.nih.gov/health/melatonin-what-you-need-to-know)<br>[MedlinePlus《褪黑素》](https://medlineplus.gov/druginfo/natural/940.html) |
| kind-guide.ts:299 | **褪黑素**，服用多久、什么时候重新问：短期使用的研究较多，长期是否有影响还不清楚。如需连续服用，请先咨询医生。怀孕、备孕或哺乳时，也请先问。 | [NIH NCCIH《褪黑素须知》](https://www.nccih.nih.gov/health/melatonin-what-you-need-to-know) |
| kind-guide.ts:314 | **茶氨酸** 茶氨酸是茶叶和部分蘑菇中含有的一种氨基酸。（茶叶中的氨基酸，可能影响大脑信号） | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html) |
| kind-guide.ts:316 | **茶氨酸**，它是什么、在身体里做什么：它与谷氨酸相似，谷氨酸参与大脑的信号传递。它可能因此影响一些信号。 | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html) |
| kind-guide.ts:317 | **茶氨酸**，常见的服用原因：常见的原因是放松、助眠和专注。 | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html) |
| kind-guide.ts:318 | **茶氨酸**，有依据的作用（以及没有的）：健康的人服用后，可能更容易保持专注，但尚未证实。用于减压或缓解焦虑，没有可靠的科学依据。对睡眠，只有小型试验，尚无定论。 | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html)<br>[Hidese 等，茶氨酸的随机试验，2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6836118/) |
| kind-guide.ts:319 | **茶氨酸**，怎么判断有没有用：放松程度每天都有变化，单凭感觉难以区分。可以记录入睡时间和夜间醒来的次数。 | none: our own wording |
| kind-guide.ts:320 | **茶氨酸**，需要留意：可能有头痛或困倦。它可能降低血压。怀孕和哺乳期可靠的研究不足，应避免使用。 | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html) |
| kind-guide.ts:321 | **茶氨酸**，服用多久、什么时候重新问：已有研究多为几周，更长时间的情况不清楚。长期焦虑或失眠，请单独就诊。 | [MedlinePlus《茶氨酸》](https://medlineplus.gov/druginfo/natural/1053.html) |
