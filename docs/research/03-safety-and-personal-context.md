# 03 · Safety and personal context

Research only, 2026-12-22. Nothing here is a dose, a "safe together" verdict or a make-up-dose rule.
Read marks: **FULL** = full text read · **PART** = full text opened, first ~100k characters read (abstract, summary, background) · **ABS** = abstract only · **SEARCH** = search result only, not evidence · **INACC** = refused or unreachable. Web pages were read through a fetch tool that summarises; the PDFs S1, S2, S27 were read directly.

## Sources (all accessed 2026-12-22)
| # | Source (year) | Read | URL |
|---|---|---|---|
| S1 | National Academies DRI UL tables, vitamins + elements (prepublication copy; reports 1997–2019) | FULL | nationalacademies.org/cdn/materials/9fb9faeb-1faf-41d1-b2f7-381c9b8bdbef |
| S2 | EFSA "Overview on Tolerable Upper Intake Levels", version 11 (Aug 2025) | FULL | efsa.europa.eu/sites/default/files/2024-05/ul-summary-report.pdf |
| S3–S7 | EFSA opinions: S3 vitamin B6 (2023), S4 folate (2023), S5 vitamin E (2024), S6 preformed vitamin A and β-carotene (2024), S7 supplemental DHA (2026) | PART | europepmc.org PMC10189633, PMC10641704, PMC11294871, PMC11154838, PMC12802091 (doi 10.2903/j.efsa.2023.8006, .2023.8353, .2024.8953, .2024.8814, .2026.9858) |
| S8 | EFSA UL opinion iron (2024) | INACC (HTTP 500); values taken from S2 | PMC11167337 |
| S9 | NIH ODS fact sheets: magnesium, folate, niacin, vitamins A, E, B6, iron (health professional) | INACC (HTTP 403) | ods.od.nih.gov/factsheets/… |
| S10–S11 | Chinese DRIs 2023: S10 two Chinese Nutrition Society English pages (2023); S11 WS/T 578.2–578.5 (2017–2018, built on the 2013 DRIs), Wuhan CDC copies | S10 FULL but no values on the pages; S11 INACC (connection refused) | en.cnsoc.org/DRIs/122510202.html, /122510203.html; tumour.whcdc.org |
| S12–S13 | MedlinePlus (AHFS): S12 levothyroxine (rev. 2019); S13 warfarin (rev. 2026-03) | FULL | medlineplus.gov/druginfo/meds/a682461.html, /a682277.html |
| S14 | MedlinePlus / Natural Medicines monograph, cod liver oil, reviewed 2026-12-03 | FULL | medlineplus.gov/druginfo/natural/1040.html |
| S15 | MedlinePlus herbs and supplements index | FULL | medlineplus.gov/druginfo/herb_All.html |
| S16–S17 | NCCIH: S16 Clinical Digest "Herb-Drug Interactions: Science" (Dec 2024); S17 "Using Dietary Supplements Wisely" (2019) | FULL | nccih.nih.gov/health/providers/digest/herb-drug-interactions-science, /health/using-dietary-supplements-wisely |
| S18 | MSK About Herbs: magnesium (updated 2025-05-23) | FULL | mskcc.org/cancer-care/integrative-medicine/herbs/magnesium |
| S19 | NLM RxNav FAQ (interaction API ended 2024-01-02) | FULL | lhncbc.nlm.nih.gov/RxNav/information/FAQs.html |
| S20 | NIDDK hemochromatosis: eating, diet, nutrition (reviewed 2020) | FULL | niddk.nih.gov/health-information/liver-disease/hemochromatosis/eating-diet-nutrition |
| S21–S23 | USPSTF: S21 iron in pregnancy (2024-08-20); S22 folic acid (2023-08-01); S23 vitamins to prevent CVD and cancer (2022-06-21) | FULL | uspstf.ahrq.gov/uspstf/recommendation/ iron-deficiency-anemia-in-pregnant-women-screening-and-supplementation, folic-acid-for-the-prevention-of-neural-tube-defects-preventive-medication, vitamin-supplementation-to-prevent-cvd-and-cancer-preventive-medication |
| S24–S25 | NHS: S24 vitamin A, "others" (magnesium, zinc, selenium), iodine (reviewed 2020, review overdue); S25 heavy periods (reviewed 2024-09-19) | FULL | nhs.uk/conditions/vitamins-and-minerals/vitamin-a/ , /others/ , /iodine/ ; nhs.uk/conditions/heavy-periods/ |
| S26 | NICE NG88 heavy menstrual bleeding (HTTP 403); S33 eCFR 21 CFR 331.30, antacid warnings (blocked) | INACC | nice.org.uk/guidance/ng88 ; ecfr.gov |
| S27 | ASA patient leaflet "Herbal and Dietary Supplements and Anesthesia" (2020) | FULL | madeforthismoment.asahq.org/wp-content/uploads/2020/10/ASA_Supplements-Anesthesia_Updated-1.pdf |
| S28 | SPAQI consensus statement, Mayo Clin Proc 2021;96:1342 (PMID 33741131) | ABS (paywalled) | doi 10.1016/j.mayocp.2020.08.016 |
| S29 | FDA adverse event data page (page now names the "Human Foods Complaint System"; current 2026-07-07) | FULL | fda.gov/food/compliance-enforcement-food/cfsan-adverse-event-reporting-system-caers |
| S30 | Review: severe liver injury from herbal and dietary supplements, World J Gastroenterol 2019 | PART | PMC6920659 |
| S31 | Javaid et al., omega-3 and bleeding, meta-analysis of RCTs, JAHA 2024 | PART | PMC11179820 |
| S32 | LactMed and LiverTox (NCBI Bookshelf) | INACC (browser check); described second-hand in S30 and in PMC11728675 (PART) | ncbi.nlm.nih.gov/books/NBK501922/ |
| S34 | NHS pregnancy vitamins; NHS levothyroxine and warfarin interaction pages | SEARCH (URLs returned 404) | nhs.uk |

