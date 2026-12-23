# Long-term planning and safety

Code: `src/lib/plan.ts`, `safety.ts`, `review.ts` (tests beside each). Pure functions; dates are passed in. They reuse schedule.ts (`ingredientTotals`, `UPPER_LIMITS`, `applicableQuestions`), profile.ts and literacy.ts types; interactions are referenced by question id.

## Data model
| Type | Holds | Entered by |
|---|---|---|
| `SupplementPlan` | `why`, `startedOn` or `startedAbout` (bucket + day answered), `kind`, `status`, `changes[]`, `provenance` per field | person, or `sample` |
| `plannedUntil {date, setBy}` | an END date | only the person (`me` or as their `clinician` said) |
| `reviewOn {date, setBy}` | a REVIEW date: a good moment to ask | person, clinician, or accepted prompt |
| `recurrenceNote` | what the clinician said, free text | person only, never generated |
| `PlanChange` | date + time-moved, amount-edited, bottle-replaced, paused, resumed, plan-edited | recorded from the person's actions |
| `SafetyAnswer` | 8 fixed questions per supplement: text, `kind`, `source`, `status`, `checkedOn` | written by hand from read pages |
| `PersonalContext` | menstruation, pregnancy, planningPregnancy, breastfeeding, newMedication, upcomingSurgery, newConcern; each `updatedOn`, `private: true` | person, optional |
| `RoutineReview` | missing, facts, duplicates, intake, limits, interactions, circumstances, reviews, closing | computed |

## Review date rule
- `reviewState`: none, later, upcoming (within 30 days), due (the day and 30 days after), passed. `endState`: none, later, upcoming,
  reached. The two never mix. Reaching either date changes nothing: no status, time or amount moves by itself.
- Default prompt: an active plan with no review date, taken for 6 months or more (`REVIEW_PROMPT_AFTER_MONTHS`), gets one gentle
  question to bring to the next visit. Unknown duration gives no prompt; it shows under missing information instead.
- Justification: **6 months is a product choice, not medical guidance.** No source we read gives an interval. NCCIH ("Using Dietary
  Supplements Wisely", read 2026-12-22) says to tell health care providers about every supplement in use; that supports asking,
  not the number. The UI must show `basisNote` with the prompt.

## Three kinds of information, and how the UI marks each
| Kind | Where | Mark |
|---|---|---|
| Public reference that was opened and read | `status: "source-read"`, `UpperLimit.verified: true` | 读过来源 + source name, link and `checkedOn` |
| Reference or label not read | `status: "unverified"`, `basis: "not-checked-yet"` | 还没核对; the text itself says what is not known |
| The person's own plan and context | `provenance: "user-entered"`, `basis: "entered-by-you"` | 你写的 |
| Demo data | `provenance: "sample"` | 示例, on every field that carries it |
Read on 2026-12-22: NCCIH (supplements wisely, vitamins and minerals, omega-3), MedlinePlus (theanine, vitamins, multivitamin
too much, iron, magnesium, omega-3 fats), National Academies upper-limit table. Not readable: NIH ODS (403). The three
questions that linked there now rest on pages that were read (MedlinePlus vitamin K and ciprofloxacin, one maker's label in DSLD).
They stay `unverified`, because the fact about the bottle in hand is not confirmed. No back label was read: for the multivitamin,
iron, vitamin A, vitamin K and folate are only ever "not known until the label is read".

## Limits (enforced by tests)
- No cycling schedule, no assumed stop after a duration; a review date is never a stop date. No wording that tells the person
  to start, continue, stop, pause or change an amount: a forbidden-phrase test runs over every string.
- No score, rating or number that sums up safety (`facts` holds plain counts). "Nothing found" and an incomplete check never read as fine; `REVIEW_CLOSING` is always shown.
- Cumulative intake counts confirmed ingredient amounts only (the tick on a card confirms the capsule count, not the
  milligrams); the rest is "not counted yet". An unverified sum that already reaches a published value is still raised as a
  question (`above-limit` / `at-limit`); nothing unverified, partial or food-inclusive is ever reported as below.
- Immediate precautions are never truncated. "Unsure" and unanswered follow-ups show the question; "no prescription
  medicines" keeps the questions about self-bought medicines.
- The fish-oil sheet carries the atrial-fibrillation note with dose and population (two pooled analyses, read in part on 2026-12-23).
- Menstrual status never changes a schedule. Context only produces questions for a clinician, never a dose.
- Context is private by default. `shareable()` returns nothing unless the person opened an entry, and then only its heading and date.

## UI brief: Journal
- **我的补充计划 (overview)**: `summarizePlans`: counts by status, reviews coming up or due, end dates (separate list), prompts, missing information.
- **Per-supplement plan block**: `planStatusLine`, `durationSoFar().label`, why, kind, `reviewLine`, `endLine`, `recurrenceNote`,
  change list (`PLAN_CHANGE_LABEL`). Every field shows 你写的 or 示例. Empty fields invite, never nag; all are skippable.
- **安全须知 (in the article)**: `safetyFor(id)`: eight questions in fixed order, each with kind label, source link, status, date.
  `questionIds` and `overlapKeys` link to 带去问药师 and 成分对照. When null, show `SAFETY_NOT_WRITTEN`.
- **Whole-routine review page**: `reviewRoutine`. Order: `missing` first, facts ("how many"), duplicates, confirmed intake with
  "not counted yet" rows, limits with verified flag and source, interactions, circumstances, reviews, then `closing`. No summary badge.
- **近况有变化 (entry)**: user-initiated form for `PersonalContext`. After saving, show `followUps` and add `needsReview` ids to
  `profile.needsReview`. Free text stays on the device and is never echoed into generated lines. Sharing is off per entry by default.

## UI brief: Onboarding and Today
- **Onboarding**: render `ONBOARDING_PLAN_QUESTIONS`; build with `planFromOnboarding`. "有" never makes the app pick a date.
- **Today**: precaution line from `immediatePrecautions(id, context, answers, today)` (at most two, with source, usually none);
  review reminder from `reviewLine` (upcoming or due) or `reviewPrompt().text` with its `basisNote`, one at a time, dismissible.
