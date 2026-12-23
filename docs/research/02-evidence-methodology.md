# 02 · Evidence methodology and a proposed evidence policy

Research note for 「记得咩？」. Accessed 2026-12-22. Proposal only: nothing here changes product behaviour until the owner decides. Access labels: **FULL** = full text opened and read (for long papers: abstract, methods, results, limitations, funding; not every table). **ABS** = abstract only. **SRO** = search result only (never used as evidence). **INACC** = refused automated access; not read.

## 1. What the existing frameworks say

**GRADE** rates certainty per outcome, across a body of evidence, in four levels. High: "very confident that the true effect lies close to that of the estimate"; moderate: likely close, possibly substantially different; low: confidence limited; very low: very little confidence [S1]. Randomised trials start high, non-randomised studies start low (or start high and drop two levels when ROBINS-I is used) [S2]. Five reasons to rate down: risk of bias, inconsistency, indirectness, imprecision, publication bias. Three to rate up: large effect, dose-response gradient, plausible confounding that would work against the observed effect [S2]. GRADE gives words, not a number.

**Cochrane Handbook** (v6.5): certainty is "the extent to which one can be confident that an estimate of effect or association" is correct [S2]. RoB 2 judges each trial result in five domains (randomisation, deviations from intended intervention, missing outcome data, outcome measurement, selective reporting) as low risk / some concerns / high risk [S3]. No summed score.

**AMSTAR 2** appraises a systematic review (16 items). Seven critical domains: protocol registered beforehand (item 2), adequate search (4), justified exclusions (7), risk of bias of included studies assessed (9), appropriate meta-analysis (11), risk of bias used when interpreting (13), publication bias assessed (15). Overall confidence: high / moderate / low (one critical flaw) / critically low (more than one). The authors "strongly recommend that individual item ratings are not combined to create an overall score" [S4].

**PRISMA 2020** is a 27-item *reporting* checklist. It "should not be used to assess the conduct or methodological quality" of a review [S5]. "Follows PRISMA" on a paper therefore says nothing about whether its conclusion is right.

**How regulators classify claims (four different things that all look like "approved")**
| Body | Category | What it means | Read |
|---|---|---|---|
| EFSA / EU | Art. 13.1 function claim, Art. 13.5 new function claim, Art. 14 disease-risk and children's claims | EFSA verifies scientific substantiation; the Commission and Member States authorise. In an opinion the Panel asks: is the food characterised, is the effect a beneficial physiological effect, is a cause-and-effect relationship established [S6][S7] | S6, S7, S8 |
| US FDA | Structure/function claim | "Not pre-approved by FDA"; the maker holds the substantiation, notifies FDA within 30 days, and prints the not-evaluated disclaimer [S9] | S9 |
| US FDA | Qualified health claim | Evidence short of "significant scientific agreement"; FDA issues a letter of enforcement discretion with required qualifying wording; it does not approve [S10][S11] | S10, S11 |
| China | 保健食品 permitted function (非营养素补充剂, 2023年版) | 24 functions (27 before; 3 deleted as low-consensus). A function is granted to a registered product; evaluation methods became recommended rather than mandatory [S12]. List wording such as 「有助于改善睡眠」 read only from a consultancy copy [S13] | S12, S13 |
| NIH ODS | Fact sheets | **INACC** (HTTP 403 on 2026-12-22). How ODS words evidence could not be checked; NCCIH was read instead [S14] | S14 |
| USPSTF | Letter grades | "I statement" = evidence insufficient to judge benefit versus harm; not the same as "does not work" [S15] | S15 |

Consequences for the product: an EU-authorised function claim supports only a statement about normal physiology at the stated intake (for example "DHA contributes to maintenance of normal brain function", 250 mg DHA a day [S8]); it is not evidence that extra intake improves anything. A US structure/function claim is the maker's own statement. A Chinese permitted function is product-specific.

## 2. Proposed claim taxonomy

Every claim record carries: `population` · `formulation` · `dose` · `duration` · `outcome` · `claimType` · `certainty` · `sources[]` (each with access label, year, date read) · `funding/COI note` · `integrity check date` · `review-by date`. A field that is unknown is written "not stated", never left to imply the general case. A claim about magnesium oxide is not a claim about magnesium glycinate.

