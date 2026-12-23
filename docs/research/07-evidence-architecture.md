# 07 · Evidence architecture

Design only, 2026-12-22, branch `iteration-1`. No code, test or other doc was changed. Nothing here sets a dose, says "safe", or tells anyone to start, stop or change a supplement.
Read in full: `CLAUDE.md`, `docs/SPEC.md`, `INTELLIGENCE.md`, `PLANNING.md`, research 01–06. Read for types and data: `src/lib/supplements.ts`, `schedule.ts`, `literacy.ts`, `safety.ts`, `review.ts`, `plan.ts`, `profile.ts`, `store.ts`, `product-images.ts` (type definitions, the upper-limit table, source lists and the first records were read; not every content string). **Research 08 (DSLD validation) and 09 (independent review) did not exist when this was written and were not read.** `scripts/dsld/` exists untracked; only its header and `test-set.json` were read. No web research was done; every number below is quoted from research 01–06 and keeps that file's read mark.

## 1. The problem in one paragraph
Today one record mixes four kinds of fact: `Supplement` holds label facts, retailer directions and pharmacist questions; `UPPER_LIMITS` holds one number per nutrient with a free-text scope; `literacy.ts` and `safety.ts` hold Chinese text with a source name and a two-value status. Because the kinds are not separated, the audit's P0 findings were possible: a non-limit stored as a limit (F1), a missing record that reads as "nothing found" (F3, F5), a total-intake limit compared with a supplement-only sum (F4), one authority and one population assumed (F6, F7). The design below gives each kind its own record type, makes "not checked" the default result of every lookup, and puts every number through one comparison function with tests.

## 2. Seven layers
| # | Layer | Holds | Lives in | Changes when |
|---|---|---|---|---|
| 1 | Product and label | Product identity; label records (DSLD id, version, market status, retrieved-on) | `data/evidence/products.json`, `labels.json` | a bottle is added or a label is revised |
| 2 | Ingredients | Canonical ids, forms, units, sum groups, conversions | `ingredients.json` | rarely |
| 3 | Claims | One claim per population, formulation, dose, duration, outcome | `claims.json` | a source is read, updated or retracted |
| 4 | Rules | Reference values, interactions, timing rules, coverage | `reference-values.json`, `interactions.json`, `timing.json`; logic in `src/evidence/*.ts` | an authority publishes a new value |
| 5 | User context | Answers, personal context, per-fact confirmations, plans | `src/lib/store.ts` (device only) | the person acts |
| 6 | Explanations | Chinese text at three depths, each tied to claim or rule ids | `explanations.zh.json` | wording is edited, or a claim it rests on changes |
| 7 | Provenance | Sources, read status, verification history, next check | `sources.json` | every read and every check |

Direction of dependency: 6 → 3, 4 → 2 → 7; 1 → 2, 7. Layer 5 is passed into functions as an argument and is never written into `data/evidence/`. Layers 1–4, 6 and 7 hold no personal data, so they can be bundled, diffed and reviewed in the open.