## 1. Cumulative intake and duplicate ingredients
- Both frameworks define the UL against a **daily total**, so summing the same nutrient across products is the intended use (S1 note; S2 p.1). S2 states a UL is "the maximum level of total chronic daily intake … (from all dietary sources)".
- **Compute**: per nutrient, sum of label amounts × servings per day across all products, in one unit, per form group (§2). Show the sum next to the reference value with its scope and source. Any amount that is `null` makes the sum "not computable".
- **Flag only**: a sum above a reference value → a pharmacist question. S1: the UL "is not meant to apply to individuals who are treated with the nutrient under medical supervision or to individuals with predisposing conditions".
- **Professional**: whether an above-UL sum matters for this person, and what to change.

## 2. Chemical forms
| Nutrient | What the read sources say | Consequence for code |
|---|---|---|
| Magnesium | US UL counts "a pharmacological agent only", not food and water (S1). EFSA UL counts "readily dissociable Mg salts (e.g. chloride, sulphate, aspartate, lactate) and compounds like MgO" in supplements, water or added to foods (S2). Neither separates glycinate from oxide. | Sum elemental Mg from all supplements and Mg medicines (antacids, laxatives) as one group. Absorption differences between forms: no source read (S9 INACC), make no claim. |
| Folate | US UL applies to "synthetic forms obtained from supplements, fortified foods" (S1). EFSA UL applies to "the combined intake of folic acid" plus the two authorised 5-MTHF salts; food folate excluded (S2, S4). EFSA DFE: 1 µg folic acid = 1.7 µg DFE; 5-MTHF ×1.7 below 400 µg/day, ×2.0 at 400 µg/day or more (S4). | EU scope: add folic acid + methylfolate. US scope: folic acid certain, methylfolate **ambiguous** in S1 → question. Compare µg of the compound, not µg DFE, with the UL. |
| Vitamin A | UL is "preformed vitamin A only" (S1); "retinol and retinyl esters" (S2). β-carotene has no UL (S1, S2). | Label must split retinol/retinyl esters from β-carotene. If the split is not printed: "not computable". |
| β-carotene | "Smokers should avoid consuming food supplements containing β-carotene" (S2, S6); 20 mg/day was the dose in the lung-cancer trials (S6). | Flag any β-carotene supplement as a question tied to smoking. No number comparison. |
| Niacin | US: one UL, 35 mg, synthetic forms from supplements and fortified foods (S1). EU: nicotinic acid 10 mg, nicotinamide 900 mg, adults; pregnancy "inadequate data" (S2). | Record the form. Form not printed → "not computable" under EU; compare with 35 mg under US. Flush-free forms (inositol hexanicotinate): not read. |
| Vitamin E | US UL "applies to any form of supplemental α-tocopherol" (S1). EFSA UL applies "to all stereoisomeric forms of α-tocopherol" (S5). | Sum α-tocopherol in mg. IU→mg factors for natural vs synthetic: not read (S9), do not convert until a source is read. |
| Vitamin D | 1 µg = 40 IU for D2 and D3 (S2). | Safe to convert. |
| Elemental vs compound weight | No read source (S9 INACC). | Store only the amount the label declares for the nutrient. Never derive elemental weight from a compound weight; if only compound weight is printed → `null` + question. |

