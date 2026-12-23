# 03 · 鱼油和甘氨酸镁：两个改写的例子（第二稿）

Editorial proposal for the owner's review. **Nothing in the app was changed.** Revision 2, reviewed once for accuracy (`04-science-review.md`) and once for style (`05-editorial-review.md`) on 2026-12-23. **Not yet approved by the owner, not reviewed by a pharmacist.** The side-by-side is `docs/design/editorial-preview.html`.

## Revision 2: what changed

**This revision is not final.** It applies the two reviews only. A third review, on user relevance, comes next, and the pieces have not been restructured for it.

- **Fish oil analogy replaced.** 毛重 / 净重 broke (packaging is thrown away, there were three layers) and needed a paragraph to explain where it stopped. Now: a bowl of wontons weighed with its soup. 整碗 = the oil, 馄饨 = Omega-3, 馅 = EPA 加 DHA; the soup is swallowed too, so nothing needs explaining away.
- **Today lines:** fish oil no longer opens with English terms; magnesium says only what is true whatever the back label says.
- **Sheets** are under 180 字 with everything counted (fish 176, magnesium 178).
- **Articles** open with the story; the question box comes after two paragraphs. No regulators' limits in the text. The four-a-day directions and the trial-by-trial heart figures are out of the fish oil piece; one calm line stays in the box. The two endings differ.
- **Database figures** are attributed to the label record. Fish allergy is in; the unread magnesium back label is stated.
- **Found while revising:** the front of the fish oil bottle does not print "1000". The reviewer's suggested Today line (「瓶上写的 1000…」) would have been false for this bottle, so the line speaks of how fish oil is labelled in general.
- **Figures:** all text 15px or more; separate 48px buttons with a written cue; each softgel is one full-length bar in both states; the sheep holds the sign that shows where Omega-3 ends; the cart bed now shrinks with the load.

### Where each piece answers the seven questions a reader would ask

| Question | Fish oil | Magnesium |
|---|---|---|
| What does it do for my body? | Not answered | Not answered |
| Why do people take it? | Not answered (only that most buyers want the Omega-3) | Barely: sleep is mentioned in the article |
| What might I realistically expect? | Not answered | Article, sleep paragraph: one trial, small effect. Nothing else |
| How would I know it is helping? | Not answered | Not answered |
| Could it cause harm? | Sheet box and article box | Sheet box, article box, and the 拉肚子 line in the article |
| Long-term use? | Not answered | Not answered |
| When to review whether I still need it? | Not answered | Not answered |

Both pieces are still mainly about reading a label. The first two questions had partial answers in the current app text, which this rewrite dropped.

### Accuracy review: item → what was done

| Item | Done |
|---|---|
| R1 record called 瓶身 | Now 「标签库的记录」 everywhere; tagged once per depth; the gelatin / fish gelatin mismatch is in source 3 |
| R2 1000 mg is a name and a rounded figure | 「约 1000」, 「上下」; the rounding is explained in source 3; 「从头到尾都是脂肪」 removed |
| R3 blood thinners | 「血液稀释药」 as on the label; the article says the label names none and that 华法林、阿司匹林 are ours |
| R4 the 11 labels | 「超市里常能见到」; 「查到的 11 瓶」; not a sample (source 1). The comparison bar left the figure |
| R5 atrial fibrillation | One line in the box: slightly more, clearer in the higher-amount trials. The 「数的都是 EPA 加 DHA」 claim and the 1100-next-to-1-gram placement are removed. The ranges, and that no trial tested this amount, are in source 4, now marked full text read |
| R6 magnesium Today and first sheet sentence | Reviewer's wording, without 它 so it fits one line |
| R7 why three capsules | 「多半是这么来的」; back label unread; the sum changes if other forms are mixed in |
| R8 gentle on the stomach | 「有没有这样的研究，我们还没读到」 |
| R9 magnesium directions | 未核对 on the sheet; the reason is under 没读到的 |
| R10 fish allergy | On both depths. The fish source and fish gelatin come from the record and the bottle front; the advice to ask is ours, because the label's allergy warning names only iodine |
| R11 three labels, not four | Corrected in A3 |
| M16 US 350 mg, could not be verified | Removed from the copy. NCCIH's sleep page, read 2026-12-23, also gives 350 mg for adults |
| O1, O2, O3 | Taken: score out of 28; other scales showed no difference (source 2); loose stools, checked on NCCIH's sleep page |
| O4 | No longer applies: limits removed |
| O5 | Taken, as the fish oil ending: nine of the 11 do not list EPA and DHA |

### Style review: must-change item → what was done

