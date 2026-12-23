# Supplement intelligence

Data: `src/lib/supplements.ts`. Rules: `src/lib/schedule.ts`. Tests: `src/lib/schedule.test.ts`.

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
- Not accepted as facts: blogs, forums, brand marketing pages, an AI answer without one of the links above.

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
- Label "Omega-3" is a total; the FDA figure is for EPA plus DHA, so that comparison is approximate.
- Interactions cover only the questions written by hand. A missing question means nobody looked.
- Three fixed moments a day. No spacing rules between products (for example magnesium and antibiotics).
- Rules do not know a person's age, conditions or medicines beyond three yes / no / unsure answers.
- ODS pages blocked automated fetching on 2026-12-22; limits were confirmed through search summaries of ODS.
