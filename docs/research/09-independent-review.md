# 09 · Independent review of research 01–06

Reviewer did not write 01–06. 2026-12-22, branch `iteration-1`, working tree (other agents were editing `src/features/` meanwhile; `src/lib/` read as it stood). Nothing was changed except this file. `npm test`: 101 pass, 0 fail. Code behaviour below was reproduced with `node` on the real modules.
Read marks: **FULL** = full text read by me today · **ABS** = abstract only (raw text from Europe PMC or Crossref) · **SR** = search result only, not evidence · **INACC** = refused or failed, not bypassed · **TOOL** = page read through a fetch tool that summarises (weaker than FULL).

## Verdicts

| # | Finding challenged | Verdict | One-line reason |
|---|---|---|---|
| 1a | Audit F1: 5 g EPA+DHA is not a UL; code compares it with total omega-3 | CONFIRMED | EFSA 2012 and its 2025 overview say no UL; code prints "上限 5000" against the 1280 mg total [S1–S3] |
| 1b | F1's proposed wording | PARTLY RIGHT | Accurate, but the 5 g assessments covered bleeding, glucose, immune function; neither covered atrial fibrillation, and EFSA gave lower figures for EPA alone and DHA alone |
| 1c | Audit F9: atrial-fibrillation signal | PARTLY RIGHT | Real, dose-related; but strongest in high-dose prescription products and high-cardiovascular-risk patients. The proposed sentence drops population and dose |
| 2a | Audit F2, F3, F4, F5 behaviours | CONFIRMED ×4 | All reproduced |
| 2b | F4's fix "adopt `review.ts` logic" | WRONG | `review.ts` hides an above-limit total when the amount is unverified (reproduced) |
| 3a | B6: US 100 mg vs EFSA 12 mg, both on total intake | CONFIRMED | Both read in the primary tables and the EFSA opinion [S2, S4, S5] |
| 3b | F6 fix "compare with the lowest verified value" | PARTLY RIGHT | Fine as a trigger for a question; wrong as "the limit". Breaks for magnesium (form scope) and iron (EFSA 40 mg is not a UL) |
| 3c | Research 03's EFSA 2023–2024 values (D, Se, iron, folate, E, zinc, Mg) | CONFIRMED | All match [S2, S6–S8]; iron scope can be upgraded from "assumed" to total |
| 4 | Research 03: US folate UL and methylfolate ambiguous; EFSA counts both | CONFIRMED | US footnote says "synthetic forms"; EFSA names both 5-MTHF salts [S2, S4, S6] |
| 5a | Research 04 trial durations (5.3 y, 12 mo, 4 wk, 4–8 wk) | CONFIRMED ×4 | Each number found in the paper or abstract [S9–S13] |
| 5b | Research 04: no cycling evidence; no body sets a review interval | CANNOT VERIFY (a negative) | Nothing I read contradicts it; NCCIH page has no interval [S14 TOOL] |
| 5c | 6-month prompt labelled a product choice everywhere | PARTLY RIGHT | `plan.ts` yes; draft `Routine.tsx:197` no; the prompt sentence itself carries no label and no screen renders it |
| 6 | Research 02: wording map and two worked examples | PARTLY RIGHT | Examples are faithful; the map loses that a GRADE rating belongs to one population, dose and outcome |
| 7a | Audit F11 theanine in pregnancy | CONFIRMED | MedlinePlus: "Stay on the safe side and avoid use" [S13] |
| 7b | Audit F8 "no prescription medicines" silences questions | CONFIRMED | Reproduced; the engine still fires if a follow-up is "yes", so the silence comes from the gate question |
| 7c | Audit F10 retailer directions shown as "说明要求" | PARTLY RIGHT | Code behaviour confirmed. But the claim that no direction rests on a source, and that DSLD has "only off-market records without amounts", is wrong |
| 8 | Research 01 DSLD behaviour and licence | PARTLY RIGHT | Requests reproduced, CC0 confirmed; the conclusion understates coverage: 4 of the 5 bottles have on-market labels |
| 9 | Research 05 three strongest recommendations | PARTLY RIGHT | Reviews say what is claimed; all are about prescribed medicines whose benefit is established, which supplements lack |

