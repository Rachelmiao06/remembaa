# 06 · Implementation audit: supplement science against the code

Independent audit, 2026-12-22 (branch `iteration-1`, working tree). Audit only: no code, test or other doc was changed.
Read in full: `src/lib/supplements.ts`, `schedule.ts`, `literacy.ts`, their tests, `docs/INTELLIGENCE.md`, `reminders.ts` strings, the copy in `src/features/today|journal|onboarding`. Another agent was writing three files during the audit; read as they stood at: `plan.ts` 23:16, `safety.ts` 23:18, `review.ts` 23:22 (EST). None of the three is imported by any feature yet. `npm test`: 101 pass, 0 fail. Behaviour quoted below was observed with `node` on the real modules.
Source marks: **FULL** = full text opened and read today · **ABS** = abstract only · **SR** = search result only (not evidence) · **INACC** = refused or failed, not bypassed. Source ids `[S#]` are listed at the end.

## Priority table

| # | P | Finding | Where |
|---|---|---|---|
| F1 | P0 | 5 g EPA+DHA is stored and worded as an "upper limit" and compared with label total omega-3 | `schedule.ts:226`, `:323-324` |
| F2 | P0 | A total above a limit is computed but never shown when only one product contains the nutrient (`.filter(t => t.shared)`); `planDay().unresolved` is used by no screen | `Review.tsx:21`, `ArticleExtras.tsx:43` |
| F3 | P0 | The multivitamin lists 4 of its ingredients, all `null`; every other nutrient (A, B6, D, E, niacin, zinc, iron, selenium, iodine …) produces no row at all, so the overlap section reads as complete | `supplements.ts:196-201`, `schedule.ts:297` |
| F4 | P0 | Limits defined on total intake (B6, D, calcium, zinc, iron) are compared with supplement-only sums and can print "没有高过…上限"; unverified amounts can print the same sentence | `schedule.ts:218-222`, `:320-324` |
| F5 | P0 | A product with zero questions on file (BioSil) shows "按你的回答，目前没有要特别带去问的事", or no pharmacist block at all | `schedule.ts:382-384`, `ItemSheet.tsx:29`, `Row.tsx:45` |
| F6 | P0 | One limit per nutrient, US only. B6 100 mg (US) against 12 mg (EFSA 2023); magnesium 350 against 250; zinc 40 against 25; no vitamin A, E, niacin, selenium, iodine entries | `schedule.ts:216-228` |
| F7 | P0 | Pregnancy, lactation, age under 19, kidney disease are never asked by the limit logic; "公开的成人上限" is applied silently. `immediatePrecautions` drops lines after two and ignores "unsure" | `schedule.ts:186-228`, `safety.ts:189-229` |
| F8 | P1 | "医生开的药 = 没有" hides every question, including ones about non-prescription medicines | `schedule.ts:132`, `:377`, `Questions.tsx:24` |
| F9 | P1 | Fish oil: no mention of the atrial-fibrillation signal; triglyceride claim has no dose; "自己造不出来" unqualified | `literacy.ts:205-246`, `safety.ts:116-123` |
| F10 | P1 | Retailer directions are coded as hard constraints and shown as "说明要求"; one tick on the capsule count turns the food rule and the mg-per-serving into "confirmed" | `schedule.ts:90-98`, `:160`, `review.ts:230-233` |
| F11 | P1 | Theanine: MedlinePlus says to avoid use in pregnancy and breastfeeding; the app softens it to "资料不够，问医生" | `safety.ts:150-152`, `review.ts` (theanine follow-up) |
| F12 | P1 | BioSil: "说不出来" although two small trials are findable; Article lead promises "有没有用、适不适合你，这篇陪你弄明白" | `literacy.ts:274-275`, `:465`, `Article.tsx:84` |
| F13 | P2 | Questions cite NIH ODS pages nobody read; Journal renders them as plain verified-looking links; Today's caveat blames the bottle, not the unread source | `supplements.ts:207-240`, `ArticleExtras.tsx:81`, `ItemSheet.tsx:38-39` |
| F14 | P2 | Units and scope: no IU, DFE, RAE, NE; elemental against compound weight not modelled; `>` so "equal to limit" reads "没有高过" | `supplements.ts:29`, `schedule.ts:318` |
| F15 | P2 | UL table read on a "prepublication copy" at a CDN GUID link; "来源 N 条" counts repo paths and pages that would not open; store listings have no URL | `schedule.ts:210`, `literacy.ts:131-136`, `Article.tsx:80` |

## Findings

