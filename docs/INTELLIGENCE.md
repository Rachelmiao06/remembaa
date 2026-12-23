# Supplement intelligence

Data: `src/lib/supplements.ts`. Rules: `src/lib/schedule.ts`. Explanations: `src/lib/literacy.ts`.
Tests: `src/lib/schedule.test.ts`, `src/lib/literacy.test.ts`.

## Safety boundaries
- The app organizes what the label says and flags questions for a pharmacist.
- It never sets or personalizes a dose. Amounts are copied from the label, never calculated for a person.
- It never says a combination is safe. "Not above the published limit" is a comparison of numbers.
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
| Fewest reminder moments within hard constraints | Pharmacist questions and their links | Drafting pharmacist questions from fact sheets |
| Hard vs soft vs unresolved | The upper-limit table | Matching a product in the label database |
| Daily amount per ingredient, sums, limit comparison | Chinese wording of explanations | |
| Which pharmacist questions apply | Marking a fact `confirmed` (the user) | |

- **Hard**: the label requires it (twice a day, empty stomach, with food). Never traded away.
- **Soft**: our convenience (which meal, grouping). The person can move it; their choice is then fixed.
- **Unresolved**: product not identified, directions not checked, back label not read, overlap above the
  limit or not computable, medicine question skipped, each pharmacist question that applies.

## Known limits
- All five sample products are `unverified`. No back label was read; the multivitamin amounts are unknown.
- Directions for four products come from store listings, not from the label.
- The upper-limit table has 9 nutrients, adult values only. No pregnancy, child or kidney-disease values.
- Totals count supplements only. Food and medicines (for example magnesium antacids) are not counted.
- Label "Omega-3" is a total; the EFSA figure is for EPA plus DHA, so that comparison is approximate.
- Interactions cover only the questions written by hand. A missing question means nobody looked.
- Three fixed moments a day. No spacing rules between products (for example magnesium and antibiotics).
- Rules do not know a person's age, conditions or medicines beyond three yes / no / unsure answers.
- ODS pages (and NCBI Bookshelf, PubMed, nap.edu, the EFSA Journal) blocked automated reading on 2026-12-22.
  The pharmacist questions still link to ODS and stay `unverified`: those pages were not read.
- Literacy content for BioSil rests on one read source (the National Academies table footnote on silicon).
  The trials behind "clinically proven" and the EFSA opinion on silicon claims could not be opened.
- Literacy content has no source for why fish oil or magnesium glycinate is taken with food, or why theanine
  is taken on an empty stomach: those rules come from store listings only, and the text says so.

## Upper limits: what was verified (2026-12-22)
Each entry in `UPPER_LIMITS` has `verified`, `readUrl` (the page actually read) and `checkedOn`.
`url` stays the page a person can open; `readUrl` is never ods.od.nih.gov, which could not be read.

| Nutrient | Value | Verified | Read on |
|---|---|---|---|
| Magnesium | 350 mg, pharmacological agents only, not food or water | yes | National Academies UL table, Elements |
| Vitamin D | 100 mcg | yes | National Academies UL table, Vitamins (also MedlinePlus 002405) |
| Calcium | 2000 mg at 51+, 2500 mg at 19 to 50 | yes | National Academies UL table, Elements |
| Zinc | 40 mg | yes | National Academies UL table, Elements |
| Iron | 45 mg | yes | National Academies UL table, Elements |
| Vitamin B6 | 100 mg | yes | National Academies UL table, Vitamins |
| Folate | 1000 mcg, synthetic forms from supplements and fortified food | yes | National Academies UL table, Vitamins (also MedlinePlus 002408) |
| Vitamin K | no upper limit established | yes | National Academies UL table, Vitamins |
| Omega-3 (EPA + DHA) | 5000 mg, not a formal limit | yes, re-sourced | EFSA news item of 2012-07-27 |

- The National Academies file is marked "prepublication copy: uncorrected proofs" (2019 summary tables).
- Omega-3 was attributed to the US FDA through the ODS fact sheet. That page was not read, so the entry now
  cites EFSA, which states the same 5 g a day for supplemental EPA plus DHA and set no upper limit.
  The FDA attribution itself remains unverified.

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