Counts: CONFIRMED 8 · PARTLY RIGHT 8 · WRONG 1 · CANNOT VERIFY 1.

## 1 · Omega-3: the 5 g figure and atrial fibrillation

- **EFSA 2012** [S1 FULL news text; S3 ABS of the opinion via Crossref]: data "not sufficient to establish a UL"; supplemental EPA and DHA combined "up to 5g a day do not raise safety concerns for adults". The abstract adds two figures the audit left out: "EPA alone up to 1.8 g/day" and "DHA alone up to about 1 g/day". Endpoints assessed: bleeding, glucose homeostasis, immune function, lipid peroxidation, LDL cholesterol. Atrial fibrillation is not among them.
- **EFSA overview v11 (Aug 2025)** [S2 FULL]: "DHA, EPA, DPA: No adequate data to derive a UL for any age group."
- **EFSA 2026** [S15 ABS]: no UL for supplemental DHA alone; "retains the safe level of intake of 1 g/day" for DHA-dominant products (EPA/DHA ratio below 0.3), all groups including pregnancy. Research 03 lists this opinion; the audit does not use it. It does not apply to this bottle (EPA 650, DHA 450; ratio 1.4) but applies to any algal DHA product added later.
- **FDA 2019** [S16 FULL, pp. 8–9 of 79]: "dietary supplements that provide no more than 5 g/day EPA and DHA when used as recommended or suggested in their labeling are safe and lawful"; above 5 g "there is not enough scientific evidence to draw a conclusion". The 3 g/day figure is the older position (food plus supplements). This is a finding about bleeding for health-claim eligibility; "atrial fibrillation" appears once in 79 pages. FDA calls nothing an upper limit.
- **Code** (reproduced): `ingredientTotals` prints "读到的Omega-3加起来是每天 1280 毫克，没有高过公开的成人上限 5000 毫克（…这不是正式的上限…）"; 8 softgels gives "高过公开的成人上限 5000 毫克". Compared quantity is label total omega-3.
- **Atrial fibrillation.** Gencer 2021 [S17 ABS; full text INACC]: 7 RCTs, 81,210 people, mean age 65, 39% women, follow-up 4.9 years; HR 1.25 (1.07–1.46); ≤1 g/day 1.12 (1.03–1.22); >1 g/day 1.49 (1.04–2.15). Trials were "of cardiovascular outcomes". VITAL Rhythm [S18 ABS]: 25,119 adults 50+ without cardiovascular disease or AF, 840 mg/day EPA+DHA, 5.3 years: AF 3.7% vs 3.4%, HR 1.09 (0.96–1.24), not significant. EMA PRAC, Sept 2023 [S19 TOOL]: for prescription omega-3-acid ethyl esters, AF becomes "a common side effect" in "patients with established cardiovascular diseases or cardiovascular risk factors"; risk highest at "4 g/daily".
- **Reading.** The signal is real. It is clear at 1.8–4 g/day in people with or at high risk of heart disease; at about 1 g/day in generally healthy older adults the one large trial found no significant difference and the pooled estimate is small. This bottle is 1.1 g EPA+DHA per labelled serving, and its label also allows double that ("For ultimate support, take two soft gels with food twice daily" [S20]), which the app does not know.
- **Change.** Keep "never call it 上限". Do not print any comparison with 5 g for a product near 1 g: it reads as headroom. If shown at all: "EFSA（2012）和美国 FDA（2019）看过出血等几项风险，到每天 5 克 EPA 加 DHA 为止没发现问题；这不是上限，也没有评估心律方面的风险。" AF line: "几项大型试验合起来看，吃鱼油的人里房颤略多一些；每天 2 到 4 克、本来就有心脏病或风险高的人里最明显。每天 1 克左右、没有心脏病的人里，一项大型试验没有看到明显差别。有心脏或心律方面的问题，带着瓶子问医生。" Status `unverified` until Gencer is read in full.

## 2 · F2–F5 reproduced, and what the audit missed