| Item | Done |
|---|---|
| 1 sheet ≤ 180 字, ≤ 3 numbers | Yes. Milligram figures: fish 1000, 640, 1280; magnesium 250, 1800. Counts such as 两粒 and 三粒 are not included |
| 2 one caveat per supplement | Fish: 「不等于更好，只是同样的量少吞几粒」, article only. Magnesium: 「粉多粉少不分高下」, article only |
| 3 no opening on English terms; explain Omega-3 | Yes, explained where it first appears on the sheet, and in the article's second paragraph |
| 4 links and source lines | Rewritten |
| 5 box of three short lines, story first | Three items each. The fish heart item is longer than one line because it carries its reason |
| 6 endings | Fish: turn the bottle round and check. Magnesium: the three capsules in her hand. The suggested 「三粒就三粒」 was not used: it could read as approving the amount |
| 7 figures | Done, including `aria-live` captions |
| 8 我们 once per piece | Prose: fish 0, magnesium 1 |

Not taken: the reviewer's shorter heart sentence kept the claim the accuracy review marked OVERSTATED.

**What "current" means here.** The quoted text is the committed text at `b3938a6` (2026-12-22 23:59). The character counts and timings are the audit's, measured before commit `70730c2` corrected several sentences; a sentence that changed after the audit is marked †.

**Read status:** FULL = opened and read in full; ABSTRACT = only the abstract; INACCESSIBLE = refused or behind a login, nothing bypassed.

---

## A. 鱼油 (Nordic Naturals Ultimate Omega)

### A1. Current content, verbatim

**Today row** (glance 17 字†; at audit 13 字「搭建脑细胞要用到的一种脂肪」)

> 稍早的，还没记 / 鱼油 / 细胞膜里的一类脂肪，多数人从鱼里得到 / 资料上写的，还没对过瓶身 / 2 粒　随餐吃　未核对

**Sheet** (audit: three answers 43+38+49 = 130 字; whole sheet 335 字; 117 字 before the first explanatory sentence; 12 source/status items; 1,035 px; 67–100 s to read, under a heading that says 三十秒)

> 鱼油　关上
> 这一次　今天不吃　不确定吃没吃
> **带去问药师的事** 还没回答用药的问题，所以这里什么都没核对。下面每一条都可能和你有关。
> 在吃抗凝药（比如华法林）的话，先问医生或药师。† 〔来源：NIH Omega-3 说明　来源原文还没读到〕
> 三十秒看懂
> **身体为什么需要它？** Omega-3 是一类脂肪。身体用它搭建脑细胞，还有别的重要用途，可是自己只能造一点点，主要靠吃进来，比如鱼。† 〔它在身体里做什么 · 来源：MedlinePlus 医学百科：Omega-3 脂肪 · 读过来源〕
> **为什么跟着早饭？** 商品页面写随餐吃，所以跟着一顿饭。放在早饭还是晚饭都可以，选早饭只是为了和别的一起。〔这份安排的选择 · 来源：商品页面（还没对着瓶子核对）· 还没核对〕
> **时间真的要紧吗？** 跟哪一餐，我们没读到说它要紧的资料，选早饭是图方便。至于为什么要随餐，读到的资料也没有解释；这是商品页面的写法，还没对着瓶子核对。† 〔还不确定的 · 还没核对〕
> 读完整的一篇

**Article** (audit: 585 字 of prose in five sections = 82/243/67/109/84, 15 paragraphs, 6 marked 未核对; 1,693 字 rendered; 40 source/status blocks; 7,052 px ≈ 8.4 screens; 5.6–8.5 min)

> 我的补剂 · 第二篇 / **鱼油，到底在补什么？** / 来源 5 条 · 待药师看过
> 细胞膜里的一类脂肪，多数人从鱼里得到。有没有用、适不适合你，这篇陪你弄明白，再带着问题去问药师。
> 〔粉色块〕2 粒，每次 / 一天 1 次 / 随餐吃 / 资料上写的，还没对过瓶身 / 未核对
> 每段前面的小字，说的是这段话的来路：身体里的作用、研究怎么说、瓶身写的、这份安排选的，还是还不确定。

Headings: 1 认识它 · 2 能期待什么（它在身体里做什么 / 本来就吃够的人，再补有没有用 / 有证据支持的 / 还不确定，或者主要是宣传 / 会不会有感觉）· 3 怎么吃、为什么 · 4 要留意的 · 5 食物里也有 · then 为什么排在这个时间 · 成分对照 · 带去问药师 · 要不要继续吃 · 记过的 · 管理这一样.

Key paragraphs:

