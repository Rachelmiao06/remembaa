# 02 · Audit of the current content, as the reader meets it

Captured 2026-12-22, 23:35 to 23:37 EST, branch `iteration-1` with uncommitted work in `src/features/today` and `journal` (another agent was editing; the UI may have moved since). Headless Chrome over DevTools, 390×844, `http://127.0.0.1:3210`. Onboarding was not clicked through: I seeded `pill-reminder-prototype-v1` with `{onboarded:true, routineSince:today, photo:"sample"}` and let `hydrate()` fill the sample routine; medicine questions unanswered (the default). Counts are Han characters only (digits, Latin and punctuation excluded), measured on the rendered DOM. Reading time is given at 300 字/分 (fluent adult, plain prose) and 200 字/分 (older reader, phone, dense labels). Screenshots: `screens/` (16 files, 2.5 MB), all looked at.

## 1 · What the reader sees

### 1.1 Today (`screens/today-full.webp`, 2,394 px = 2.8 screens, 358 字)
Each of six rows shows, in order: kicker「稍早的，还没记」(14 px, medium) → name (25 px black; 32 px in the butter band) → glance line (17 px regular) → 「资料上写的，还没对过瓶身」(17 px grey) → amount numeral (36 px) + unit + 「随餐吃」→ status tag「未核对」(14 px, dotted underline) → checkbox.
- Glance lines, verbatim: 复合维生素「维生素量很小，身体运转却离不开」(14) · 鱼油「搭建脑细胞要用到的一种脂肪」(13) · BioSil 胶原「硅在身体里的作用，还没有定论」(13, shown twice) · 茶氨酸「茶里的氨基酸，可能影响大脑信号」(14) · 甘氨酸镁「帮肌肉和神经正常工作」(10).
- Metadata on this one screen: 12 (「资料上写的，还没对过瓶身」×6 + 「未核对」×6) = 84 of 358 字, 23% of everything she reads. The grey sentence is the same size as the glance line and sits between the explanation and the amount.
- Only the first item has a visible way in: 「为什么吃它」(underlined, inside the glance). On the other five rows the whole text block is tappable with no affordance.

### 1.2 The sheet after a tap (5 sheets; `screens/sheet-*-full.webp`, first screen `sheet-multivitamin-first.webp`)
Identical skeleton, in order (weights from computed style):
1. Name, 30 px black · 「关上」
2. Kicker「这一次」+ links「今天不吃」「不确定吃没吃」(the band item adds「过会儿再提醒」)
3. H3「带去问药师的事」20 px black → grey note「还没回答用药的问题，所以这里什么都没核对。下面每一条都可能和你有关。」(31) → the warning in 17 px regular → 14 px grey「来源：… 这条依据的瓶身信息还没核对」. Absent for BioSil.
4. Kicker「三十秒看懂」
5. Three times: H3 question (20 px black) → answer (17 px regular) → 14 px grey line: kind label · 「来源：…」· status tag (「读过来源」/「还没核对」)
6. Link「读完整的一篇」

| Sheet | Answers (字) | Whole sheet | 字 before first explanatory sentence | Metadata items | Height / visible | Read time 300 / 200 |
|---|---|---|---|---|---|---|
| 复合维生素 | 47+41+50 = 138 | 338 | 116 (9 blocks) | 12 | 1040 / 716 px | 68 s / 101 s |
| 鱼油 | 43+38+49 = 130 | 335 | 117 (9) | 12 | 1035 / 716 | 67 s / 100 s |
| BioSil 胶原 | 56+34+40 = 130 | 257 | 30 (5) | 9 | 825 / 716 | 51 s / 77 s |
| 甘氨酸镁 | 52+29+54 = 135 | 343 | 123 (9) | 12 | 993 / 716 | 69 s / 103 s |
| 茶氨酸 | 71+25+36 = 132 | 356 | 144 (11) | 14 | 1090 / 716 | 71 s / 107 s |

「三十秒看懂」is true only of the three answers alone at 300 字/分 (26 to 28 s). Of the metadata items, 3 (5 for 茶氨酸, 0 for BioSil) come before the first explanatory sentence. On the first screen the third question and the article link are below the fold in all five.