Reproduced with `node`:
- **F2**: magnesium alone, 6 capsules: `above-limit`, 500 mg, `shared=false`. Both screens filter on `t.shared` (`Review.tsx:21`, `ArticleExtras.tsx:43`), so nothing is shown.
- **F3**: `ingredientTotals` yields rows only for listed keys; BioSil (`ingredients: []`) gets "读到的成分里，它和别的几样没有重叠".
- **F4**: magnesium alone, default: "没有高过公开的成人上限 350 毫克", status `unverified`. A test profile with B6 50 mg confirmed: "没有高过公开的成人上限 100 毫克（食物和补充剂加起来）". A sum equal to the limit (350) also prints "没有高过".
- **F5**: BioSil with `meds: "yes"` or `"no"`: `checked: true`, 0 questions, "按你的回答，目前没有要特别带去问的事"; with `meds: null`: "下面每一条都可能和你有关" above an empty list.

Missed by the audit:
1. **`review.ts` suppresses a warning.** Magnesium 6 capsules, not confirmed: "镁：还没有核对过的数量，所以这里不加总，也没有对照上限。" (`compare: not-compared`). The same input confirmed: "高过公开的成人上限". The audit recommends adopting this logic (F4). The rule must be asymmetric: an unverified number may raise a question ("读到的数字加起来已经高过…，还没对过瓶身"), it may never produce "没有高过".
2. **`review.ts:258` still prints "没有高过公开的成人上限"** for total-intake limits (B6, D, zinc, iron, calcium) and for omega-3's 5000, once amounts are confirmed.
3. **One tick confirms everything in `review.ts` too**: `isConfirmed` accepts `item.confirmed === true` for every ingredient amount (`review.ts:231`). The audit names this under F10 only for constraints.
4. **`unchecked()` (`profile.ts:82`) returns nothing for `meds: "no"`**, so Journal lists no gap. `immediatePrecautions` drops `thinner: "unsure"` and truncates to two lines (surgery + pregnancy hide a "yes" on anticoagulants): reproduced.
5. **Reassuring copy outside the libraries**: `Review.tsx` footer "时间是按说明和两顿饭排的" (the "说明" is a store listing); `literacy.ts:217` and `:305` "跟哪一餐并不要紧" (no source); `literacy.ts:166` "所以什么时候吃都行"; draft `Routine.tsx:197` "吃了挺久了…问问还要不要继续" (see §5).
6. **`safety.ts` multivitamin `interactions`** leads with "一般不和药物互相影响", conditional on amounts the app has not read; the label itself carries a blood-thinner caution [S21].

## 3 · When authorities differ

- **B6.** National Academies table [S4 FULL]: adults 100 mg/day, same in pregnancy and lactation; no footnote, so the note applies: "the UL represents total intake from food, water, and supplements". EFSA 2023 [S5 FULL, searched in the full text; abstract read whole]: 12 mg/day adults including pregnancy and lactation, "total chronic daily intake … (from all sources)"; critical effect peripheral neuropathy; reference point 50 mg/day, uncertainty factor 4, cross-checked with a dog study (11.7 mg). The opinion's Table 1 lists other bodies: SCF 25, IOM 100, UK EVM 10, Australia/New Zealand NHMRC 50 (NOAEL 200 mg/day, UF 4). So four public bodies give 10 to 100 mg from the same literature. The audit's "IOM used no uncertainty factor" was not found in what I read: unverified, remove it.
- **Australia (TGA).** INACC (403 on three TGA pages). A search summary says: label warning above 10 mg/day, and from 1 June 2027 products above 50 mg/day become pharmacist-only [S22 SR]. Not evidence until a person opens the page. The NHMRC value of 50 mg is verified through [S5].
- **Is "show the most conservative, with both named" defensible?** Partly. Defensible: use the lowest scope-matched value as the trigger for a pharmacist question, and always name each body, year and scope. Not defensible: calling the lowest one "the limit", or printing "没有高过" because the sum is under the highest. No regulator ranks the others; the product should not either. Proposed output states: below all named values (still no "没有高过" for total-scope limits, because food is not counted) · above some ("高过欧洲的 12 毫克，低于美国的 100 毫克") · above all.
- **Magnesium.** US 350 mg: "intake from a pharmacological agent only" [S4]. EFSA 250 mg: "Readily dissociable Mg salts (e.g. chloride, sulphate, aspartate, lactate) and compounds like MgO in food supplements, water or added to foods" [S2]. Glycinate is not named in that footnote; whether a chelate counts is not stated there (SCF 2001 not read). For this routine the difference is live: 250 mg (glycinate) + 8.4 mg (multivitamin, DSLD label [S21]) = 258.4 mg: under 350, over 250. A "lowest wins" rule would flag a label-directed serving as "above the limit". That needs the wording above, not an alarm.
- **Zinc.** US 40 mg, EFSA 25 mg (SCF 2002, no update), both total intake [S2, S4].
- **EFSA 2023–2024 updates** [S2, S6–S8]: vitamin D 100 µg (kept 2023); selenium 255 µg (2023); folate 1000 µg (kept 2023); vitamin E 300 mg (kept 2024, "from all dietary sources", and "do not apply to individuals receiving anticoagulant or antiplatelet medications (e.g. aspirin)"; the overview v11 still says the review is on-going); iron: **no UL**, "safe level of intake" 40 mg/day, derived as 20–25 mg supplemental on a 15 mg background, so total intake. Research 03's table is right. EFSA says a safe level "cannot be used to characterise the proportion of the population at risk": the app must not label 40 mg "上限". The code's US values (350, 100, 2000, 40, 45, 100, 1000) all match [S4].

