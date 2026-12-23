# 08 · DSLD validation: can label lookup be a reusable capability?

Run 2026-12-22 against the public NIH Dietary Supplement Label Database API (`api.ods.od.nih.gov/dsld`, API 9.6.0, index dated 2025-09-25), no key, at most one request a second, 224 requests, all cached in `scripts/dsld/cache/`. Scripts and how to rerun: `scripts/dsld/README.md`. Demo: `docs/design/dsld-demo.html`.
Nothing below was checked against a real bottle. "Found" means "a label with this name is in the database".

## Answer
DSLD is good enough to **pre-fill** label facts for products sold in the US, and not good enough to **decide** anything. It found a same-name, same-count label for 11 of 17 real products, with amounts, directions and warnings on every one. But one product has up to 30 labels, versions of the same name and count carry different amounts, the "on market" flag is stale, and two of our own five bottles are missing or filed under another name. Use it as a draft the person checks against the bottle, never as the truth.

## Results (18 products: 5 existing, 12 unseen real, 1 invented)
Levels are rules, defined under "Matching procedure". Ver = other labels with the same name and count; Sizes = same name, other counts.

| Product (as a photo would give it) | Level | Best label | Ver | Sizes | Rows with amount / without | Dir | Warn | Barcode |
|---|---|---|---|---|---|---|---|---|
| New Chapter Every Woman's One Daily 40+, 96 tab | exact | 295321, 2023, on | 3 | 14 | 33 / 20 | yes | 3 | none |
| Nordic Naturals Ultimate Omega 1280 mg lemon, 60 sg | exact | 321716, 2024, on | 12 | 17 | 8 / 0 | yes | 3 | yes |
| BioSil Advanced Collagen Generator, 90 cap | different count, other name | 77072 "Hair - Skin - Nails", 2017 (30/60/120 only) | 0 | 5 | 2 / 0 | yes | 2 | yes |
| Nordic Naturals Magnesium Glycinate, 90 cap | same brand only | none (no magnesium product of this brand) | 0 | 0 | n/a | n/a | n/a | n/a |
| Jarrow Formulas Theanine 200, 60 cap | exact | 307738, 2024, on | 7 | 0 | 1 / 0 | yes | 4 | yes |
| Nature Made Vitamin D3 2000 IU, 90 sg | exact | 271449, 2022, on | 1 | 10 | 1 / 0 | yes | 3 | yes |
| Kirkland Signature Fish Oil 1000 mg, 400 sg | exact, **off market only** | 239474, 2020, off since 2025-02-27 | 0 | 0 | 5 / 3 | yes | 5 | yes |
| Centrum Silver Adults 50+, 125 tab | exact | 256937, 2021, on | 4 | 14 | 28 / 0 | yes | 7 | yes |
| Thorne Basic Nutrients 2/Day, 60 cap | exact | 328819, 2025, on | 12 | 0 | 29 / 0 | yes | 2 | yes |
| Garden of Life Vitamin Code Raw B-12, 30 cap | exact | 321388, 2025, on | 4 | 0 | 3 / 37 | yes | 4 | yes |
| Swisse Ultiboost Liver Detox, 120 tab | different count | 313951, 2024 (60 only) | 0 | 1 | 3 / 0 | yes | 3 | yes |
| Blackmores Odourless Fish Oil 1000, 400 cap | same brand only | near miss: 284055 "Fish Oil 1000", 400 | 0 | 0 | n/a | n/a | n/a | n/a |
| Schiff Move Free Advanced, 200 tab | exact | 59742, **2016**, still flagged on market | 0 | 3 | 6 / 0 | yes | 5 | yes |
| CVS Health Vitamin C 500 mg, 100 tab (store brand) | different count | 71648, 2017 (90 only) | 0 | 1 | 1 / 0 | yes | 5 | yes |
| Garden of Life Dr. Formulated Probiotics Once Daily Women's, 30 cap | exact | 83155, **2018**, on | 1 | 0 | 2 / 18 | yes | 4 | yes |
| Wiley's Finest Wild Alaskan Fish Oil Peak EPA 1250 mg, 60 sg (obscure) | exact | 233525, 2020, on | 2 | 5 | 7 / 1 | yes | 3 | none |
| By-Health (汤臣倍健) Calcium Vitamin D, 100 tab | none | brand unknown, 0 hits | | | | | | |
| "Zorvanta Moonleaf Complex 900" (invented) | none | 0 hits, correct | | | | | | |