| Code | Claim type | Example | Minimum source | May be worded as |
|---|---|---|---|---|
| F | Established physiological function | Magnesium contributes to normal muscle function | Reference body (EU register, DRI, ODS/MedlinePlus) | "身体用它来…" Never "吃了会改善…" |
| D | Benefit of correcting a deficiency | Iron for iron-deficiency anaemia | Guideline or systematic review in deficient people | Only with "缺的人"; diagnosis is the clinician's |
| S | Benefit of extra intake in people who already get enough | Multivitamin in well-fed adults | Systematic review or large RCT in a non-deficient population | Kept apart from D in every text |
| C | Clinical outcome (what a person feels or what happens to them) | Falls asleep faster; fewer heart attacks | Systematic review with certainty rating, or RCT | With certainty wording from section 4 |
| B | Biomarker change | Lower triglycerides; higher serum Si; PINP | RCT | "化验指标变了"; never implies C |
| O | Observational association | Fish eaters have less dementia | Cohort study or review of cohorts | "有这个习惯的人里更常见…，不能说明是它带来的" |
| M | Manufacturer marketing claim | "Clinically proven", structure/function text | The label | Quoted as the bottle's words, kind `label`/`uncertain` |
| H | Mechanistic hypothesis | Glycine acts on NMDA receptors | Lab or animal work, narrative review | "一种推测"; never supports C, D or S alone |

Maps onto `literacy.ts`: F → `body`; C/D/S/B with a read source → `evidence`; M → `label`; O/H and anything low or very low → `uncertain`.

## 3. Source hierarchy (highest first; a lower tier never overrides a higher one on the same question)

1. The product's own label, for what the product contains and says. It is a fact about the bottle, not about the body.
2. Independent evidence bodies: USPSTF, Cochrane reviews, guideline panels that state a GRADE certainty, EFSA opinions, National Academies DRI, NIH ODS / NCCIH / MedlinePlus.
3. Other systematic reviews, after an AMSTAR 2 look at the seven critical domains. Record flaws in words; do not score.
4. Individual randomised trials (RoB 2 domains; note size, duration, subjective or objective outcome, registration, funder).
5. Observational studies: type O only.
6. Mechanistic, animal, narrative reviews: type H only.
7. Brand pages, store listings, wellness media, AI answers: source of *questions* and of type M quotes. Never of facts.

Tie-breakers: direct population, formulation and dose beat indirect ones; larger and longer beat smaller and shorter; a pre-registered protocol beats none; **publication year is not a tie-breaker** (see example A: the 2024 review is weaker evidence for the headline than the 2020 one).

## 4. Certainty wording in Chinese (words only, no score)

| Framework level | App wording | Use |
|---|---|---|
| GRADE high / USPSTF high certainty | 「研究相当确定」 | rare for supplements |
| GRADE moderate ("probably") | 「研究比较确定：大概…」 | e.g. 大概没有明显帮助 |
| GRADE low ("may") | 「证据有限：可能…」 | always with the main reason (小、短、结果不一) |
| GRADE very low | 「证据很弱，说不准」 | no direction stated |
| USPSTF I / EFSA "not established" / reviewers say insufficient | 「证据不足，现在判断不了」 | not "没用" |
| Looked for, nothing found | 「我们找过，没找到研究」 | with the date and where we looked |
| Not looked for, or source would not open | 「这一点我们还没查」 | never shown as fine or as unknown-to-science |

"Probably / may" follow the convention seen in the Cochrane and GRADE-based abstracts read here ("may reduce anaemia" for low, "probably as effective" for moderate [S16]; "probably has little or no effect" for moderate [S17]). A level is copied from a source that rated it. If no source rated it, the record says "no formal rating" and uses 「证据有限」 or weaker; we do not rate it ourselves upward.

## 5. Rules