### F1 · Omega-3: a non-limit stored as a limit, compared with the wrong quantity (issue 1)
- **Current behavior**: `UPPER_LIMITS` has `omega3 … limit: 5000`, `verified: true`. Output today: "读到的Omega-3加起来是每天 1280 毫克，没有高过公开的成人上限 5000 毫克（…这不是正式的上限…）". At 8 softgels: "高过公开的成人上限 5000 毫克". The sentence contradicts its own parenthesis. The label figure (total omega-3, 1280 mg per 2 softgels) is compared with a figure for EPA+DHA. A product entered as "fish oil 1000 mg" would go through the same key.
- **Relevant source**: EFSA 2012: data "not sufficient to establish a UL"; supplemental EPA+DHA "up to 5g a day do not raise safety concerns for adults" [S3 FULL; opinion itself S4 INACC]; EFSA overview table: "DHA, EPA, DPA: No adequate data to derive a UL" [S2 FULL]. FDA 2019 letter: supplements providing "no more than 5 g/day EPA and DHA" as labeled are safe and lawful; above 5 g "not enough scientific evidence"; the 3 g/day figure is the GRAS limit for conventional foods and FDA's superseded 2004 position [S5 FULL, S6 FULL]. The "labels should not recommend more than 2 g/day" wording was **not found** in anything opened today (ODS page INACC [S7]); do not cite it until read.
- **Scientific interpretation**: 5 g is the top of the range that was assessed, by both agencies, for bleeding. It is not a threshold of harm and not a UL. The quantity is EPA+DHA, not total omega-3, not oil weight. A separate signal exists below 5 g: atrial fibrillation (see F9).
- **Potential user impact**: "没有高过上限" at 1.28 g reads as cleared; a person at 4 g sees the same line.
- **Recommended correction**: Move the entry out of `UPPER_LIMITS` into a new type (`assessedIntake`, `limit: null`). Add ingredient keys `epa`, `dha`; compare only their sum; when only total omega-3 is read, say so and do not compare. Wording: "EFSA 和美国 FDA 评估过的范围是成人每天从补充剂里最多 5 克 EPA 加 DHA；这不是上限，也不代表适合你。" Never output "上限" for this key.
- **Regression test needed**: no `UPPER_LIMITS` entry for omega-3 has a numeric `limit`; no generated string for key `omega3|epa|dha` contains "上限" without "不是"; a profile with only total omega-3 yields `cannot-compare`.

### F2 · Above-limit totals are filtered out of every screen (issue 5)
- **Current behavior**: Onboarding Review and Journal Overlaps both keep only `t.shared`. Observed: magnesium alone at 6 capsules gives `above-limit` (500 mg against 350) with `shared: false`, so nothing is shown; Journal prints "读到的成分里，它和别的几样没有重叠". Omega at 8 softgels: same. `planDay().unresolved` (which holds these) is imported by no feature. `literacy.ts:239` tells the reader the omega comparison is "在「重叠成分」里", where it never appears.
- **Relevant source**: internal (code path); NASEM note: "should be advised not to routinely exceed the UL" [S1 FULL].
- **Scientific interpretation**: exceeding a UL from one product is the common case (a single high-dose product), not the rare one.
- **Potential user impact**: the only above-limit signal the app can compute is hidden exactly when one bottle causes it.
- **Recommended correction**: show every `above-limit` row regardless of `shared`; rename the block from "重叠的成分" to cover single-product totals; render `planDay().unresolved` or delete it; fix the dangling reference in `literacy.ts:239`.
- **Regression test needed**: a UI-level selector test: one product, amount edited so that `compare === "above-limit"`, the row is in the list both screens render.

### F3 · Missing ingredients read as "nothing there" (issue 5)
- **Current behavior**: `ingredientTotals` iterates `profile.ingredients` only. The multivitamin has 4 keys (all `null`); BioSil has `[]`. For BioSil the Journal says "读到的成分里，它和别的几样没有重叠。背面标签没读全的时候，没读到不等于没有。" although nothing was read. In onboarding the overlap section disappears when no row is shared. `backLabelRead: false` only reaches `planDay().unresolved` and `review.ts`, neither on screen.
- **Relevant source**: NCCIH: no standard definition of what a multivitamin contains; check total intake against upper limits [S10 FULL]. EFSA: 1.4% of B6 supplements exceed 20 mg per serving [S9 FULL].
- **Scientific interpretation**: the nutrients with the narrowest margins in multivitamins (preformed vitamin A, B6, niacin, iron, zinc, selenium, iodine) are the ones absent from the profile.
- **Potential user impact**: a user sees one overlap (magnesium) and may conclude the rest was checked.
- **Recommended correction**: when `backLabelRead` is false, always render one row per product: "这一瓶的成分表还没读，下面的对照不包括它。" Empty-state for `ingredients: []`: "这一瓶还没读到任何成分，所以什么都没对照。"
- **Regression test needed**: for any profile with `backLabelRead === false`, the overlap view model contains an "incomplete" row naming it; no empty-state string contains "没有重叠" when any included profile is unread.