## 3. Types (concise; `src/evidence/types.ts`)
```ts
// Dates are ISO strings (YYYY-MM-DD). Layer 7:
type ReadStatus = "full" | "part" | "abstract" | "search-only" | "not-read";   // search-only and not-read never support a statement
type ReadBy = "human" | "agent-raw-text" | "agent-summarising-fetch";          // research 03 and 05 were read through a summarising fetch
type Verification = { on: string; by: string; what: "read" | "value-copied" | "integrity-check" | "professional-review"; note?: string };
type Source = {
  id: string; title: string; publisher: string; url: string; doi?: string; pmid?: string;
  published: string | null;                          // date or year printed on the source; null = not shown, and the UI says so
  kind: "label" | "label-database" | "authority-table" | "authority-opinion" | "guideline" | "systematic-review" | "rct"
      | "observational" | "mechanistic" | "consumer-reference" | "medicine-label" | "manufacturer" | "retailer";
  tier: 1 | 2 | 3 | 4 | 5 | 6 | 7;                   // research 02 section 3
  read: ReadStatus; readBy: ReadBy; provisional?: boolean; funding?: string; licence?: string;   // provisional: e.g. the NASEM "prepublication copy"
  integrity: { checkedOn: string; result: "none-found" | "correction" | "concern" | "retracted"; note?: string } | null;
  supersededBy?: string; verifications: Verification[]; nextCheck: string;
};
type Unit = "mg" | "mcg" | "g" | "IU" | "mcg DFE" | "mcg RAE" | "mg NE" | "CFU";   // Layer 2 starts here
type Ingredient = {
  id: string; nameZh: string; nameEn: string; dsldNames: string[];
  sumGroups: string[];                               // "epa+dha", "magnesium-supplemental", "vitamin-a-preformed", "folate-added"
  conversions: { from: Unit; to: Unit; factor: number; sourceId: string }[];   // none without a read source
};
type LabelRow = {   /* Layer 1 */ ingredientId: string; amount: number | null; unit: Unit; basis: "elemental" | "compound" | "as-declared" | "unknown"; partOf?: string };
type LabelRecord = {
  id: string; productId: string; origin: "dsld" | "owner-photo" | "manual"; sourceId: string;
  dsld?: { labelId: number; apiVersion: string; offMarket: boolean; entryDate: string | null; retrievedOn: string };
  match: { level: "exact" | "same-product-different-count" | "same-product-label-revision" | "candidate"; basis: string[] };
  servingUnits: number | null; rows: LabelRow[]; rowsComplete: boolean;          // false = "not all read", never "nothing else in it"
  directions: string | null; warnings: string[] | null;                          // null = not read
};
// Layer 5 (store, device only). One confirmation per fact, never one tick for the whole bottle (F10).
type Confirmation = { labelId: string; on: string; field: "identity" | "count" | "servingUnits" | "timesPerDay" | "food" | `row:${string}` };
type ClaimType = "F" | "D" | "S" | "C" | "B" | "O" | "M" | "H";   // Layer 3; codes from research 02 section 2
type Certainty = "high" | "moderate" | "low" | "very-low" | "insufficient" | "searched-none-found" | "not-looked";
type Claim = {
  id: string; rev: number; ingredientId: string; productId?: string; type: ClaimType;
  population: string; formulation: string; dose: string; duration: string; outcome: string;   // "not stated" is a legal value; empty is not
  finding: string; direction: "benefit" | "no-effect" | "harm-signal" | "mixed" | "none";
  certainty: { level: Certainty; ratedBy: string | null; framework: "GRADE" | "USPSTF" | "EFSA" | "none" };   // ratedBy = a source id; never ours
  sourceIds: string[]; limitations: string[]; fundingNote: string;
  status: "draft" | "verified" | "frozen" | "withdrawn"; verifiedOn: string | null; reviewBy: string;
};
type ReferenceValue = {   // Layer 4
  id: string; sumGroup: string; authority: "NASEM" | "EFSA" | "CNS" | "FDA" | "NHS"; year: number; sourceId: string;
  kind: "UL" | "safe-level" | "assessed-intake" | "no-UL-established";           // only "UL" can ever produce "above"
  value: number | null; unit: Unit; scope: "supplemental" | "added-forms" | "total" | "preformed-total";   // scope is required
  population: { ageMin: number; ageMax: number | null; pregnancy: "included" | "excluded" | "not-stated"; lactation: "included" | "excluded" | "not-stated"; notFor: string[] };
};
type Interaction = {
  id: string; subject: string; with: { kind: "medicine-class" | "condition" | "ingredient" | "event"; id: string };   // subject: ingredient or product id
  evidence: "documented" | "theoretical" | "conflicting" | "none-found" | "not-checked";
  searched?: { sourceIds: string[]; on: string }; sourceIds: string[]; explanationId: string;   // searched is required for "none-found"
};
type TimingRule = { id: string; subject: string; rule: "with-food" | "empty-stomach" | "times-per-day" | "separate-from"; value: string; sourceId: string;
  provenance: "label" | "dsld-label" | "retailer" | "authority" | "medicine-label" | "product-convention" };
type Comparison =                                    // result of compare(); there is no "fine" member
  | { kind: "cannot-compare"; why: "amount-missing" | "label-not-read" | "basis-unknown" | "unit" | "form-not-split" | "population-unknown" }
  | { kind: "reference-only" }                       // safe-level, assessed-intake, no-UL-established: the value is shown, never compared as a limit
  | { kind: "above" | "at"; partial: boolean }       // partial: some parts unconfirmed or uncounted; still shown
  | { kind: "supplements-below-total-scope" }        // food not counted: never worded as "not above"
  | { kind: "below-in-scope" };                      // supplemental or added-forms scope AND every part confirmed AND rowsComplete for every product
type Explanation = {   // Layer 6
  id: string; subject: string; depth: "glance" | "sheet" | "article"; slot: string; zh: string;
  claimIds: string[]; ruleIds: string[]; claimRevs: Record<string, number>;   // at least one id; claimRevs = the revisions the text was reviewed against
  draftedBy: "human" | "ai"; reviewedBy: string | null; reviewedOn: string | null;
};
```
Status shown to the person is **derived, never stored**: an explanation is `读过来源` only if every claim it cites is `verified` and every source behind those claims is `read: "full"` (or `"part"` with the part named); otherwise `还没核对`. A label amount is `confirmed` only when a `Confirmation` exists for that exact row. The existing words `sample`, `unverified`, `confirmed` stay.