## 4 · Folate and methylfolate

CONFIRMED. US [S4]: "The ULs for vitamin E, niacin, and folate apply to synthetic forms obtained from supplements, fortified foods, or a combination of the two." Methylfolate is not named. EFSA [S2, S6]: "ULs apply to the combined intake of folic acid, (6S)-5-methyltetrahydrofolic acid glucosamine and l-5-methyltetrahydrofolic acid calcium salts". The multivitamin's DSLD label reads "Folate 200 mcg DFE" as L-methylfolate, with a nested "Folic Acid 58 mcg" row [S21]: a DFE figure, which must not be compared with 1000 µg without conversion (audit F14 stands).

## 5 · Duration, cycling, review interval

- VITAL [S9 ABS]: 1 g/day, 25,871 people, "median follow-up of 5.3 years", HR 0.92 (0.80–1.06), "No excess risks of bleeding". ✔
- Spector 2008 [S10 FULL]: "Over 12-months, 136 women out of 184 randomized"; 3, 6, 12 mg Si with calcium and vitamin D; only PINP significant; "no ch-OSA related adverse events". ✔ (Research 04 says "6 to 12 mg"; the trial also had a 3 mg arm.)
- Schuster 2025 [S11 FULL]: 155 adults, 250 mg elemental magnesium as bisglycinate, baseline to week 4, ISI −3.9 vs −2.3, p = 0.049, Cohen's d 0.2. ✔ Each capsule: 893 mg bisglycinate = 125 mg magnesium (14%), which supports audit F14 on compound versus elemental weight.
- Hidese 2019 [S12 ABS]: 30 adults, 200 mg/day, four weeks, crossover. ✔ MedlinePlus [S13 FULL]: used "for 4-8 weeks"; "up to 900 mg daily … for 8 weeks". ✔
- Cycling and interval: a negative cannot be proven. I found nothing that contradicts it; none of the four DSLD labels states a duration or a break [S20, S21, S23, S24]; the NCCIH page gives no interval [S14 TOOL].
- **6-month label in code.** `plan.ts:242-264`: constant commented as a product choice, `basis: "product-choice"`, `REVIEW_PROMPT_BASIS` says so in Chinese. Gaps: (a) the prompt `text` does not carry the label and no feature imports `plan.ts`, so whether a screen will show `basisNote` beside it is undecided; (b) draft `Routine.tsx:11,197`: the "半年以上" bucket triggers "吃了挺久了。下次看医生时，可以顺便问问还要不要继续。" with no label, and "还要不要继续" touches the continue/stop wording research 04 rule 1 forbids; (c) `journal/content.ts:70` "吃了几个月" is an occasion, not an interval: acceptable.

## 6 · Certainty wording and the two worked examples