Pharmacist lines, verbatim: 复合维生素「里面含维生素 K。在吃抗凝药（比如华法林）的话，先问医生或药师。」· 鱼油「在吃抗凝药的话先问医生。NIH 提到，大剂量鱼油和华法林一起可能增加出血风险。」· 甘氨酸镁「镁会影响一些药的吸收，比如某些抗生素和治骨质疏松的药。问药师要不要错开时间。」· 茶氨酸「茶氨酸可能让血压降低。在吃降压药的话，先问医生或药师。」「在吃安眠或镇静类的药，也先问一下。」

Answers, verbatim (Q1「身体为什么需要它？」· Q2 the schedule question · Q3「时间真的要紧吗？」), each followed by its grey line:
- **复合维生素** Q1「维生素像机器里的小螺丝：用量很小，可少了哪一颗，身体的一些日常工作就做不顺。多数人主要从饭菜里得到它们。」[它在身体里做什么 · MedlinePlus 医学百科：维生素 · 读过来源] Q2「为什么放在早上？」「商品页面写随不随餐都可以，所以什么时候吃都行。放在早上只是为了和别的一起，少记一次，可以调。」[这份安排的选择 · 商品页面（还没对着瓶子核对）· 还没核对] Q3「我们读到的资料没有说哪个钟点更好。资料提到，维生素 A、D、E、K 和含油脂的食物一起更容易吸收；这一瓶具体怎么吃，以瓶身为准。」[研究支持的 · 读过来源]
- **鱼油** Q1「Omega-3 是一类脂肪。身体用它搭建脑细胞，还有别的重要用途，可是自己造不出来，只能从吃的东西里得到，比如鱼。」Q2「为什么跟着早饭？」「商品页面写随餐吃，所以跟着一顿饭。放在早饭还是晚饭都可以，选早饭只是为了和别的一起。」Q3「跟哪一餐并不要紧，那是图方便。至于为什么要随餐，我们读到的资料没有解释；这是商品页面的写法，还没对着瓶子核对。」[还不确定的 · 还没核对]
- **BioSil 胶原** Q1「说实话，还不清楚。美国国家科学院的营养参考表写的是：没有理由往补充剂里加硅。这一瓶的主要成分是不是硅，要读了背面标签才知道。」[还不确定的 · 读过来源] Q2「为什么早晚各一次？」「商品页面写每天 2 次、每次 1 粒，随不随餐都可以，所以早晚各一次。这还没对着瓶子核对。」Q3「分成早晚，是照着商品页面写的一天两次。具体几点、饭前还是饭后，我们没有读到说它要紧的资料。」
- **甘氨酸镁** Q1「镁参与身体里 300 多种化学反应。可以把它想成很多道工序都要用到的帮手：肌肉和神经正常工作、心跳平稳、骨头结实，都有它的份。」Q2「为什么跟着晚饭？」「商品页面写随餐吃，所以跟着一顿饭。放在晚饭是图方便，可以换到早饭。」Q3「跟哪一餐并不要紧。如果是冲着助眠才想放在晚上：NIH 的资料说，镁对失眠的研究很少，质量不高，结论也不一致。所以放在晚上只是方便。」
- **茶氨酸** Q1「茶氨酸不像维生素那样是必需品，资料里没有提到缺了它会怎样。它是茶叶和一些蘑菇里的一种氨基酸，长得像大脑里传递信号的谷氨酸，可能因此影响大脑里的一些信号。」Q2「为什么放在下午、两餐之间？」「商品页面写空腹吃，所以放在两餐之间。这还没对着瓶子核对。」Q3「不太清楚。MedlinePlus 写的是：没有已知的和食物的相互作用。空腹这一条来自商品页面，以瓶身为准。」

### 1.3 Journal index (`screens/journal-index.webp`, 1,813 px)
「我的手记」(62 px black) · kicker「吃什么 · 为什么 · 怎么吃」· 「我，每天吃 5 样，分 3 次。早饭八点，晚饭六点半。」· week strip · 「我的补剂 5 样」: per item a numeral, the name (25 px black; first item 36 px) and the same glance line as Today with「用量未核对」appended (5 of 5 rows). Only the first item has the link「读这一篇」; the other four rows are tappable without saying so. No row says what the article will tell her.