Coverage: exact name + count 11/17 real products (3/5 existing, 8/12 unseen); other count only 3/17; brand only 2/17; nothing 1/17; the invented one correctly returned nothing. Every label that was found had a serving size, directions and at least two warning statements. A label image (PDF) exists for all six labels probed.

## What each question showed
**1. Matching.** Free text is useless alone: `q` is OR-matched over every field, so `q=New Chapter Every Woman's One Daily 40+` "matches" 214,646 labels and ranks 2014 off-market ones first. What works: `q=<name>&brand=<brand>` (brand is a contains-filter, case-insensitive), 100 results, all statuses, then ranking on our side. A quoted phrase searches every field including statements, which is how BioSil was found. Barcode search works when a barcode was transcribed (`q="7 68990 01790 2"` gave the eight Ultimate Omega 60 labels, old and new) and it is missing on 2 of the 14 best labels. DSLD moves sub-brands into the brand field ("Garden of Life Vitamin Code" / "Raw B-12"), drops words ("D3 2000 IU (50 mcg)" for Vitamin D3) and reorders them, so names must be compared as word sets over brand + name.
**2. On market / off market.** 121,969 of 214,790 labels are flagged on market. The glossary says on market means "being marketed (sold) in the U.S. at the time the database was last updated", but 2011 and 2016 labels still carry the flag next to their 2023 successors, so the flag cannot pick the current label. Entry date is the better signal. Off-market labels carry an event with the date (`Off Market`, 2025-02-27 for the Kirkland fish oil).
**3. Versions.** Every `label/{id}` lists `labelRelationships` ("Package size difference, same product", "Image difference, same product"), 30 of them for Ultimate Omega. Versions are not cosmetic: New Chapter 40+ 96 tablets has four, and vitamin K is 121 / 120 / 80 / 80 mcg, B12 10 / 10 / 25 / 25 mcg, biotin 15 / 15 / 150 / 150 mcg, magnesium 8.4 / 8.4 / 6 / 6 mg (2023, 2021, 2018, 2014). Centrum Silver changed selenium 55 to 19 mcg. The printed version code (`0364-J01`, `Rev.E-02`) is in the data and on the bottle, but small. So: pick by count first, then ask for one line that differs between versions (demo screen C′).
**4. Amounts.** Each row has quantity, unit, operator, the serving it refers to (`servingSizeQuantity` + unit), % Daily Value or "Daily Value not established", forms ("as Magnesium Bisglycinate Chelate"), and nested rows (EPA and DHA under Total Omega-3). Units seen: mg, mcg, mcg DFE, Gram(s), IU on older labels, Calorie(s). A blend gives its total and lists members with unit `NP` and quantity 0, which means "not stated", not zero (37 such rows on Raw B-12, 16 strains on the probiotic). Our `Ingredient` has no nesting, no form, no % DV, only mg and mcg, and no "listed without an amount".
**5. Directions and warnings.** Statements are typed: `Suggested/Recommended/Usage/Directions`, `Precautions re: All Other / Children / Allergies / Pregnant...`, `Storage`, `FDA Disclaimer Statement`. The text is the label's wording, in English, sometimes duplicated, with transcription slips ("One table daily"; "Do not take it tamper-evident seal..."). `servingSizes` also gives min and max daily servings as numbers.
**6. Images.** `https://api.ods.od.nih.gov/dsld/s3/pdf/{id}.pdf` returned a PDF (0.27 to 1.2 MB) for all six labels tried, including three whose `pdf` field was empty. A 19 KB JPEG sits at `.../s3/pdf/thumbnails/{id}.jpg` (path taken from the site's own script, not from the API documentation). The CC0 statement speaks of "DSLD data"; the artwork on a label belongs to its maker. Link to it; do not show it inside the app until rights are cleared (SPEC 11, Production).
**7. Reliability.** 224 requests: 221 × 200, 1 × 400 (`from=10000`, the paging ceiling), 2 × 403 (two guessed thumbnail paths). Median 0.93 s, 90th percentile 1.4 s, slowest 2.1 s. No throttling met. Responses send `Access-Control-Allow-Origin: *` and `Cache-Control: max-age=300`. Traps: an unknown label id answers **200 with `[]`**; a missing `q` returns the whole index; `size` can be 1000; totals are in `stats.count`. The documentation page says version 9.4.0 while `/version` says 9.6.0.

## Our five products against DSLD
| Product | Agrees | Discrepancy or gap |
|---|---|---|
| Multivitamin | 1 tablet, once a day, any time ("Can be taken anytime, even on an empty stomach"), 96 tablets | Our four amounts are empty; DSLD has them, but they depend on the version (see 3). Folate is in "mcg DFE", which our unit type cannot hold. No barcode in DSLD. Our `warnings` is empty; the label says to ask first "if you are taking blood thinning medicines", which backs our vitamin K question from the label itself. |
| Fish oil | 2 softgels = 1280 mg, with food, 60 softgels, EPA 650 / DHA 450 | `perDay` 1 came from a shop page; the label gives two ("Two soft gels daily ... For ultimate support, take two soft gels with food twice daily"; DSLD min 1, max 2). The EPA/DHA provenance now in `supplements.ts` cites label **288752, which is the 120-softgel label**; the 60-softgel labels are 321716 (2024), 288750 and 288754. Same amounts, wrong bottle size. Label warning names iodine allergy, blood thinners, surgery. |
| BioSil | 1 capsule, twice a day ("Take one capsule, two times per day") | No 90-capsule label exists (30/60/120 in 2017, 60/120/180 in 2025). DSLD files it as "Hair - Skin - Nails", then "Collagen Generator"; our name is only a phrase on the label. `food: any` is from a shop page; the label says nothing about food. We have no ingredients; DSLD has silicon 5 mg (as choline-stabilized orthosilicic acid) and choline 100 mg. |
| Magnesium glycinate | nothing to compare | Not in DSLD: `q=magnesium` with the brand filter returns 15 labels, none a magnesium product (gummies, Omega Blood Sugar). All our facts stay front-label or shop-page. |
| Theanine | 1 capsule = 200 mg, once a day, empty stomach, 60 capsules | None. The label adds "with water or juice" and a warning for pregnancy, nursing, under 18, medication. Eight labels, identical amounts. |

Timing rules from shop pages held up where a label exists (4 of 5), with two caveats: the fish oil frequency is a range, and BioSil's food rule has no label behind it.

## What the earlier research (01) got right and wrong
Right: no key, CC0 and both quoted terms (re-read today, word for word), 1,000 requests an hour, version and index date, the PDF address, fuzzy search needing a brand filter, US only, the two labels it read.
Wrong or missing: the label count is 214,790 (it inferred "about 215k"); it did not see `labelRelationships`, the barcode search, the thumbnail, the 200-with-`[]` answer, the paging ceiling, or that the on-market flag is stale; "REUSE" understated the version problem, which changes amounts; and the two missing bottles were not known.

## Licensing and attribution (quoted from the API guide on dsld.od.nih.gov)
"Anyone may access the DSLD API up to 1,000 API requests per hour per IP address." With a data.gov key: "a limit of 10,000 requests per hour. Exceeding this limit will cause the API key to be temporarily blocked for 1 hour."
"DSLD data are in the public domain and they are not copyrighted. They are published under CC0 1.0 Universal (CC0 1.0). No permission is needed for their use, but we request that developers list DSLD as the source of the data, and when possible, notify us of the product that uses the data".
Citation given on the site: "US Department of Health and Human Services, National Institutes of Health, Office of Dietary Supplements. Dietary Supplement Label Database (DSLD). [Internet]. [cited (enter date)]."
Also: "The inclusion of a product and its label in the DSLD is not an endorsement of that product or a guarantee of accuracy".

## Matching procedure (implemented in `scripts/dsld/match.py`)
Input, as read from a photo: brand, name, strength, count, form (and barcode if readable).
1. If a barcode was read, search it quoted. Hits are the product and count; the version is still open.
2. Otherwise search `q=<name>&brand=<brand>`, 100 results, all statuses, plus the quoted name.
3. For each hit compare word sets of brand + name (filler words and flavours aside), strength, form, count.
4. Assign a level. No score is invented; each level is a rule:

| Level | Rule | Shown as |
|---|---|---|
| Exact label | name, form, count and strength agree, and no newer label with that name and count exists | 最像你这瓶 |
| Same product, other label version | as above, but a newer one exists or it is off market | 同一款 · 旧版标签 |
| Same product, other count | name, form, strength agree; count differs | 同一款 · 粒数不同 |
| Same brand, other product | only the brand agrees (name, strength or form differs) | 同品牌 · 不是这一款 |
| None | nothing under the brand | 没查到 |

A candidate found only because the name is printed somewhere on the label (BioSil) can never be "exact". Current labels come first, older ones stay listed with their date and market status.
Known misses of these rules: Blackmores "Fish Oil 1000" against "Odourless Fish Oil" (one word), caplets against tablets (CVS "C 500 mg"), and ranking beyond the first 100 results for brands with thousands of labels.

## Statuses and provenance
A match level describes the **label**, never the bottle. Whatever the level, a retrieved fact is `unverified`.

| Situation | Status | Wording |
|---|---|---|
| Retrieved from DSLD | unverified | 查到的 · 还没对过瓶身 |
| Retrieved, label off market or an older version | unverified | 旧版标签 · 还没对过瓶身 |
| Person tapped 一样 for that line | confirmed | 已对过瓶身 · 12月22日 |
| Person tapped 不一样 and typed the bottle's value | confirmed (source: the bottle) | 照着瓶子填的 |
| Skipped, or nothing found | unverified / not read | 还没读到 |

An unverified amount is shown as "标签上写：…", never as an instruction. Where the label gives a range (fish oil, once or twice a day) the app asks which the person does and does not choose.
Store per fact: `source.kind: "label-database"`, `dsldId`, `labelVersionCode`, `labelEntryDate`, `offMarket`, `matchLevel`, `retrievedOn`, `url`. On confirmation keep that record as `basedOn` and set `kind: "user-confirmed"` with `confirmedOn`. A replaced bottle resets the facts to unverified.

## Fallbacks
- **No match** (magnesium, By-Health): keep the photo's facts as "只读了正面", offer a photo of the back label or manual entry. Never borrow a similar product.
- **Several matches**: order by level, ask count first, then one line that differs between versions.
- **Off market only** (Kirkland): show it as a draft, marked old, and require the line-by-line check.
- **Amounts not stated** (blends): show "标签没写"; leave them out of any total.

## Limits
- US-marketed labels only. Chinese-market products are absent (By-Health: 0). Brands bought abroad are thin: about ten Swisse labels, two Blackmores labels found.
- The index is 15 months old (2025-09-25). Anything launched or reformulated since is missing, which may be why the magnesium bottle is.
- It is a transcription of a label, with typing slips, and not a test of what is in the bottle.
- **Reachability from mainland China was not tested**; the first user is there.
- A lookup from the phone sends the product name to NIH. Whether that is "health information" under the spec's privacy limit is the owner's decision. A bundled snapshot avoids the question (the site offers the whole database as a JSON zip; not downloaded, size unknown).
- Not verified: any fact against a physical bottle, the 1,000-an-hour limit in practice, behaviour with a key, the bulk file.

## Recommendation
Adopt DSLD as an optional pre-fill for onboarding stage B, behind the bottle check, with the statuses above. Before building: (1) decide lookup-from-device versus bundled snapshot, since that settles both privacy and China reachability; (2) extend `Ingredient` for nesting, form, % DV, more units and "not stated" (Supplement Intelligence owns it); (3) correct the fish oil provenance to a 60-softgel label; (4) keep the manual and back-label-photo paths as the main road, because 2 of the first user's 5 bottles are not usable from DSLD.
