# Supplement intelligence

Data: `src/lib/supplements.ts`. Rules: `src/lib/schedule.ts`. Explanations: `src/lib/literacy.ts`.
Tests: `src/lib/schedule.test.ts`, `src/lib/literacy.test.ts`.

## Safety boundaries
- The app organizes what the label says and flags questions for a pharmacist.
- It never sets or personalizes a dose. Amounts are copied from the label, never calculated for a person.
- It never says a combination is safe. A comparison with a published value is a comparison of numbers.
- The comparison is asymmetric. An unverified or partial sum that already reaches a published value raises a
  question (worded as unverified). A "below" statement needs complete, confirmed amounts and values that count
  supplements only; with values that count food or water it is never made. No sentence says 没有高过 otherwise.
- It never suggests making up a missed dose, and never recommends starting or stopping anything.
- It never rates whether a person needs a product.
- Every fact has a source and a status: `sample`, `unverified` or `confirmed`.
- "Nothing found", "no limit on file" and "question skipped" are shown as *not checked*, never as fine.
- An amount that was not read is `null`. Nobody fills it in from memory.

## Research checklist for one product
1. **Front label photo.** Record product name, count per bottle, capsules per serving, any amount printed
   with its serving ("250 mg per 3 capsules"), and the claim. Source `front-label`.
2. **Back label photo.** Record serving size, every ingredient with amount per serving, directions
   (how many, how often, with food or not) and each printed warning. Source `back-label`. Set `backLabelRead`.
3. **NIH Dietary Supplement Label Database**, only if a photo is unreadable. Match brand, name and count.
   Source `public-reference`, status stays `unverified`.
4. **Store listing**, last resort for directions. Source `store-listing`, status `unverified`.
5. **NIH ODS fact sheet, then MedlinePlus**, for each main ingredient: interactions with medicines and
   the upper limit. Write each interaction as a pharmacist question with its condition and link.
6. **Per-serving check.** Read the amount together with its serving size. Write both numbers down.
7. **Person confirms against the bottle.** Only then does a fact become `confirmed` (`user-confirmed`).
8. Anything still unknown stays `null` and appears as an unresolved issue.

## Sources we accept
- The product's own label (front and back photo). It wins over every other source.
- NIH Office of Dietary Supplements fact sheets: https://ods.od.nih.gov/factsheets/list-all/
- MedlinePlus herbs and supplements: https://medlineplus.gov/druginfo/herb_All.html
- NIH Dietary Supplement Label Database: https://dsld.od.nih.gov/
- National Academies DRI tables (upper limits): https://www.nationalacademies.org/cdn/materials/9fb9faeb-1faf-41d1-b2f7-381c9b8bdbef
- MedlinePlus Medical Encyclopedia, NIH NCCIH, US Preventive Services Task Force, EFSA.
- Not accepted as facts: blogs, forums, brand marketing pages, an AI answer without one of the links above.
- A search summary of a page is not a reading of it. Only a page that was opened counts as read.

## Who decides what
| Decided by fixed rules (code, tested) | Written by a person | Later by AI, reviewed by a person |
|---|---|---|
| Which moments an item may sit in | Product facts copied from labels | Reading label photos into facts |
| Proposed time: bottle or label, ingredient; else the person chooses, with what most labels say as a hint | Pharmacist questions and their links | Drafting pharmacist questions from fact sheets |
| Hard vs soft vs unresolved | The upper-limit table | Matching a product in the label database |
| Daily amount per ingredient, sums, limit comparison | Chinese wording of explanations | |
| Which pharmacist questions apply | Marking a fact `confirmed` (the user) | |

- **Hard**: a direction checked against the bottle (`Item.directionConfirmed`). Nothing sets that flag yet:
  the store has one tick, and it confirms the capsule count only.
- **Listed**: a direction read on a store listing (twice a day, empty stomach, with food). It sets the default time
  (`defaultMoments`), not which times may be chosen (`allowedMoments`). Every sentence says 商品页面写, never 说明要求.