### 1.4 The five articles (`screens/article-*-full.webp`; every collapsible opened, including「管理这一样」)
All 73 literacy paragraphs render the strings in `src/lib/literacy.ts:157-380` unchanged (checked programmatically, 73/73), so the verbatim body text is that file; reproducing it would exceed this document. The rendered order, identical in all five:

1. Kicker「我的补剂 · 第一篇」→ H1 54 px black「复合维生素，到底在补什么？」→ grey「来源 6 条 · 待药师看过」→ lead (21 px display): glance line +「有没有用、适不适合你，这篇陪你弄明白，再带着问题去问药师。」
2. Pink panel: bottle photo, amount numeral,「一天 1 次」,「随不随餐都可以」,「资料上写的，还没对过瓶身」, tag「未核对」
3. (BioSil only)「这一瓶还没确认是不是 BioSil。下面的内容，只在对着瓶子确认之后才适用。」
4. 15 px grey:「每段前面的小字，说的是这段话的来路：身体里的作用、研究怎么说、瓶身写的、这份安排选的，还是还不确定。」
5. Sections, numeral 62 px + title 30 px black: **1 认识它** · **2 能期待什么** (five H3s, 20 px black: 它在身体里做什么 / 本来就吃够的人，再补有没有用 / 有证据支持的 / 还不确定，或者主要是宣传 / 会不会有感觉) · **3 怎么吃、为什么** · **4 要留意的** · **5 食物里也有**. Sections 3 to 5 are collapsed on arrival; the toggle reads「open」/「close」in English. Every paragraph is: kicker label (14 px) → [H3] → body (17 px, line-height 1.75) → 15 px grey「来源：…」[+「还没核对」].
6. H2 blocks, always open: 为什么排在这个时间 · 重叠的成分 · 带去问药师 · 要不要继续吃 · 记过的 · (collapsed) 管理这一样.

| Article | Five sections (字) by section | Rendered, all open | As it arrives | Metadata blocks | Length | Read time 300 / 200 |
|---|---|---|---|---|---|---|
| 复合维生素 | 697 = 154 / 203 / 82 / 184 / 74 (17 段, 4 未核对) | 1,896 | 1,132 | 46 | 7,425 px, 8.8 screens | 6.3 / 9.5 min |
| 鱼油 | 585 = 82 / 243 / 67 / 109 / 84 (15 段, 6) | 1,693 | 1,029 | 40 | 7,052 px, 8.4 | 5.6 / 8.5 |
| BioSil 胶原 | 458 = 63 / 219 / 52 / 101 / 23 (12 段, 11) | 1,582 | 1,053 | 35 | 6,775 px, 8.0 | 5.3 / 7.9 |
| 甘氨酸镁 | 626 = 67 / 258 / 66 / 188 / 47 (15 段, 5) | 1,808 | 1,088 | 42 | 7,251 px, 8.6 | 6.0 / 9.0 |
| 茶氨酸 | 481 = 48 / 237 / 58 / 121 / 17 (14 段, 4) | 1,567 | 1,025 | 40 | 6,756 px, 8.0 | 5.2 / 7.8 |

Only 29% to 37% of what is rendered is the article's own prose; the rest is labels, sources, routine blocks and settings. Before the first body paragraph (y = 1,030 px, i.e. on the second screen) the reader passes 5 metadata items:「来源 6 条 · 待药师看过」,「资料上写的，还没对过瓶身」,「未核对」, the 43-字 explanation of the small labels, and the first kicker label.

### 1.5 The daily tip (`screens/today-tip.webp`)
It appears only after the last item of a time slot is ticked: 「早饭后的，都记好了。」(20 px black) → kicker「今天懂一点」→ question (17 px medium)「瓶上写 250 毫克，是一粒的量吗？」→「不是。瓶身写的是每 3 粒含 250 毫克，3 粒加起来才是这个数。」→ 14 px grey「来源：瓶身正面照片」. 32 字 of content, about 8 s. Nine tips exist (32 to 54 字 each). Observed: the magnesium tip arrived after the breakfast slot, though magnesium is taken after dinner; the tip is marked seen the moment it renders and cannot be found again; `Tip.link` (`literacy.ts:67-77`) is never rendered, so it leads nowhere.

### 1.6 Not on any screen
`src/lib/safety.ts` (40 answers, 8 fixed questions × 5) is imported by no component. Its content is therefore outside this audit, but note before it ships: 16 answers open「X 写的是：」, 8 say「读过的来源没有…」, 8 end「带着瓶子问…」.

