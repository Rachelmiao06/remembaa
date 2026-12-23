# 03 · 鱼油和甘氨酸镁：两个改写的例子（第三稿，3.3 版）

Revision 3.3, 2026-12-23. **In the local prototype (`src/lib/explain.ts`). Not reviewed by a pharmacist, which is required before any release.** Reading experience: `docs/design/editorial-reading.html`. Revision 2 is kept in full further down for comparison, and `editorial-preview.html` still shows it.

## Revision 3.3: recheck of 3.2

Reasons and sources: `08-recheck-of-revision-3.2.md`. Everything not named here is 3.2, unchanged. The tables below under 3.2 keep the wording of 3.2.

- Fish oil Today: 细胞外面那层膜，要用到这类油脂来搭. The brain-cell line put a body function next to the product and read as a benefit. The sheet and part 1 follow, with a new source 10.
- Heart: 冠心病发作 for 因为冠心病出事. 有资料说 is back for people with heart disease, and no line says they, or people with raised triglycerides, gain more than others.
- Magnesium directions rested on a page that does not open. They are no longer stated: 还没核实到.
- Magnesium part 8 no longer works out what is inside this bottle. It asks the pharmacist instead. The chemistry stays.
- Fish oil directions say 公开标签资料，没对过你这一瓶.
- Two sentences that told the reader about herself (缺镁, 心脏病) now speak in general.
- A few sheet words were cut to stay within budget. Counts now: Today 16 and 14, sheet 180 and 180 before an answer, 176–180 and 175–180 after one (tested in `src/lib/explain.test.ts`).

## Revision 3.2: final editorial pass

Voice and clarity only. Same nine parts, numbers, sources, attributions, safety content and personalization behaviour as 3.1. All text and counts below are those of 3.2.

### Today lines

One plain sentence on what it does in the body. The honest limits moved to the sheet: 「凭感觉说不准」 under 没感觉？, 「好处很小，还没定论」 under 都说助眠.

| | Candidate | 字 | Note |
|---|---|---|---|
| **Fish oil, chosen** | **脑细胞也要用油来搭，鱼油里就有这种油** | 17 | Says what the fat is for, in words she uses, and gives a small surprise. Rests on F1 in 07 (brain cells) |
| Fish oil, runner-up | 身体搭脑细胞，要用到鱼油里的这类油脂 | 17 | Closest to the source, reads like a textbook |
| Fish oil | 眼睛和大脑的细胞里，都有鱼油里的这种油 | 18 | Eyes are more tangible, but no source on our list was read for the eye. Would need one |
| **Magnesium, chosen** | **抬手、走路、心跳，肌肉干活都要用镁** | 14 | Things she did this morning. Rests on M1 in 07 (muscles, heartbeat) |
| Magnesium, runner-up | 肌肉一收一放，神经传话，都要用到镁 | 15 | Keeps the nerves, less easy to picture |
| Magnesium | 把饭菜变成力气，身体要用到镁 | 13 | Energy is not in the claims 07 checked, and it can be heard as 「吃了更有劲」 |

The known cost: 06 asked that a function never stand without its evidence nearby. On Today it now stands alone, by the owner's brief; the evidence is one tap away.

### Before → after (76 passages; each row is one or more neighbouring sentences)

**鱼油**