## 4. Worked record: fish oil (values quoted from research 01, 03 and 06; not re-read today)
```jsonc
// sources.json (two entries; "nccih-omega3-2024" has the same shape: NCCIH, 2024, marked FULL in audit 06 S13, 2026-12-22, readBy assumed as below)
{ "id": "dsld-288752", "title": "Ultimate Omega Lemon, 120 soft gels (label 288752)", "publisher": "NIH ODS, DSLD", "url": "https://api.ods.od.nih.gov/dsld/v9/label/288752",
  "published": null, "kind": "label-database", "tier": 1, "read": "full", "readBy": "agent-raw-text", "licence": "CC0", "integrity": null,
  "verifications": [{ "on": "2026-12-22", "by": "agent (research 01)", "what": "read" }], "nextCheck": "2027-06-22" }
{ "id": "efsa-news-2012-omega3", "title": "EFSA news item on long-chain omega-3 intakes", "publisher": "EFSA", "url": "https://www.efsa.europa.eu/en/press/news/120727",
  "published": "2012-07-27", "kind": "authority-opinion", "tier": 2, "read": "full", "readBy": "agent-summarising-fetch", "integrity": null,
  "verifications": [{ "on": "2026-12-22", "by": "agent (audit 06, S3)", "what": "read", "note": "the opinion itself (EFSA J 2012;10(7):2815) was inaccessible; the audit does not name its reading tool, so the stricter readBy is assumed" }], "nextCheck": "2027-12-22" }
// labels.json. The first user's bottle is 60 soft gels; the DSLD record read is the 120 count, so the match is not exact.
{ "id": "omega-dsld-288752", "productId": "omega", "origin": "dsld",
  "dsld": { "labelId": 288752, "apiVersion": "9.6.0", "offMarket": false, "entryDate": null, "retrievedOn": "2026-12-22" },
  "match": { "level": "same-product-different-count", "basis": ["brand", "name", "flavour", "strength 1280 mg"] },
  "servingUnits": 2, "rowsComplete": true,
  "rows": [ { "ingredientId": "omega3-total", "amount": 1280, "unit": "mg", "basis": "as-declared" }, { "ingredientId": "epa", "amount": 650, "unit": "mg", "basis": "as-declared", "partOf": "omega3-total" },
            { "ingredientId": "dha", "amount": 450, "unit": "mg", "basis": "as-declared", "partOf": "omega3-total" } ],
  "directions": "Two soft gels daily, with food ...", "warnings": null, "sourceId": "dsld-288752" }
// ingredients.json: omega3-total belongs to no sum group, so it can never be compared with an EPA+DHA figure.
{ "id": "epa", "nameZh": "EPA", "nameEn": "EPA", "dsldNames": ["EPA", "Eicosapentaenoic Acid"], "sumGroups": ["epa+dha"], "conversions": [] },  { "id": "omega3-total", "nameZh": "Omega-3 总量", "nameEn": "Total Omega-3", "dsldNames": ["Total Omega-3", "Total Omega-3s"], "sumGroups": [], "conversions": [] }
// reference-values.json: an assessed intake, not a UL. compare() returns reference-only for it.
{ "id": "efsa-2012-epa-dha-assessed", "sumGroup": "epa+dha", "authority": "EFSA", "year": 2012, "kind": "assessed-intake", "value": 5000, "unit": "mg",
  "scope": "supplemental", "population": { "ageMin": 18, "ageMax": null, "pregnancy": "not-stated", "lactation": "not-stated", "notFor": [] }, "sourceId": "efsa-news-2012-omega3" }
// claims.json
{ "id": "omega-triglycerides", "rev": 1, "ingredientId": "epa", "type": "B", "population": "adults in trials; not stated more precisely on the page read",
  "formulation": "EPA and DHA supplements", "dose": "not stated on the page read; the effect is dose-dependent (audit 06, F9)", "duration": "not stated", "outcome": "blood triglycerides",
  "finding": "About 15% lower triglycerides.", "direction": "benefit", "certainty": { "level": "low", "ratedBy": null, "framework": "none" },
  "sourceIds": ["nccih-omega3-2024"], "limitations": ["biomarker, not a clinical outcome", "dose in trials not recorded", "Cochrane 2020 (PMID 32114706) read as abstract only"],
  "fundingNote": "not applicable (reference page)", "status": "draft", "verifiedOn": null, "reviewBy": "2027-12-22" }
// explanations.zh.json
{ "id": "omega-article-expect-supported", "subject": "omega", "depth": "article", "slot": "expect.supported",
  "zh": "化验指标上：EPA 和 DHA 能让血液里的甘油三酯降低大约 15%。试验里用的量多半比一般保健品高；这一瓶的量能降多少，说不准。",
  "claimIds": ["omega-triglycerides"], "ruleIds": [], "claimRevs": { "omega-triglycerides": 1 }, "draftedBy": "human", "reviewedBy": null, "reviewedOn": null }
```
What the app can say from these records: daily EPA+DHA is 1100 mg if she takes 2 soft gels once a day (deterministic: (650 + 450) × 2 ÷ 2), marked `还没核对` until she confirms the two rows on her own bottle; next to it "EFSA 评估过的范围：成人每天从补充剂里最多 5 克 EPA 加 DHA。这不是上限，也不代表适合你。" The word 上限 cannot be attached because `kind` is not `UL`. The explanation shows `还没核对` because its claim is `draft` and its source was read through a summarising fetch.