## 2 · Repetition, counted
| Pattern | Count |
|---|---|
| Sheet structure (3 questions, same order) | 5 of 5 |
| Sheet headings identical word for word | 10 of 15 (「身体为什么需要它？」×5,「时间真的要紧吗？」×5); the other 5 are one template「为什么…？」 |
| Sheet Q2 answers opening「商品页面写…，所以…」 | 5 of 5 |
| Grey line「来源：商品页面（还没对着瓶子核对）」+ tag「还没核对」(says it twice) | 6 in sheets, 7 in articles |
| Article H1「X，到底在补什么？」and lead ending「有没有用、适不适合你，这篇陪你弄明白，再带着问题去问药师。」 | 5 of 5 each |
| Article section titles / the five H3s under「能期待什么」 | 25 of 25 / 25 of 25 identical |
| Rendered blocks identical in all five articles (name substituted) | 75 of 127 to 148 blocks, 667 字 |
| 「这是厂家的说法，这里只是照抄。」 | 5 (one per article) |
| 「要不要一直吃下去，这里回答不了。…可以这样问医生：」 | 5; then the block「要不要继续吃」says「这件事这里回答不了…」again and offers three more questions: 2 refusals and 4 scripted questions per article |
| Pointers instead of content:「在「带去问药师」里（，这里不重复）」/「在「重叠成分」里」 | 4 / 3 in articles |
| Paragraph openers:「瓶身正面写」/「商品页面写」/「资料提到，」 | 9 / 5 / 4 of 73 |
| The word「资料」(unnamed) | 15 in articles, 6 in sheets |
| 「X 不是 Y，只是 Z」hedges (这不代表…只是… / 这不是说…只是… / 不等于 / 只说明) | 4 in articles |
| 「还没回答用药的问题，所以这里什么都没核对。下面每一条都可能和你有关。」 | 4 sheets + 5 articles |

## 3 · Problems, with examples
**Abstract explanations.** 「镁参与身体里 300 多种化学反应」(`literacy.ts:297`, `:310`; sheet and article): a number with nothing to picture. 「每种维生素在身体里都有自己的工作。长期缺某一种，会带来相应的健康问题。」(`:180`): true of anything. 「可能因此影响大脑里的一些信号」(`:342`).

**Generic benefit statements.** 「帮肌肉和神经正常工作」(`:293`, Today row and Journal index),「身体运转却离不开」(`:158`),「还有别的重要用途」(`:209`) and「也用在别的重要地方」(`:226`),「让心跳平稳，让骨头结实」(`:314`). Four of five glance lines describe the nutrient; none says what it has to do with her.