| # | Where | Before (3.1) | After (3.2) |
|---|---|---|---|
| 鱼 1 | Today | 鱼里的一类油脂；管不管用，光凭感觉说不准 | 脑细胞也要用油来搭，鱼油里就有这种油 |
| 鱼 2 | Sheet, 1 | 身体搭脑细胞要用它，得靠吃进来。常有人为心脏、血脂吃它。 | 身体拿它搭脑细胞，自己不会造。常有人为心脏、血脂吃它。 |
| 鱼 3 | Sheet, 4 | 不说明什么。血脂变没变，得化验。 | 凭感觉说不准。血脂变没变，得化验。 |
| 鱼 4 | Sheet, 7 | 开新药、做手术前，再问问。 | 开新药、做手术，都先问问。 |
| 鱼 5 | Answer, 心脏 | 冲着心脏来的，先看心脏这几条。 | 和心脏有关的，都排到前面了。 |
| 鱼 6 | Answer, 血脂 | 冲着血脂来的，先看甘油三酯。 | 血脂的事，先看甘油三酯。 |
| 鱼 7 | Answer, 记性 | 记性这件事，研究还没有定论。 | 帮不帮得上记性，还没有定论。 |
| 鱼 8 | Answer, 别的事 | 你说的那件，也许还没查到。 | 你想的那件，我们也许还没查到。 |
| 鱼 9 | Answer, 日常保养 | 有些事上，吃鱼的依据比胶囊强。 | 有些事上，吃鱼比吃胶囊更有依据。 |
| 鱼 10 | Title | 鱼油吃了没感觉，怎么看它有没有用 | 鱼油吃了没感觉，怎么知道有没有用？ |
| 鱼 11 | Box | 对鱼过敏：油是鱼油，胶囊壳也是鱼明胶。 | 对鱼过敏：里面的油、外面的胶囊壳（鱼明胶），都来自鱼。 |
| 鱼 12 | 1 | 一类油脂，叫 Omega-3，海鱼里多。身体搭脑细胞要用它，自己不会造，得靠吃进来。 | 鱼油里有一类油脂，叫 Omega-3，海鱼里多。身体搭脑细胞要用它，自己又造不出来，只能靠吃。 |
| 鱼 13 | 1, opened | 「身体用得上」和「多吃更聪明」是两回事，别画等号。 | 听见「脑细胞」三个字，可别盼着多吃就更聪明。记性的事查到哪儿了，写在「哪些好处靠得住」里。 |
| 鱼 14 | 1, opened | Omega-3 也不止一种。鱼油里被研究得最多的两样，叫 EPA 和 DHA，看标签时会碰上。亚麻籽、核桃里有另一种，叫 ALA。 | Omega-3 有好几种。鱼油里研究得最多的是 EPA 和 DHA，看标签时认得这两个名字就行。亚麻籽、核桃里的是另一种，叫 ALA。 |
| 鱼 15 | 2 | 常听说它护心脏、降血脂。这瓶正面写的是心脏、大脑和免疫，那是厂家的话。 | 这瓶正面写着心脏、大脑和免疫，那是厂家的话。平时常听人提的，还有血脂。 |
| 鱼 16 | 2, opened | 瓶子上写的是「为了心脏、大脑和免疫健康」，没说能治什么。 | 原话是「为了心脏、大脑和免疫健康」，没说能治什么。 |
| 鱼 17 | 2, opened | 理由不一样，该先看哪一条也不一样。 | 为什么吃，就先看哪一条。 |
| 鱼 18 | 3 | 胆固醇这些别的血脂，没看到变化。 | 胆固醇和别的血脂，没看到变化。 |
| 鱼 19 | 3 | 在吃降脂药的，别拿鱼油顶替。 | 正吃着降脂药的，别拿鱼油顶替。 |
| 鱼 20 | 3 | 冠心病，大约 167 个人都多补上一到七年，才少一个人碰上，这条还不牢。 | 大约 167 个人都多补上一到七年，才少一个人因为冠心病出事。这一条，依据还不牢。 |
| 鱼 21 | 3 | 防中风、活得更久，没看到明显用处。心梗、中风这些大事合在一起算，也一样。 | 防中风、活得更久，都没看到明显用处。把心梗、中风这些大事加在一起看，也是这样。 |
| 鱼 22 | 3, opened | 甘油三酯那条，试验里的量有高有低，量越大，降得越多。你这瓶能降多少，说不准。本来就偏高的人，有资料说可能更用得上，这要和医生商量。 | 细看甘油三酯那条，试验里用的量有高有低，量越大，降得越多。你这瓶能降多少，说不准。有资料说，本来就偏高的人可能更用得上，这要和医生商量。 |
| 鱼 23 | 3, opened | 上面这些，来自一份把 86 项试验合起来看的汇总，十六万多人。已经有心脏病的人，有资料说可能得益多一点，是不是你，得医生看。 | 上面这些数，是把 86 项试验、十六万多人放在一起看出来的。已经有心脏病的人，可能得益多一点。算不算你，让医生来看。 |
| 鱼 24 | 3, opened | 记性这件事，几份汇总说法不一：有的在没病的人里看到一点苗头，已经得了阿尔茨海默病的人，有一份没看到用处。还下不了结论。 | 帮不帮得上记性，还没有定论。有的汇总在没病的人里看到一点苗头。另一份看的是已经得了阿尔茨海默病的人，没看到用处。 |
| 鱼 25 | 4 | 光凭感觉，说明不了有用，也说明不了没用。甘油三酯的变化，要验血才看得到。有人研究过它对眼睛干、关节痛的作用，结果不一，还下不了结论。 | 光凭感觉，说不准它有用还是没用。甘油三酯降没降，验了血才知道。眼睛干、关节痛也有人研究过，结果不一，还下不了结论。 |
| 鱼 26 | 4, opened | 也先别急着记它的功。 | 也先别急着给它记功。 |
| 鱼 27 | 4, opened | 手头要是有化验单，带给医生，可以这样问：「照我的血脂，鱼油对我有没有用？」 | 手头有化验单，就带给医生看，问一句：「照我的血脂，鱼油对我有没有用？」 |
| 鱼 28 | 5 | 标签库里同名产品的记录写着：一天两粒，随餐。 | 公开的标签库里，同名产品的记录写着：一天两粒，随餐。 |
| 鱼 29 | 5, opened | 为什么未核对？瓶子正面写着鱼明胶胶囊，记录里只写了明胶，也许不是同一版标签。翻到瓶子背面看一眼，就清楚了。 | 写「未核对」，是因为两边对不上。瓶子正面写着鱼明胶胶囊，记录里只写了明胶，也许不是同一版标签。翻到瓶子背面看一眼，就清楚了。 |
| 鱼 30 | 6 | 常见的不适多半不重：嘴里有腥味、烧心、拉肚子。 | 常见的是嘴里有腥味、烧心、拉肚子，多半不重。 |
| 鱼 31 | 6 | 要当回事的是心跳：几项大试验里，吃的人房颤略多一点，量大的更明显。 | 心跳的事要当真：几项大试验里，吃的人房颤（心跳乱了节奏的一种）略多一点，量大的更明显。 |
| 鱼 32 | 6, opened | 房颤，是心跳乱了节奏的一种。七项大试验合起来，吃 Omega-3 的人里略多，量大的更明显。 | 上面说的「略多」，是七项大试验合起来的结果。 |
| 鱼 33 | 6, opened | 到了 2026 年，又有一份更大的汇总，35 项试验：明显变多的，是心脏风险本来就高、量又大的人；量小的那些，没看到明显增加，不过也没法说完全没有。这份的作者里，有人在卖 Omega-3 的公司任职。 | 到了 2026 年，又有一份更大的汇总，收了 35 项试验。房颤明显变多的，是心脏风险本来就高、量又大的人。量小的那些没看到明显增加，也没法说完全没有。这份汇总的作者里，有人在卖 Omega-3 的公司任职。 |
| 鱼 34 | 6, opened | 还有一份汇总把各种心律不齐混在一起算，没看到差别，可它回答的不是房颤这一个问题。 | 还有一份汇总没看到差别，可它把各种心律不齐混在一起算，单说房颤，它答不了。 |
| 鱼 35 | 7 | 没有查到现成的期限。碰上这些事，就把瓶子拿出来重新问一遍：开了新药、要做手术、查出心脏有事、饭桌上的鱼变多了。 | 该吃多久，没查到现成的期限。开了新药、要做手术、查出心脏有事，或者家里吃鱼吃得多了，就拿着瓶子再去问一遍。 |
| 鱼 36 | 7, opened | 读到的试验，长的做了七年多。 | 读到的试验里，最长的做了七年多。 |
| 鱼 37 | 7, opened | 吃一阵歇一阵的讲究，也没读到依据。 | 至于吃一阵、歇一阵，也没读到依据。 |
| 鱼 38 | 8 | 称的东西不一样，数的粒数也不一样。一粒鱼油，好比一碗馄饨。 | 写 1000 的，称的是一整粒油。你这瓶的 1280，数的是两粒油里的 Omega-3。一粒鱼油，好比一碗馄饨。 |
| 鱼 39 | 8, opened | 整碗连汤称，是一粒油的分量，约 1000 毫克。光数馄饨，那才是 Omega-3，640 毫克。再只算馅，就是 EPA 加 DHA，550 毫克。汤是别的脂肪，也一起喝进肚子。 | 整碗连汤称，是一粒油的分量，约 1000 毫克。把馄饨捞出来称，才是 Omega-3，640 毫克。馅是 EPA 加 DHA，550 毫克。汤是别的脂肪，也一起喝进肚子。 |
| 鱼 40 | 8, opened | 先看表最上头那行 Serving Size，就是「按几粒算」，再找 EPA 和 DHA。标签库里翻到 11 瓶写着 1000 毫克的，一粒都只有 300 毫克 Omega-3，其中九瓶没写馅有多少。 | 先看成分表最上头那行 Serving Size，意思是「按几粒算」，再找 EPA 和 DHA。我们在标签库里翻到 11 瓶写着 1000 毫克的，一粒里的 Omega-3 都是 300 毫克，有九瓶没写馅是多少。 |
| 鱼 41 | 8, opened | 馅多的，也不等于更好，只是同样的量少吞几粒。 | 馅多馅少，差的是同样的量要吞几粒，看不出哪瓶更好。 |

**甘氨酸镁**