- **Origin**: every rule carries `origin`: label, retailer, person, convention, finding or unknown.
- **Soft**: our convenience (which meal, grouping). The person can move it; their choice is then fixed.
- **Unresolved**: product not identified, directions not checked, back label not read, a total at or above a
  published value (also for one product alone) or not computable, medicine question skipped, each pharmacist
  question that applies, and a product nobody wrote questions for (`questions-not-researched`).

## Timing: what decides, and what was read
Order: 1. what has to be kept apart (iron and calcium; a medicine sends the time to the pharmacist) 2. the confirmed words of the bottle
3. the time the person chose 4. what is known: its label in the public file, then its ingredients 5. fewer reminders, only between times that all fit. One function decides for every supplement: `ruleFor` in `src/lib/timing.ts`.
**When none of these says anything, there is no time and no reminder** until the person picks one, in the setup or on Today (还没定时间).
Breakfast is never a default, and a purpose never moves anything by itself.
More than once a day, as confirmed on the bottle, is one time slot for each: `perDayOf` and `missingOf` in `src/lib/day.ts`.

To add an ingredient: a code in `product-terms.json`, a line in `TIMING` when a page about its time was read, a line in `ASK_FIRST`
(`kind-guide.ts`) when a page about medicines was read. `src/lib/usual-times.json` is made by `scripts/dsld/usual_times.mjs`: one vote for each
brand, at least 20 brands, 4 in 5 the same. It is a habit of US labels, not evidence, and is only a hint beside the choice (仅供参考：同类产品的标签大多写…). It never sets a time. It does not speak
for a mixture that is only partly understood. `src/lib/any-supplement.test.ts` runs the rules on 78 names.

- **Theanine, magnesium**: in the sleep trials that were read, it was taken before bed. No other time was compared, so before bed is
  a hint beside the choice, never called the best time, and never filled in.
- **Melatonin**: before bedtime (NHS), without a question.
- **With a meal**: vitamin D, lutein and Q10 (fat in the meal), calcium, iron. This is about the meal, not the hour.
- **No page read on the hour of the day**: fish and krill oil, multivitamin, vitamins C, E, K and B, B12, folate, collagen, liver products.
  The pages read on zinc and glucosamine say nothing about it. The bottle decides; what most labels say is a hint. Probiotics: the sources disagree and the labels too, so the person chooses.