**Repetitive questions.** Section 2 above. The fixed questions also fail on content: 「身体为什么需要它？」is asked of BioSil (answer:「说实话，还不清楚」) and 茶氨酸 (answer:「不像维生素那样是必需品」); 「本来就吃够的人，再补有没有用」is asked of 茶氨酸, whose answer begins「它不是从「够不够」来谈的营养素」(`:360`), and of BioSil, where the answer is a safety note (the research audit's B3). The H1「到底在补什么？」does not fit either.

**Unnatural Chinese.** 「身体的一些日常工作就做不顺」(`:162`);「它不是从「够不够」来谈的营养素」(`:360`);「资料没有提到吃了会有什么能感觉到的变化」(`:184`);「值得提出来」(×4);「支持免疫、细胞能量和健康老去」(`:176`) and「健康的压力反应」(`:311`), translated label copy; 「待药师看过」under every H1; 「open」/「close」on the toggles (`Article.tsx:43`); untranslated「Advanced Collagen Generator」(`:268`).

**AI-sounding scaffolding.** The app narrating its own filing:「具体的提醒在「带去问药师」里，这里不重复。」(`:192`, `:238`, `:327`, `:371`);「这是一般的知识，不是这一瓶的吃法。」(`:190`);「「可能」是资料的原话。」(`:359`);「那只是数字的对照。」(`:239`);「每段前面的小字，说的是这段话的来路…」(`Article.tsx:103`). Balanced hedges:「这不代表一定没用，只是现在的研究还撑不起这个说法。」(`:362`). 「说实话，」(`:254`). A kicker and an H3 that say the same thing twice in a row:「身体里的作用 / 它在身体里做什么」,「还不确定 / 还不确定，或者主要是宣传」(`screens/article-multivitamin-full.webp`, section 2).

**Unnecessary or repeated disclaimers.** One fact, the label was not checked, is stated per item on Today twice, in each sheet 3 to 6 times, in each article 11 to 18 times (grey sentence, tag, source name, body sentence「这还没对着瓶子核对，以瓶身为准」). In the sheet the pharmacist block opens with a disclaimer about the app (「这里什么都没核对」) before the warning itself.

**Unexplained terms.** 甲基叶酸, 脂溶性, 甘油三酯, EPA / DHA / ALA, 谷氨酸, 氨基酸, 强化食品, 「公开的成人上限」, 美国预防服务工作组, NCCIH, MedlinePlus, 「One Daily」. 甘氨酸镁: nothing says what 甘氨酸 is or why it is in the name. BioSil 胶原: the Today row says「硅在身体里的作用，还没有定论」with nothing linking a bottle named 胶原 to 硅.

**Missing intuitive explanations.** Why 3 粒 of magnesium for 250 毫克; why fish oil goes with a meal (「我们读到的资料没有解释」, `:217`); why 华法林 and 维生素 K pull against each other (stated at `:192`, never explained); how small「量很小」is; what 15% of 甘油三酯 means for a person.

**Missed curiosity.** The questions she would actually ask exist only as tips or deep in section 2: 「茶氨酸真的能让人放松吗？」「吃鱼和吃鱼油是一回事吗？」「名字里有「胶原」，证据怎么样？」(`:432-470`). The bottle promises 放松 and the article quietly says MedlinePlus finds no good evidence (`:362`): that is the most interesting sentence about that bottle and it is the fourth H3 of section 2. 茶氨酸 comes from tea (`:369`) is the last line of the article.

**Scientific oversimplifications.** I rely on `docs/research/06-implementation-audit.md`, Issue 6 table and F1, F2, F15, for these, all still live on screen: O1 glance「搭建脑细胞要用到的一种脂肪」needs qualifying; O2「自己造不出来」(`:209`, `:226`); O3 / G3「跟哪一餐并不要紧」(`:217`, `:305`) has no source; O6 / O11「降低大约 15%」(`:228`, `:485`) without the dose caveat; B4 / B5 / B7「说不出它们的规模和质量」(`:274`) although two small trial abstracts were read; M9 / M14 USPSTF without its population; T7 / T11; J2 the lead「这篇陪你弄明白」(`Article.tsx:84`) overstated, since the article twice says it cannot answer; F15「来源 6 条」counts repository paths and pages that would not open (BioSil: 5 of its 6). F2 confirmed on screen: 鱼油's「要留意的」says the comparison is「在「重叠成分」里」(`:239`) and that block then reads「读到的成分里，它和别的几样没有重叠」. Mine, not in that audit:「NIH 提到，大剂量鱼油…」(`supplements.ts:237`) is shown with the tag that the label is unchecked, when the unchecked thing is the NIH page (the audit's F13 covers the source, not the mislabelled tag).

**Should be visual, is prose.** Per-serving against per-capsule:「是 3 粒加起来的量，不是每一粒」(`:321`, `:233`), while Today shows a bare「3 粒」beside no milligrams. Total fish oil against EPA + DHA: only「1280 毫克 Omega-3」appears, with no picture of capsule ⊃ omega-3 ⊃ EPA + DHA. Overlap: magnesium in two bottles is a sentence with a missing number (「有 1 样的镁含量还没读到，所以加不出总数」). Time of day: the article gives「08:30 早饭后 · 1片」as text in the sixth block; the Today timeline already draws it and the article does not reuse it. Evidence strength: five H3s of equal weight where one scale would do.