- **Example A** faithful. Brainard 2020 [S25 ABS]: 38 RCTs, 49,757 participants, ≥24 weeks; RR 0.98 and 0.99; MMSE MD 0.10; "all moderate-quality evidence"; "probably has little or no effect". The proposed Chinese text matches. Caveat research 02 already states: abstract only.
- **Example B** faithful. Mah & Pitre 2021 [S26 ABS]: 3 RCTs, 151 older adults, −17.36 min (−27.27 to −7.44), "low to very low quality", and a conclusion kinder than the result ("may support"). Schuster verified in full (above). Lopresti 2026 exists and uses RoB 2 and GRADE [S27 ABS, truncated].
- **Where the map does not hold.** (1) A GRADE level is attached to one population, intervention, comparator and outcome. "研究比较确定" borrowed from Brainard applies to older adults, mixed doses, ≥24 weeks; the record must show those next to the words, or the sentence reads as a general truth. (2) "证据有限：可能…" for GRADE low still states a direction; with a tiny effect (d 0.2) the size must sit in the same sentence, as example B does. Make that a rule. (3) Regulator statements are not on the GRADE scale: EFSA "do not raise safety concerns", FDA "safe and lawful", USPSTF "I" each need their own verbatim-style wording, never a mapped level. (4) Harm signals (AF) need the same record (population, dose) as benefits; the taxonomy has no harm type.

## 7 · F8, F10, F11

- **F11** CONFIRMED. MedlinePlus [S13]: "There isn't enough reliable information to know if theanine is safe to use when pregnant or breast-feeding. Stay on the safe side and avoid use." Code: "孕期用茶氨酸的可靠资料不够，记得问问医生。" The Jarrow label adds: "Consult a healthcare professional before using this product if you are pregnant, nursing, under the age of 18, are taking medication or have a medical condition" [S24].
- **F8** CONFIRMED. `meds: "no"`: 0 questions for all five, note "目前没有要特别带去问的事"; `relevantFlags` returns `checked: true, flags: []`. Nuance: with `meds: "no"` and `thinner: "yes"` the engine still returns both anticoagulant questions, so the fix can be small: reword the gate to include self-bought medicines and never hide the follow-ups.
- **F10** PARTLY RIGHT. Confirmed: every direction is coded `store-listing`, three become `level: "hard"`, and `item.confirmed` turns the food rule into `status: "confirmed"`, `source: user-confirmed`. Wrong: "none of the five timing rules rests on an authoritative source" and S22 "NIH DSLD … only off-market records without amounts". DSLD on-market labels state: fish oil "Two soft gels daily, with food" [S20]; theanine "1 capsule once a day with water or juice on an empty stomach" [S24]; BioSil "Take 1 capsule, 2 times daily" [S23]; multivitamin "One daily" [S21]. These are the makers' label directions as transcribed by NIH. MedlinePlus "no known interactions with foods" is about interactions and does not contradict a label direction. So: do not downgrade these rules to "可以调" wholesale. Re-source them to the DSLD label (still `unverified` until matched to the bottle in hand: DSLD holds a 48-tablet multivitamin, hers is 96; label versions differ), keep them hard only after the person confirms that fact, and split confirmation per fact as the audit says.

## 8 · DSLD re-test

- `GET api.ods.od.nih.gov/dsld/version`: 200, "9.6.0", "November 2026", index 2025-09-25. Matches.
- `GET …/dsld/v9/search-filter?q="Nordic Naturals Ultimate Omega"&size=5`: 200, 3 hits, all off-market (ids 12295, 32077, 2188). Matches.
- Licence: the API documentation page prints "CC0 1.0 Universal (CC0 1.0)" [S28 FULL for that line]. The quoted "1,000 API requests per hour" and "public domain" sentences sit on a script-rendered guide I could not read as text: CANNOT VERIFY those two quotes.
- **What research 01 understated.** The exact-phrase query is the weak point, not the database. Looser queries (8 requests in total, 2 s apart) found on-market labels: 288752 Ultimate Omega Lemon (EPA 650 mg, DHA 450 mg per 2 soft gels); 331224 New Chapter One Daily Every Woman's Multivitamin 40+; 334679 BioSil Collagen Generator (silicon 5 mg, ch-OSA 100 mg per capsule); 307738 Jarrow Theanine 200 mg. Nordic Naturals Magnesium Glycinate: 0 hits on the exact phrase, not searched further. Verdict on DSLD rises from "lookup" to "first source for back-label facts", each stored as `unverified` with the DSLD id and entry date.