### F4 · "Not above the limit" from partial or unverified numbers (issues 3 and 5)
- **Current behavior**: `appliesTo` for B6, D, calcium, zinc, iron says "食物和补充剂加起来", but the sum is supplements only, and the sentence leads with "没有高过公开的成人上限 X". Unverified amounts yield the same sentence (magnesium alone: "读到的镁加起来是每天 250 毫克，没有高过…350 毫克", status unverified; onboarding prints it without the status mark, `Review.tsx:68`). `review.ts` fixes part of this (confirmed amounts only, verified limits only, "食物和药里的营养素没有算进去") but is not wired in.
- **Relevant source**: NASEM: "Unless otherwise specified, the UL represents total intake from food, water, and supplements"; magnesium "from a pharmacological agent only"; vitamin E, niacin, folate "synthetic forms obtained from supplements, fortified foods"; vitamin A "preformed vitamin A only" [S1 FULL].
- **Scientific interpretation**: for total-intake ULs a supplement-only sum is a lower bound; "not above" cannot be concluded from it. For magnesium the scope does match, but antacids and laxatives (the usual cause of excess, MedlinePlus [S12 FULL]) are not counted either.
- **Potential user impact**: reassurance from a lower bound.
- **Recommended correction**: add `scope: "supplemental" | "total" | "preformed"` to `UpperLimit`. For `total`, never emit `not-above-limit`; emit "只算了补充剂，是每天 X；食物里的没算，所以不能说没超过。" Emit `not-above-limit` only when every part is confirmed (adopt `review.ts` logic) and always with the status mark.
- **Regression test needed**: for every limit with `scope: "total"`, no `compare` equals `not-above-limit`; with any part `unverified`, the text never contains "没有高过".