## 5. Validation test (`src/evidence/validate.test.ts`, runs in `npm test`): fails when any of these is true
1. A `Claim` with `status: "verified"` has no source with `read` of `full` or `part`, or any source that is `retracted`; or has an empty population, formulation, dose, duration or outcome.
2. A claim has `certainty.level` of `high` or `moderate` with `ratedBy: null`; or type `H`, `O` or `M` is the only support for an explanation whose slot is a benefit slot.
3. A conversion has no `sourceId`; a `LabelRow` for a mineral has `basis: "unknown"` and takes part in a comparison; a `ReferenceValue` lacks `scope`, `authority`, `year`, `population` or `sourceId`; or has `kind: "UL"` with `value: null`; or a kind other than `UL` appears in any code path that returns `above`.
4. An `Interaction` is `none-found` without `searched`; or is `documented` without a source read `full` or `part`.
5. A `TimingRule` with provenance `retailer` or `product-convention` is returned as a hard constraint by the scheduler.
6. An `Explanation` cites an id that does not exist, cites nothing, or contains a number (digits with a unit or %) that is in none of its claims or rules.
7. An `Explanation.claimRevs` entry is lower than the claim's current `rev` (the text was not re-reviewed after the claim changed).
8. **Reassurance scan.** For every Chinese string the layer can produce (all explanations plus every sentence template, rendered over a generated set of inputs: each `Comparison` kind × confirmed/unconfirmed × complete/incomplete label × each answer yes/no/unsure/unanswered): none contains 安全, 没问题, 可以一起吃, 没超, 没有高过, 在范围内, 没有重叠, 没有要…问的 unless the input is `below-in-scope`, and none contains 上限 for a reference value whose kind is not `UL` unless followed by 不是. The existing continue/stop/make-up-dose scan (`literacy.test.ts`, `safety.test.ts`) is extended to the same string set.
9. A source has `nextCheck` in the past (reported as a warning in `npm test`, as a failure in the release check of section 7).