## 9 · Research 05: the three strongest claims

- **Fewest daily moments** (rec. 3). Coleman 2012 [S29 ABS]: 51 studies; taking adherence −6.7, −13.5, −19.2 points for 2, 3, 4 times a day against once. ✔ Scope: "adult patients with chronic diseases", scheduled oral medicines, electronic monitoring.
- **Education alone does not change taking; habit-based content does more** (recs. 2, 14). Conn & Ruppar 2017 [S30 ABS]: 771 studies, SMD 0.290, "larger effect sizes for habit-based and behavioral-targeted (vs. cognitive-focused) interventions"; risk of bias common. ✔ "84% versus 77%" and "more cognitive components, smaller effects" are not in the abstract: CANNOT VERIFY.
- **Reminders help in the short run** (S10, S11). Thakkar 2016 [S31 ABS]: 16 RCTs, 2742 patients, median 12 weeks, median age 39, OR 2.11 (1.52–2.93); authors urge caution: short trials, self-report. ✔ Armitage 2020: not re-read.
- **Over-reach.** Research 05 says openly that all of this is about medicines. The step it does not take: adherence research assumes the treatment is worth adhering to. For these five, USPSTF gives an I statement for multivitamins and the direct evidence for the others is small or null (research 02, 04). "More doses taken" is therefore not a health outcome here, and success must not be measured by it. Recommendation 3 must also yield to label directions (with food, empty stomach, twice daily) and to spacing questions (magnesium and other medicines).

## What all six missed

1. **The back labels are already public.** DSLD [S21] lists the multivitamin's 22 nutrients, among them: vitamin A 900 mcg as beta-carotene (no retinol), vitamin K 120 mcg (MK-7 and phylloquinone), B6 4.3 mg, folate 200 mcg DFE, biotin 15 mcg, iodine 75 mcg, magnesium 8.4 mg, zinc 5.5 mg, selenium 55 mcg, **no iron**. Five herbal blends (chaste tree, red clover, hawthorn, maca, schisandra and others, 4 to 50 mg per blend). Label cautions: "If you are taking blood thinning medicines, consult your healthcare professional"; "nursing, pregnant, or considering pregnancy, consult". This removes most of F3's unknowns, pending a match with her bottle.
2. **Vitamin K and warfarin**: now a label fact with the maker's own caution; the question can cite the label instead of an unread NIH page (audit F13).
3. **Iron in a "40+" multivitamin**: the DSLD label has none. `review.ts`'s "有没有铁还不知道" and `safety.ts`'s "最要紧的是铁和钙" can be resolved after the bottle match.
4. **Beta-carotene, not retinol.** The pregnancy line "先弄清这一瓶里有没有维生素 A" is still right to ask, but the relevant public cautions for beta-carotene are different: EFSA: "Smokers should avoid consuming food supplements containing β-carotene" [S2].
5. **Herbs in the multivitamin.** No research file or code path knows the product contains botanicals. Amounts are small; no source on them was read today. It is a pharmacist question (hormone-related blends in pregnancy; hawthorn with heart medicines), not a claim.
6. **Biotin and lab tests.** 15 mcg on the label; the FDA communication (INACC, 404) concerns far higher doses as far as I recall: unverified, low priority, do not add a warning.
7. **Iodine and thyroid medicine.** 75 mcg is far below both ULs (600 and 1100). The live issue is spacing minerals from thyroid medicine (research 03 has it; the code has no thyroid question, and magnesium is taken in the evening).
8. **Choline in BioSil.** ch-OSA 100 mg per capsule, two a day [S23]; the US choline UL is 3.5 g/day [S4]. No need to model. The label gives 10 mg silicon a day, the same as the hair and skin trials: audit F12's "unread" can be closed after the bottle match.
9. **Sedative additivity (theanine with magnesium).** MedlinePlus lists sedative medicines as "Minor … use theanine with caution" and names no sedative supplement interaction [S13]. No source for theanine plus magnesium was read: keep as "没有读到资料", assert nothing.
10. **Kidney function and magnesium.** MedlinePlus confirmed: side effects "not common, except in people with significantly reduced kidney function"; excess "most often" from supplements or magnesium laxatives [S32 FULL]. The code never asks about kidneys (audit F7 covers it).
11. **The fish-oil label permits a double serving** (4 soft gels, 2.2 g EPA+DHA). The app fixes `perDay: 1`. At the higher serving the AF evidence for ">1 g/day" is the relevant stratum.
12. **Suppressing a warning is also an error** (§2 item 1). Every "status" rule so far guards against false reassurance only.