## 3. Upper levels: what they are and how the bodies differ
- **Is**: a population reference for chronic daily intake, "likely to pose no risk … to almost all individuals in the general population"; people "should be advised not to routinely exceed the UL" (S1).
- **Is not**: a target, a personal limit, a threshold where harm starts, or valid for people under medical supervision or with predisposing conditions (S1). "No UL" means no data, not no risk: "extra caution may be warranted" (S1). EFSA's "safe level of intake" is weaker still: intakes above it "do not necessarily mean that there is a risk" (S2).

Adult values (19+ unless noted). **Scope** is the field code must carry.
| Nutrient | US National Academies (S1) | US scope | EFSA (S2–S7) | EFSA scope |
|---|---|---|---|---|
| Magnesium | 350 mg | supplements + medicines only | 250 mg | dissociable salts/MgO in supplements, water, fortified food |
| Folate | 1000 µg | synthetic, supplements + fortified | 1000 µg | folic acid + 5-MTHF salts added; not food folate |
| Niacin | 35 mg | synthetic, supplements + fortified | nicotinic acid 10 mg; nicotinamide 900 mg | per form (SCF 2002) |
| Vitamin E | 1000 mg | supplemental α-tocopherol | 300 mg (2024 kept) | all α-tocopherol forms; excludes people on anticoagulant or antiplatelet drugs |
| Vitamin A | 3000 µg | preformed only, total | 3000 µg RE | preformed only, total |
| Vitamin B6 | 100 mg | total | **12 mg** (2023; was 25) | all sources |
| Vitamin D | 100 µg | total | 100 µg | total |
| Calcium | 2500 mg (19–50), 2000 mg (51+) | total | 2500 mg | total |
| Iron | 45 mg | total | no UL; safe level 40 mg (2024) | total, assumed: S8 not read |
| Zinc | 40 mg | total | 25 mg | total |
| Iodine | 1100 µg | total | 600 µg | total |
| Selenium | 400 µg | total | 255 µg (2023) | total |
| EPA/DHA | none | – | no UL; DHA-only supplements: safe level 1 g/day (2026) | supplemental DHA with EPA/DHA ratio < 0.3 |

- **Pregnancy and lactation**: in S1 the adult values carry over; ages 14–18 are lower (vitamin A 2800 µg, folate 800 µg, niacin 30 mg, B6 80 mg, vitamin E 800 mg, zinc 34 mg, iodine 900 µg, iron 45 mg, magnesium 350 mg). EFSA: adult values apply in pregnancy and lactation, except niacin ("inadequate data") (S2).
- **Children**: both tables have separate, lower values per age band; US magnesium 65 mg (1–3 y), 110 mg (4–8 y) (S1). Neither table differs by sex; age matters for calcium (51+) and under-19s.
- **EFSA B6 2023**: 12 mg/day adults including pregnancy and lactation; critical effect peripheral neuropathy; "EU populations are unlikely to exceed ULs, except for regular users of food supplements" (S3). A single B-complex capsule can exceed it.
- **EFSA 2024**: iron (no UL, safe level 40 mg), vitamin A (3000 µg RE kept, teratogenicity), β-carotene (no UL), vitamin E (300 mg kept, bleeding). S2 v11 still says the vitamin E review is "on-going"; S5 shows it was published in 2024.
- **Chinese DRIs 2023**: the edition exists and covers "more than 70 nutrients" (S10), but **no UL value could be read from an open source** (S10 has no tables; S11 inaccessible; the book is print). No Chinese UL is recorded here. They must be copied from the book by a person, with scope notes, before use.