| # | Where | Before (3.1) | After (3.2) |
|---|---|---|---|
| 镁 1 | Today | 肌肉和神经都要用镁；助眠，还没定论 | 抬手、走路、心跳，肌肉干活都要用镁 |
| 镁 2 | Sheet, 1 | 肌肉一收一放、神经传话、心跳平稳，都用得上镁。 | 神经传话、肌肉收放、心跳平稳，都要用镁。 |
| 镁 3 | Sheet, 3 | 甘氨酸镁只读到一项试验，好处很小。 | 甘氨酸镁只读到一项试验，好处很小，还没定论。 |
| 镁 4 | Sheet, 4 | 不一定算它的，没吃镁的也好了些。 | 未必算它的，没吃镁的人也好了些。 |
| 镁 5 | Sheet, 7 | 开了新药，或当初的事没了，再问问。 | 当初的事没了，或开了新药，再问。 |
| 镁 6 | Answer, 医生建议 | 先看怎么吃，拿不准就问回去。 | 先看怎么吃，有疑问再找医生。 |
| 镁 7 | Answer, 家人推荐 | 心意收下，那两个说法也查一查。 | 心意收下，再看那两个说法准不准。 |
| 镁 8 | Answer, 睡眠 | 冲着睡觉来的，先说睡觉。 | 想睡得好，先看助眠这一条。 |
| 镁 9 | Answer, 不太清楚 | 不清楚也没什么，先认认它是谁。 | 那正好，先认识认识镁。 |
| 镁 10 | 1 | 肌肉一收一放、神经传话、心跳平稳、骨头结实，都用得上它。镁是一种矿物质，绿叶菜、豆子、坚果里就有。 | 抬手、走路、心跳，肌肉一收一放都要用镁。神经传话、骨头结实，也有它的份。它是一种矿物质，绿叶菜、豆子、坚果里就有。 |
| 镁 11 | 1, opened | 不过，身体要用，不等于你缺。平时吃得不太够的人有，真正缺镁的少见。年纪大了，吸收会差一些。到底缺不缺，要医生来判断。 | 身体要用它，你倒未必缺。平时吃得不太够的人有，真正缺镁的少见。年纪大了，吸收会差一些。缺没缺，让医生来判断。 |
| 镁 12 | 2 | 有意思的是，这瓶正面一个字没提睡觉，写的是肌肉放松和心情平衡。 | 可这瓶正面一个字没提睡觉，写的是肌肉放松和心情平衡。 |
| 镁 13 | 2, opened | 正面还写着心血管健康，这些都是厂家的话。美国的 MedlinePlus（一部给普通人看的医学百科）写的是：镁对高血压、心脏病、糖尿病的作用还在研究，目前并不建议为这些吃镁补充剂。 | 正面还写着心血管健康。这些都是厂家的话。美国有部给普通人看的医学百科，叫 MedlinePlus，上面说镁对高血压、心脏病、糖尿病的作用还在研究，目前不建议为这些病吃镁补充剂。 |
| 镁 14 | 2, opened | 你要是正为这几样吃着，带去问问医生。 | 你要是正为这几样吃着它，就带着瓶子去问问医生。 |
| 镁 15 | 3 | 专门用甘氨酸镁做的试验，只读到一项。好处很小，还下不了结论。 | 专门用甘氨酸镁做的试验，只读到一项，好处很小，还没有定论。 |
| 镁 16 | 3 | 五项试验合起来看，做的多是中老年人，多半帮不上忙。 | 五项试验合起来看，参加的多是中老年人，镁多半帮不上忙。 |
| 镁 17 | 3, opened | 那项试验找了 155 个睡不好的人，吃四周。有张失眠评分，满分 28，越低睡得越好：吃镁的降了 3.9 分，吃不含镁胶囊的降了 2.3 分。找的都是没有慢性病的人，最大 65 岁。 | 那项试验找了 155 个睡不好的人，都没有慢性病，最大 65 岁，吃了四周。失眠轻重用一张表打分，满分 28，越低睡得越好。吃镁的降了 3.9 分，吃不含镁胶囊的降了 2.3 分。 |
| 镁 18 | 3, opened | 别种镁的研究也有，质量不高，说法还打架。 | 别种镁也有人试过，研究质量不高，说法还打架。 |
| 镁 19 | 3, opened | 吃镁的入睡快了大约 17 分钟，可试验质量低，还作不了准。 | 吃镁的大约早 17 分钟睡着，可试验质量低，作不了准。 |
| 镁 20 | 3, opened | 抽筋那几项，四周下来，每周抽几次，两边差不多。这和「还不知道」不一样，是查过了，没看到明显的用处。 | 抽筋那几项，四周下来，吃镁的和没吃镁的，每周抽的次数差不多。这算查过了，没看到明显用处。 |
| 镁 21 | 3, opened | 腿总抽筋，值得专门跟医生说一声。 | 腿要是总抽筋，专门跟医生说一声。 |
| 镁 22 | 4 | 不一定。那项试验里，吃不含镁胶囊的人也睡好了一些，有吃镁那组的一半多。 | 不一定。那项助眠试验里，吃不含镁胶囊的人也睡好了一些，好转的分数有吃镁那组的一半多。 |
| 镁 23 | 4, opened | 能留意的是具体的事：躺下多久睡着，夜里醒几回，腿抽了几次。 | 真想留意，就记几样数得清的：躺下多久睡着，夜里醒几回，腿抽了几次。 |
| 镁 24 | 5, opened | 可没和别的时间比过，所以说不准。按标签来，拿不准问药师。 | 可没和别的时间比过，睡前是不是更好，说不准。按标签来，有疑问就问药师。 |
| 镁 25 | 6 | 都说甘氨酸镁不伤肠胃，比较过的研究很少，人数也少，还说不准。 | 都说甘氨酸镁不伤肠胃，可真比过的研究没几项，人也少，还说不准。 |
| 镁 26 | 6, opened | 肠胃不舒服一直不好，带着瓶子去问。镁是加在一起算的，这一瓶、复合维生素、胃药、泻药，都算。 | 肠胃要是一直不舒服，就带着瓶子去问。镁要加在一起算，这一瓶、复合维生素、胃药、泻药里的都算。 |
| 镁 27 | 6, opened | 镁过多，多半出在补充剂，或者含镁的泻药吃得太多。 | 镁过多，多半是补充剂或者含镁的泻药吃得太多。 |
| 镁 28 | 6, opened | 要问错开的药，比如环丙沙星（抗生素）、阿仑膦酸钠（治骨质疏松）、左甲状腺素（治甲状腺）。对着家里的药盒找找这几个名字，名字不同的同类药也问。 | 有几类药要问药师错不错开，比如环丙沙星（抗生素）、阿仑膦酸钠（治骨质疏松）、左甲状腺素（治甲状腺）。对着家里的药盒找找，名字不同的同类药也要问。 |
| 镁 29 | 7 | 那项试验只有四周，吃上几年会怎样，没读到。这些时候值得重新问问：开了新药、肾有变化、要做手术，或者当初想解决的事已经没了。 | 那项助眠试验只做了四周，吃上几年会怎样，没读到。当初想解决的事要是已经没了，就问问还要不要吃。开了新药、肾有变化、要做手术，也都要问。 |
| 镁 30 | 7, opened | 事情还在，一点没见好，也可以问： | 事情还在，一点没见好，也可以问医生： |
| 镁 31 | 7, opened | 饭菜变了也算一件，比如豆子、绿叶菜吃得多了。 | 豆子、绿叶菜吃得比从前多了，也可以提一句。 |
| 镁 32 | 8 | 不全是，大头多半是搭档。镁总要和别的东西结在一起，这瓶结的是甘氨酸。最后那个「镁」字，才是要补的。 | 不全是。镁不单独待着，总要带个搭档，这瓶带的是甘氨酸。分量的大头多半是搭档，名字最后那个「镁」字才是要补的。 |
| 镁 33 | 8, opened | 氧很轻，氧化镁的粉里六成是镁；甘氨酸重得多，一个镁还要带两个，粉里的镁只占一成四。 | 氧很轻，氧化镁的粉里六成是镁。甘氨酸重得多，一个镁还要带两个，粉里的镁只占一成四。 |
| 镁 34 | 8, opened | 所以 250 毫克镁，连搭档算上，粉将近 1800 毫克，三粒多半是这么来的。这笔账按里面全是甘氨酸镁算，背面要是写着还掺了别的镁，就得重算。 | 所以 250 毫克镁，连搭档一起是将近 1800 毫克粉，三粒多半是这么来的。这笔账是按里面全是甘氨酸镁算的，背面要是写着还掺了别的镁，就得重算。 |
| 镁 35 | 8, opened | 比过几种镁的研究不多，结果也不一样。有篇综述说，搭档是哪种，没大家想的那么要紧。 | 比过几种镁的研究不多，结果也不一样。有篇综述说，带哪种搭档，没大家想的那么要紧。 |

