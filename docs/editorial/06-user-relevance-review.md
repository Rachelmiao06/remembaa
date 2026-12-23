# 06 · User-relevance review of 03 (fish oil, magnesium glycinate)
Independent review, 2026-12-23. One question only: does the draft answer what a mother of about sixty wants to know when she picks up the bottle, and in the order she would ask? Reviewed: revision 1 as committed at `ba4c072` (`03-fish-oil-and-magnesium.md`, `editorial-preview.html`). The working-tree copies were being edited and were not read. Nothing in the app was changed. Not a pharmacist's review. No real reader was interviewed: what "she would ask" is the owner's list plus judgement.

Visual companion: `docs/design/editorial-user-view.html` (every frame tagged by question, then the proposed order).

**The seven questions.** 1 what it does in my body · 2 why people take it · 3 what I can realistically expect · 4 how I would know it helps · 5 could it harm me · 6 long-term use · 7 when to look again.

## Verdict
- **Fish oil:** nothing fully answered. 5, 6 and 7 are partly answered; 1, 2, 3 and 4 are missing at every depth.
- **Magnesium:** nothing fully answered. 2, 3 and 5 are partly answered; 1, 4, 6 and 7 are missing at every depth. No depth says what magnesium does in the body.
- **The rewrite removed answers the app already had.** The current `literacy.ts` text covers the body role, triglycerides (about 15%), stroke, 「会不会有感觉」 and 「要不要一直吃下去」. 03 dropped them to keep one angle per piece (A9, B9). The old text was badly shaped; the new text is well shaped around a smaller question. The revision needs the old answers in the new voice.

# Part A · Evaluation of the drafts
Positions count 汉字 from the top of that depth, title and box included. "First screen" = 390 × 844.

## A1. Fish oil
**Today** 「鱼油不全是 Omega-3，瓶上要找 EPA 和 DHA 两行」: answers none of the seven. It is an instruction for buying, shown every morning to someone who already owns the bottle.

| Q | Sheet | Article |
|---|---|---|
| 1 | Missing. Omega-3 is called 「一部分」 of the oil, never what it is for | Missing |
| 2 | Missing | Missing |
| 3 | Missing. 「浓不等于更好」 is about concentration | Missing. 「没有说更好」 is the closest sentence |
| 4 | Missing | Missing |
| 5 | Partly, first screen: 「在吃抗凝药（比如华法林）、准备做手术、或者对碘过敏，先问医生」. Useful for who asks; silent on what could happen | Partly. Box on the first screen; 「吃鱼油的人里房颤…略多」 after 486 字, technical (six numbers in one paragraph). Everyday effects (fishy taste, heartburn, loose stools) and fish allergy absent |
| 6 | Missing | Partly, after 531 字: 「五年多下来…37 个…34 个」. Real long-term data, never offered as the answer to "for years?" |
| 7 | Partly: 「准备做手术」 is a moment to ask | Partly, same line. A new medicine is not named as a moment |

## A2. Magnesium glycinate
**Today** 「甘氨酸是镁的搭档，胶囊里大半是它」: answers none. Charming, and it explains the name. It can also land as "mostly filler".