### F5 · No questions on file reads as "nothing to ask" (issue 5)
- **Current behavior**: BioSil has `questions: []`. With medicines answered: note "按你的回答，目前没有要特别带去问的事。这只说明没对上已知的提醒…" (the cause is that nobody researched it, not the user's answers). With the question skipped: "下面每一条都可能和你有关" above an empty list. Today: `hasQuestions` false hides the block; the row shows no pharmacist line. `literacy.ts:283`, `safety.ts:131` and `review.ts` do say "没有人查过", but those are other screens.
- **Relevant source**: internal; NCCIH: supplements may interact with medicines [S10 FULL].
- **Scientific interpretation**: absence of a hand-written question is absence of review. BioSil's back label (choline amount, warnings) was not read; manufacturer page INACC [S22].
- **Potential user impact**: the least-known product looks the cleanest.
- **Recommended correction**: `applicableQuestions` returns a third state `not-researched` when a profile has no questions: "这一瓶和药物的关系还没有人查过。带着瓶子问药师。" Show it on Today too.
- **Regression test needed**: for a profile with `questions.length === 0`, every answers combination yields a note containing "没有人查过" and `checked === false`.

### F6 · One authority, one number (issue 2, part of 3)
- **Current behavior**: B6 `limit: 100` "食物和补充剂加起来", source NASEM. No field for authority, year or jurisdiction.
- **Relevant source**: NASEM adults 100 mg, same in pregnancy and lactation [S1 FULL]. EFSA 2023: 12 mg/day for adults "including pregnant and lactating women", all sources, critical effect peripheral neuropathy, reference point 50 mg/day; SCF 2000 was 25 mg; IOM used no uncertainty factor [S8 ABS via Europe PMC record, S9 FULL]. EFSA overview: magnesium 250 mg (supplements, water, added; not natural food content), zinc 25, selenium 255 µg, vitamin E 300, nicotinic acid 10 / nicotinamide 900, preformed vitamin A 3000 µg RE, iron "safe level" 40, folate 1000 µg including 5-MTHF salts [S2 FULL]. China DRIs: 60 mg/day for B6 appears in search results only [S19 SR; standard PDF S18 INACC]: **unverified**. Australia TGA: INACC [S17].
- **Scientific interpretation**: authorities disagree by a factor of 8 on B6 because they weigh the same neuropathy reports differently. Neither number is "the" limit. For a user in China taking US products, the US label's %DV and the US UL are not the local reference.
- **Potential user impact**: a B-complex at 25 or 50 mg B6 would print "没有高过上限 100 毫克" while exceeding the EFSA value 2 to 4 times.
- **Recommended correction**: `limits: { authority, year, value, scope, population, readUrl }[]` per nutrient. Compare with the lowest verified value and say so: "各机构定的上限不一样：欧洲 12 毫克，美国 100 毫克。你的总量高过其中较低的那个。带着瓶子问药师。" Add the Chinese DRI value only after the 2023 edition is read. Add rows for vitamin A (preformed), E, niacin, selenium, iodine.
- **Regression test needed**: B6 at 20 mg/day confirmed yields a row that names both values and is not `not-above-limit`; every limit row carries authority and year.

### F7 · Population is assumed, not asked (issue 4)
- **Current behavior**: one adult value per nutrient; calcium uses the 51+ value with a note. The limit logic asks nothing about age, pregnancy, lactation or kidney function. `plan.ts` `PersonalContext` records pregnancy and others, but only `safety.ts`/`review.ts` (unwired) read it. `immediatePrecautions` returns at most 2 lines in the order surgery, pregnancy, medicine: with surgery and pregnancy set, a "yes" on anticoagulants is cut. It emits a medicine line only for `"yes"`, not `"unsure"` or unanswered, unlike `applicableQuestions`.
- **Relevant source**: NASEM: adult values (19+) for B6, magnesium, zinc, iron, D are unchanged in pregnancy and lactation; ages 14 to 18 differ; "The UL is not meant to apply to … individuals with predisposing conditions" [S1 FULL]. MedlinePlus: magnesium side effects uncommon "except in people with significantly reduced kidney function" [S12 FULL]. NCCIH: preformed vitamin A in pregnancy and birth defects [S10 FULL]. MedlinePlus theanine: pregnancy and breastfeeding "avoid use" [S11 FULL].
- **Scientific interpretation**: for a woman over 40 the adult numbers are the right rows, so the numeric error is small; the gap is that the app cannot know she is not pregnant or has normal kidneys, and prints "成人上限" as if it did.
- **Potential user impact**: a pregnant user or one with kidney disease sees the general-adult comparison with no flag.
- **Recommended correction**: state the assumption in the sentence ("给一般成年人的数字；怀孕、哺乳、肾功能不好时不适用，问医生"); never truncate precautions that come from a pharmacist question; treat `unsure`/unanswered as shown.
- **Regression test needed**: surgery + pregnancy + thinner "yes" still returns the anticoagulant line; `thinner: "unsure"` returns it too; every `not-above`/limit sentence contains the population caveat.

### F8 · "No prescription medicine" silences everything (issue 5)
- **Current behavior**: the question is "在吃医生开的药吗？". `"no"` returns zero questions for all five products and the note "按你的回答，目前没有要特别带去问的事". `relevantFlags` (draft screen) returns `checked: true, flags: []`.
- **Relevant source**: MedlinePlus: excess magnesium "most often" from supplements or magnesium laxatives [S12 FULL]; theanine and sedatives, antihypertensives [S11 FULL].
- **Scientific interpretation**: antacids, laxatives, aspirin, sleep aids are bought without a prescription and are the relevant co-exposures.
- **Potential user impact**: a person on daily aspirin or a magnesium laxative answers "没有" truthfully and gets an empty list.
- **Recommended correction**: ask "医生开的药，或者自己买的药（比如止痛药、胃药、泻药、助眠药）"; on "no", keep the note but list what was not asked.
- **Regression test needed**: the question string includes non-prescription medicines; `meds: "no"` note names what the check did not cover.

### F9 · Fish-oil benefit and harm wording (issue 6)
- **Current behavior**: glance "搭建脑细胞要用到的一种脂肪"; "身体自己造不出来"; "EPA 和 DHA 能让血液里的甘油三酯降低大约 15%"; `safety.ts` harm: "副作用通常比较轻". No atrial-fibrillation text anywhere.
- **Relevant source**: NCCIH: about 15% triglyceride reduction; little or no effect on stroke; seafood evidence stronger [S13 FULL]. Cochrane 2020: little or no effect on mortality or cardiovascular events; coronary events RR 0.91; triglycerides about 15% [S15 ABS]. Gencer 2021, 7 RCTs, 81,210 people: atrial fibrillation HR 1.25; 1.12 at ≤1 g/day, 1.49 above 1 g/day [S14 ABS]. MedlinePlus 000767 states omega-3 lowers arrhythmia risk [S16 FULL], which the trial data contradict; the app rightly does not repeat it.
- **Scientific interpretation**: the triglyceride effect is dose-dependent; this bottle is at most 1.28 g. Only ALA is strictly essential; EPA and DHA are made from it in small amounts.
- **Potential user impact**: the one quantified benefit is read as applying to her dose; a dose-related heart-rhythm signal is missing.
- **Recommended correction**: see claims table O1, O2, O6, O11. Add to 要留意的: "几项大型试验合起来看，吃鱼油补充剂的人里，房颤（一种心律不齐）略多一些，剂量越高越明显。有心脏方面的问题，值得问医生。" (mark ABS until the full paper is read).
- **Regression test needed**: omega article and safety sheet each contain "房颤"; the triglyceride sentence contains a dose qualifier.

### F10 · Retailer directions presented as label rules (issue 7)
- **Current behavior**: see the timing table below. `reasonFor` returns `kind: "must"` and "说明写空腹吃/随餐吃"; UI labels it "说明要求" and "这一条跟着说明走，不是随手排的"; the sheet says the item "挪不了". `item.confirmed` (one tick: "我对着瓶身看过，是这个数") makes `constraintsFor` return `status: "confirmed"` for the food rule, and makes `review.ts isConfirmed` count the mg-per-serving as "核对过的".
- **Relevant source**: MedlinePlus theanine: "no known interactions with foods" [S11 FULL]; MedlinePlus vitamins: fat-soluble vitamins absorb better with dietary fat [S20 FULL]; NCCIH omega-3, NCCIH sleep, MedlinePlus magnesium: no timing rule [S13, S21, S12 FULL]. Manufacturer pages: all INACC [S22].
- **Scientific interpretation**: none of the five timing rules rests on an authoritative source read today; for theanine the one source read points the other way.
- **Potential user impact**: a rule from a shop page becomes an immovable 15:30 slot; a tick about capsule count certifies numbers she never looked at.
- **Recommended correction**: a hard constraint requires `source.kind` of `back-label` or `user-confirmed`; otherwise soft and worded "商品页面写的，还没对过瓶身，可以调". Split confirmation per fact (count, times a day, food rule, each ingredient amount).
- **Regression test needed**: no constraint with `source.kind === "store-listing"` has `level: "hard"`; confirming the amount leaves `facts.food` and ingredient parts `unverified`.

### F11 · Theanine in pregnancy and breastfeeding (issue 6)
- **Current behavior**: `safety.ts` who/reproductive: "可靠的资料不够…值得先问医生"; `immediatePrecautions`: "孕期用茶氨酸的可靠资料不够，记得问问医生。"
- **Relevant source**: MedlinePlus: not enough reliable information; "Stay on the safe side and avoid use" [S11 FULL].
- **Scientific interpretation**: the cited source gives a stronger caution than the paraphrase.
- **Potential user impact**: low for the first user; wrong for any pregnant user.
- **Recommended correction**: "MedlinePlus 写的是：怀孕和哺乳期可靠的资料不够，稳妥起见先不用。要不要用，请先问医生。" (reporting the source, not instructing).
- **Regression test needed**: theanine reproductive text contains the source's "avoid" sense ("先不用").

### F12 · BioSil evidence and the Article promise (issue 6)
- **Current behavior**: "我们没能打开那些研究的原文，说不出它们的规模和质量"; tip `biosil-evidence` marked `source-read` on the 2001 silicon footnote. Article lead for every product: "有没有用、适不适合你，这篇陪你弄明白".
- **Relevant source**: NASEM footnote: "no justification for adding silicon to supplements" [S1 FULL]; EFSA: no UL for silicon [S2 FULL]. Two randomized placebo-controlled trials of choline-stabilized orthosilicic acid, 10 mg Si/day: 50 women, 20 weeks, skin roughness and brittleness scores; 48 women, 9 months, hair tensile measures [S23 ABS, S24 ABS]. EFSA claims opinion: INACC [S25].
- **Scientific interpretation**: "clinically proven" rests on two small trials with surrogate outcomes; independent replication was not found. Whether this bottle contains that ingredient at that dose is unread.
- **Potential user impact**: low; the text under-informs rather than over-promises. The lead does over-promise.
- **Recommended correction**: B4/B5/B7 in the table; lead: "这篇把读到的讲清楚；适不适合你，要带去问药师。"
- **Regression test needed**: no article lead contains "适不适合你，这篇陪你弄明白".

### F13 · Unread pages shown as sources (other)
- **Current behavior**: three questions cite ods.od.nih.gov; `omega-thinner` says "NIH 提到，大剂量鱼油和华法林一起可能增加出血风险". Journal: `<Source>` without `unverified`. Today: "这条依据的瓶身信息还没核对".
- **Relevant source**: ODS pages returned 403 again today [S7 INACC]. FDA 2019: no excess bleeding in trials up to 5 g/day [S5 FULL]. MedlinePlus theanine interactions read and match (antihypertensives "Moderate", sedatives "Minor") [S11 FULL].
- **Scientific interpretation**: the cautions are conventional and probably right; the attribution is not established.
- **Potential user impact**: a user or pharmacist follows the link expecting the quoted statement.
- **Recommended correction**: add `sourceRead: boolean` to questions; reword to "在吃抗凝药的话先问医生或药师" without "NIH 提到" until read; show "来源还没读到" in both screens.
- **Regression test needed**: every question whose `url` is not in a read-list has `sourceRead === false` and its text contains no "提到/写的是".

### F14 · Units, forms, rounding (issue 3, other)
- **Current behavior**: `AmountUnit = "mg" | "mcg"`; no ingredient `form`. Magnesium "250 mg per 3 capsules" is assumed elemental. Folate label values are mcg DFE; vitamin D may be IU. `known > cap`: a sum equal to the limit prints "没有高过". `show()` rounds to 0.1 while the comparison uses the raw number.
- **Relevant source**: NASEM: folate UL is for synthetic forms; EFSA: folate UL covers folic acid and 5-MTHF salts; 1 µg vitamin D = 40 IU; magnesium UL covers dissociable salts in supplements [S1, S2 FULL].
- **Scientific interpretation**: 1000 µg folic acid is about 1667 µg DFE, so comparing a DFE figure with 1000 errs on the cautious side but is a unit error. Magnesium glycinate is roughly one-seventh magnesium by weight (chemistry, not sourced today): a compound weight entered as elemental would be 7 times too high.
- **Potential user impact**: false alarms, or a missed one if IU is typed as mcg.
- **Recommended correction**: units `IU`, `mcg DFE`, `mcg RAE`, `mg NE` with explicit conversion or refusal; `basis: "elemental" | "compound" | "unknown"` on minerals, compare only `elemental`; equal-to-limit text: "正好在上限上".
- **Regression test needed**: 400 IU vitamin D converts to 10 mcg; a mineral with `basis: "unknown"` yields `cannot-compare`; sum equal to cap never prints "没有高过".

### F15 · Provenance hygiene (other)
- **Current behavior**: `DRI_UL` is a CDN GUID link to a file headed "PREPUBLICATION COPY: UNCORRECTED PROOFS"; marked `verified: true`. Article header "来源 N 条" counts `docs/…` paths and pages named "（没能打开）". `LISTING` provenance has no URL, so no direction can be re-checked. `REVIEW_PROMPT_AFTER_MONTHS = 6` is disclosed as a product choice (good).
- **Relevant source**: the file itself [S1 FULL]: the eight NASEM-sourced values in `UPPER_LIMITS` match what the file prints for adults, but the file is headed as an uncorrected proof.
- **Scientific interpretation**: the numbers are very likely final; the status of the document is not.
- **Potential user impact**: low; credibility and reproducibility.
- **Recommended correction**: add `provisional: true` and say "预印稿" in `source`; re-read on the final NASEM/ODS page when reachable; count only `source-read` web sources in the header; store the listing URL and date.
- **Regression test needed**: header count equals the number of sources with `status === "source-read"` and an https URL.

## Issue 6 · Every benefit claim, re-evaluated
Types: PF physiological function · DC deficiency correction · BS benefit in sufficient people · CO clinical outcome · BM biomarker · MK marketing · ME mechanism. Verdicts: **OK** supported as worded · **Q** needs population or dose qualifier · **OVER** overstated · **UNS** unsupported.

| Id | Claim (where) | Type | Best evidence read | Verdict · suggested wording |
|---|---|---|---|---|
| M1-M6 | Multivitamin glance, why-body, timing sheet, K/folate/B12 roles, no standard formula, deficiency (`literacy.ts:158-180`) | PF/DC | [S20, S10 FULL] | OK ×6 |
| M7-M8 | "影响很小或没有"; who may consider it (`:181-182`) | BS/DC | [S10 FULL] | OK ×2 |
| M9, M14 | USPSTF "证据不足" (`:183`, tip `:452`) | CO | I statement, 2022, non-pregnant adults without known deficiency [S26 FULL] | Q ×2 · "对没有怀孕、也没有查出缺乏的成年人，美国预防服务工作组的结论是：证据不足…" |
| M10-M13, M15 | no felt effect; vitamin K and warfarin; add up nutrients; food sources; tip vitamin K | PF | [S10, S20 FULL] | OK ×5 |
| M-label | "支持免疫、能量和健康老去" (`supplements.ts:193`) | MK | no supporting source; shown as maker's words | UNS (attribution correct) |
| O1 | Glance "搭建脑细胞要用到的一种脂肪" (`:205`) | PF | true of DHA [S16]; cognition trials mixed [S13] | Q · "细胞膜里的一类脂肪，多数人从鱼里得到" |
| O2 | "自己造不出来，只能从吃的东西里得到" (`:209`, `:226`) | PF | matches [S16]; ALA is the essential one | Q · "身体只能自己造一点点，主要靠吃进来" |
| O3 | "跟哪一餐并不要紧" (`:217`) | ME | no source read | UNS · "跟哪一餐，我们没读到说它要紧的资料" |
| O4-O5, O7-O10 | EPA/DHA/ALA; seafood stronger than capsules; stroke, depression, cognition; side effects; foods; tip | CO | [S13, S15, S16] | OK ×6 |
| O6, O11 | "降低大约 15%" (`:228`, tip `:485`) | BM | [S13 FULL, S15 ABS]; dose-dependent | Q ×2 · add "试验里用的量多半比一般保健品高；这一瓶的量能降多少，说不准" |
| O12 | "NIH 提到…华法林…出血" (`supplements.ts:237`) | CO | source unread [S7]; [S5] | Q · see F13 |
| O-label | "支持心脏、大脑和免疫健康" | MK | [S13, S15] | UNS (attribution correct) |
| B1-B3, B6 | Silicon role unsettled; NASEM footnote ×2; no felt effect (`:250-276`) | PF | [S1, S2 FULL] | OK ×4 (B3 is a safety statement filed under benefit) |
| B4, B5, B7 | "说不出规模和质量"; "没有读得到的可靠证据"; tip (`:274-275`, `:465`) | CO | two small RCTs [S23, S24 ABS] | Q ×3 · "读到两项小型试验的摘要（各约 50 名女性，5 到 9 个月），看到皮肤和头发的一些指标有改善；规模小，这一瓶是不是同样的成分和量，还没核对" |
| B-label | "临床证明" | MK | [S23, S24 ABS] | OVER |
| G1-G2, G4-G8 | Magnesium glance; 300 reactions; roles; "真正缺镁少见，不建议为此吃"; who is short; sleep evidence weak; GI effects (`:293-318`) | PF/DC/CO | [S12, S21 FULL; S27 ABS: 3 trials, 151 people, low quality] | OK ×7 |
| G3 | "跟哪一餐并不要紧" (`:305`) | ME | cited page says nothing on meals | Q · "跟哪一餐，资料没有说" |
| G9 | "有公开的成人上限" (`:326`) | — | US 350, EFSA 250 [S1, S2] | Q · name both |
| G10-G13 | kidney caution; foods; tips sleep and limit scope | PF | [S12, S21, S1] | OK ×4 |
| G15 | "镁会影响一些药的吸收" (`supplements.ts:290`) | ME | source unread [S7] | Q · see F13 |
| G-label | "肌肉放松、心血管、压力反应" | MK | [S12]: supplements "not currently advised" for these | UNS (attribution correct) |
| T1-T6 | Theanine glance; not essential; no food interaction; glutamate-like; no requirement; "可能有效：专注" (`:338-361`) | ME/BS | [S11 FULL]; 2026 meta-analysis, attention after 200 mg [S28 ABS] | OK ×6 |
| T7, T11 | "没有好的科学证据" for relaxation, anxiety (`:362`, tip `:445`) | CO | matches [S11]; newer reviews report small short trials with some benefit [S28 ABS] | Q ×2 · add "有一些小型、短期的试验看到改善，还不够下结论" |
| T8-T10, T12 | side effects; short studies only; tea; BP and sedative questions | CO | [S11 FULL] | OK ×4 |
| T-label | "帮助放松" | MK | [S11] | UNS (attribution correct) |
| J1 | "鱼油、维生素 K 这类成分和抗凝药的关系，值得先问药师" (`journal/content.ts:62-63`) | — | [S10, S11] | OK |
| J2 | Article lead (`Article.tsx:84`) | — | the article itself says it cannot answer | OVER · see F12 |

Totals (67 claims): supported as worded 45 · needs qualifier 15 · overstated 2 · unsupported 5.
`safety.ts` (40 answers, read at 23:18) keeps "不知道" apart from "没有" well. Three to fix: theanine pregnancy (F11); omega "副作用通常比较轻" without atrial fibrillation (F9); multivitamin "一般不和药物互相影响" is conditional on amounts nobody read, and I did not find that sentence in the NCCIH page as fetched today: re-check.

## Issue 7 · Timing and food rules that come from a retailer listing

| Product | Rule in code (`supplements.ts`) | Source in code | Effect in scheduler | What authoritative sources read today say |
|---|---|---|---|---|
| Multivitamin | `food: "any"` (`:190`) | store listing | soft, any moment | Fat-soluble vitamins absorb better with dietary fat; no clock time [S20] |
| Fish oil | `perDay: 1`, `food: "with"` (`:225-226`) | store listing | hard: meal + 30 min | No timing rule in [S13], [S16] |
| BioSil | `amount 1`, `perDay 2`, `food "any"`, `servingUnits 1` (`:254-257`) | store listing | hard: morning and evening | Nothing read; label and maker page INACC [S22] |
| Magnesium | `perDay: 1`, `food: "with"` (`:277-278`) | store listing | hard: meal + 30 min | No meal rule in [S12], [S21]; spacing from certain medicines is the documented issue (ODS, unread) |
| Theanine | `amount 1`, `perDay 1`, `food "empty"`, `servingUnits 1` (`:307-310`) | store listing | hard: fixed 15:30, cannot move | "No known interactions with foods"; studies used 200 to 400 mg a day [S11] |

Also derived, not sourced: "with food" is scheduled 30 minutes **after** the meal (`schedule.ts:108`, `:112`); "two meals apart" is a fixed 15:30 with lunch never asked (`:111`); twice-daily means morning and evening (`:48`).

## Sources (accessed 2026-12-22)
- S1 FULL · NASEM, DRI Tolerable Upper Intake Levels, Vitamins and Elements (2019 summary tables, "prepublication copy") · https://www.nationalacademies.org/cdn/materials/9fb9faeb-1faf-41d1-b2f7-381c9b8bdbef
- S2 FULL · EFSA, Overview on Tolerable Upper Intake Levels, version 11 (2025) · https://www.efsa.europa.eu/sites/default/files/2024-05/ul-summary-report.pdf
- S3 FULL · EFSA news, long-chain omega-3 intakes (2012) · https://www.efsa.europa.eu/en/press/news/120727
- S4 INACC (403) · EFSA Journal 2012;10(7):2815 · https://efsa.onlinelibrary.wiley.com/doi/10.2903/j.efsa.2012.2815
- S5 FULL (pp. 7-9, 38-39 of 79) · FDA response to GOED petition, EPA/DHA and blood pressure, Docket FDA-2014-Q-1146 (2019) · https://www.fda.gov/media/128043/download
- S6 FULL · 21 CFR 184.1472 menhaden oil (2023 edition) · https://www.govinfo.gov/content/pkg/CFR-2023-title21-vol3/xml/CFR-2023-title21-vol3-sec184-1472.xml (ecfr.gov INACC)
- S7 INACC (403) · NIH ODS fact sheets: omega-3, vitamin B6, magnesium · https://ods.od.nih.gov/factsheets/
- S8 ABS · EFSA 2023 vitamin B6 UL, Europe PMC record · https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:10.2903/j.efsa.2023.8006
- S9 FULL (first 100,000 of 650,000 characters) · same opinion, Europe PMC full text, PMC10189633 (2023) · https://www.ebi.ac.uk/europepmc/webservices/rest/PMC10189633/fullTextXML (pmc.ncbi.nlm.nih.gov INACC, CAPTCHA; Wiley INACC)
- S10 FULL · NCCIH, Vitamins and Minerals (2023) · https://www.nccih.nih.gov/health/vitamins-and-minerals
- S11 FULL · MedlinePlus, L-theanine (reviewed 2026) · https://medlineplus.gov/druginfo/natural/1053.html
- S12 FULL · MedlinePlus, Magnesium in diet (2025) · https://medlineplus.gov/ency/article/002423.htm
- S13 FULL · NCCIH, Omega-3 Supplements (2024) · https://www.nccih.nih.gov/health/omega3-supplements-what-you-need-to-know
- S14 ABS · Gencer et al., Circulation 2021, PMID 34612056 (Europe PMC)
- S15 ABS · Abdelhamid et al., Cochrane Database Syst Rev 2020, PMID 32114706 (Europe PMC)
- S16 FULL · MedlinePlus, Omega-3 fats (2026) · https://medlineplus.gov/ency/patientinstructions/000767.htm
- S17 INACC (403, timeout) · Australia TGA, vitamin B6 pages · https://www.tga.gov.au/
- S18 INACC (connection reset) · China WS/T 578.5-2018 water-soluble vitamins · tumour.whcdc.org PDF; nhc.gov.cn (412)
- S19 SR · web search result stating a Chinese B6 UL of 60 mg/day; the Hong Kong Consumer Council PDF opened held only a vitamin B1 table · https://www.consumer.org.hk/f/article_tab/441282/471948/584-water-soluble-vitamins-table%201.pdf
- S20 FULL · MedlinePlus, Vitamins (2025) · https://medlineplus.gov/ency/article/002399.htm
- S21 FULL · NCCIH, Sleep Disorders (2024) · https://www.nccih.nih.gov/health/sleep-disorders-what-you-need-to-know
- S22 INACC · maker pages: nordic.com (403), jarrow.com (429), newchapter.com (429), biosil.beauty product page (429; home page opened, no label facts); NIH DSLD search opened, only off-market records without amounts
- S23 ABS · Barel et al., Arch Dermatol Res 2005, PMID 16205932 · S24 ABS · Wickett et al., Arch Dermatol Res 2007, PMID 17960402 (Europe PMC)
- S25 INACC · EFSA Journal 2011;9(6):2259, silicon claims (Wiley 403)
- S26 FULL · USPSTF, Vitamin, Mineral and Multivitamin Supplementation (2022) · https://uspstf.ahrq.gov/uspstf/recommendation/vitamin-supplementation-to-prevent-cvd-and-cancer-preventive-medication
- S27 ABS · Mah and Pitre, BMC Complement Med Ther 2021, PMID 33865376 · S28 ABS · theanine systematic reviews 2024-2026, PMIDs 42410082, 40056718, 41176609, 39633316 (Europe PMC)
- Not opened: MedlinePlus magnesium and fish-oil monographs (404); NCCIH "Using Dietary Supplements Wisely", MedlinePlus 002596 and 002422 (cited by `safety.ts`/`plan.ts`, not re-read by this audit).