Also: every semicolon in the source lists, the figure description and the page introduction became a comma, a full stop or 和. No source, read status or number changed.

### Kept for accuracy

- Fish part 4, 「结果不一，还下不了结论」: two qualifiers, both true. The studies disagree, and the evidence is also weak.
- Fish part 6, 「没看到明显增加，也没法说完全没有」: shortening it would read as reassurance.
- Magnesium part 6, 「心跳会乱，严重时会停跳」, and 「还说不准」 on stomach comfort: as corrected in 3.1.
- Magnesium part 8, 「多半」 twice and the 「背面要是写着」 condition: the back label is unread.
- 「没读到」 is not turned into 「没有」 anywhere: it reports our reading, not the science.
- 「未核对」, 「药师还没看过」, 「标签库记录」, 「商品页面写」: unchanged on the sheets.
- The safety boxes: unchanged, except that the fish-allergy line now says plainly that both the oil and the shell come from fish.

### For a science reader to glance at

- 07 F1: 「脑细胞也要用油来搭」 for "we need these fats to build brain cells".
- 「才少一个人因为冠心病出事」 for "coronary heart disease events" (was 碰上).
- 「已经有心脏病的人，可能得益多一点」: 「有资料说」 was dropped, the source number stays.
- 07 M1: 「抬手、走路、心跳」 are our examples of muscle work.

## Revision 3.1: accuracy corrections

A correction pass on revision 3, not a rewrite. F and M numbers are the rows of `07-science-review-of-revision-3.md`. Wording quoted in this table is that of 3.1.

| Review item | What changed |
|---|---|
| F2 Today | 吃了多半没感觉 → 管不管用，光凭感觉说不准 |
| F3 | Part 4: "no good feeling mentioned" removed; dry eyes and joint pain named as studied, results mixed |
| F4 | Sheet: 鱼油里有一类油脂，叫 Omega-3 |
| F5 | 自己不会造，得靠吃进来, in part 1 and on the sheet |
| F8 | Part 2 quotes what the bottle front says |
| F9 | Part 3, opened: 量越大，降得越多 |
| F10 | Part 3: the 167 now has its time, 一到七年 |
| F17 | 自己能留意的，是有没有不舒服 |
| F22, F23 | R1 replaces the first two opened paragraphs of part 6; new source 9 |
| F30, M26 | Both figure captions carry their condition: label record not matched; 要是里面全是甘氨酸镁 |
| F33, M28 | 核对过 → 整理，药师还没看过, with the date, on both sheets; part 9 says some sources were read as abstracts only |
| M4 | 常听人说它助眠、防抽筋 |
| M17 | The trial gave capsules before bed; no other time was compared |
| M19 | Few and small comparisons exist; new sources 11 and 12 |
| M20 | 心跳会乱，严重时会停跳 |
| Missing: cholesterol, lipid medicine | Both beside the triglyceride line in part 3, visible |
| Missing: thyroid medicine | Magnesium box at both depths, and part 6; ask a pharmacist; new source 13 |
| Missing: who was in the sleep trial; older adults | Part 3, opened; new source 10 |
| Missing: source 1's rosier heart reviews | Said in fish source 1 |
| Shortened only to stay in the sheet budget | 得化验; 再问问; 泻药也可能含镁; 开了新药，或当初的事没了; 没吃镁的也好了些 |

**Not applied**, because the review marks them as supported or as remarks, outside this pass: the record's twice-daily option in source 3 (F18), citing the prescription page for fish allergy (F26), 「运动时的抽筋，没有查到试验」 (point 3), and moving part 6 up for the answer 心脏 (point 9).

## Revision 3

### What changed

- The two pieces are rebuilt around the reader's questions (nine parts, fixed order) instead of around the label. Label arithmetic, wontons, partner and cart are all in part 8.
- Safety stands first on the sheet and in the article, always open. Every other part shows its short answer; the rest opens on tap.
- An optional question, 「你当初为什么开始吃它？」, reorders and highlights. It never removes, adds or rewrites a finding.
- The Today lines say what the thing is for. (Until 3.1 they also admitted what is not known; since 3.2 that is on the sheet.)
- Leg cramps return, as a finding that magnesium is unlikely to help older adults.
- Fixed: the magnesium front says "mood balance". `src/lib/literacy.ts` renders it as 「健康的压力反应」, which is not on the bottle photo. The app text needs its owner's correction.

### Where each part is answered

| Part | Fish oil: Today / sheet / article | Magnesium: Today / sheet / article |
|---|---|---|
| 1 What it is and does | line / first sentence / 它到底是什么？ | line / first sentence / 镁在身体里忙什么？ |
| 2 Why people take it | no / first sentence / 大家冲着什么吃？ | no / the row names 都说助眠、都说防抽筋 / 大家为什么买它？ |
| 3 Supported benefits | no / 哪些靠得住 / 哪些好处靠得住？ (three tiers) | no / two rows / 两个说法，查过了 |
| 4 Is it helping? | no / 没感觉？ / 没感觉，是没用吗？ | no / 睡好了？ / 睡好了，是它的功劳吗？ |
| 5 How to take it | the app's own amount line, 未核对 / 怎么吃 / 怎么吃？ | same / 怎么吃 / 怎么吃？ |
| 6 Harms | no / box / box and 会不会伤身？ | no / box / box and 吃多了会怎样？ |
| 7 Long-term, reassess | no / 要吃多久 / 要一直吃下去吗？ | no / 要吃多久 / 要吃到什么时候？ |
| 8 Science, label skill | no / link / 1000 and 1280, figure | no / link / 三粒胶囊, cart |
| 9 Sources, date | no / date / list | no / date / list |

### Counts (by script: 汉字, plus each number or Latin word as one)

| | Fish oil | Magnesium | Budget |
|---|---|---|---|
| Today | 17 | 14 | 20 |
| Sheet, first view, question included | 180 | 180 | 180 |
| Sheet after any answer | 176–180 | 175–180 | 180 |
| Sheet while the five choices are open | 203 | 203 | over, for that moment only |
| Article, all parts closed | 574 | 537 | 450–650 |
| Opened prose, without figure and sources | 905 | 928 | none |
| Arabic numbers on the sheet | the 3 in Omega-3, the date | the date | 3 |

Not counted: the product name at the top of the sheet, 展开 / 收起, 关上, 回到, and the app's own 这一次 buttons. After an answer, the first matching part opens by itself, so more of the article is visible than in the table.

### Review items → resolved

