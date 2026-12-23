# The evidence layer

Steps 1 to 4 of `docs/research/07-evidence-architecture.md`, as corrected by `docs/research/09-independent-review.md`. Since 2026-12-23 the screens use it: the published values in `schedule.ts` and the comparison in 我的补剂搭配 come from here.

**Passing tests prove traceability: every value names a source that exists, and the wording keeps to the rules. They do not prove that the science is correct.** Only a qualified person's review can speak to that.

## What exists

| File | What it holds |
|---|---|
| `data/evidence/sources.json` | 112 sources: how far each was read, when, what is known of corrections, when to look again |
| `data/evidence/ingredients.json` | 19 ingredients with forms and units, the groups that are added up, and the vitamin D conversion |
| `data/evidence/reference-values.json` | 38 rows, one per authority, plus `notOnFile`: numbers known to exist that are not entered, and why |
| `src/evidence/types.ts`, `data.ts` | Record types and the loader |
| `src/evidence/validate.ts` | Traceability checks, `displayOf`, `releaseReady`, `dueForCheck` |
| `src/evidence/compare.ts`, `templates.ts` | The comparison, and one Chinese sentence for each kind of result |
| `src/evidence/scan.ts` | Finds reassuring wording |
| `src/evidence/values.ts` | The published values in the shape `schedule.ts` uses. No number is typed a second time |
| `src/evidence/routine.ts` | A person's list as input for `compare`. `NOT_ASKED`: age and conditions are not asked, so they stay open |
| `src/evidence/interactions.ts` | 6 pairs with a source. `interactionOf` answers `not-checked` for every other pair |

## Rules

1. A source read only as an abstract may be stored. It cannot carry a conclusion shown to people. `supportsUserFacing` is checked, not trusted.
2. A possible harm with weak support is not dropped: `displayOf` returns `ask-pharmacist`. A possible benefit is not shown.
3. A maker's instruction, evidence, personal context and a plan are four types. A label is never evidence.
4. An unverified or incomplete amount may be above a value, and that is said. It is never below one.
5. A total-intake limit also counts food, so supplements alone are never "below" it.
6. Only a UL is called 上限. A safe level or an assessed intake is not. Below an assessed intake no number is shown, because it reads as room to take more.
7. No record means "not checked". `none-found` must say where and when somebody looked.
8. Every safety-critical record needs `professionalReview` with a name and a date. Until then `releaseReady` is false. It does not stop the local prototype.
9. `integrity: null` means nobody looked for corrections. It does not mean there are none.

## Add a source or a value

- **Source:** add an object to `sources.json`. Set `read` to what was really opened. Add a `read` entry to `verifications`. Set `nextCheckOn`. After a correction or retraction, add it to `changes` and update `integrity`.
- **Value:** copy it from the authority's own table, with its scope, forms and population. `valueSourceId` names the page it was copied from. Leave `professionalReview` null.
- Run `npm test`. A new reassuring phrase in `src/lib` fails the scan: reword it, or add it to `KNOWN` in `compare.test.ts` with a reason.

## One deliberate difference from the design

Doc 07 keeps a mineral out of the comparison when the label's basis is unknown. Doc 09 says that hiding a warning is also an error. So the amount is compared, marked `basis`, and can only end as "above" or "open". A weight known to be the salt's is left out.

## How the reader sees it

- **Sentences do not name their source** (owner, 2026-12-23). `s` numbers and `sources` stay in the data and fill the closed 参考资料 at the end. The sentence itself says how sure it is, and says 厂家称 for a maker's claim. Tests in `explain.test.ts` and `kind-guide.test.ts`.
- **No explanation says how much to take** (owner, 2026-12-23). What a serving contains and what a trial used may stay.
- **Kind guides** (`src/lib/kind-guide.ts`) are about a kind in general, for a bottle nobody looked up. Their sources are listed in that file, not yet in `sources.json`.

## What was corrected on 2026-12-23

| Before | Now |
|---|---|
| EFSA iron 40 mg stood among the upper limits | A reference level: `over-reference`, never 上限 |
| One calcium number, US 2000 mg | US 2500 mg (19 to 50), US 2000 mg (51 and over) and EFSA 2500 mg, each with its age |
| Nobody asked whose weight a magnesium amount is | `basis` stays open until known, and is said |
| A DFE folate figure could be entered as mcg | `mcg DFE` is its own unit: shown, not compared |
| Every EFSA value was dated 2025 | The year of each opinion |
| Heart-rhythm trials described as abstracts only | Read in part. The caution stays |
| Results from abstracts told as findings | 还没读到全文，先不下结论, or a question for a doctor when it is a possible harm |
| Questions linked to NIH ODS pages nobody could open | They link to a page whose passage was read |
| Magnesium side effects: "not listed" | Named: diarrhoea, nausea, cramps |

## Steps 5 to 12

5. Labels: status per fact is in use. Basis and form as printed: open.
6. Interactions: done in `interactions.ts` as code. Moving them to a JSON file: open.
7. Questions about age, pregnancy and conditions, so that `population` can close: open.
8. 我的补剂搭配 uses `compare`: done. `review.ts` and the other overlap screens use the same values through `schedule.ts`, not `compare`.
9. Claims and explanations: all five products are written to one depth in `explain.ts`. `literacy.ts` and `safety.ts` are reworded, not replaced.
10. Timing rules say who set them: done (`Constraint.origin`).
11. A frozen list of what was released, a script that checks sources, and stale states: open.
12. Review by a qualified professional: open. The list is `docs/PHARMACIST-REVIEW.md`.
