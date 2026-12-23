# 04 · Science review of 03 (fish oil, magnesium glycinate)

Independent accuracy review, 2026-12-23. Scope: the rewritten Today lines, sheets, articles, figures (numbers read from the JS and SVG text of `docs/design/editorial-preview.html`) and the claim tables in `03-fish-oil-and-magnesium.md`. Style not reviewed. Nothing else was edited. Not a pharmacist's review.

## Verdict counts (39 claims)

SUPPORTED 24 · NEEDS QUALIFIER 9 · OVERSTATED 3 · WRONG 1 (a working note, not printed) · CANNOT VERIFY 2

Overall: the arithmetic and chemistry are right. The problems are attribution (a database record presented as "瓶身"), three generalisations, and the atrial-fibrillation paragraph, which places this bottle's 1100 mg next to "超过 1 克" trials that used 1.8–4 g.

## Sources opened today

| # | Source | Status |
|---|---|---|
| S1 | DSLD 321716, https://api.ods.od.nih.gov/dsld/v9/label/321716 | FULL TEXT READ |
| S2 | DSLD 239474, 206583, 210614, 211710, 212324, 239401, 239467, 239916, 240777, 294083, 318762, 218289, 315678, 295321 (same API) | FULL TEXT READ |
| S3 | PubChem CID 84645, 14792, 6099959, 750, 5462224 (PUG REST properties) | FULL TEXT READ (records) |
| S4 | Gencer 2021, Circulation, PMID 34612056, author manuscript PMC9109217 | FULL TEXT READ (03 says abstract only; the full text is open) |
| S5 | Albert 2021 (VITAL Rhythm), JAMA, https://pubmed.ncbi.nlm.nih.gov/33724323/ | ABSTRACT ONLY (PMC7967086 is open, not read) |
| S6 | Schuster 2025, Nat Sci Sleep, PMC12412596 | FULL TEXT READ |
| S7 | Schuchardt & Hahn 2017, PMC5652077 | FULL TEXT READ (searched in full, key sections read) |
| S8 | NCCIH omega-3 page, updated Nov 2024, https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know | FULL TEXT READ |
| S9 | MedlinePlus: Magnesium in diet (002423); drug pages a601074, a619019, a688016, a601011 | FULL TEXT READ |
| S10 | EFSA UL overview, version 11 (Aug 2025), https://www.efsa.europa.eu/sites/default/files/2024-05/ul-summary-report.pdf | FULL TEXT READ |
| S11 | Bottle-front photos in the repo: `public/assets/products/omega.png`, `magnesium.png` | READ |
| S12 | National Academies DRI upper-level table (nap.nationalacademies.org 403; NCBI Bookshelf bot check) | INACCESSIBLE, nothing bypassed |
| S13 | NIH ODS fact sheets (omega-3, magnesium) 403; nordic.com magnesium page 403 | INACCESSIBLE |

## Claims

"Where": T = Today line, S = sheet, A = article, F = figure, N = working notes in 03.