| Item | Done |
|---|---|
| 04 R1, R2, R3, R4, R9, R10 | Kept from revision 2: record called a record, 约 1000, medicines named as our examples, 11 labels not a sample, 未核对, fish allergy |
| 04 R5 heart rhythm | One plain sentence visible; the 2026 analysis, and why the Cochrane result on all arrhythmias does not settle it, on tap (3.1). Amounts are not placed next to this bottle's |
| 04 R6, R7, R8 | Kept: conditional on the unread back label. R8 is replaced in 3.1: small comparisons exist |
| 04 O6 leg cramps dropped | **Follows 06 instead:** Cochrane 2020, moderate certainty for cramp frequency, about her age group |
| 05 sheet length, 3 numbers, links, one caveat each | Done; each supplement has its own link and one 不等于更好 / 不分高下, in part 8 |
| 05 story first, box after | **Follows 06 and the owner instead:** safety is first at both depths |
| 05 end on the bottle or capsules | Overtaken by the nine-part order: sources are last, the bottle is part 8 |
| 05 「一般问题不大」, 「三粒就三粒」 | Not used (06 A5) |
| 05 magnesium title and sheet question 为什么三粒 | **Follows 06:** the opening is now sleep and cramps |
| 06 A5 「没有谁少装」, 258 beside 250 | Both cut. The action (bring the bottles) stays |
| 06 A5 food instead; other medicines | In 3 (fish), 1 (magnesium), and in both boxes |
| 06 B4 rule 4, never 1 without 3 near it | Sheet: evidence follows at once. Today: since 3.2 the function stands alone there, by the owner's brief |
| 06 B3 "gentler: not read" | Visible in part 6; since 3.1, few and small comparisons |
| Differs from 06 | Its orders B1 (safety, then sleep, then body) are replaced by the owner's nine parts; its 「一半多」 and 15% / 167 stay in the article only. Added: major heart events taken together show little or no effect (Cochrane, high certainty), which 06 left out |

### Personalization

- Asked on the first opening, one line, 选一个 or 跳过. Nothing waits for it. Afterwards 改 changes it, 不选了 clears it.
- 「想改善某件事」 opens a second choice: fish oil 心脏、血脂、记性、别的事; magnesium 睡眠、抽筋、别的事.
- An answer adds one opening line, moves and marks the matching rows and parts, and opens the first one. The safety box, first sentence and every finding stay. Two opening lines point at a finding that the closed article does not show: fish against capsules, and memory. Both are written out in part 3.
- **How it would map to the app (not done).** `SupplementPlan.why` in `src/lib/plan.ts` and Journal → 管理这一样 already hold a reason: `doctor`, `family`, `goal`, `general`, `unsure` match one to one. The sub-choice has no field yet and would need one. The app has a sixth value, `deficiency` (体检发现缺乏), which is not offered here; treat it as `doctor` for the order. The labels differ slightly (想改善某个问题, 其实我也不知道). Anyone who already gave a reason should not be asked again.

### Claims → sources

Numbers are the source lists under each article below. "Reviewer" means read by the author of 04 or 06 on 2026-12-23 and not re-read in full for this revision.

| Claim | Source | Read for this revision |
|---|---|---|
| Omega-3 needed for brain cells, comes from food | Fish 2 | Full. The page says the body makes none; the copy now says so |
| EPA and DHA most studied; ALA in plants; taste, heartburn, diarrhea, usually mild | Fish 1 | Full |
| Triglycerides about 15%; coronary events 1 in 167, low certainty; stroke, deaths, all heart events: little or no effect; arrhythmia overall no difference; no change in other blood fats (also Fish 1); 12 to 88 months | Fish 6 | Abstract |
| Raised triglycerides or heart disease may benefit; seafood evidence stronger; memory mixed | Fish 1 | Full |
| Feeling alone does not settle it; dry eyes and joint pain studied, results mixed; prescription omega-3 is not the supplement | Fish 1 | Reviewer |
| Diet, weight and medicines also move triglycerides | Fish 1 | Full |
| Atrial fibrillation slightly more, clearer at higher amounts | Fish 5 | Abstract; full text by reviewer |
| 35 trials: clearly more only with high heart risk and a high amount; lower amounts no clear rise | Fish 9 | Reviewer |
| Two a day with food; iodine, blood thinner, surgery; 1000 / 640 / 550 | Fish 3 | Reviewer; not matched to the bottle |
| 11 labels at 300 mg | Fish 8 | Reviewer |
| Tell the doctor before surgery; no fixed interval, no basis found for breaks | Fish 7, Mg 7 | Research 04, 2026-12-22 |
| Magnesium's roles, foods, true lack rare, older adults absorb less, not advised for blood pressure, heart disease, diabetes, kidneys | Mg 1 | Full |
| 155 people, four weeks, −3.9 against −2.3, small effect, up to 65, no chronic illness, capsules before bed | Mg 2 | Results and adverse events; full text by reviewer |
| Cramps: five trials, mostly older adults, unlikely to help; pregnancy unclear | Mg 3 | Abstract |
| Other forms and sleep: low quality, conflicting; diarrhea, nausea, cramping; extreme intakes: irregular heartbeat, cardiac arrest | Mg 4 | Section |
| 151 older adults, about 17 minutes sooner, low to very low quality | Mg 10 | Abstract, by reviewer |
| Gentle on the stomach: two small comparisons, not settled | Mg 11, 12 | Reviewer |
| Thyroid medicine: ask. The labels read name antacids with magnesium, not a supplement | Mg 13 | Reviewer |
| Ask about spacing; antacids can hold magnesium | Mg 5 | Revision 2 and reviewer |
| Bottle front: 250 per three, relaxation, mood balance, no mention of sleep | Mg 6 | Photo, read |
| Multivitamin holds a little magnesium | Mg 6 | Reviewer; bottle not matched |
| 60% and 14%, about 1800 mg | Mg 8 | Reviewer; our arithmetic, assumes pure glycinate |
| Absorption: partner matters less than thought | Mg 9 | Reviewer |
| Why people take either; diary items for sleep | Editorial assumption, no survey read | none |

Conflict left visible: MedlinePlus (Fish 2) is more favourable on heart, stroke and rhythm than the pooled trials. The copy follows the trials and says so in the source list.

### Checks

3.2: the md and html texts compared by script (same), no semicolon and no 01 §4.9 connective in the reader's text, counts within budget in every answer state, each supplement's three screens rendered in headless Chrome and looked at. The list below is from revision 3.

- Blacklist of 01 §4.9, dose, safety and make-up wording searched by script in the full text: no hits. 咩 is not used in the copy (only in the page title, as the product name).
- Rendered in headless Chrome and looked at: first view, choosing, all 15 answer states on sheet and article, everything open, both figures. Keyboard run on fish oil (open, choose, sub-choose, change, open and close a part). Reduced motion removes the animations. No sideways scroll at 390 px. Tap targets 44 px or more.
- Not checked: a real phone, a screen reader, a real reader.

### Still needs a person

- **Pharmacist:** both boxes, thyroid medicine included; fish oil with 华法林 or 阿司匹林, before surgery, with a rhythm history; what the iodine warning means; kidneys and magnesium; whether the antibiotic, bone-medicine and thyroid-medicine spacing applies to this product.
- **Real bottles:** fish oil back label (amount, warnings, gelatin); all of the magnesium back label (amount a day, what form it is, warnings).

### Full text, revision 3.3

Amended 2026-12-23: an abstract no longer carries a finding. Fish 6 (Cochrane omega-3) now supports only an open question; Mg 3 (Cochrane cramps) was opened in full text and keeps its findings. The table above describes the text before this change.

Reworded 2026-12-23: plainer, professional Chinese on the owner's decision. No claim, number or source was added or removed, and a pharmacist still has not reviewed it.

### 鱼油

**Today**　Omega-3 脂肪酸是细胞膜的组成成分

**Sheet**