## 6. How the P0 findings are prevented
| Finding | By construction | By test |
|---|---|---|
| F1 omega-3 stored as a limit, compared with total omega-3 | `kind: "assessed-intake"` gives `reference-only`; `omega3-total` is in no sum group; EPA and DHA are their own ingredients | Test 3; test 8 (上限 scan); a profile with only total omega-3 gives `cannot-compare: form-not-split` |
| F2 above-limit rows hidden when one product causes it | `compare()` runs per sum group over all products; "shared by two products" is a separate list (`duplicates`), not a filter | View-model test: one product, amount edited to above the value, row present in the list both screens render |
| F3 unread ingredients read as none | `rowsComplete: false` makes every comparison that could include the product `cannot-compare: label-not-read`, and adds one coverage row per unread product | No empty-state string is reachable while any included label has `rowsComplete: false` (test 8 inputs) |
| F4 "not above" from supplement-only or unverified sums | `below-in-scope` needs scope `supplemental` or `added-forms`, every part confirmed, every label complete; `total` scope can only give `supplements-below-total-scope` | Property test over generated inputs: no `total`-scope value ever yields `below-in-scope`; test 8 |
| F5 no questions on file reads as nothing to ask | Interaction lookup returns one state per product per topic, and the default is `not-checked`; there is no empty-list result | For a product with no interaction records, every answer combination gives the `not-checked` sentence, also on Today |
| F6 one authority, one number | A reference value belongs to an authority; `compare()` returns one result per authority row and the view shows all of them; no function returns "the limit" | B6 at 20 mg confirmed names both 12 mg (EFSA 2023) and 100 mg (NASEM) and is not `below-in-scope` |
| F7 population assumed | The population row is selected from age band, pregnancy, breastfeeding and kidney answers; unanswered or unsure gives `population-unknown`, which shows the question and the general-adult value with its caveat | Surgery + pregnancy + thinner "yes" still returns the anticoagulant line; thinner "unsure" returns it too; every limit sentence carries the population caveat |

## 7. Versioning, updates and stale records
- **Updating without a rewrite.** Adding a product, a source, a claim, a reference value or an interaction is a change to JSON files plus `npm test`. Code changes only when a new *kind* of rule is needed. User data refers to evidence by id only, so a data update needs no migration of what is on the device.
- **Versions.** `data/evidence/manifest.json`: `schemaVersion` (integer; changes with the types) and `dataVersion` (date plus counter, e.g. `2026-12-22.1`) with a one-line change log. Each claim has `rev`. A replaced source or reference value is kept, marked `supersededBy`, so an old statement can still be explained. The store records the `dataVersion` last seen so the Journal can show "资料更新了" with what changed.
- **Check procedure** (`scripts/evidence/check.ts`, run by a person before a release and at least every 12 months; it sends only DOIs, PMIDs, DSLD label ids and public URLs):
  1. For every source with a DOI: Crossref `works/<DOI>`, field `updated-by`. For every PMID: the PubMed record's retraction, erratum and expression-of-concern links (research 02 section 5). For every DSLD label: fetch the label id again, compare `offMarket` and the rows, and look for a newer label of the same product.
  2. Authority watch list, opened by a person: EFSA UL overview version (v11, August 2025 on file), the final NASEM tables (the copy on file is a prepublication proof), USPSTF topic status, Chinese DRIs 2023 (no value on file yet).
  3. The script writes a report of proposed changes. A person applies them: retracted → source `retracted`, its claims `withdrawn`; expression of concern → claims `frozen`; correction → re-read, bump `rev`; new guideline → new record, old one `supersededBy`; then explanations fail test 7 until re-reviewed.
- **In the UI.** The rule is asymmetric: an old or unverified record may lose a benefit statement, and never loses a caution.