| # | Claim | Where | Verdict | Evidence | Fix |
|---|---|---|---|---|---|
| F1 | 鱼油不全是 Omega-3；找 EPA、DHA 两行 | T | SUPPORTED | S1, S2, S8 | none |
| F2 | 一粒装着 1000 毫克的油；别的脂肪 360 | S A F | NEEDS QUALIFIER | S1 lists no fish-oil amount. It has "1000 mg Soft Gels" and Total Fat 2 g per 2 (rounded). The fill also holds lemon flavour, tocopherol, rosemary. | R2 |
| F3 | 每两粒 Omega-3 1280、EPA 650、DHA 450、其他 180；每粒 640/325/225/90；550；1100；四粒 2200 | S A F | SUPPORTED | S1; division checked; figure doubles correctly | none |
| F4 | 「瓶身自己写着」「瓶身写：一天两粒，随餐」 | S A | NEEDS QUALIFIER | The words come from S1, not the bottle. S11 shows "IN FISH GELATIN SOFT GELS" and "for heart, brain and immune health"; S1 lists plain gelatin and other front text, so it may be another version of the label. | R1 |
| F5 | 抗凝药（比如华法林） | S A | NEEDS QUALIFIER | S1 says only "use blood thinners". Warfarin is the writer's example; aspirin-type medicines are left out. | R3 |
| F6 | 对碘过敏、准备做手术，先问医生 | S A | SUPPORTED (record) | S1 warning, verbatim | attribution as R1 |
| F7 | 常见的「1000 毫克鱼油」一粒只有 300 | S F | NEEDS QUALIFIER | 11 of 11 is true (S2), but they are the first hits of a name search, store brands, entered 2019–2024, one off the market. | R4 |
| F8 | 超市里最常见的那种鱼油 | A | OVERSTATED | Nothing read measures what is most common. | R4 |
| F9 | 11 瓶都是 300；两瓶列 EPA 加 DHA 250、260；两瓶写浓缩 | A F | SUPPORTED | S2: 294083 gives 500 per 2; 210614 gives 260; 206583 and 239916 say "concentrate" | none |
| F10 | 「four of them state 600 per 2 softgels」 | N | WRONG | Three do: 211710, 240777, 294083. | "three" |
| F11 | 这一瓶浓缩过，所以多 | S A | SUPPORTED (record) | S1: "concentrated levels of omega-3s"; 64% against 30% | none |
| F12 | 一粒鱼油从头到尾都是脂肪 | A | NEEDS QUALIFIER | S1: the shell is gelatin, glycerin and water. | R2 |
| F13 | 研究最多的是 EPA 和 DHA | S A | SUPPORTED | S8, first paragraph | none |
| F14 | 毛重/净重；浓不等于更好 | S A | SUPPORTED | The text states where the analogy stops; no benefit is implied. | none |
| F15 | 试验里说的「每天多少」，数的都是 EPA 加 DHA | A | OVERSTATED | S4 Table 1 sorts trials by grams of the preparation: "1 g" capsules hold 840–882 mg EPA+DHA; REDUCE-IT is 4 g of EPA alone. | R5 |
| F16 | 七项试验：吃鱼油的人房颤略多，超过 1 克更明显；随后「你这瓶每天 1100 毫克」 | A | NEEDS QUALIFIER | S4: HR 1.25; >1 g 1.49; ≤1 g 1.12, also significant. The >1 g trials used 1.8–4 g, two of them prescription products. No trial tested about 1.1 g. | R5 |
| F17 | VITAL：25,119 人、840 毫克、5.3 年、37 对 34 每千人、分不清是不是碰巧 | A | SUPPORTED | S5: 469/12,542 against 431/12,577; HR 1.09 (0.96–1.24); P = .19 | none alone; see R5 |
| F18 | 标签还有一天四粒的吃法 | A | SUPPORTED (record) | S1: "take two soft gels with food twice daily" | pharmacist item |
| F19 | EPA/DHA 没有定上限 (background) | N | SUPPORTED | S10: "No adequate data to derive a UL" | none |
| M1 | 胶囊里大半是它 | T S | NEEDS QUALIFIER | True by mass only if the fill is all bisglycinate (86% partner). Back label unread; mixes with magnesium oxide exist. | R6 |
| M2 | 镁占 14%、60%、16%；415 / 1547 / 1773 毫克；搭档 165 / 1297 / 1523；每粒约 0.6 克 | S A F | SUPPORTED | S3: 24.305/172.42 = 14.1%; 24.305/40.305 = 60.3%; 72.915/451.12 = 16.2%; 1773/3 = 591. The cart is drawn to scale. | none |
| M3 | 「就分成了三粒」「所以分成三粒」 | S A | OVERSTATED | The arithmetic fits, but nothing read states the maker's reason or the contents of a capsule. | R7 |
| M4 | 镁总和别的结在一起；甘氨酸是氨基酸；一个镁带两个 | S A | SUPPORTED | S3: "magnesium bis(2-aminoacetate)"; glycine CID 750 | none |
| M5 | 试验胶囊 893 毫克含镁 125 毫克 | A | SUPPORTED | S6: also 761.5 mg glycine; daily 250 mg + 1523 mg | none |
| M6 | 两瓶「甘氨酸镁 400 毫克」：四粒 400 毫克镁；一粒 400 毫克粉含镁 60 | A | SUPPORTED | S2: 218289, 315678 | none |
| M7 | 正面：三粒 250 毫克镁；印着「高吸收」 | S A | SUPPORTED | S11: "250 mg Magnesium per 3 Capsules", "highly bioavailable" | none |
| M8 | 氧化镁、柠檬酸镁当泻药用；柠檬酸镁把水留在肠道 | A | SUPPORTED | S9: "saline laxatives… causing water to be retained with the stool" | none |
| M9 | 肠胃温和：「这句话目前没有依据」 | A | NEEDS QUALIFIER | "We read no comparison" is "not read". The second clause states it as "no evidence exists". | R8 |
| M10 | 吸收：研究不多、结果不一、量法不统一；搭档没那么要紧 | A | SUPPORTED | S7: "type of Mg2+ salt appears less relevant than is often thought"; dose "a major factor" | none |
| M11 | 助眠：155 人、四周、多降 1.6 分、作者说效果小 | A | SUPPORTED | S6: −3.9 against −2.3, p = 0.049, d = 0.2; other outcomes no difference | optional O2 |
| M12 | 肾功能明显下降的人除外；含镁胃药、泻药一起算 | S A | SUPPORTED | S9 (002423), side-effects section | none |
| M13 | 环丙沙星、阿仑膦酸钠要求隔开时间 | S A | SUPPORTED | S9: 6 h before or 2 h after; 30 minutes | none |
| M14 | 250 + 8.4 = 258 | A | SUPPORTED (record) | S2 295321: 8.4 mg per tablet | none |
| M15 | 欧洲 250；不算饭菜里的镁；没写甘氨酸镁 | A | SUPPORTED | S10 footnote (g) | none |
| M16 | 美国成人上限 350，只算补充剂和药 | A | CANNOT VERIFY | S12 could not be opened today. `09-independent-review.md` records it as read. | keep; recheck |
| M17 | 商品页面写：一天一次，随餐 | S | CANNOT VERIFY | S13 | R9 |
| M18 | 标签库里没有这一瓶 | A N | SUPPORTED | Two DSLD searches today returned no such label. | none |
| M19 | 搭档和小车的比方 | S A F | SUPPORTED | Captions limit it to weight. Sleep and absorption are handled apart. | none |

