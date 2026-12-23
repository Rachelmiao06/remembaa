# Handoff: 记得咩？

For whoever continues this work. Read `CLAUDE.md`, `docs/SPEC.md` and `docs/DECISIONS.md` first; `STATUS.md` says what works today.

## Run
- `npm run dev -- --port 3210` (in the Claude app: the `pill-reminder` entry in `.claude/launch.json`)
- Checks: `npm run typecheck`, `npm run lint`, `npm test`
- The owner's phone preview is http://192.168.1.26:3220/, served from a copy of the last tested commit. Never clear its storage, and test on another port.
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

## Branches
V1 is `claude/v1-release-usability-testing-87c674`, V2 is `claude/v2` (contains V1). `iteration-1` and `main` are behind. Nothing is pushed.

## Open work
See `STATUS.md`. A real iPhone session with the owner is the one thing that cannot be done here.

## Known limits
- Supplements paused before the history fix have no pause date; their earlier unrecorded days stay missing.
- The other three supplements, onboarding and the daily tip still use the earlier explanation text.
- `StatusMark` says 未核对 where screens say 用量待核对.
- Someone who set up with the demo set before the demo was kept apart (`enterDemo` in `src/lib/store.ts`) keeps those days' records, marked 示例. New demos never reach the real records.

## Product search and barcode
- In the add screen (`src/features/onboarding2/AddPanel.tsx`): `LabelResults` under the search field, `BarcodeFinder` and `LabelTextFinder` when the field is empty. A pick calls `addCustom(itemName, picked)` and keeps the label record: identified, label, bottle (`src/lib/label.ts`). Adding the typed name is always offered beside the results.
- Data: `public/data/dsld-index.tsv.gz` (line 1 is metadata, with `retrievedOn` 2026-12-23). Rebuild with `scripts/dsld/build_index.py`; the shape is frozen.
- Benchmark as measured (`docs/research/12-recognition-gap-and-benchmark.md`, `scripts/recognition-benchmark/`): right package offered for 50 of 64 products that are in the data (front text 23/29, group photo text 7/12, barcode 6/9, typed 14/14); unseen holdout 19/35 on its first run. Of 33 products not in the data: 25 say "not found", 8 offer another size and only 1 says so.
- Wrong products offered beside the right one: GNC Calcimate 1000 with D-3; three Doctor's Best Ubiquinol for CoQ10.
- Not working or untested: reading a photo inside the app (the person pastes iPhone Live Text), one photo of several bottles (unread bottles are dropped silently), a real iPhone camera, 2 of 5 real barcode photos, Chinese-market products, BioSil 90 and Nordic magnesium glycinate (absent from the data). Five Chinese brand aliases are unverified: 新章, 科克兰, 索尔加, 康宝莱, 优莎娜.
- Checked in a browser: typing a query in the add screen lists label results. Everything else above is from unit tests and the benchmark scripts.
- Typos in words of three letters or fewer ("fsh oil") are not corrected; the search without that word is offered.

## 我的补剂搭配
- `src/lib/combo.ts` sorts what `routineView` found into findings, bottles to check, and limits. `src/features/planning/ComboPage.tsx` shows them; wording is in `COMBO` in `content.ts`.
- What is not confirmed is worded as possible. A next step opens the bottle its text names. Amounts are typed in 成分表 on the supplement's page (`item.panel`, applied in `included()` by `withPanel`).

## Secondary screens
- Merged from `claude/pill-reminder-ux-overhaul-56aa7d` (944e84d): profile, 用药与健康状况 (`?v=health`), 服用提醒 (`?v=reminders`), one supplement (服用管理 / 补剂说明 `&t=learn`), calendar page. Details and the old/new wording: `docs/design/phase2-handover.md`.
- Its `/proposal` pages were left out: no new preview routes. `docs/design/ux-proposal.md` is kept for reference.
- 健康目标 is hidden; saved answers stay.
- Still in the older, spoken wording: `schedule.ts`, `reminders.ts`, `literacy.ts`, `safety.ts`, the search and barcode texts, and the articles of BioSil, 茶氨酸 and 复合维生素.

## Today and Journal redesign
- Merged from `redesign-declutter` (ca7dd1a). Decisions are in `docs/DECISIONS.md`, 2026-12-23.
- `src/features/today2/taps.ts`: a tick comes off without a question; a double tap is ignored for 600 ms; ticking again within two minutes brings back the first time. "Skipped" and "unsure" still ask.
- `InkLine.tsx` draws the timeline and fills it with scrolling. On a screen where the page does not scroll, the whole line is coloured. All motion follows 小羊动一动 and reduced motion.
- Titles of the secondary screens and of 我的补剂搭配 still use the rounded face, not the serif one: open for the owner.

## Sharing, backup, plans
- `src/lib/share-summary.ts` decides what a family picture may say; `src/features/share/picture.ts` draws it. Keep every new personal field out of the first file.
- `src/lib/backup.ts` is pure; only `store.ts` writes. A new top-level field of `State` is in the backup by itself; a new table in `profile` keyed by supplement id is merged by `mergeProfile`.
- `scheduleState` in `src/lib/day.ts` is the one answer to "may this remind today". Only `due` may.