| Record state | Benefit and evidence text | Reference values, interactions, cautions |
|---|---|---|
| Verified, check not due | Shown with 读过来源, source name, publication date, 核对于 date | Shown the same way |
| Unverified (abstract only, summarising fetch, label not confirmed) | Shown with 还没核对 and what was not read | Shown with 还没核对; never produces `below-in-scope` |
| Check overdue | Shown with "上次核对：date，可能已有更新" | Shown with the same line; comparisons keep working |
| Frozen or withdrawn | Replaced by 「这一点我们还没查」 with the date | Stays visible as a question to take to a pharmacist |
| No record | 「这一项还没查过。」 (research 03 wording) | Same; counted under "missing" at the top of the review |

## 8. Where AI may be used
| Task | AI allowed | Boundary and human check |
|---|---|---|
| Extraction: turning an opened full text or a DSLD record into draft `Claim`, `LabelRecord` or `ReferenceValue` fields | Yes, at development time | The draft is `status: "draft"`; a person compares every number with the source and adds a `value-copied` verification before it is `verified` |
| Synthesis: listing where two sources differ in population, form, dose or outcome | Yes, at development time | AI proposes; it never sets `certainty`, never grades an interaction, never picks between authorities |
| Translation and explanation: drafting `zh` text from claim and rule ids | Yes, at development time | `draftedBy: "ai"`; test 6 limits numbers to those in the cited records; a Chinese reader approves before `reviewedBy` is set |
| Matching a product to DSLD candidates | No AI needed: brand + name + count + UPC scoring is deterministic | The person confirms identity, then each amount |
| Sums, unit conversion, comparison, population row, schedule, which questions apply, staleness | Never | Deterministic code with tests |
| Reading a label photo | Production only, on the device, or with explicit consent | Not in the prototype; recognition stays simulated |

The prototype uses no paid API and makes no AI call at run time. "AI" here means a development session that edits files in the repository, reviewed as a diff. Evidence files contain no personal data, and no personal data is sent anywhere; the check script sends public identifiers only. A page read through a summarising fetch is recorded as such and cannot by itself verify a number.

## 9. Migration from the current files (no rewrite)
**Stays as it is:** `buildDay`, `allowedMoments`, moment logic and `dailyAmount` in `schedule.ts`; `plan.ts`; `profile.ts`; `store.ts` (gains `confirmations` and `evidenceVersion`); `intake.ts`; `reminders.ts`; `product-images.ts` (already a good provenance record; later it points at `productId`); the public functions `glanceFor`, `sheetFor`, `articleFor`, `safetyFor`, `reviewRoutine`, which features keep calling.
**Moves, in this order, each step leaving `npm test` green:**
1. Source objects in `literacy.ts` (`S`), `safety.ts` (`SAFETY_SOURCES`), `plan.ts` and `schedule.ts` → `sources.json`; the old constants become lookups by id. Then `UPPER_LIMITS` → `reference-values.json`, and `ingredientTotals` calls `compare()`; `UPPER_LIMITS` stays as a derived, deprecated export until the screens switch.
2. `Supplement.ingredients` and `facts` → `ingredients.json`, `products.json`, `labels.json`. `SUPPLEMENTS` becomes a view built from them with the same shape, so features do not change.
3. `Supplement.questions` → `interactions.json` plus coverage; `applicableQuestions` gains the `not-checked` state. Retailer directions → `timing.json`; `constraintsFor` reads `provenance` to decide hard or soft.
4. `CONTENT` in `literacy.ts` and `safety.ts` → `claims.json` and `explanations.zh.json`, one supplement at a time, starting with the 22 claims the audit did not pass as worded.
**Ownership (for the main agent to decide; `CLAUDE.md` is not edited here):** `data/evidence/` and `src/evidence/` need an owner row. Proposal: Supplement Intelligence owns layers 1–4 and 7; Planning & Safety owns `interactions.json`; explanations are edited by whoever owns the screen's text, through the same test. `store.ts` changes are the main agent's.