## 4. Food versus supplements, and unknown diet
- Supplement-scope ULs (magnesium; folate, niacin, vitamin E in the US frame; magnesium and folate in the EU frame) can be compared with the supplement sum alone. That comparison is complete without diet data.
- Total-scope ULs (vitamin A, B6, D, calcium, iron, zinc, iodine, selenium) cannot be completed without food and fortified food. Honest statements: "supplements alone already exceed X" (when true), or "supplements alone are below X; food is not counted" (never "you are below the limit").
- NHS gives supplement-only guidance figures on a different basis (magnesium 400 mg, selenium 350 µg, iodine 0.5 mg, zinc 25 mg from supplements; vitamin A 1.5 mg from food and supplements) (S24). A third frame, not interchangeable.

## 5. Interactions: how sources grade them, and what is openly usable
- **Documented** (clinical studies): St John's wort with cyclosporine, indinavir, oral contraceptives, warfarin, digoxin; ginkgo with warfarin ("associated with increased risk for major bleeding events"); goldenseal lowering metformin about 25%; green tea with nadolol and atorvastatin (S16). Calcium or iron with levothyroxine: "at least 4 hours before or 4 hours after" (S12). Vitamin K foods and warfarin: "eat consistent amounts … on a week-to-week basis" (S13).
- **Conflicting or mixed**: cranberry and warfarin; Asian ginseng and warfarin (S16).
- **Theoretical** (mechanism or case reports): cat's claw with anticoagulants ("theoretical reasons to suspect") (S16); magnesium lowering levothyroxine effect, "two case reports" (S18).
- **Omega-3 and bleeding**: RCT meta-analysis, 11 trials, 120,643 people: no overall increase (RR 1.09, 95% CI 0.91–1.31); high-dose purified EPA, a prescription product, RR 1.50, absolute +0.6%; anticoagulant users not analysed (S31). So "fish oil + blood thinner" stays a question with limited evidence, not a documented harm. Warfarin's page (S13) names coenzyme Q10, echinacea, garlic, ginkgo, ginseng, goldenseal, St John's wort; not fish oil or vitamin E.
- **Vitamin E**: EFSA's UL "do[es] not apply to individuals receiving anticoagulant or antiplatelet medications (e.g. aspirin)" or with vitamin K malabsorption (S5) → always a question when a thinner is reported.
- **Supplement–supplement**: Natural Medicines lists groups with additive effects (blood-pressure-lowering, blood-sugar- lowering, clotting-slowing supplements) without a severity grade (S14). High zinc "reduces the amount of copper the body can absorb" (S24). Mineral–mineral absorption competition: not read (S9).
- **Grading schemes seen**: Natural Medicines on MedlinePlus uses severity labels with an instruction ("Moderate – Be cautious with this combination") and a separate 7-step effectiveness scale (S14); the Major and Minor wording was not seen. NCCIH and MSK use prose that states the evidence type (S16, S18). AHFS pages list names without grades (S12, S13).
- **Openly usable**: NCCIH, MedlinePlus AHFS pages and FDA pages can be linked and paraphrased with citation. Natural Medicines text is "© 2026 TRC", no reproduction without permission (S14). MSK About Herbs is "All rights reserved" (S18). NLM's free interaction API ended 2024-01-02 and its data came from DrugBank (licensed) (S19). ODS is public but blocked automated reading (S9). **No open, machine-readable, graded supplement–drug dataset was found.** Interactions therefore stay a hand-written list, each with source, evidence type and date.

