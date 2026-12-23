# The evidence layer

Steps 1 to 4 of `docs/research/07-evidence-architecture.md`, as corrected by `docs/research/09-independent-review.md`. No screen imports it yet.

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

## Where the current code differs

| Today | New layer |
|---|---|
| `schedule.ts:329` holds the EFSA iron 40 mg inside `UPPER_LIMITS`; reaching it returns `above-limit` | A safe level, not a UL: `over-reference` |
| `schedule.ts:325` has one calcium number, US 2000 mg for 51 and over | Adds US 2500 mg (19 to 50) and EFSA 2500 mg, chosen by age |
| `schedule.ts:320-323` does not ask if the magnesium weight is elemental | Marked `basis` until known |
| `schedule.ts:335-338` has one folate unit, so a DFE figure can be entered as mcg | `mcg DFE` is its own unit and is not converted |
| `schedule.ts:294-295` dates every EFSA value 2025 except B6, the year of the overview | The year of each opinion: magnesium 2001, zinc 2002 |
| `schedule.ts:319-340` has no row for vitamin A, E, niacin, selenium or iodine | Rows for all five |
| `schedule.ts:370-371` asks above 2 g EPA plus DHA "from abstracts only" | No row: it is not an authority's value. The main analysis has since been opened |
| `literacy.ts:250`, `safety.ts:121` say the heart-rhythm trials were read as abstracts only | `gencer-2021` is read in part. Update the wording, keep the caution |
| `literacy.ts:285-286` and `:478` show silicon findings from two abstracts | Would not be shown |
| `explain.ts:126-128`, `:165`, `:175`, `:270`, `:275-276` rest on Cochrane abstracts alone; `:274` on one abstract | Would not be shown, or turned into a question when it is a caution |

## What steps 5 to 12 would change

5. Labels: status for each fact, basis and form as printed.
6. `interactions.json`, with `not-checked` as the default.
7. Questions about age, pregnancy and conditions, so that `population` can close.
8. `review.ts` and the overlap screens use `compare`. This is the first change people see.
9. Claims and explanations replace the text in `literacy.ts` and `safety.ts`.
10. Timing rules that say whether a label, a retailer or convenience set them.
11. A frozen list of what was released, a script that checks sources, and stale states.
12. Review by a qualified professional.