| Q | Sheet | Article |
|---|---|---|
| 1 | Missing | Missing. 「最后那个「镁」字才是要补的」 never says why one would |
| 2 | Missing | Partly, after 717 字: 「至于助眠」 implies the reason. Leg cramps absent |
| 3 | Missing | Partly, same place: 「作者自己说效果小」. Useful, but reported as 「失眠评分…多降 1.6 分」, a unit she cannot feel |
| 4 | Missing | Missing |
| 5 | Partly, first screen: kidneys, two medicine groups, other magnesium products. Never says what too much feels like | Partly. Box on the first screen (175 字, two regulators' limits); 「肠胃温和…没有依据」 after 570 字. Loose stools, the likeliest effect, absent |
| 6 | Missing | Missing. 「四周」 is a trial detail, not presented as the edge of what is known |
| 7 | Missing | Missing |

## A3. Where the characters go
Counted by sentence; figures and source lists excluded.

| | Article prose + box | Chemistry, label arithmetic, our own method | Absorption debate, other forms, hinges | The seven questions |
|---|---|---|---|---|
| Fish oil | 600 | **387 (64%)** | none | 213 (36%), nearly all on 5 |
| Magnesium | 771 | **421 (55%)** | 144 (19%) | 206 (27%), of which benefit gets 54 字 |

In the prose alone: fish oil 387 of 516 (75%); magnesium 353 of 596 (59%), or 83% with the middle column. On both sheets the explanation outside the box is **100% technical** (107 and 137 字). Both figures are about weight. The classification is mine; moving a sentence or two shifts a share by a few points, not the picture.

## A4. Technical passages: which earn their place

| Passage | Decision it changes | Verdict |
|---|---|---|
| EPA and DHA lines; 1280 is for two softgels | Comparing bottles; the right number to take to a doctor | Keep, 2 sentences, last section |
| 250 mg counts magnesium only, so three capsules | "Can I take one?", "Is mine weak?" | Keep, 1 short section with the cart, after the questions |
| 250 + 8.4 from the multivitamin | Bring both bottles to the pharmacist | Keep the action, drop 350, 250 and the EU footnote from the box |
| 「高吸收」 is contested | Not paying extra for the word | One sentence |
| Two "400 mg" labels; citrate as laxative | Only when buying another magnesium | Cut, or one line |
| Eleven labels at 300 mg; 「浓缩」; gross and net weight, and where the comparison fails | None: she owns the 640 mg bottle | Cut |
| 60 / 16 / 14%; 0.4 against 1.8 g; the 893 mg check | None | Out of the prose; the figure can carry it |

## A5. Order, gaps, drift
**Order.** It is reversed. She asks 管什么用 → 有没有用 → 会不会伤身 → 要吃多久. The drafts answer "what is printed" first and put the body last (fish oil at 76% of the text, magnesium sleep at 89%).

**Missing, and not on the owner's list either:**
1. 「跟我别的药、别的瓶子能一起吃吗？」 Only the box touches it. With five bottles this may be her first question.
2. 「多吃点鱼、绿叶菜，是不是就行了？」 The current app text answers it; the drafts dropped it. It is the most useful alternative she has.
3. 「漏了一次要紧吗？」 The app may not suggest a make-up dose; a neutral line belongs in the app's own flow, not here.

**Drift into a personal conclusion or false comfort:**
- 「没有谁少装。」 False comfort. We read labels; nobody measured a capsule. Say 「标签没写错，是两种数」 or cut.
- 「每天超过 1 克的试验里更明显」 beside 「你这瓶…每天是 1100 毫克」 invites "I am over the line". 04 R5 repairs the science and keeps the personal placement.
- 「一共 258」 beside 「欧洲是 250」: same mechanism.
- 05's suggested 「镁吃多了一般问题不大」 is false comfort; do not adopt. 05's ending 「所以三粒就三粒」 turns an unverified amount into an instruction; do not adopt.
- Nothing sets a dose, says "safe together" or suggests a make-up dose.

## A6. Where I disagree
**With 04 (science).** Its corrections stand. But O6 lists leg cramps under "rightly dropped" because no source had been read. One exists: Cochrane 2020, five trials in older adults, magnesium unlikely to help. That is her age group and a common reason for buying it, so it should go in. R5 makes the heart-rhythm paragraph longer; accurate, but a reader needs one plain sentence, with the numbers in the sources.

**With 05 (editorial).** It says magnesium "works: it answers a question she really has (why three capsules)". Perhaps once. "Does it help me sleep" matters more and sits at 字 717. Its Today rewrite for fish oil (「1000，是整粒油有多重」) is friendlier and still answers none of the seven.

**With the owner.**
- **Question 4 has no satisfying answer for either bottle.** For fish oil nothing noticeable is reported. For magnesium, feeling better proves little: in the trial, people on capsules without magnesium also slept better. A "signs it is working" list would be invented.
- **Question 7 expects a date and there is none.** Research 04 found no evidence for planned breaks and no fixed interval. The honest answer is events. Merge 6 and 7 into one paragraph.
- **1 and 2 are one question in Chinese (「管什么用的」), and 3 must follow at once.** "Muscles need magnesium" alone is heard as "this will help my muscles".
- **Not all seven at every depth.** Today can carry one or two; the sheet five or six; only the article all seven. Safety stays in its fixed early place even though it is fifth in her order.

# Part B · Proposed order
Proposals for the writer, not final copy. Budgets kept: Today 12 and 15 字; sheets 174 and 180 字 with everything counted except the product name, 关上 and the skip actions; articles about 590 and 555 字.

## B1. Two different shapes
- **Fish oil: a ladder of expectations.** She feels nothing, so start there. Then sort the claims: 拿得准的 / 很小的 / 没看到的. The label skill comes last, as something for the next bottle. No figure needed; if one stays, the static one-softgel bar.
- **Magnesium: two rumours, then whose credit it is.** 「都说助眠」「都说防抽筋」, checked one at a time, then "I do sleep better, is it the magnesium?". The cart stays, near the end, as the enjoyable part.

| Depth | Fish oil | Magnesium |
|---|---|---|
| Today | 「鱼里的油脂，吃了多半没感觉」 (1 in part, 4) | 「肌肉和神经都要用它；助眠，还没定论」 (1, and 2–3 in part) |
| Sheet | 吃了没感觉，是没用吗？ (4) → what it is and why people take it (1, 2) → what research found (3) → **box** (5) → new medicine or surgery (7) → label line → link | 都说镁助眠，是真的吗？ (2, 3) → cramps (2, 3) → **box** (5) → what the body uses it for (1) → loose stools, new medicine (5, 7) → label line → link |
| Article | 先问一声 (5) → 鱼里的一类油脂 (1, 2) → 能指望的，分三档 (3) → 没感觉是没用吗 (4) → 会不会伤身 (5) → 吃很多年 (6, 7) → 换瓶看哪一行 (technical) | 先问一声 (5) → 镁在身体里忙什么 (1) → 听说一：睡得好 (2, 3) → 听说二：不抽筋 (2, 3) → 是它的功劳吗 (4) → 会不会伤身，吃多久 (5, 6, 7) → 为什么三粒 (technical, cart) |

## B2. Honest answers, fish oil

| Q | Proposed Mandarin | Source and certainty |
|---|---|---|
| 1 | 「Omega-3 是海鱼里多的一类油脂。身体要用它，自己又造不了多少，主要靠吃进来。」 | S1, S2. Established role; not a promise of benefit. S2 says the body makes none; the app already softened this |
| 2 | 「瓶身上写着心脏、大脑和免疫，多数人是冲着这个吃的。」 | First half: bottle front (04 S11). Second half: our assumption, no survey read |
| 3 | 「最拿得准的，是血里的甘油三酯会降一些，大约 15%。冠心病的事，大约 167 个人都多补，才少一个人碰上，这条还不牢。防中风、活得更久，没看到明显用处。」 | S3: triglycerides high certainty; coronary events low certainty; deaths high and stroke moderate certainty of little or no effect. Memory: conflicting (S1 kinder than research 02, abstracts) |
| 4 | 「多半没什么感觉，这说明不了有用还是没用。甘油三酯的变化要验血才看得到，也不一定是它的功劳，让医生来看。」 | S1 reports no noticeable benefit; "多半" is our inference from that silence. Never prompt a test |
| 5 | 「常见的多半不重：嘴里有腥味、烧心、拉肚子。要当回事的是心跳：几项大试验合起来看，吃的人里心跳乱掉的略多一点，量大的更明显。」 | S1; Gencer 2021 (full text read by 04, abstract by me). **Conflicting:** S3 found little or no effect on arrhythmia overall (low certainty in its abstract); Gencer looked at atrial fibrillation |
| 6 | 「读到的试验，长的做了七年多。再久会怎样，没读到。」 | S3 (12 to 88 months). Beyond that: not read |
| 7 | 「开了新药、要做手术、心跳不对劲，就把瓶子拿出来问一遍。该不该停一停、几个月查一次，都没读到依据。」 | Research 04 §2, §5; S6. Events: supported. Interval and breaks: no evidence found |

## B3. Honest answers, magnesium glycinate

| Q | Proposed Mandarin | Source and certainty |
|---|---|---|
| 1 | 「肌肉一收一放、神经传话、心跳平稳、骨头结实，都用得上镁。绿叶菜、豆子、坚果里就有。」 | S4. Established role. S4 adds that true lack is rare, that older adults absorb less, and that supplements are "not currently advised" for blood pressure, heart disease or diabetes |
| 2 | 「多半是冲着睡得好、腿不抽筋。瓶身上写的是肌肉放松。」 | Bottle front; S5 says magnesium is marketed for cramps. Her own reason is unknown: **ask her** |
| 3 | 「助眠：甘氨酸镁的试验只读到一项，好处很小。腿抽筋：五项给中老年人做的试验合起来看，多半帮不上忙。」 | Sleep: **insufficient** (S7, d = 0.2, four weeks, mean age 41.5, maximum 65; other forms conflicting, S8). Cramps: **no meaningful effect found**, moderate certainty (S5; not specific to glycinate) |
| 4 | 「觉得睡好了，不一定是它的功劳。那项试验里，吃不含镁胶囊的人也睡好了一些，有吃镁那组的一半多。」 | S7: −2.3 against −3.9 points. Our division, 59% |
| 5 | 「吃多了，最容易察觉的是拉肚子、恶心。肾不好的人，先问医生。」 | S8, S4; S5 stomach complaints 11–37% against 10–14%. Gentler than other forms: **not read by us** |
| 6 | 「甘氨酸镁的试验只有四周。吃上几年会怎样，没读到研究。」 | S7, research 04 §3. Not read; do not write 「没有研究」 |
| 7 | 「开了新药、肾有变化、肚子一直不舒服，或者当初想解决的事已经没了，就拿出来问问还要不要吃。」 | Events: research 04 §5. "Reason gone" follows the deprescribing frame there (prescribed drugs), so it is a prompt for a clinician |

## B4. Rules for the revision
1. The first explanatory sentence at each depth answers 1, 3 or 4, never a milligram.
2. A technical sentence stays only if the writer can finish "so she will…".
3. Say a missing answer once, in plain words, in its own place.
4. Never let 1 stand without 3 near it.
5. The next three supplements get their own opening question. Do not copy these two shapes.

## Sources opened today (raw page or record text, 2026-12-23)
- S1 NCCIH, Omega-3 Supplements, nccih.nih.gov/health/omega3-supplements-what-you-need-to-know · FULL, science and safety sections
- S2 MedlinePlus, Omega-3 fats, medlineplus.gov/ency/patientinstructions/000767.htm · FULL. More favourable on heart and stroke than S3; I follow S3
- S3 Cochrane CD003177 (2020), 86 trials, PMID 32114706 · plain-language summary and ABSTRACT
- S4 MedlinePlus, Magnesium in diet, medlineplus.gov/ency/article/002423.htm · FULL
- S5 Cochrane CD009402 (2020), magnesium for muscle cramps, PMID 32956536 · plain-language summary and ABSTRACT
- S6 NCCIH, Using Dietary Supplements Wisely · PARTLY READ; its surgery advice is cited through research 04
- S7 Schuster 2025, PMC12412596 · methods, results and adverse events read today; full text read by 04
- S8 NCCIH, Sleep Disorders, magnesium section · SECTION READ
- VITAL 2019 and VITAL Rhythm 2021 · ABSTRACTS. NIH ODS consumer sheets for both: 403, not read

**Needs a pharmacist or the owner:** the box wording for both; whether 「肾不好」 is the right lay phrase; what your mother says when asked 「你吃这个是想管什么？」 One real answer outranks this review.