## 6. Health conditions
| Condition | What was read | Product behaviour |
|---|---|---|
| Kidney disease + magnesium | "Individuals with kidney disorders should not take supplements without a doctor's supervision"; toxicity case reports with oxide and citrate (S18). FDA label rule not read (S33). | Question whenever kidney disease = yes/unsure and any magnesium product, including antacids and laxatives. |
| Haemochromatosis + iron | Doctors may recommend avoiding supplements with iron and with vitamin C (raises iron absorption); some vitamins "may contain high levels of iron" (S20). EFSA iron values exclude such conditions (S1 note; S8 not read). | Question for any product with iron or vitamin C, multivitamins included. |
| Anticoagulation | Vitamin K consistency; do not start listed herbs without asking (S13). Vitamin E UL not valid on thinners (S5). Fish oil: §5. | Question for vitamin K, vitamin E, fish oil, ginkgo, garlic, ginseng, St John's wort, CoQ10 when thinner = yes/unsure. Changes are for the anticoagulation clinic. |
| Thyroid medicine | Calcium and iron: 4 hours apart; antacids listed without a time (S12). Magnesium: case reports (S18). | Show the labelled 4-hour statement as a **quoted fact about the medicine**, flagged for pharmacist confirmation. The scheduler's three fixed moments cannot honour it yet (see INTELLIGENCE.md limits). |

## 7. Age, sex, pregnancy, breastfeeding, menstruation
- **Vitamin A**: UL basis is teratogenicity; 3000 µg preformed applies to women of child-bearing age (S6). NHS: pregnant people "should avoid eating liver or liver products"; 1.5 mg/day long term "may affect your bones" in older people (S24). Natural Medicines: cod liver oil above about 3000 µg vitamin A in pregnancy is "possibly unsafe" (S14).
- **Folate**: 0.4–0.8 mg folic acid daily for anyone who could become pregnant, from 1 month before conception to 2–3 months in (grade A). Higher-risk people "may require dosages above this range and should speak with their clinician" (S22). A prescribed high dose will exceed the UL by design → never flag it as an error; ask "prescribed?".
- **Iodine**: UL 1100 µg (US) vs 600 µg (EU) in pregnancy and lactation (S1, S2). Kelp products vary: not read.
- **DHA**: EFSA safe level 1 g/day supplemental DHA, includes pregnancy and lactation; bleeding was the critical effect (S7).
- **Breastfeeding**: "many dietary supplements have not been tested in pregnant women, nursing mothers, or children" (S17). LactMed is NLM's free, referenced, peer-reviewed database (described in PMC11728675); it could not be opened (S32).
- **Iron in pregnancy**: USPSTF grade I for both screening and routine supplementation; "clinicians should use their clinical judgement" (S21).
- **Heavy menstrual bleeding**: NHS: see a GP; "you may have a series of blood tests to check … iron deficiency anaemia" (S25). NICE NG88 not read (S26). Assessment is by blood test; a clinician decides on iron. The app never infers iron need from periods and never suggests starting iron.

## 8. Upcoming surgery
- ASA: tell the anaesthesiologist about "all of your medications, herbs and dietary supplements, including vitamins"; bring the bottles. "In some cases, your physician anesthesiologist may recommend you stop taking supplements at least two weeks before your procedure." Named: ephedra, garlic, ginkgo, ginseng, kava, St John's wort, valerian, vitamin E (S27).
- SPAQI rated 83 supplements by modified Delphi; the abstract gives no per-supplement list (S28). Secondary sites quote herb-specific intervals: SEARCH only, not used.
- **Compute**: a printable list of every product, amount and frequency. **Flag**: "surgery planned?" → "bring this list to your pre-op visit". **Professional**: what to stop, when, and when to restart. The app never says "stop".

## 9. Adverse effects, reporting, long-term use
- FDA's database (the page now calls it the Human Foods Complaint System; formerly CAERS) holds voluntary reports for foods and supplements. A report "does not mean the FDA has determined that the product listed was the cause of the event"; reports cannot estimate incidence. Data: quarterly files and openFDA (S29). Consumers report via the HHS Safety Reporting Portal (S17).
- Liver: supplements are a rising share of drug-induced acute liver failure in the US (12.4% in 1998–2007 to 21.1% in 2007–2015); bodybuilding and weight-loss products, green tea extract and multi-ingredient products lead; causality is hard to assign and use is under-reported (S30). LiverTox is the reference; not opened (S32).
- Long-term: USPSTF recommends **against** β-carotene and vitamin E for preventing cardiovascular disease or cancer (grade D: lung cancer in smokers; hemorrhagic stroke signal); multivitamins grade I (S23). B6 neuropathy shows an inverse dose–time relation (S3). Vitamin A and bone (S24).
- **Compute**: how long each product has been listed. **Flag**: nothing automatic from duration. **Professional**: whether to continue.