## 4 · Order
- **Most likely question first?** No. The entry point says「为什么吃它」; the sheet answers, after 30 to 144 字 of record actions, pharmacist block and kicker, 「身体为什么需要它？」, which is about the nutrient. What the bottle is for, and what she can expect, is in neither the glance nor the sheet; it is in section 2 of the article.
- **Safety early or buried?** Sheet: early, which is right, but visually the weakest element: the warning is 17 px regular under a grey disclaimer, while the three general-knowledge questions get 20 px black headings. Article: buried.「要留意的」is section 4, collapsed, and 2 or 3 of its 2 to 4 paragraphs only point elsewhere; the warning itself (「带去问药师」, the only place it is set in black) starts at 3,900 to 4,700 px, screen 5 to 6 of 8 to 9. The kidney caution for magnesium (`:328`) is the third paragraph of a collapsed section.
- **Does the link say what she will learn?** No.「读完整的一篇」(sheet),「读这一篇」(index, first item only). The H1 is one template. The collapsed section titles are generic nouns.
- **Schedule explained three times:** sheet Q2, article section 3, article block「为什么排在这个时间」, with nearly the same words (「少记一次」×3 for 复合维生素).

## 5 · Ten changes, ranked
| # | Type | Change |
|---|---|---|
| 1 | Structure | Drop the single template. Let each supplement lead with its own real question (what is this bottle for, does 放松 hold up, is 胶原 the same as 硅); a fixed frame of 3 sheet questions, 5 sections and 5 H3s is what reads as machine-made (2: 10 of 15, 25 of 25, 75 shared blocks). |
| 2 | Visual hierarchy | Say「未核对」once per bottle, as one quiet mark, not per line: it is said 12 times on Today, 3 to 6 per sheet, 11 to 18 per article, inside 9 to 14 and 35 to 46 metadata items in all. Collect sources at the end of an article; keep the kind label only where it changes how a sentence should be read. |
| 3 | Structure | Answer the tapped question first:「为什么吃它」→ one or two sentences about this bottle, then the pharmacist line, then record actions. Today the first explanation starts after up to 144 字. |
| 4 | Visual hierarchy | Give the warning the strongest type in the sheet and put it above the fold of the article, written once, in full. Remove the paragraphs that only point to it. |
| 5 | Wording | Replace generic function lines (帮…正常工作, 身体运转离不开, 300 多种化学反应, 重要用途) with one concrete, checkable picture each. |
| 6 | Wording | Remove the app talking about itself and its filing (这里不重复, 这里只是照抄, 这里回答不了 ×2 per article, 每段前面的小字…, 「可能」是资料的原话) and name the source in the sentence instead of「资料」. |
| 7 | Structure | Cut the article to what is about the supplement. 63% to 71% of the page is labels, routine and settings; move 记过的 and 管理这一样 out, merge the three schedule explanations and the two "should I continue" passages. |
| 8 | Visual hierarchy | Draw the four things prose handles badly: 3 粒 = 250 毫克, capsule ⊃ omega-3 ⊃ EPA + DHA, magnesium in two bottles, the day's times. |
| 9 | Wording | Fix the claims the research audit already marked (O1, O2, O3, G3, O6, B4, B5, J2, F15) and the dangling「在「重叠成分」里」(F2); explain or drop each term in the list above. |
| 10 | Structure | Make links and tips earn the tap: say what the article will settle; show a tip about what she just took, let it lead to its article, and keep it findable. The tips are the best-written content in the app (a real question, then「不是。」). |

One before / after per problem type, to make the critique concrete (the editor will write the real ones):
- Wording. Before:「帮肌肉和神经正常工作」. After, in direction only:「小腿抽筋的时候，身体里少的常常就是它」, if a source that was read supports it.
- Structure. Before: sheet opens「这一次 / 带去问药师的事 / 还没回答用药的问题，所以这里什么都没核对…」. After: one sentence answering「为什么吃它」, then「在吃华法林？先问药师」, then the rest.
- Visual hierarchy. Before: 「2 粒 随餐吃 未核对」above「资料上写的，还没对过瓶身」. After: 「2 粒 = 1280 毫克」drawn as two capsules, one small mark for unchecked.

## 6 · Could not open, or did not
- The real onboarding flow (state was seeded instead), so the first-run wording is unaudited here.
- The pharmacist block with medicine questions answered「有」or「没有」: only the unanswered default was captured.
- Tips 2 to 9 on screen (one tip shows per slot, each only once); read from source.
- Journal sub-views 关于我, 月历, 家人和分享; the photo overlay; the 不确定 sheet. Not explanations, not captured.
- `safety.ts` content: not rendered anywhere, so nothing to open.
- External source links were not followed.
