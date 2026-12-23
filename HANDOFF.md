# Handoff: 记得咩？

For whoever continues this work. Read `CLAUDE.md`, `docs/SPEC.md` and `docs/DECISIONS.md` first; `STATUS.md` says what works today.

## Run
- `npm run dev -- --port 3210` (in the Claude app: the `pill-reminder` entry in `.claude/launch.json`)
- Checks: `npm run typecheck`, `npm run lint`, `npm test`
- Test copy with its own storage: http://127.0.0.1:3210/ . The owner's own preview is http://localhost:3210/ : do not clear its storage.
- Dev clock: add `?now=HH:MM`. It changes the displayed time only; records keep the real time.

## Where things are
- Product screens: `src/features/today2`, `journal2`, `onboarding2`; shared pieces in `today`, `journal`, `planning`, `explain`, `sheep`.
- Logic and tests: `src/lib` (one store, localStorage key `pill-reminder-prototype-v1`).
- Reminder export: `src/lib/alarm-export.ts`, `src/features/alarm-poc`.
- Product search and barcode: `src/lib/product-search.ts`, `barcode.ts`, `src/features/recognize`, index in `public/data`.
- Evidence layer: `src/evidence`, `data/evidence`, `docs/EVIDENCE.md`.
- Earlier screens, unlinked: `/old`, `/old/journal`, `/old/onboarding`.

## Rules that are easy to break
- The app never sets a dose, never says "safe", never suggests a make-up dose. An unverified amount is never an instruction.
- No photo or health information leaves the device. No paid service, no deployment, no push without the owner's yes.
- One preview. Change the product in place; add no new preview routes.
- A change against an entry in `docs/DECISIONS.md` needs the owner's yes first.

## Open work, in order
1. Mount search and barcode reading in the add screen (`onboarding2/AddPanel.tsx`), keeping candidates apart from confirmed matches.
2. Run the remaining end-to-end tests: midnight, time zone, interrupted setup, duplicates, medicine answers, sharing consent, data recovery.
3. iPhone session with the owner: reminder test, Safari, camera barcode.
4. Evidence layer steps 5 to 12, after the owner's yes.

## Known limits
- Supplements paused before the history fix have no pause date; their earlier unrecorded days stay missing.
- The other three supplements, onboarding and the daily tip still use the earlier explanation text.
- `StatusMark` says 未核对 where screens say 用量待核对.
- Git: all work is on `iteration-1`. `main` is behind; nothing is merged or pushed. No GitHub repository exists.

## Product search and barcode
- In the add screen (`src/features/onboarding2/AddPanel.tsx`): `LabelResults` under the search field, `BarcodeFinder` and `LabelTextFinder` when the field is empty. A pick only calls `addCustom(itemName)`; the label's id, year, match level and barcode are not stored by this commit.
- Data: `public/data/dsld-index.tsv.gz` (line 1 is metadata, with `retrievedOn` 2026-12-23). Rebuild with `scripts/dsld/build_index.py`; the shape is frozen.
- Benchmark as measured (`docs/research/12-recognition-gap-and-benchmark.md`, `scripts/recognition-benchmark/`): right package offered for 50 of 64 products that are in the data (front text 23/29, group photo text 7/12, barcode 6/9, typed 14/14); unseen holdout 19/35 on its first run. Of 33 products not in the data: 25 say "not found", 8 offer another size and only 1 says so.
- Wrong products offered beside the right one: GNC Calcimate 1000 with D-3; three Doctor's Best Ubiquinol for CoQ10.
- Not working or untested: reading a photo inside the app (the person pastes iPhone Live Text), one photo of several bottles (unread bottles are dropped silently), a real iPhone camera, 2 of 5 real barcode photos, Chinese-market products, BioSil 90 and Nordic magnesium glycinate (absent from the data). Five Chinese brand aliases are unverified: 新章, 科克兰, 索尔加, 康宝莱, 优莎娜.
- `src/features/recognize/picture.test.ts` passes but is outside the `npm test` glob.
- Checked in a browser: typing a query in the add screen lists label results. Everything else above is from unit tests and the benchmark scripts.