## Changes to the recommendations

1. F1: keep. Add `epa` and `dha` keys from the DSLD label; remove the 5 g comparison from any screen for totals near 1 g; add the EFSA DHA-alone value only for DHA-dominant products.
2. F9: use the population-and-dose wording in §1; make it a doctor question tied to heart history and to total EPA+DHA above about 1 g/day (research 04 rule 8), not a banner.
3. F2, F3, F5: keep as written.
4. F4: do not adopt `review.ts` as it is. Rule: unverified or partial numbers can produce "读到的数字已经高过…（还没对过瓶身）"; only complete, confirmed, scope-matched numbers can produce a below statement, and for total-intake limits never "没有高过".
5. F6: store every authority (value, year, scope, population, term: UL or safe level). Compare against each; trigger the pharmacist question at the lowest scope-matched value; name which values are exceeded; never call one of them "the limit". Record magnesium form; say when a form's coverage by a UL is unclear.
6. F8: reword the gate question; never hide follow-ups; `unchecked()` lists what "no" did not cover.
7. F10: re-source directions to DSLD label ids; hard only after per-fact confirmation; keep "with food", "empty stomach", "twice daily" as label directions, not as adjustable preferences.
8. F11: keep; add the Jarrow label caution as a second, label-kind line.
9. F13: replace "NIH 提到" in the vitamin K question with the label's own caution once matched.
10. Research 01: change the DSLD lookup to brand plus loose name, prefer `offMarket: 0`, newest entry date, show the label image for the person to match.
11. Research 02: add a harm claim type; require population, dose and outcome beside every certainty phrase; regulator phrases are quoted, not mapped.
12. Research 04: label the interval wherever a duration triggers text; retire or relabel `Routine.tsx:197`; decide where `basisNote` is rendered before wiring `plan.ts`.
13. Research 05: state that records measure her own choice, not benefit; grouping never overrides a label direction.
14. Remove from the audit: "IOM used no uncertainty factor"; "DSLD … only off-market records without amounts".

## Still needs a clinician or pharmacist

- Whether 258 mg of supplemental magnesium a day suits her, given the two different published values and her kidney function.
- Fish oil with any heart-rhythm history, heart disease, or anticoagulant or antiplatelet medicine; and the label's optional double serving.
- Vitamin K 120 mcg (with MK-7) for anyone on warfarin: the anticoagulation clinic decides.
- The multivitamin's herbal blends with her medicines, and in pregnancy or breastfeeding.
- Theanine in pregnancy or breastfeeding, with blood-pressure medicine, or with sedatives.
- Magnesium timing against thyroid medicine, some antibiotics and osteoporosis medicines.
- Whether to continue any of the five, and when to look again: no source gives an interval.
- Any total B6 above 10–12 mg/day from several products (not the case with these five as labelled).

## Sources (accessed 2026-12-22)