> Omega-3 是食物和人体里都有的一类脂肪。研究得最多的是 EPA 和 DHA，主要在海鱼、贝类和鱼油里；另一种叫 ALA，在亚麻籽、核桃这些植物里。
> 瓶身正面写：每 2 粒含 1280 毫克 Omega-3，支持心脏、大脑和免疫健康。这是厂家的说法，这里只是照抄。
> 身体用 Omega-3 搭建脑细胞，也用在别的重要地方。身体只能自己造一点点，主要靠吃进来。†
> 研究里比较确定的一点：EPA 和 DHA 能让血液里的甘油三酯降低大约 15%。试验里用的量多半比一般保健品高；这一瓶的量能降多少，说不准。† 对已经有心脏病或甘油三酯偏高的人，有一些证据显示补充剂可能有帮助；这属于和医生商量的事。
> 预防中风：一项汇总 31 个试验的分析发现，多吃 Omega-3 补充剂几乎没有作用。抑郁：就算有效果，也可能小到没有实际意义。对大脑和记忆，研究结果并不一致。
> 瓶身正面写的 1280 毫克，是 2 粒加起来的量，不是每一粒。
> 商品页面写一天一次、随餐吃。这还没对着瓶子核对，以瓶身为准。
> 和抗凝药有关的提醒，写在「带去问药师」里，这里不重复。
> EPA 加 DHA 没有公开的限量，这不等于吃多少都可以。这一瓶每天吃进多少，列在「成分对照」里。†
> 几项大型试验合起来看，吃鱼油的人里房颤（一种心律不齐）略多一些；每天 2 到 4 克、本来就有心脏病或风险高的人里最明显。每天 1 克左右、没有心脏病的人里，一项大型试验没有看到明显差别。这些试验我们只读了摘要。有心脏或心律方面的问题，带着瓶子问医生。†

### A2. Critique

- The Today line and the title answer a question nobody asked at breakfast (what is omega-3 in the body) and could sit on any fish oil in the world. Nothing in the three depths is about this bottle except "2 粒".
- The one thing this bottle makes confusing, three different numbers (1000, 1280, 650+450) on one label, gets a single sentence in section 3.
- The sheet spends two of its three answers on which meal, and both say "it doesn't matter". The safety line comes before any explanation and is followed by a status phrase longer than the warning.
- "未核对 / 还没核对 / 还没对过瓶身" appears eight times before the reader reaches the article's second section. It reads as a disclaimer, so it stops carrying information.
- Every paragraph is the same sentence shape with the same grey source line under it. The 31-trial stroke result, the most interesting fact on the page, looks exactly like the food list.
- The article sends the reader away twice ("写在「带去问药师」里，这里不重复").

### A3. Angle and whether the premise held

Angle (名字, label reading): **"1000 毫克" is the weight of the oil. Omega-3 is a part of it, EPA and DHA a part of that, and the label gives them per two softgels.**

Premise check: **held, with one correction.**

- Of DSLD labels for products named "Fish Oil 1000 mg", the 11 opened all list **300 mg total omega-3 per 1000 mg softgel** (three of them, 211710, 240777 and 294083, state it as 600 per 2 softgels). Ids: 239474, 206583, 210614, 211710, 212324, 239401, 239467, 239916, 240777, 294083, 318762. FULL records. They are the first results of a name search, not a random sample, and the article says "11 瓶", not "most fish oil".
- Correction: 300 is total omega-3, not EPA+DHA. Only two of the 11 break EPA+DHA out: 260 (210614) and 250 per softgel (294083). The copy says nine of the 11 do not list them.
- Two of the 11 (206583, 239916) call the ingredient "Fish Oil concentrate" and still list 300. So the word tells nothing; the copy uses this.
- This bottle, DSLD 321716 (same product name, 60 softgels, entered 2024-11-22), per 2 softgels: total omega-3 1280, EPA 650, DHA 450, other omega-3 180; the label text calls each softgel 1000 mg. Per softgel: 640 / 325 / 225 / 90, leaving 360 mg other fat. FULL record, **not yet matched to the bottle in hand; tagged once per depth.** The bottle front (photo) says fish gelatin, the record says gelatin, so this may be another label version. The front does not print "1000" at all; that number exists only in the record.

### A4. Today line (3 seconds)

> **鱼油标 1000 毫克，说的是整粒油有多重**　（下面的链接：那里面都有什么）

15 字, a number counted as one.

### A5. Sheet (30 seconds)

> **一粒鱼油，像一碗馄饨**
>
> 整碗连汤称，一粒约 1000 毫克油。光数馄饨是 640 毫克，那才是 Omega-3，买鱼油多半冲着它去的那类脂肪。瓶子正面的 1280，是两粒加起来的。
>
> 〔小图：Omega-3 640 / 别的脂肪 / 整粒 1000〕
>
> ▪ **先问医生** 美国标签库的记录提醒：在用血液稀释药（华法林、阿司匹林这类都去问一声）、快做手术、对碘过敏，先问医生。对鱼过敏，或者有过心跳不齐，也先问。
>
> 记录里的吃法：一天两粒，随餐。
>
> **读下去：翻到瓶子背面，先看哪一行**
>
> 数字也来自这条记录，〔还没和你这瓶对过〕
>
> 这一次　今天不吃　不确定吃没吃