- **Medicines, read for `ASK_FIRST`**: NCCIH (St. John's wort, red yeast rice, ginkgo, garlic, Asian ginseng, ashwagandha, valerian, kava, goldenseal),
  MedlinePlus (5-HTP, tryptophan, berberine), NIH ODS (vitamin E, potassium), Memorial Sloan Kettering (nattokinase).
  What is in no table (for example NAC, caffeine, black cohosh, turmeric) is said to be not looked up, never to be safe.
- **Not opened**: most NIH ODS fact sheets refused automated reading, and the full text of the theanine trial (Hidese 2019) was behind a check.
  Its design is known from search results only. No pharmacist has reviewed this table.

## Known limits
- All five sample products are `unverified`. No back label was read; the multivitamin amounts are unknown.
- Directions for four products come from store listings, not from the label.
- The reference table covers adults only. No pregnancy, lactation, under-19 or kidney-disease
  values: every comparison carries `POPULATION_NOTE`.
- Units are milligrams and micrograms. A DFE amount is marked and not compared. IU, RAE and NE are not modelled. An unknown mineral basis is said, not solved.
- Totals count supplements only. Food and medicines (for example magnesium antacids) are not counted.
- Label "Omega-3" is a total and is never compared. EPA and DHA (650 and 450 mg per 2 soft gels) were read on the
  NIH DSLD transcription of label 321716 (the 60-count bottle), not on the bottle: `unverified`.
- Interactions cover only the questions written by hand. A missing question means nobody looked: 尚未核对，不代表没有影响.
- A typed bottle gets the questions of its kind (`kind-guide.ts`) when `kindOfItem` is certain of one ingredient. Two ingredients, a goal
  (护眼), plain Omega-3 or an unknown word give no kind.
- Three fixed moments a day. No spacing rules between products (for example magnesium and antibiotics).
- Rules do not know a person's age, conditions or medicines beyond three yes / no / unsure answers.
- ODS pages (and NCBI Bookshelf, PubMed, nap.edu, the EFSA Journal) blocked automated reading on 2026-12-22.
  No pharmacist question links to them any more.
- Content for BioSil rests on the National Academies table footnote on silicon, one bone trial read in full and a label that may be
  another version. The two trials behind "clinically proven" were read as abstracts, and the EFSA opinion on silicon claims could not be opened.
- Literacy content has no source for why fish oil or magnesium glycinate is taken with food, or why theanine
  is taken on an empty stomach: those rules come from store listings only, and the text says so.

## Reference values: what was read (2026-12-22)
`UPPER_LIMITS` holds, per nutrient, a list of `values`: one per authority, each with `authority`, `place`, `year`,
`edition`, `term` (upper-limit or reference-level), `scope` (`supplemental`, `added` or `total`), `counts`,
`population`, `verified`, `provisional`, `readUrl`. Where authorities differ, every one is named in the sentence.
The lowest value only triggers the question; no value is called "the limit". `worthShowing(row)` is the filter
for screens: shared between products, or needing attention, or a label that was not read.

| Nutrient | US National Academies (2019 tables, prepublication copy) | EFSA (the year of each opinion is in the data) |
|---|---|---|
| Magnesium | 350 mg, supplements and medicines only | 250 mg, supplements, water and fortified food; glycinate not listed |
| Vitamin D | 100 mcg, all sources | 100 mcg, all sources |
| Calcium | 2000 mg at 51+, 2500 mg at 19 to 50, all sources | 2500 mg, all sources |
| Zinc | 40 mg, all sources | 25 mg, all sources |
| Iron | 45 mg, all sources | 40 mg "safe level of intake", not an upper limit |
| Vitamin B6 | 100 mg, all sources | 12 mg (2023), all sources |
| Folate | 1000 mcg, synthetic forms | 1000 mcg, synthetic forms |
| Vitamin K | none established | none established |

- EPA plus DHA is not in this table. `ASSESSED_INTAKES` holds the 5 g a day that EFSA (2012) assessed for
  bleeding, with `limit: null`. It is never called 上限 and is mentioned only when the sum is beyond it.
  Above 2 g a day the row asks about heart rhythm (atrial fibrillation; pooled trials read in part).
- A product whose back label was not read gets a `not-read` row; a product with no ingredients on file gets
  its own row saying nothing was compared.

## Pharmacist questions
- `sourceRead` is true only for pages in `READ_QUESTION_URLS`. An unread source is shown as 来源原文还没读到,
  and the question text quotes nothing from it.
- "No prescription medicines" silences only questions about prescribed medicines. Questions marked `otc`
  (sleep aids, magnesium antacids and laxatives) stay, and the note names what was not asked.
- A product with zero questions returns `checked: false` and "nobody has checked it yet", whatever the answers.

## Literacy content (`src/lib/literacy.ts`)
Three depths per supplement: `glanceFor` (one line, at most 22 characters), `sheetFor` (three questions),
`articleFor` (认识它, 能期待什么, 怎么吃、为什么, 要留意的, 食物里也有, plus sources). `tipsFor` gives unseen tips.
- Every item has a `kind` (body, evidence, label, schedule, uncertain), a `source` and a `status`.
  `source-read`: the page was opened and read. `unverified`: label photo, store listing, or a page that would not open.
- 能期待什么 always has five items in this order: what it does, whether more helps people who get enough,
  what evidence supports, what is uncertain or marketing, whether a person would feel anything.
- 要留意的 references pharmacist questions (`questionIds`) and ingredient totals (`overlapKeys`). It does not repeat them.
- "Should I continue" is only ever a question to take to a doctor, with when it is worth raising.
- A test fails on wording that tells the person to continue, stop, make up a dose, or that anything is safe.

## Directions from labels

`src/lib/directions.ts` reads "Suggested use" text into an amount each time, how often, an amount for the day and with or without food, each on its own; what it cannot read whole gives nothing. `scripts/dsld/directions_text.py [zip] | node scripts/dsld/build_directions.mjs` applies it to the NIH label database and writes `public/data/dsld-directions.tsv.gz`; rebuild it after every change to the parser. The reading is done by a program and was sampled, not checked label by label: it is a suggestion to compare with the bottle.