> **先问医生**　服用抗血栓药（华法林、阿司匹林）、准备手术、对鱼或碘过敏、曾有心律不齐。
>
> 鱼油含 Omega-3 脂肪酸，细胞膜需要它。常有人为心脏、血脂服用。
>
> 你为什么开始服用它？　选择　跳过
>
> - **作用与依据**（part 3）甘油三酯（一种血脂）有所下降。预防冠心病：作用很小。预防中风：未见明显作用。
> - **判断效果**（part 4）凭感觉无法判断，血脂需验血。
> - **如何服用**（part 5）公开标签资料：每日两粒，随餐。未与你这瓶核对。
> - **服用多久**（part 7）用新药或手术前，请先咨询。
>
> **读整篇**　整理于 2026-12-23，未经药师审阅

**Article: 服用鱼油没有明显感觉，如何知道是否有用？**

> **先问医生**
> - 正在服用抗血栓药物（如华法林、阿司匹林），准备手术，或对碘过敏。[3]
> - 对鱼过敏：鱼油和胶囊壳（鱼明胶）均来自鱼。[4]
> - 曾有心律不齐或心脏疾病。[5]

**1 鱼油是什么？**

> 鱼油含有 Omega-3 脂肪酸，海鱼中含量较多。它是细胞膜的组成成分，在大脑和眼睛中尤其多。人体自身合成很少，主要依靠饮食摄入。[2][10]

展开：

大脑中含有 Omega-3，不代表多服用就会更聪明。关于记忆力的研究，见“作用与依据”。

Omega-3 有多种。鱼油中研究最多的是 EPA 和 DHA，查看标签时认识这两个名称即可。亚麻籽和核桃中的是另一种，称为 ALA。[1]

**2 常见的服用目的**

> 这一瓶正面标注了心脏、大脑和免疫，这是厂商的表述。常被提到的还有血脂。[4]

展开：

原文为“为了心脏、大脑和免疫健康”，并未声称可以治疗疾病。

也有人因医生建议或家人推荐而服用。可以根据服用原因，先看相应的内容。

**3 作用与依据**

> **依据较明确：**血液中的甘油三酯（一种血脂）会有所下降，平均约 15%。胆固醇和其他血脂未见变化。[1]正在服用降脂药的人，不要用鱼油代替药物。[1]
>
> **作用很小：**一份汇总纳入 86 项试验，补充一至七年后，冠心病发作的人数略少。这一结果的依据仍然有限。[1]
>
> **未见作用：**预防中风方面，未见明显作用。[1]能否延长寿命？已有研究关注这一问题，我们还没读到全文，先不下结论。[6]

展开：

关于甘油三酯，这一瓶能降低多少无法确定。部分处方药也由 Omega-3 制成，但成分与补充剂不同，药物的效果不能直接套用。有资料认为，原本偏高的人可能适用，请与医生商量。[1]

关于冠心病，结果来自十六万多人的合并数据。有资料认为，已有心脏病的人可能受益，但依据仍然有限，需要由医生评估。[1]

是否有助于记忆力，尚无定论。有的汇总在未患病的人群中观察到初步迹象。另一份汇总针对已患阿尔茨海默病的人，未见作用。[1]

改为多吃鱼可以吗？在部分健康问题上，吃海鲜的依据强于服用胶囊。鱼类不只含有油脂，吃鱼时往往还会替代其他菜肴。[1]

**4 没有感觉，代表没有作用吗？**

> 仅凭感觉，无法判断鱼油是否有作用。甘油三酯是否下降，需要验血才能知道。眼睛干涩和关节疼痛也有研究，但结果不一，尚不能下结论。[1]

展开：

验血数值下降，也不一定是鱼油的作用。同一时期饮食变清淡、体重下降或服用其他药物，都会影响这一数值。

如有化验单，可以带给医生并询问：“按我的血脂情况，鱼油对我有没有用？”

可以自行留意的是有无不适：口中腥味、烧心、腹泻。

**5 如何服用？**

> 公开标签库中，同名产品的记录为：每日两粒，随餐服用。[3] 〔未核对〕 这是公开标签资料，尚未与你这一瓶核对。请以瓶身为准。

展开：

标注“未核对”，是因为两处信息不一致。瓶身正面标注鱼明胶胶囊，记录中仅写明胶，可能不是同一版标签。请查看瓶身背面确认。

记录未说明随早餐还是晚餐服用。如医生另有交代，请遵医嘱。

**6 可能的不适与风险**

> 常见的有口中腥味、烧心和腹泻，多半较轻。[1]心律问题需要重视：几项大型试验中，服用者出现房颤（一种心律不齐）的人数略多，剂量较大时更明显。[5]

展开：

上述“略多”，是七项大型试验合并后的结果。[5]2026 年，一份更大的汇总纳入了 35 项试验。房颤明显增加的，是原本心脏风险较高且剂量较大的人。剂量较小者未见明显增加，但也不能完全排除。该汇总有作者在销售 Omega-3 的公司任职。[9]

曾有心律问题的人，服用前请先咨询医生。

如感到心慌或心跳忽快忽慢，请就医，不要自行判断是否由鱼油引起。

**7 需要一直服用吗？**

> 应服用多久，未查到明确的期限。开始服用新药、准备手术、查出心脏问题，或日常吃鱼增多时，请携带瓶身重新咨询。

展开：

已读到的试验中，最长的持续七年多。[1]更长时间的影响，没有读到资料。间歇服用也没有读到依据。

如需手术，请尽早告知医生正在服用的所有药物和补剂，是否停用、何时停用由医生决定。[7]

平时就诊时也可以询问：“我当初因为这个原因开始服用，现在是否还有需要？”

**8 标注 1000 和 1280，有什么区别？**

> 标注 1000 的，指一整粒鱼油的重量。你这一瓶标注的 1280，指两粒鱼油中 Omega-3 的含量。

展开：

一粒鱼油总重约 1000 毫克，其中 Omega-3 为 640 毫克。在这 640 毫克中，EPA 和 DHA 共 550 毫克。其余为其他脂肪，也会一并摄入。[3] 〔未核对〕

〔图〕图下：数字来自公开标签资料，尚未与你这一瓶核对。

比较两瓶鱼油时，先看成分表顶部的 Serving Size（按几粒计算），再看 EPA 和 DHA。我们在标签库中查看了 11 瓶标注 1000 毫克的鱼油，每粒的 Omega-3 均为 300 毫克，其中九瓶未标注 EPA 和 DHA 的含量。[8]

EPA 和 DHA 的含量高低，影响的是同样的量需要服用几粒，不能说明哪一瓶更好。

**9 参考资料与日期**

> 10 份资料，部分读了全文，部分只读了摘要，整理于 2026-12-23。尚未经药师审阅。