## 10. V1 plan
| # | Step | Size | Unlocks |
|---|---|---|---|
| 1 | `types.ts`, `sources.json` (about 40 sources already cited in code), validation tests 1, 3, 4 | S | Honest source marks; fixes F13 and F15 (count only read https sources) |
| 2 | `ingredients.json` with EPA, DHA, sum groups, units, the vitamin D conversion | S | F1, part of F14 |
| 3 | `reference-values.json`: NASEM and EFSA rows for the 13 nutrients in research 03 section 3, omega-3 as assessed intake; `compare()` with property tests | M | F1, F4, F6; equal-to-limit wording |
| 4 | Sentence templates for each `Comparison` kind and the reassurance scan (test 8) | S | Guards every later step. Steps 1–4 touch no screen and remove F1, F4 and F6 at the data level |
| 5 | Labels: the five products from DSLD if research 08 confirms the matches; `rowsComplete`; per-fact `Confirmation` in the store | M | F3, F10; real multivitamin rows |
| 6 | `interactions.json` with evidence tags and the `not-checked` default; medicine question reworded to include non-prescription medicines | S | F5, F8 |
| 7 | Population answers (age band, pregnancy, breastfeeding, kidney) feeding row selection; precautions not truncated | M | F7 |
| 8 | Wire `review.ts` and the two overlap screens to the new view model | M | F2; whole-routine review on screen |
| 9 | Claims and explanations for the five products, non-OK claims first | L | F9, F11, F12; three depths from one record set |
| 10 | `timing.json` with provenance; retailer rules become soft | S | F10 |
| 11 | `manifest.json`, `scripts/evidence/check.ts`, stale states in the UI | M | Update procedure |
| 12 | Professional review of the list in section 13, recorded as `professional-review` verifications | external | Anything marked verified for real use |

## 11. Recommendations per screen
- **Onboarding.** Keep identity separate from amounts: a DSLD match is shown as "公开标签库里找到的记录，还没对过你的瓶子", with the match level. Confirm per fact (count, times a day, food rule, each amount), not one tick. Ask the medicine question as "医生开的药，或者自己买的药（比如止痛药、胃药、泻药、助眠药）"; add age band, pregnancy or breastfeeding, and kidney disease as skippable questions, where skipped means the related rows show the question. Let her choose the meal anchor for each group and propose the fewest moments the label rules allow (research 05, decisions 2 and 3). Timing that comes from a retailer is shown as movable.
- **Today.** The glance line comes only from a type F claim or the label. Precautions come from interactions and are not cut off: show two, then "还有 N 条" that opens the sheet. A product with no interaction research shows "这一瓶和药物的关系还没有人查过". Each timing reason carries its provenance ("瓶身写的" or "商品页面写的，可以调"). No line on Today may be a reassurance (test 8). No streaks or totals.
- **Sheets (30 seconds).** Fixed order: what it is for → what the label says → what is not known → what to ask the pharmacist (research 05, decision 9). Numbers instead of 常见 or 罕见 where a number exists; where none exists, say so. Uncertainty as a specific sentence from the certainty table, not 可能 or 也许. Two levels only: sheet, then article.
- **Journal article.** Each statement shows claim type in plain words, certainty wording copied from the rating source, source name and publication date, and 核对于. Maker's claims are quoted as the bottle's words. Duration is stated as a study limit ("研究里最长连续吃了 12 个月；更久会怎样，没有研究"). Fish oil gains the atrial-fibrillation finding as a question for a doctor (abstract only, so 还没核对). The header counts only sources that were read. The lead no longer promises "适不适合你". Optional, ungraded teach-back at the end.
- **Plan (我的补充计划).** Review date and stop date stay separate. Review prompts are event-based first (new medicine, surgery planned, pregnancy answer changed, new bottle); the six-month fallback is labelled as the app's own choice. No cycling, no "day N", no prompt to get a lab test, no interpretation of a result.
- **Whole-routine review.** Missing and unread first. One block per sum group: the supplement sum, which products contribute, then one line per authority with scope and population ("欧洲 12 毫克，算全部来源；美国 100 毫克"). Single-product totals appear the same as shared ones. `supplements-below-total-scope` uses "光算补充剂是 N，参考上限 X 算的是吃进去的全部，饭菜没算进来". Closing line always shown. Add a printable list (product, amount, frequency) for a pharmacist or pre-operative visit.
- **Family sharing.** Off until she turns it on from her own phone; medicines, reasons and personal context are never offered. Offer notes and practical help ("要不要补货", "有一条要问药师的") before any daily record. Because evidence files hold no user data, sharing an explanation shares no health information; sharing a review row does, and needs the per-item choice.