Kinds of uncertainty: conflicting (absorption), too little (sleep) and not significant (VITAL) are used correctly. Two slips: M9 (not read, written as no evidence) and F16 (a null result in one trial placed where the pooled low-dose result is a small, significant increase). No sentence sets a dose, says "safe" or suggests a make-up dose.

## Required changes before the owner sees it as accurate

**R1. Do not call the record "瓶身".** Sheet box and article box: 「标签库里这款产品的记录写着：在用血液稀释药、准备做手术、或者对碘过敏，先问医生。〔还没和你这瓶对过〕」. Sheet line: 「标签库的记录写：一天两粒，随餐。〔未核对〕」. Add to source 3: 「你这瓶正面印着鱼明胶软胶囊，这条记录写的是明胶，可能不是同一版标签。」

**R2. 1000 mg is a label name and a rounded fat figure.** Sheet: 「标签把这一粒叫作 1000 毫克软胶囊，里面的油约 1000 毫克，其中 Omega-3 是 640 毫克；…」. Article: 「一粒鱼油，壳里装的几乎全是油，Omega-3 只是其中一种脂肪」. Figure: 「别的脂肪 约 360」.

**R3. Blood thinners.** 「在用让血不容易凝的药（标签只写“血液稀释药”，没有点名；华法林、阿司匹林这类都去问一声）」.

**R4. The 11 labels.** Sheet: 「标签库里查到的 11 瓶「1000 毫克鱼油」，一粒都标 300 毫克 Omega-3；这一瓶浓缩过，所以多。」 Article opening: 「超市里常能见到一种鱼油，瓶身上印着「1000 毫克」。」 Figure heading: 「标签库里的 11 瓶「1000 毫克鱼油」，一粒」.