1. [NIH NCCIH《Omega-3 补充剂须知》，2024 年 11 月更新](https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know)。全文已读 · 它还引了 2019 年的一份汇总，里面心梗少一些，和 2021 年的一份，里面只有两项量大的试验中风少一些，还下不了结论。用在：研究得最多的是 EPA 和 DHA，甘油三酯、冠心病、中风，甘油三酯偏高或有心脏病的人，试验最长 88 个月，记性，吃鱼和吃胶囊，常见不适
2. [MedlinePlus 医学百科《Omega-3 脂肪》](https://medlineplus.gov/ency/patientinstructions/000767.htm)。全文已读 · 它对心脏和中风说得更乐观，还说能减少心律不齐，这几条跟第 1、5 份走。用在：需要从饮食摄入。原文提到构成脑细胞需要它，这里未引用，以免误解为可以补脑
3. [美国 NIH 标签库 321716 号，Nordic Naturals Ultimate Omega](https://api.ods.od.nih.gov/dsld/v9/label/321716)。记录全文已读 · 还没和你这瓶对过。提醒里写的是「血液稀释药」，没点名，华法林、阿司匹林是我们举的例子，1000 是约数。用在：一天两粒、随餐，问医生的提醒，一粒里的三个数
4. 瓶子正面的照片。已读。用在：1280 是每两粒的数，鱼明胶，还有心脏、大脑和免疫那几个词。对鱼过敏先问，这条是我们加的
5. [Gencer 等，七项试验的汇总，Circulation 2021](https://pubmed.ncbi.nlm.nih.gov/34612056/)。全文已读（作者稿，准确性审稿人读的），这一稿重读了摘要。用在：房颤略多，量大的更明显。没有一项正好试过这瓶的量
6. [Cochrane 汇总 CD003177，2020 年，86 项试验](https://pubmed.ncbi.nlm.nih.gov/32114706/)。只读了摘要，全文没能打开，所以不拿它下结论。用在：能否延长寿命，暂不下结论
7. [NIH NCCIH《聪明地用补充剂》和补充剂停用与复查的研究笔记（docs/research/04）](https://www.nccih.nih.gov/health/using-dietary-supplements-wisely)。全文已读（写研究笔记时）。用在：手术前早点告诉医生，没找到歇一阵的依据，也没找到固定的期限
8. [标签库里 11 瓶名叫 Fish Oil 1000 mg 的记录](https://dsld.od.nih.gov/)。记录全文已读 · 搜索结果里靠前的 11 瓶，不是抽样。用在：一粒 300 毫克 Omega-3，九瓶没列 EPA 和 DHA
9. [Abuknesha 等，35 项试验的汇总，2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13489779/)。全文已打开，读了方法、结果和局限（准确性审稿人读的）· 一位作者在卖 Omega-3 的公司任职。用在：房颤：心脏风险高、量又大的人里明显变多，量小的没看到明显增加
10. [俄勒冈州立大学 Linus Pauling 研究所《必需脂肪酸》](https://lpi.oregonstate.edu/mic/other-nutrients/essential-fatty-acids)。细胞膜、视网膜和合成几节已读。用在：细胞膜里有这类油脂，大脑和眼睛里多，身体自己造得很少

未读到的资料：NIH ODS 的鱼油说明（网站拒绝访问）、第 6 份的全文，以及这一瓶背面的标签。

**Answer → opening line, what moves up**

| Answer | Line | Sheet rows first | Article parts first |
|---|---|---|---|
| 医生建议 | 用量和服用时长请遵医嘱。 | 如何服用、服用多久 | 5, 7 |
| 家人推荐 | 家人推荐的补剂，也需要查看依据。 | 作用与依据 | 2, 3 |
| 心脏 | 与心脏有关的内容已排在前面。 | 作用与依据、判断效果 | 3, 4 (heart, stroke line first) |
| 血脂 | 关于血脂，请先看甘油三酯。 | 作用与依据、判断效果 | 3, 4 (tg line first) |
| 记忆力 | 是否有助于记忆力，尚无定论。 | 作用与依据 | 3 (memory line first) |
| 其他 | 你关注的问题，可能尚未查阅。 | 作用与依据 | 3 |
| 日常保养 | 部分问题上，吃鱼比胶囊更有依据。 | 作用与依据、服用多久 | 3, 7 (food line first) |
| 不清楚 | 可以先了解鱼油是什么。 | first sentence highlighted | 1 |

### 甘氨酸镁

**Today**　肌肉活动和心跳都需要镁

**Sheet**

> **请先咨询**　肾功能不佳，请咨询医生。服用抗生素、骨质疏松或甲状腺药物，请问药师是否错开。胃药、泻药也可能含镁。
>
> 神经传导、肌肉收缩和心跳都需要镁。
>
> 你为什么开始服用它？　选择　跳过
>
> - **帮助睡眠**（part 3）甘氨酸镁只读到一项试验，作用很小，尚无定论。
> - **防腿抽筋**（part 3）中老年人的试验中，多半无帮助。
> - **判断效果**（part 4）未必因为镁，未服用者也有改善。
> - **如何服用**（part 5）尚未核实，请看瓶身背面。
> - **服用多久**（part 7）问题解决或用新药，请再问。
>
> **读整篇**　整理于 2026-12-23，未经药师审阅

**Article: 镁能帮助睡眠、防止抽筋吗？**

> **请先咨询**
> - 肾功能不佳：请先咨询医生。镁过量时，肾功能不佳的人更容易出现问题。[1]
> - 正在服用抗生素，或治疗骨质疏松、甲状腺的药物：请咨询药师是否需要与镁错开时间。[5][13]
> - 复合维生素、胃药和泻药也可能含镁，请一并带去咨询药师。[1][5][6]

**1 镁在身体中的作用**

> 肌肉收缩和放松都需要镁，心跳也是如此。神经传导和骨骼健康同样需要它。镁是一种矿物质，绿叶菜、豆类和坚果中都含有。[1]

展开：

有些人日常摄入不足，但真正缺镁的情况少见。年龄增长后，吸收会有所下降。是否缺镁，请由医生判断。[1]

食物中的镁主要来自深绿色叶菜。香蕉、牛油果、杏仁、腰果、豆腐、糙米和牛奶中也含有。[1]

**2 常见的服用目的**

> 常见的说法是助眠和防抽筋。但这一瓶正面没有提到睡眠，标注的是肌肉放松和心情平衡。[6]

展开：

瓶身正面还标注了心血管健康。以上均为厂商的表述。美国面向公众的医学百科 MedlinePlus 指出，镁对高血压、心脏病和糖尿病的作用仍在研究中，目前不建议为这些疾病服用镁补充剂。[1]

因这些原因服用的人，可以携带瓶身咨询医生。

**3 作用与依据**

> **帮助睡眠：**专门针对甘氨酸镁的试验，只读到一项，作用很小，尚无定论。[2]
>
> **防止腿抽筋：**五项试验合并来看，参加者多为中老年人，镁多半没有帮助。[3]

展开：

该试验纳入 155 名睡眠不佳的人，均无慢性病，最大 65 岁，服用四周。失眠程度按量表评分，满分 28 分，越低表示睡眠越好。服用镁的一组下降 3.9 分，服用不含镁胶囊的一组下降 2.3 分。[2]

其他形式的镁也有研究，但质量不高，结论不一。[4]一份汇总纳入 151 名老年人，服用镁的人约早 17 分钟入睡，但试验质量低，不足以作为依据。[10]

在抽筋的试验中，四周后，服用与未服用镁的人每周抽筋次数相近。这一问题已有研究，未见明显作用。[3]

孕期抽筋需要另外看待，几项试验结果不一。如腿部经常抽筋，请专门告知医生。[3]

**4 睡眠改善，是镁的作用吗？**

> 不一定。在上述助眠试验中，服用不含镁胶囊的人睡眠也有改善，改善的分数超过镁组的一半。[2]

展开：

睡眠本来就时好时坏。如需观察，可以记录能够计数的内容：入睡所需时间、夜间醒来次数和抽筋次数。

即使记录详细，也无法区分是镁的作用，还是天气转凉或下午少喝一杯茶的影响。但与医生沟通时，这些记录比“好像好一些”更有用。

没有变化也是一种结果，如实告知医生即可。

**5 如何服用？**

> 每日用量和服用方式尚未核实。请以瓶身背面为准，如有疑问请咨询药师。瓶身正面标注的 250 毫克镁，是三粒的合计含量。[6]

展开：

厂商页面无法打开，瓶身背面的标签也尚未读到，因此暂时无法说明。

必须在睡前服用吗？上述助眠试验安排在睡前服用，但没有与其他时间比较，无法判断睡前是否更好。请以标签为准，如有疑问请咨询药师。

**6 过量与不适**

> 最容易察觉的是腹泻、恶心和腹部绞痛。[4]常有人说甘氨酸镁不伤肠胃，但真正做过比较的研究很少，人数也少，尚无定论。[11][12]

展开：

如肠胃持续不适，请携带瓶身咨询。镁的摄入量需要合并计算，包括这一瓶、复合维生素、胃药和泻药。

摄入量极大时，会出现心律紊乱，严重时心跳停止。镁过量，多半是因为补充剂或含镁的泻药服用过多。[1][4]

有几类药物需要咨询药师是否错开时间，例如环丙沙星（抗生素）、阿仑膦酸钠（治疗骨质疏松）和左甲状腺素（治疗甲状腺疾病）。请对照家中的药盒，名称不同的同类药物也需要咨询。[5][13]

**7 需要服用多久？**

> 上述助眠试验只持续四周，服用数年的影响没有读到资料。如最初的问题已经解决，请咨询是否还要服用。开始服用新药、肾功能有变化或准备手术时，也请咨询。

展开：

如问题仍在且没有改善，也可以询问医生：“它对我到底有没有用？”长期睡眠不佳，请单独就诊，不要只依靠镁。

如豆类和绿叶菜比以前吃得多，也可以一并告知。

服用几周、停用几周的说法，没找到依据。[7]

**8 三粒胶囊中都是镁吗？**

> 不全是。镁不会单独存在，需要与其他成分结合，在甘氨酸镁中就是甘氨酸。名称最后的“镁”字，指的才是镁。[8]

展开：

结合成分的重量不同。氧很轻，氧化镁中六成是镁。甘氨酸重得多，且一个镁需要结合两个甘氨酸，因此甘氨酸镁中的镁只占一成四。[8]

〔图〕图下：按纯的甘氨酸镁计算，这一瓶的背面还没读到。

这一瓶是否全部为甘氨酸镁，需要查看瓶身背面。可以携带瓶身询问药师：“其中有没有掺入其他形式的镁？”

购买时，请确认标注的数字是镁的含量，还是包括结合成分的总重量。重量多少，不代表品质高低。

瓶身正面还标注“高吸收”。比较不同形式镁的研究不多，结果也不一致。有一篇综述认为，与哪种成分结合，没有普遍认为的那么重要。[9]

**9 参考资料与日期**

> 12 份资料，以及我们的一份研究笔记，部分读了全文，部分只读了摘要，整理于 2026-12-23。尚未经药师审阅。

1. [MedlinePlus 医学百科《饮食中的镁》，2025-01-21 审阅](https://medlineplus.gov/ency/article/002423.htm)。全文已读。用在：身体用镁做什么，食物，缺镁少见，不建议为心脏病等吃，肾，镁过多的来路
2. [Schuster 等，甘氨酸镁与睡眠的随机试验，2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12412596/)。全文已读（准确性审稿人读的），这一稿重读了结果和不适两节 · 一位作者的公司接受保健品企业经费，肾不好的人没有参加，别的几项量表没看到差别。用在：155 人、四周、3.9 分对 2.3 分、效果小。「一半多」是我们算的
3. [Cochrane 汇总 CD009402，2020 年，镁与抽筋](https://pmc.ncbi.nlm.nih.gov/articles/PMC8094171/)。全文已打开，读了结果和讨论 · 把握中等，用的是各种镁，不专指甘氨酸镁，其中一项是打点滴。用在：中老年人的五项试验，孕期说法不一
4. [NIH NCCIH《睡眠问题须知》，镁一节](https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches)。这一节已读。用在：其他形式的镁与睡眠，腹泻、恶心、绞痛，摄入量极大时心律紊乱、心跳停止
5. [MedlinePlus 药物信息：环丙沙星、阿仑膦酸钠](https://medlineplus.gov/druginfo/meds/a688016.html)。相关段落已读（写第二稿时）· 两页都没点名镁补充剂。用在：错开时间，问药师
6. [瓶子正面的照片，和标签库 295321 号（复合维生素）](https://api.ods.od.nih.gov/dsld/v9/label/295321)。照片已读，记录全文已读，还没和瓶子对过。用在：每三粒 250 毫克，肌肉放松、心情平衡、心血管，没提睡觉，高吸收。复合维生素里也有一点镁
7. 补充剂停用与复查的研究笔记（docs/research/04）。研究笔记，列了各份资料的阅读情况。用在：没找到歇一阵的依据，也没找到固定的期限
8. [PubChem 分子量记录：氧化镁、柠檬酸镁、甘氨酸镁](https://pubchem.ncbi.nlm.nih.gov/)。记录已读 · 占比是我们自己算的。用在：六成、一成四
9. [Schuchardt 与 Hahn，镁的吸收综述，2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5652077/)。全文已读（写第二稿时）· 没有点名甘氨酸镁。用在：与哪种成分结合，没有普遍认为的那么重要
10. [Mah 等，镁与老年人睡眠的汇总，2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8053283/)。全文已打开，读了结果和局限 · 质量低，有的很低。用在：151 位老年人，入睡快了大约 17 分钟
11. [Schuette 等，甘氨酸镁和氧化镁的比较，1994](https://pubmed.ncbi.nlm.nih.gov/7815675/)。只读了摘要（准确性审稿人读的）· 12 个做过肠道手术的人。用在：不伤肠胃：在这一项研究中，不适比氧化镁少一些
12. [Pajuelo 等，几种镁的比较，2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11677548/)。读了讲不适的几节（准确性审稿人读的）· 40 个健康人，厂家出钱。用在：不伤肠胃：在这一项研究中，服用甘氨酸镁后感到胃部沉重的人，比服用厂家自有产品的多
13. [DailyMed，左甲状腺素的药品说明](https://dailymed.nlm.nih.gov/)。相关段落已读（准确性审稿人读的）· 点名的是含镁的胃药，没点名镁补充剂。用在：治甲状腺的药，问药师要不要错开

未读到的资料：这一瓶背面的标签和注意事项，以及厂商页面和 NIH ODS 的镁说明（均拒绝访问）。

**Answer → opening line, what moves up**

| Answer | Line | Sheet rows first | Article parts first |
|---|---|---|---|
| 医生建议 | 先看如何服用，如有疑问请咨询医生。 | 如何服用、服用多久 | 5, 6 |
| 家人推荐 | 先看两种常见的说法是否有依据。 | 帮助睡眠、防腿抽筋 | 3 |
| 睡眠 | 关于睡眠，请先看助眠的依据。 | 帮助睡眠、判断效果 | 3, 4 (sleep line first) |
| 抽筋 | 关于抽筋，研究结果比睡眠更明确。 | 防腿抽筋、服用多久 | 3, 7 (cramp line first) |
| 其他 | 仅细查睡眠和抽筋，其他请问药师。 | 服用多久 | 2, 7 |
| 日常保养 | 绿叶菜、豆类和坚果中也含有镁。 | 服用多久 | 1, 7 (food line first) |
| 不清楚 | 可以先了解镁的作用。 | first sentence highlighted | 1 |

---

# Revision 2, kept for comparison

Superseded by revision 3 above. The text below is unchanged; "current", "this revision" and "next" in it refer to revision 2.

## 03 · 鱼油和甘氨酸镁：两个改写的例子（第二稿）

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