- **Conflicting studies.** State the question precisely first; most conflicts are different populations, forms, doses or outcomes. Then prefer the higher tier, then the tie-breakers. If still unresolved, show both in one sentence and use 「结果不一致」. Never average.
- **Abstract versus body.** The claim is taken from the results, not from the authors' closing sentence (examples A and B both show a conclusion more favourable than the pooled result).
- **Updated guidelines.** Each record has a review-by date (12 months, or sooner when the source names an update). A superseded source is kept in the record as history, marked replaced, and the wording is re-derived. Errata are checked too (the vitamin D guideline has two [S18]).
- **Retractions and corrections**, checked when a source is added and at each review: (1) Crossref REST `api.crossref.org/works/<DOI>`, field `updated-by` (type retraction / correction, source publisher or retraction-watch) [S19]; (2) PubMed record: "Retraction in", "Erratum in", "Expression of concern in" links and the Retracted Publication type [S20]; (3) the publisher page. Retraction Watch data is open through Crossref as CSV, updated each working day; a missing match does not prove a paper is sound [S19]. A retracted source is removed and every claim resting on it drops to 「这一点我们还没查」 until re-sourced. An expression of concern freezes the claim.
- **Funding and conflicts of interest.** Record funder and disclosed interests for every primary study and review. Maker-funded or maker-authored work is not discarded; it cannot be the only support for a C, D or S claim above 「证据有限」, and the text says who paid. Conflicts do not predict direction (a review led by an author with industry ties concluded against routine use [S24]), so record, do not guess.
- **Saying "not known".** Three different sentences (table above): science has not settled it; nobody found a study; we have not looked. None of them may be rendered as reassurance. A null result is reported as a result ("没有看到差别"), with the population it applies to.
- **No dose, no "safe", no continue/stop**: unchanged from `docs/INTELLIGENCE.md`. Evidence text describes studies, never the reader.

## 6. Popular wellness content (YouTube channels, podcasts, influencers)

Rule: such content may supply **questions users ask**; it never supplies a fact. A claim enters the product only when traced to primary evidence or an authoritative review that was opened and read. The channel is not named as a source and not rated.

Vetting one claim (worked on "镁甘氨酸能帮你睡得更好", example B):
1. Write the claim as heard, then rewrite it as a record: who, which form, how much, how long, which outcome. Mark what the speaker left out.
2. Classify it (F, D, S, C, B, O, M, H). Most spoken claims are C stated with F or H evidence.
3. If the speaker cites a study, open that study; check it is the population and form claimed. If none is cited, search tiers 2 to 4.
4. Read results before conclusions; record size, duration, outcome type, certainty stated by the authors, funder and interests.
5. Run the integrity check (Crossref, PubMed links).
6. Write the app sentence with section 4 wording, or write 「我们找过，没找到研究」. Keep the question even when the answer is "not known": an honest "证据很弱" is depth; repeating the claim is not.

## 7. Worked example A: omega-3 (EPA + DHA) and cognition in healthy adults

Record: population adults without dementia · formulation long-chain n-3 supplements · dose varied (not one dose) · duration 3 to 40 months · outcome cognitive tests, new cognitive impairment, dementia · type S/C.
- Cochrane 2012 [S21, ABS]: 3 RCTs, 4080 cognitively healthy people aged 60+, 6 to 40 months. No difference in MMSE (MD −0.07, 95% CI −0.25 to 0.10); no trial measured dementia. Authors: "no benefit ... in cognitively healthy older people"; longer studies needed.
- Brainard 2020 [S17, ABS]: 38 RCTs, 49,757 adults, each at least 24 weeks, GRADE used. New neurocognitive illness RR 0.98 (0.87 to 1.10), new cognitive impairment RR 0.99 (0.92 to 1.06), MMSE MD 0.10 points: "little or no effect", moderate-quality evidence. No difference by dose or duration.
- Suh 2024 [S22, FULL]: 24 RCTs, 9660 people aged 40+, 3 to 36 months, PROSPERO-registered, older Cochrane risk-of-bias tool, **no GRADE rating**. Pooled result: no association with global cognition (SMD 0.04, −0.11 to 0.19) or five other domains; heterogeneity high (I² 74% for executive function). A dose-response model suggested a trend for executive function in the first 12 months above 500 mg a day. The abstract leads with that trend. Funded by the Ottogi Ham Taiho Foundation and Korean government grants; authors declare no competing interests.
- Regulators: EU authorises the type F sentence for DHA at 250 mg a day [S8]; FDA's qualified-claim list has omega-3 for heart disease (2004) and blood pressure (2019), none for cognition [S11].
- Integrity (2026-12-22): Crossref shows no retraction or correction for S17 or S22.
- Applying the policy: the newest review (2024) does not overturn the 2020 one. Its main pooled result agrees; its positive signal is one domain, model-derived, heterogeneous, unrated. Adults under 40: none of the three reviews covers them → 「我们找过，没找到针对这个年龄的综述」.
- Proposed text: 「大脑里本来就有 DHA（身体用它来维持正常功能）。可对没有失智的中老年人，多项研究合起来看，额外吃 Omega-3 补充剂，对记忆和整体认知大概没有明显帮助。」 Certainty 「研究比较确定」, borrowed from S17's own GRADE rating. Status stays `unverified` until S17 and S21 are read in full (both ABS today).