**R5. Atrial-fibrillation paragraph.** Replace from 「这一点有研究可以对照」 to the end with:
> 「这一点有研究可以对照。试验里说的「每天多少」，数的是 Omega-3 制剂或其中的 EPA、DHA，不是整粒油的毫克数。一项把七个大型试验合起来的分析看到，吃 Omega-3 制剂的人里房颤（一种心律不齐）略多：每天 1 克以内的几项试验里多一成左右，每天 1.8 到 4 克的几项里更明显，其中两项用的是处方药。[4] 那几项低剂量试验里的一项，请两万五千多位没有心血管病的中老年人每天吃 840 毫克，五年多下来，每一千人里出现房颤的是 37 个，吃安慰剂的是 34 个，单看这一项分不清是不是碰巧。[5] 你这瓶照标签库的记录吃，每天是 1100 毫克 EPA 加 DHA，落在两组之间，没有试验正好试过这个量。心脏或心律有过问题的话，把这个数带给医生看。」

Source 4 becomes 「全文已读（作者稿）」; source 5 stays 「只读了摘要」.

**R6. Today line and first sheet sentence (magnesium).** Today: 「甘氨酸是镁的搭档，它比镁重得多」 (true whatever the back label says: 148 against 24). Sheet: 「因为镁的搭档比镁重得多。…」.

**R7. Three capsules.** Sheet: 「算下来，粉里的镁只占一成四，250 毫克镁要带将近 1.8 克粉，分到三粒里每粒约 0.6 克。三粒多半是这么来的，背面成分表还没读到。」 Article: 「…甘氨酸镁要将近 1.8 克，分到三粒里每粒约 0.6 克，这多半就是三粒的原因。」

**R8. Gentle on the stomach.** 「常听说甘氨酸镁对肠胃温和，可我们读到的资料里，没有把它和别的镁放在一起比过的。有没有这样的研究，我们还没读到。」

**R9. Magnesium directions.** 「商品页面写：一天一次，随餐。〔未核对：页面今天打不开，瓶子背面也还没读到〕」

**R10. Add fish allergy (missing).** S1 lists purified fish oil from anchovy and sardine, and the bottle front (S11) says fish gelatin. Add to both fish-oil boxes: 「这瓶的油来自鳀鱼和沙丁鱼，胶囊壳也是鱼明胶。对鱼过敏，先问医生。」

**R11. Fix the working note:** three labels state 600 per 2, not four.

## Optional improvements

- O1. Add the scale to the sleep score: 「失眠评分（满分 28）比安慰剂多降 1.6 分」.
- O2. Add what S6 also reports: 「别的几项量表没有看到差别」; the trial excluded people with kidney insufficiency.
- O3. The rewrite drops the most likely effect of too much supplemental magnesium (loose stools); the committed text had it. One line in the pharmacist box would restore it.
- O4. "成人上限" for 350 and 250: `09-independent-review.md` asked not to call either "the limit". The scopes are given, so this is a wording choice for the owner.
- O5. Figure, top bar: nine of the 11 labels give no EPA+DHA split; 03 A7 says so, the caption could too.
- O6. Rightly dropped: 搭建脑细胞, 180/120 mg per softgel, "naturally 30%", "absorbs better with food", "NIH says warfarin" (S8 has no such sentence), "glycine helps sleep" (S6's authors only suggest it), leg cramps.

## Needs a pharmacist

1. Fish oil with any anticoagulant or antiplatelet medicine, surgery, or a heart-rhythm history, at 1100 mg a day; whether the optional four softgels (2200 mg, inside the 1.8–4 g range of R5) should be shown at all.
2. Fish allergy and this product (fish oil and fish gelatin); what the label's "iodine" warning means in practice.
3. Whether magnesium glycinate falls under EFSA's "readily dissociable" wording; 258 mg against 250 and 350; kidney function.
4. Whether the ciprofloxacin and alendronate spacing rules apply to this supplement; thyroid medicine (not verified in 03 or here).
5. The magnesium bottle's back label and its own warnings: nobody has read them. Check before this copy is called accurate.