176 字, counting title, box, figure labels, link and source line (not the app's own buttons).

### A6. Article (2 minutes)

**鱼油的 1000 毫克，是连汤称的**　（一粒油里的三个数 · 读完约两分钟）

> 超市里常能见到一种鱼油，瓶子上印着「1000 毫克」。翻到背面的成分表，一粒里的 Omega-3 却只有 300 毫克。美国有个公开的标签库，专门收各家补充剂的标签；在里面查到的 11 瓶这样的鱼油，瓶瓶都是 300。[1]
>
> 没有谁少装，每个数都是真的，只是称的东西不一样。买一碗馄饨，连汤一起称是一个数，光数馄饨，数就小了，只算馅，又小一圈。鱼油也是这样：1000 毫克是整粒的油；Omega-3 是油里的一类脂肪，买鱼油多半冲着它去；Omega-3 里头，研究得最多的又是两样，叫 EPA 和 DHA。[2] 剩下的是别的脂肪，好比汤，也一起喝进肚子。

▪ **先问医生**

> - 在用血液稀释药、快做手术、对碘过敏：标签库的记录写着，先问医生。它没点名是哪些药，华法林、阿司匹林这类都去问一声。[3]
> - 对鱼过敏：油来自鳀鱼和沙丁鱼，瓶子正面还写着胶囊壳是鱼明胶，也先问。[3]
> - 有过心跳不齐，或者心脏有过毛病：带上瓶子问医生。七项大试验合起来看，吃 Omega-3 的人里，房颤（心跳乱了节奏的一种）稍多一点，吃得多的几项里更明显。[4]

> 你这瓶比那 11 瓶浓。照标签库里同名产品的记录，一粒也是 1000 毫克上下的油，馄饨多了一倍还不止：Omega-3 有 640 毫克，其中的馅，EPA 加 DHA，是 550。[3] 〔还没和你这瓶对过〕 光看 1000 毫克，两种鱼油一模一样；数一数馄饨，才看得出差别。
>
> 〔图〕
>
> 瓶子正面那个 1280，数的是两粒。数字后头跟着一行小小的英文，per 2 Soft Gels，就是「每两粒」。所以 1280 比 1000 还大，不是印错了：一个数两粒，一个数一粒。而且它数的是馄饨，不是馅；两粒的馅，是 1100。
>
> 「浓缩」两个字倒不用太当真。那 11 瓶里有两瓶，成分表上也写着浓缩鱼油，Omega-3 照样是 300。[1] 真的浓，也不等于更好，只是同样的量少吞几粒。
>
> 你手边这瓶，现在就可以转过去看看。表的最上头有一行 Serving Size，写的是下面这些数按几粒算；看清了几粒，再往下找 EPA 和 DHA。不是每瓶都肯写：那 11 瓶里有九瓶，只告诉你馄饨有多少，馅是多少，一个字没提。[1]

Prose 492 字; box 140 字 on top.

**这篇依据什么** (查对日期 2026-12-23)

1. 美国 NIH 膳食补充剂标签库（DSLD），11 瓶名叫 Fish Oil 1000 mg 的标签记录 — 记录全文已读 · 是搜索结果里靠前的 11 瓶，不是抽样，多是商店自有品牌，其中一瓶已经下架。用在：一粒 300 毫克 Omega-3；两瓶列出 EPA 加 DHA，九瓶没列；两瓶自称浓缩。编号 239474、206583、210614、211710、212324、239401、239467、239916、240777、294083、318762
2. NIH NCCIH《Omega-3 补充剂须知》，2024 年 11 月更新 — 全文已读。用在：研究得最多的是 EPA 和 DHA。
3. 标签库 321716 号，Nordic Naturals Ultimate Omega 1280 mg Lemon，2024-11-22 录入 — 记录全文已读 · 还没和你这瓶对过。瓶子正面印着鱼明胶软胶囊，这条记录写的是明胶，可能不是同一版标签。记录把一粒叫作「1000 mg」，每两粒总脂肪 2 克，是约数。用在：每粒和两粒的数、一天两粒随餐、鱼的来源、问医生的提醒（对鱼过敏那条是我们加的，标签的过敏提醒只写了碘）。
4. Gencer 等，七项试验的汇总分析，Circulation 2021 — 全文已读（作者稿）。用在：房颤稍多。每天 1 克以内的几项里多一成左右，每天 1.8 到 4 克的几项里更明显，其中两项用的是处方药；没有试验正好试过这瓶的量。

没读到的：NIH ODS 的鱼油说明（网站拒绝访问）。

### A7. Illustration: 一粒油里的三个数

Each softgel is a full-length bar (1000 mg = the same width in both states). The sheep stands on the bar and holds a sign planted where Omega-3 ends. 一粒: the sign reads 640 and the second softgel is a dashed outline. 两粒: the second bar fills in and the sign reads 1280, the number on the front of the bottle. Three brackets underneath name the layers 馅 / 馄饨 / 整碗. The sheet has a static one-bar version.

### A8. Analogy test (馄饨连汤称)

| Maps | Does not map | False benefit it could imply |
|---|---|---|
| One weight is everything in the bowl; the part you count is smaller; the filling is inside that. All of it is swallowed | Real wontons have wrappers; the 90 mg of other Omega-3 is only loosely "wrapper" | "More filling is better value." Answered once in the article |

### A9. Claims and sources

| Claim in the new copy | Source | Read status |
|---|---|---|
| 11 "Fish Oil 1000 mg" labels: 300 mg omega-3 per softgel; two list EPA+DHA, nine do not; two say "concentrate" | DSLD records (ids in A3) | FULL; first hits of a name search |
| EPA and DHA are the most studied omega-3s | NCCIH omega-3 page, Nov 2024 | FULL |
| Per softgel about 1000 mg oil, omega-3 640, EPA+DHA 550; per two 1280 and 1100; two daily with food; anchovy and sardine; iodine, blood thinners, surgery | DSLD 321716 | FULL; not matched to the bottle |
| 1280 per 2 soft gels; fish gelatin | Photo of the bottle front | Read |
| Seven trials: slightly more atrial fibrillation, clearer at higher amounts (HR 1.25; ≤1 g 1.12; >1 g 1.49, trials of 1.8–4 g) | Gencer 2021, PMC9109217 | FULL, by the accuracy reviewer |
| (not printed) VITAL Rhythm, 840 mg a day: 3.7% vs 3.4%, not significant | Albert 2021 | ABSTRACT |
| (not printed) optional two softgels twice daily | DSLD 321716 | FULL; left for the pharmacist |

Still not used, because nothing read supports it: 搭建脑细胞 as the headline; 180/120 mg as typical; "naturally 30%"; "absorbs better with food"; "NIH says warfarin".

### A10. What the reader should remember

> 1000 毫克是整碗连汤的分量；翻到背面，先看按几粒算，再找 EPA 和 DHA。

---

## B. 甘氨酸镁 (Nordic Naturals Magnesium Glycinate)

### B1. Current content, verbatim

**Today row** (glance 10 字)

> 稍早的，还没记 / 甘氨酸镁 / 帮肌肉和神经正常工作 / 资料上写的，还没对过瓶身 / 3 粒　随餐吃　未核对

**Sheet** (audit: answers 52+29+54 = 135 字; whole sheet 343 字; 123 字 before the first explanation; 12 source/status items; 993 px; 69–103 s. A second pharmacist line was added after the audit.)

> 甘氨酸镁　关上
> 这一次　今天不吃　不确定吃没吃
> **带去问药师的事** 还没回答用药的问题，所以这里什么都没核对。下面每一条都可能和你有关。
> 在吃抗生素或治骨质疏松的药的话，问药师要不要和镁错开时间。† 〔来源：NIH 镁说明　来源原文还没读到〕
> MedlinePlus 写的是：镁过多，多半出在补充剂或含镁的泻药吃得太多的时候。在用含镁的胃药或泻药的话，带着瓶子问药师。† 〔来源：MedlinePlus 医学百科：饮食中的镁　这条依据的瓶身信息还没核对〕
> 三十秒看懂
> **身体为什么需要它？** 镁参与身体里 300 多种化学反应。可以把它想成很多道工序都要用到的帮手：肌肉和神经正常工作、心跳平稳、骨头结实，都有它的份。〔它在身体里做什么 · 来源：MedlinePlus 医学百科：饮食中的镁 · 读过来源〕
> **为什么跟着晚饭？** 商品页面写随餐吃，所以跟着一顿饭。放在晚饭是图方便，可以换到早饭。〔这份安排的选择 · 来源：商品页面（还没对着瓶子核对）· 还没核对〕
> **时间真的要紧吗？** 跟哪一餐，资料没有说。† 如果是冲着助眠才想放在晚上：NIH 的资料说，镁对失眠的研究很少，质量不高，结论也不一致。所以放在晚上只是方便。〔研究支持的 · 来源：NIH NCCIH：睡眠问题须知 · 读过来源〕
> 读完整的一篇

**Article** (audit: 626 字 = 67/258/66/188/47, 15 paragraphs, 5 marked 未核对; 1,808 字 rendered; 42 source/status blocks; 7,251 px ≈ 8.6 screens; 6.0–9.0 min)

> 我的补剂 · 第四篇 / **甘氨酸镁，到底在补什么？** / 来源 6 条 · 待药师看过
> 帮肌肉和神经正常工作。有没有用、适不适合你，这篇陪你弄明白，再带着问题去问药师。
> 〔粉色块〕3 粒，每次 / 一天 1 次 / 随餐吃 / 资料上写的，还没对过瓶身 / 未核对

Same headings as the fish oil article. Key paragraphs:

> 镁是一种矿物质，身体里 300 多种化学反应都要用到它。
> 瓶身正面写：每 3 粒含 250 毫克镁；支持肌肉功能和放松、心血管健康和健康的压力反应。这是厂家的说法，这里只是照抄。
> 它帮肌肉和神经正常工作，让心跳平稳，让骨头结实，还参与调节血糖、产生能量和蛋白质。
> MedlinePlus 写道：从饮食里吃到的镁可能不太够，但真正缺镁是少见的。它还写道，镁对高血压、心脏病和糖尿病的作用还在研究，目前并不建议为此吃镁补充剂。
> 助眠：NIH 的资料说，研究很少，质量不高，结论不一致，还需要更大、更久的研究。瓶身写的「放松」如果指的是睡得好，这方面的证据还不扎实。
> 资料提到，从补充剂和药里吃进的镁多了，可能拉肚子、恶心、肚子绞痛，这是最可能感觉到的。别的能感觉到的变化，资料没有提。
> 瓶身正面写的 250 毫克，是 3 粒加起来的量，不是每一粒。
> 补充剂里的镁，公开的数字不止一个：美国 350 毫克，只算补充剂和药；欧洲 250 毫克，算法不一样。哪个都不是给你定的量；这一瓶和复合维生素加起来的对照，在「成分对照」里。†
> 镁和一些药之间有要问药师的事，比如要不要错开时间，还有含镁的胃药和泻药。具体的提醒在「带去问药师」里，这里不重复。†
> MedlinePlus 提到，身体一般会把多余的镁排掉，镁吃多了带来的不适并不常见，肾功能明显下降的人除外。有这种情况，值得主动跟医生提一句。

### B2. Critique

- The product is called 甘氨酸镁 and no depth says a word about 甘氨酸. The title question "到底在补什么" is answered with "镁", which the reader knew.
- "帮肌肉和神经正常工作" and "300 多种化学反应…很多道工序都要用到的帮手" are true of magnesium in any food and tell her nothing she can use. The 帮手 analogy maps onto nothing she can picture.
- Same template as fish oil, down to the sentence "瓶身正面写的 … 毫克，是 … 粒加起来的量，不是每一粒". Read two in a row and the pattern is all you see.
- The kidney caution, the one line that could matter most, is the last paragraph of section 4, around screen six.
- The sleep question (why most people buy glycinate) is answered only about magnesium in general, inside a paragraph about which meal.

### B3. Angle and whether the premise held

Angle (名字): **the first half of the name is magnesium's partner. The partner decides how much powder it takes to carry the magnesium, and much less else than the shelf suggests.**

Premise check: **held.**

- Share of magnesium by weight, from PubChem molecular weights (FULL records; the division is ours): magnesium oxide 24.305 / 40.305 = **60%**; magnesium glycinate C4H8MgN2O4 24.305 / 172.42 = **14%**; magnesium citrate (anhydrous, Mg3 dicitrate) 72.9 / 451.12 = **16%**. So 250 mg of magnesium is about 415 mg of oxide, 1,547 mg of citrate, **1,773 mg of glycinate**.
- Independent check: the trial product in Schuster 2025 (FULL) is 893 mg magnesium bisglycinate per capsule = 125 mg magnesium (14%).
- Label ambiguity is real: DSLD 218289 "Magnesium Glycinate 400 mg" = 400 mg magnesium per 4 capsules; DSLD 315678, same name = 400 mg magnesium glycinate per capsule = 60 mg magnesium. FULL records.
- **This bottle is not in DSLD** (all 510 Nordic Naturals entries checked) and the maker's page is INACCESSIBLE (403). The only source is the front-label photo, "250 mg Magnesium per 3 Capsules". So "1.8 克" and "每粒约 0.6 克" are conditional on the capsules being all glycinate, which the back label would settle. The sheet's source line and the article both say so. This is where 未核对 matters, and where it appears.

### B4. Today line (3 seconds)

> **甘氨酸是镁的搭档，比镁重得多**　（下面的链接：为什么是三粒）

13 字, a number counted as one.

### B5. Sheet (30 seconds)

> **为什么三粒才 250 毫克镁？**
>
> 因为镁的搭档比镁重得多。镁总要和别的东西结在一起，这瓶结的是甘氨酸。250 毫克镁，连搭档算上，粉将近 1800 毫克，三粒多半是这么来的。
>
> ▪ **先问一声** 肾不太好，先问医生。在吃抗生素，或者治骨质疏松的药，问药师要不要和镁错开时间。胃药、泻药里也可能有镁，一起带去问。
>
> 〔小图：镁 / 甘氨酸〕
>
> 商品页面写：一天一次，随餐。〔未核对〕
>
> **读下去：搭档管什么，不管什么**
>
> 250 印在瓶子正面。背面的成分表还没读到，1800 是按里面全是甘氨酸镁算的。
>
> 这一次　今天不吃　不确定吃没吃

178 字, counting title, box, figure labels, link and source line (not the app's own buttons).

### B6. Article (2 minutes)

**甘氨酸镁，前半截是搭档**　（三粒胶囊里，镁占多大一块 · 读完约两分钟）

> 你这瓶的正面有一行小字：三粒，250 毫克镁。三粒胶囊加起来才四分之一克的镁，别的地方装了什么？
>
> 多半是镁的搭档。补充剂里的镁不单独待着，总和另一样东西结成一体：和氧结在一起叫氧化镁，和柠檬酸叫柠檬酸镁，你这瓶结的是甘氨酸。[1] 名字的前半截是搭档，最后那个「镁」字才是要补的。

▪ **先问一声**

> - 肾不太好的话，先问医生。镁吃多了出毛病的不多见，肾功能明显下降的人是例外。[6]
> - 在吃环丙沙星这类抗生素，或阿仑膦酸钠这类治骨质疏松的药：问药师要不要和镁错开时间。[7]
> - 这瓶加上复合维生素，一天一共约 258 毫克镁，胃药、泻药里的还没算。合不合适，带着瓶子问药师。[8] 〔未核对〕

> 搭档有轻有重。氧很轻，氧化镁的粉里六成是镁。甘氨酸重得多，一个镁还要带两个，粉里的镁只占一成四。[1] 同样 250 毫克镁，氧化镁四百多毫克粉就够，甘氨酸镁要将近 1800，分到三粒里，每粒约 600，三粒多半是这么来的。不过背面的成分表还没读到，要是里面掺了别的镁，这笔账得重算。
>
> 〔图〕
>
> 粉多粉少不分高下，只看一粒装得下多少镁。搭档还管不管别的，能说准的不多。
>
> 氧化镁和柠檬酸镁本身就当泻药用，柠檬酸镁的办法是把水留在肠道里。[4] 常听说甘氨酸镁对肠胃温和，可读到的资料里，没有把它和别的镁放在一起比过的；有没有这样的研究，我们还没读到。补充剂里的镁吃多了，本来就可能拉肚子。[9]
>
> 瓶子正面印着「高吸收」。比过几种镁的研究不多，结果也不一样：有的看到柠檬酸镁比氧化镁多吸收一些，有的没看到差别，各家的量法还不统一。有一篇综述把它们放在一起看，说搭档是哪种，没大家想的那么要紧，一次吃进多少影响更大。[5]
>
> 至于睡觉，专门用甘氨酸镁做的试验，目前只读到一项：155 个睡不好的人分成两组，吃了四周，失眠评分（满分 28）比吃假胶囊的那组多降 1.6 分，作者自己也说效果小。[2] 就这一项，还下不了结论。
>
> 同一个「400 毫克」也可能在数两样东西。美国公开的标签库里有两瓶都叫「甘氨酸镁 400 毫克」：一瓶数的是镁，四粒一共 400；另一瓶把搭档也数了进去，一粒 400，里面的镁是 60。[3] 你这瓶倒省心，正面写明了 250 是镁。
>
> 所以手心里那三粒，看着不少，大半是搭档的分量，镁只有黄色那么一小块。

Prose 638 字; box 112 字 on top.

**这篇依据什么** (查对日期 2026-12-23)

1. PubChem（美国国家医学图书馆）的分子量记录：氧化镁 40.305、甘氨酸镁 172.42、柠檬酸镁（无水）451.12；甘氨酸的条目 — 记录已读 · 占比和毫克数是我们自己算的，按胶囊里全是甘氨酸镁算。用在：镁占六成、一成四；四百多毫克和将近 1800 毫克。
2. Schuster 等，甘氨酸镁与睡眠的随机对照试验，Nature and Science of Sleep 2025 — 全文已读 · 一位作者经营的研究公司接受保健品企业经费；肾功能不全的人没有参加。用在：155 人、四周、多降 1.6 分、效果小；别的几项量表没有看到差别。试验胶囊每粒 893 毫克含镁 125 毫克，和我们算的比例对得上。
3. 标签库 218289 号（The Vitamin Shoppe）和 315678 号（Double Wood），都叫 Magnesium Glycinate 400 mg — 记录全文已读。用在：同一个「400 毫克」，一个数镁，一个数整份粉。
4. MedlinePlus 药物信息：氧化镁（2024-06-20 修订）、柠檬酸镁（2019-04-15 修订） — 全文已读。用在：当泻药用；把水留在大便里。
5. Schuchardt 与 Hahn，镁的肠道吸收综述，Current Nutrition &amp; Food Science 2017 — 全文已读 · 里面的各项原始研究没有逐篇读；没有点名甘氨酸镁。用在：吸收的比较结果不一，量法不统一，一次的量影响更大。
6. MedlinePlus 医学百科《饮食中的镁》，2025-01-21 审阅 — 全文已读。用在：肾功能明显下降的人是例外。
7. MedlinePlus 药物信息：环丙沙星（2026-08-15 修订）、阿仑膦酸钠（2026-05-15 修订） — 相关段落已读 · 两页说的是含镁的胃药和别的药，没有点名镁补充剂。用在：错开时间要问药师。
8. 瓶子正面的照片（250 毫克）；标签库 295321 号，复合维生素（8.4 毫克） — 已读 · 两瓶的背面都还没对过。用在：加起来约 258 毫克。
9. NIH NCCIH《睡眠问题须知》 — 相关段落已读。用在：补充剂和药里的镁吃多了可能拉肚子。

没读到的：这瓶背面的成分表和它自己的提醒（标签库里没有这一瓶）；厂家的商品页面和 NIH ODS 的镁说明（都拒绝访问），所以「一天一次，随餐」标着未核对。

### B7. Illustration: 车上的镁一样多

The yellow block is always 250 mg; the partner is drawn to scale by weight (165 / 1,297 / 1,523 mg), and the cart bed and wheels follow it. The sheep pushes the load, so the picture shows that the magnesium never travels alone. The width change is animated only when the reader has not asked for reduced motion.

### B8. Analogy test (搭档 and the cart)

| Maps | Does not map | False benefit it could imply |
|---|---|---|
| Magnesium never comes alone; the partner has its own weight; the front number counts only the magnesium | 搭档 sounds like an equal, helpful companion | "Glycine is a second active ingredient", or "short cart = efficient". Answered by 粉多粉少不分高下, and by the sleep and absorption paragraphs |

### B9. Claims and sources

| Claim in the new copy | Source | Read status |
|---|---|---|
| Magnesium is 60% of oxide and 14% of glycinate; 415 and 1,773 mg of powder for 250 mg | PubChem molecular weights | FULL records; our arithmetic; assumes pure glycinate |
| 155 adults, 4 weeks, ISI (0–28) −3.9 vs −2.3; authors call it small | Schuster 2025, PMC12412596 | FULL; one author's CRO is funded by supplement companies |
| Two "400 mg" labels: 400 mg magnesium in four capsules; 60 mg in one | DSLD 218289, 315678 | FULL |
| Oxide and citrate used as laxatives; citrate keeps water in the bowel | MedlinePlus a601074, a619019 | FULL |
| Absorption results differ; the salt matters less than thought, the amount at one time more | Schuchardt & Hahn 2017, PMC5652077 | FULL review; does not name glycinate |
| Trouble from high intake is uncommon except with significantly reduced kidney function | MedlinePlus 002423 | FULL |
| Ask about spacing from ciprofloxacin-type antibiotics and alendronate | MedlinePlus a688016, a601011 | Sections read; neither names magnesium supplements |
| High intakes from supplements and medicines can cause diarrhea | NCCIH, sleep disorders page | Section read 2026-12-23 |
| 250 + 8.4 = about 258 mg | Bottle front; DSLD 295321 | Read; back labels unmatched |
| Once a day with food | Product page | INACCESSIBLE; tagged 未核对 |

Still not used: better absorbed; gentle on the stomach; glycine helps sleep; leg cramps; spacing from thyroid medicine (not verified).

### B10. What the reader should remember

> 名字的前半截是搭档，三粒里大半是它；最后那个「镁」字才是要补的。

---

## C. Checks run on revision 2

- Counted by script, 汉字 plus each number or Latin word as one: Today 15 and 13; sheets 176 and 178; article prose 492 and 638.
- Blacklist from 01 §4.9 searched by script: no hits. 咩 is not used in either piece.
- No dose is set, nothing is called safe, no make-up dose.
- Rendered in headless Chrome and looked at: both fish oil states, all three magnesium states, both sheets, both Today rows, both article openings. The buttons are native `<button>` elements with a visible focus outline. Not checked: a real phone, dark mode, a screen reader, a live keyboard run.

## D. Open questions for a pharmacist

1. Fish oil with anticoagulant or antiplatelet medicine, before surgery, or with a heart-rhythm history, at 1100 mg EPA+DHA a day. Is the one-line prompt enough?
2. The label's optional four softgels a day: now left out. Should the app mention it?
3. Fish allergy with this product (fish oil and fish gelatin), and what the "iodine" warning means in practice.
4. 258 mg of supplemental magnesium a day against the US 350 and the EU 250; whether glycinate falls under the EU wording; kidney function.
5. Whether the ciprofloxacin and alendronate spacing rules apply to this supplement; thyroid medicine.
6. The magnesium bottle's back label and its own warnings: nobody has read them. Read them before this copy is called accurate.

## E. Inaccessible

NIH ODS fact sheets (omega-3, magnesium) and the maker's magnesium page: HTTP 403. The Codex fish oil standard: login redirect.