## 8. Worked example B: magnesium glycinate and sleep

Record: population adults with poor sleep · formulation magnesium bisglycinate (not oxide or citrate) · dose 250 mg elemental a day · duration 4 weeks · outcome Insomnia Severity Index (self-report) · type C.
- Mah & Pitre 2021 [S23, FULL]: 3 RCTs, 151 older adults, **magnesium oxide and citrate only**, 320 to 729 mg elemental a day, 20 days to 8 weeks. Sleep-onset latency 17.36 min shorter (95% CI −27.27 to −7.44); total sleep time not significant. All trials moderate-to-high risk of bias; "low to very low quality of evidence" (GRADE). Protocol not registered (an AMSTAR 2 critical domain). The conclusion still says RCT evidence "may support" use: an example of a conclusion kinder than the results. Integrity: Crossref `updated-by: correction` (2024; search counts and a database name fixed, results unchanged) — a correction, not a retraction.
- Schuster 2025 [S25, FULL]: the only glycinate trial found. 155 adults aged 18 to 65 with self-reported poor sleep, 4 weeks, online, no objective sleep measure. ISI fell 3.9 versus 2.3 with placebo (p = 0.049), "small" effect (Cohen's d 0.2); no difference in other outcomes. University-funded; one author directs a contract research organisation paid by nutraceutical companies. Registered (DRKS00031494).
- Lopresti 2026 [S24, ABS]: 12 RCTs of magnesium alone, RoB 2 and GRADE: findings inconsistent, certainty low to very low, "does not support oral magnesium as a routine treatment for insomnia". Arab 2023 [S26, ABS]: observational studies show an association (type O); RCTs contradictory.
- Regulators: ten EU-authorised magnesium claims (nervous system, psychological function, muscle, fatigue …), none about sleep [S8].
- Applying the policy: indirect evidence (other forms, older people) is low to very low; direct evidence is one short trial with a borderline, small, self-reported result. No source rates glycinate specifically → "no formal rating", wording capped at 「证据有限」.
- Proposed text: 「镁甘氨酸助眠：直接研究只有一项，4 周，自己打分的失眠程度比安慰剂多改善了一点点，差别很小。别的镁剂型的研究结果不一致，证据很弱。更长时间会怎样，还没有研究。」

## 9. Sources (accessed 2026-12-22)

- S1 GRADE Handbook, Table 5.1 (2013). https://gdt.gradepro.org/app/handbook/handbook.html — FULL (first third of page only; section 5).
- S2 Cochrane Handbook v6.5, ch. 14 (2023). https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-14 — FULL.
- S3 Cochrane Handbook v6.5, ch. 8, RoB 2 (2019). https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-08 — FULL.
- S4 Shea et al., AMSTAR 2, BMJ 2017;358:j4008. Read via Europe PMC PMC5833365 (bmj.com: INACC) — FULL.
- S5 Page et al., PRISMA 2020, BMJ 2021;372:n71. Read via Europe PMC PMC8005924 (bmj.com: INACC) — FULL.
- S6 EFSA topic page "Health claims" (undated). https://www.efsa.europa.eu/en/topics/topic/health-claims — FULL.
- S7 EFSA NDA Panel, creatine and cognitive function, Art. 13(5) opinion, EFSA J 2024. Europe PMC PMC11574456 — FULL (abstract, evidence weighing). EFSA general guidance on health-claim applications (2021, doi 10.2903/j.efsa.2021.6553) — INACC (publisher 403; PMC copy returned an error).
- S8 Commission Regulation (EU) No 432/2012, consolidated 2021-05-17. https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02012R0432-20210517 — FULL except the last 7% of the page (after zinc). "No silicon / theanine claim" should be rechecked on the full annex.
- S9 FDA, Structure/Function Claims (2024). https://www.fda.gov/food/food-labeling-nutrition/structurefunction-claims — FULL.
- S10 FDA, Qualified Health Claims (2024). https://www.fda.gov/food/food-labeling-nutrition/qualified-health-claims — FULL.
- S11 FDA, Qualified Health Claims: Letters of Enforcement Discretion (2024). https://www.fda.gov/food/food-labeling-nutrition/qualified-health-claims-letters-enforcement-discretion — FULL (list only; letters not opened).
- S12 中国政府网, news item on the 2023 permitted-function catalogue 《允许保健食品声称的保健功能目录 非营养素补充剂（2023年版）》 (2023-09-04). https://www.gov.cn/lianbo/bumen/202309/content_6901834.htm — FULL. The SAMR announcement itself: not located (guessed URL 404).
- S13 CIRS (commercial consultancy) copy of the 2023 function list. https://www.cirs-group.com/cn/food/yun-xu-bao-jian-shi-pin-sheng-cheng-de-bao-jian-gong-neng-mu-lu-fei-ying-yang-su-bu-chong-ji — FULL, secondary; treat as unverified.
- S14 NCCIH, Using Dietary Supplements Wisely (2019). https://www.nccih.nih.gov/health/using-dietary-supplements-wisely — FULL. NIH ODS fact sheets — INACC.
- S15 USPSTF, Vitamin, Mineral and Multivitamin Supplementation (2022). https://uspstf.ahrq.gov/uspstf/recommendation/vitamin-supplementation-to-prevent-cvd-and-cancer-preventive-medication — FULL.
- S16 Fernández-Gaxiola & De-Regil, intermittent iron, Cochrane 2019, PMID 30699468 — ABS.
- S17 Brainard et al., J Am Med Dir Assoc 2020, PMID 32305302, doi 10.1016/j.jamda.2020.02.022 — ABS.
- S18 Demay et al., Endocrine Society vitamin D guideline, JCEM 2024, PMID 38828931 (errata 2025: PMID 39679956, 40464739) — ABS.
- S19 Crossref, Retraction Watch documentation (2025). https://crossref.org/documentation/retrieve-metadata/retraction-watch/ — FULL. API used on four DOIs.
- S20 NLM, Errata, Retractions, and Other Linked Citations in PubMed (2026). https://www.nlm.nih.gov/bsd/policy/errata.html — FULL.
- S21 Sydenham et al., Cochrane 2012, PMID 22696350 — ABS (full text not open access).
- S22 Suh et al., BMC Med 2024, doi 10.1186/s12916-024-03296-0, PMC10929146 — FULL.
- S23 Mah & Pitre, BMC Complement Med Ther 2021, doi 10.1186/s12906-021-03297-z, PMC8053283; correction 2024, PMC11660779 — FULL (both).
- S24 Lopresti et al., J Diet Suppl 2026, PMID 42661485 — ABS.
- S25 Schuster et al., Nat Sci Sleep 2025, doi 10.2147/NSS.S524348, PMC12412596 — FULL.
- S26 Arab et al., Biol Trace Elem Res 2023, PMID 35184264 — ABS.
- Not read, so not used: NICE guidance pages (INACC, 403); Cochrane ROBINS-I chapter (known only through S2).

## 10. Open questions for the owner

1. Accept "certainty is copied from a rating source, never assigned by us"? It makes many claims stop at 「证据有限」.
2. Should type M (bottle claims) be shown next to the evidence line, or only in the article?
3. Who performs the 12-month review and integrity check, and where is the date stored?
4. ABS-only sources: allowed to support `unverified` text (as proposed), or blocked until full text is read?
5. The Chinese function list needs the original SAMR announcement before it is cited in the app.