- S1 FULL · EFSA news, long-chain omega-3 (2012-07-27) · https://www.efsa.europa.eu/en/press/news/120727
- S2 FULL · EFSA, Overview on Tolerable Upper Intake Levels, v11 (Aug 2025), 8 pages · https://www.efsa.europa.eu/sites/default/files/2024-05/ul-summary-report.pdf
- S3 ABS · EFSA Journal 2012;10(7):2815, abstract via Crossref · https://api.crossref.org/works/10.2903/j.efsa.2012.2815 (Wiley full text not attempted; audit reports 403)
- S4 FULL · National Academies, DRI Tolerable Upper Intake Levels, vitamins and elements, 4 pages, headed "PREPUBLICATION COPY: UNCORRECTED PROOFS" · https://www.nationalacademies.org/cdn/materials/9fb9faeb-1faf-41d1-b2f7-381c9b8bdbef
- S5 FULL (abstract read whole; 297k-character body searched, not read end to end) · EFSA, UL for vitamin B6 (2023) · https://www.ebi.ac.uk/europepmc/webservices/rest/PMC10189633/fullTextXML
- S6 ABS · EFSA, UL for folate (2023), doi 10.2903/j.efsa.2023.8353 · S7 ABS · EFSA, UL for vitamin E (2024), doi 10.2903/j.efsa.2024.8953 · S8 ABS · EFSA, UL for iron (2024), doi 10.2903/j.efsa.2024.8819 (all via Europe PMC search API)
- S9 ABS · Manson et al., VITAL, N Engl J Med 2019, PMID 30415637
- S10 FULL (abstract, methods, results searched) · Spector et al., BMC Musculoskelet Disord 2008, PMC2442067
- S11 FULL · Schuster et al., Nat Sci Sleep 2025, PMC12412596
- S12 ABS · Hidese et al., Nutrients 2019, PMID 31623400 (full text: Europe PMC returned 500)
- S13 FULL · MedlinePlus, L-theanine (last reviewed 12/03/2026) · https://medlineplus.gov/druginfo/natural/1053.html
- S14 TOOL · NCCIH, Using Dietary Supplements Wisely (updated January 2019) · https://www.nccih.nih.gov/health/using-dietary-supplements-wisely
- S15 ABS · EFSA, UL for supplemental DHA (2026), doi 10.2903/j.efsa.2026.9858
- S16 FULL (pp. 1, 6–10 of 79; whole text searched) · FDA response to GOED petition, Docket FDA-2014-Q-1146 (June 2019) · https://www.fda.gov/media/128043/download
- S17 ABS · Gencer et al., Circulation 2021, PMID 34612056 (PMC9109217: INACC, browser check and HTTP 429; not retried)
- S18 ABS · Albert et al., VITAL Rhythm, JAMA 2021, PMID 33724323
- S19 TOOL · EMA, PRAC meeting highlights 25–28 September 2023 · https://www.ema.europa.eu/en/news/meeting-highlights-pharmacovigilance-risk-assessment-committee-prac-25-28-september-2023
- S20 FULL (API record) · NIH DSLD label 288752, Nordic Naturals Ultimate Omega Lemon, entry 2023-07-18 · https://api.ods.od.nih.gov/dsld/v9/label/288752
- S21 FULL (API record) · DSLD label 331224, New Chapter One Daily Every Woman's Multivitamin 40+, entry 2025-06-25 · …/label/331224
- S22 SR · TGA vitamin B6 pages (safety update 2022; final scheduling decision 2025-11) · https://www.tga.gov.au/news/safety-updates/peripheral-neuropathy-supplementary-vitamin-b6-pyridoxine and …/media-releases/stronger-safety-controls-be-introduced-products-containing-vitamin-b6 · INACC (403)
- S23 FULL (API record) · DSLD label 334679, BioSil Collagen Generator, entry 2025-08-22 · S24 FULL (API record) · DSLD label 307738, Jarrow Formulas Theanine 200 mg, entry 2024-01-24
- S25 ABS · Brainard et al., J Am Med Dir Assoc 2020, PMID 32305302
- S26 ABS · Mah & Pitre, BMC Complement Med Ther 2021, PMID 33865376
- S27 ABS (first 1300 characters) · Lopresti et al., J Diet Suppl 2026, PMID 42661485
- S28 FULL (licence line and endpoint list) · DSLD API documentation · https://api.ods.od.nih.gov/dsld/v9/ · the api-guide page at dsld.od.nih.gov is script-rendered: not readable
- S29 ABS · Coleman et al., J Manag Care Pharm 2012, PMID 22971206
- S30 ABS · Conn & Ruppar, Prev Med 2017, PMID 28315760 (full text: Europe PMC returned 500)
- S31 ABS · Thakkar et al., JAMA Intern Med 2016, PMID 26831740
- S32 FULL (side-effects section) · MedlinePlus, Magnesium in diet · https://medlineplus.gov/ency/article/002423.htm
- INACC, not used: FDA biotin safety communication (404); NIH ODS fact sheets (not retried; 01–06 report 403). Not re-read: Armitage 2020; Suh 2024; Cochrane 2012; SCF 2001 magnesium opinion; IOM 1998 B6 chapter.