## Wording rules
| Evidence | When | 中文 | English | Never write |
|---|---|---|---|---|
| Documented | Clinical studies or the medicine's own label, source read | 「有研究记录到 X 和 Y 会互相影响（来源，日期）。吃之前问问药师。」 | "Studies have recorded an interaction between X and Y (source, date). Ask your pharmacist first." | 危险 / 禁止 / 不能吃 / "dangerous", "do not take" |
| Theoretical | Mechanism, case reports, or mixed results | 「理论上可能有影响，证据还不多（来源）。值得问一句。」 | "A possible effect in theory; evidence is limited (source). Worth asking." | 会导致… / "causes" |
| No evidence found | Looked in named sources, nothing listed | 「在我们查过的资料里没找到记录。这不等于没问题，只是没查到。」 | "Nothing recorded in the sources we checked. That is not a finding of safety." | 安全 / 可以一起吃 / 没问题 / "safe", "fine together" |
| Not checked | Nobody looked, source blocked, or amount `null` | 「这一项还没查过。」 | "Not checked yet." | Leaving it blank |
| Above a reference value | Sum > UL within its scope | 「补充剂加起来是 N，高于参考上限 X（机构，范围）。带着这个数去问药师。」 | "Supplements add up to N, above the reference level X (body, scope). Take this number to your pharmacist." | 超量 / 过量 / 减到… / "overdose", "reduce to" |
| Below a total-scope value | Sum < UL, food unknown | 「光算补充剂是 N，参考上限 X 算的是吃进去的全部，饭菜没算进来。」 | "Supplements alone are N. The level X counts everything you eat; food is not counted here." | 没超 / 在安全范围 / "within limits" |

## Safe to automate (deterministic)
1. Sum a nutrient across products, per form group, in one unit; `null` in → "not computable" out.
2. Store every reference value with body, year, life-stage band, scope (`supplement-only` / `added-forms` / `total`), form group and source id. Compare only like with like.
3. Pick the life-stage row from age, pregnancy and breastfeeding answers; unknown → show the question, not a default row.
4. Show US and EFSA values side by side when they differ (B6 100 vs 12 mg; zinc 40 vs 25; iodine 1100 vs 600; selenium 400 vs 255; vitamin E 1000 vs 300; magnesium 350 vs 250). Never pick the "right" one silently.
5. Detect duplicate ingredients and list which products contribute.
6. Trigger hand-written questions from yes/no/unsure answers (thinner, thyroid medicine, kidney disease, haemochromatosis, pregnancy, breastfeeding, smoking, surgery planned); "unsure" and "skipped" trigger the question too.
7. Unit conversion only where a read source gives the factor (vitamin D µg↔IU; folate DFE per S4).
8. Build the product list for a pharmacist, pre-op or antenatal visit.
9. Attach source, evidence type and date read to every statement; show "not checked" for the rest.

## Must stay "ask your pharmacist or doctor"
1. Whether a sum above any reference value matters for this person, and any change of amount.
2. Starting, stopping, pausing or restarting anything: before surgery, in pregnancy, while breastfeeding, on any medicine.
3. Any combination verdict, and any spacing between a medicine and a supplement beyond quoting the medicine's own label.
4. Iron: need, form, amount, duration; heavy periods; haemochromatosis. Folic acid above 0.8 mg.
5. Magnesium with kidney disease; vitamin K, vitamin E, fish oil or herbs with anticoagulants; minerals with thyroid medicine.
6. Vitamin A (retinol) and iodine in pregnancy; anything for a child.
7. Which UL framework applies to the person, and whether a UL applies at all (medical supervision, conditions).
8. Whether a symptom is an adverse effect, and whether to report it.
9. A missed dose.

## Open items for professional review
- Does the US folate UL cover methylfolate in practice? (EFSA includes it; S1 says "synthetic forms".)
- Which B6 value should lead for a Chinese-speaking user: 100 mg, 12 mg, or the Chinese 2023 value (not yet read)?
- Is quoting the 4-hour levothyroxine statement acceptable in a consumer app, or should it be a question only?
- Chinese DRIs 2023 ULs with scope notes need copying from the book; ODS, LactMed, LiverTox, NICE NG88 and 21 CFR 331.30 need a person to read them in a browser.