## 12. Build versus reuse
| Need | Reuse | Build |
|---|---|---|
| Label facts for US products | NIH DSLD (CC0), fetched at build time by label id, stored as `LabelRecord` | Matching (brand, name, count, UPC), match level, per-fact confirmation by the person |
| EU reference values | EFSA UL overview v11, hand-copied with source acknowledged | Scope and population fields, comparison code |
| US reference values | National Academies UL tables, small hand-copied table with link (reuse terms not read) | Same |
| Chinese reference values | Chinese DRIs 2023, only after a person copies values from the book | Same |
| Medicine-side interaction text | openFDA drug labels, quoted and linked | Hand-written interaction records with evidence tags; no free graded dataset exists |
| Source integrity | PubMed E-utilities (ids, publication types), Crossref and Retraction Watch | The check script and the stale-state rules |
| Evidence summaries | NCCIH, MedlinePlus encyclopedia, USPSTF, Cochrane abstracts: link and paraphrase, do not copy | Claim records and Chinese explanations at three depths |
| Daily plan | None exists | Scheduling rules (`schedule.ts`), timing provenance |
| Personal context | None exists | Private answers, follow-up questions, population row selection |
| Not used now | Natural Medicines (paid), Examine (licence), Open Food Facts (share-alike, thin), FoodData Central (foods) | |

## 13. Unresolved questions
**For a pharmacist.** (1) Fish oil with an anticoagulant: the RCT meta-analysis read (research 03, S31, part) found no overall increase in bleeding and did not analyse anticoagulant users; is "theoretical, worth asking" the right tag and wording? (2) Is quoting the levothyroxine label's "4 hours before or after" calcium or iron acceptable in a consumer app, or should it only be a question? (3) Is there a clinical basis for "with food" (fish oil, magnesium glycinate) and "empty stomach" (theanine) beyond retailer text? The one source read for theanine says no known food interaction. (4) Is the "250 mg" on the magnesium glycinate label elemental magnesium? The design refuses to compare until the basis is known. (5) Which non-prescription medicines should the medicine question name for a user in mainland China? (6) Is a six-month review prompt reasonable as a habit, given that no source sets an interval?
**For a physician.** (7) Wording of the atrial-fibrillation finding for fish oil (HR 1.25; abstract only) that informs without alarming, and who should be asked about heart-rhythm history. (8) Theanine in pregnancy and breastfeeding: the source says "avoid use"; may the app report that sentence as the source's words? (9) Are age under 19, pregnancy, breastfeeding and kidney disease the right conditions to switch off a general-adult comparison? What about liver disease, haemochromatosis, anticoagulant use (vitamin E) and smoking (β-carotene)? (10) Is "研究里最长 N 个月，更久没有研究" an acceptable complete answer on long-term use for BioSil and theanine?
**For a dietitian.** (11) Which vitamin B6 value should come first for a Chinese-speaking user: EFSA 12 mg, NASEM 100 mg, or the Chinese 2023 value (not yet read)? The design shows all and ranks none. (12) Does the US folate UL cover methylfolate in practice? EFSA includes it; the US table says "synthetic forms". (13) The Chinese DRIs 2023 upper levels with scope notes, copied from the book by a person. (14) Is a supplement-only sum beside a total-intake UL worth showing, or does it confuse more than it informs?
**For the owner (not clinical).** (15) May abstract-only sources support text shown as 还没核对, or is such text hidden until the full text is read (research 02, question 4)? (16) Who performs the 12-month check and signs `reviewedBy` for Chinese text? (17) JSON under `data/evidence/` (proposed; scripts and people can edit it) or `.ts` files under `src/evidence/data/` (stricter types)? Both pass the same test. (18) Must a number that an agent copied through a summarising fetch get a human `value-copied` check before any comparison uses it? This design says yes for every reference value.
