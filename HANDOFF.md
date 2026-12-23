# Handoff: 记得咩？

For whoever continues this work. Read `CLAUDE.md`, `docs/SPEC.md` and `docs/DECISIONS.md` first; `STATUS.md` says what works today.

## Run
- `npm run dev -- --port 3210` (in the Claude app: the `pill-reminder` entry in `.claude/launch.json`)
- Checks: `npm run typecheck`, `npm run lint`, `npm test`. Browser walk-throughs against a built copy: `scripts/browser-checks/run.sh http://127.0.0.1:3221`.
- Installable web app and push server: `docs/WEB-PUSH.md`.
- iPhone app: `ios-app/README.md` to build, `ios-app/IPHONE-TEST.md` for a real phone.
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
V1 is `claude/v1-release-usability-testing-87c674`, V2 is `claude/v2` (contains V1, recognition, evidence and the iPhone app) and is the one to continue. `iteration-1` and `main` are behind. Nothing is pushed.

## Open work
See `STATUS.md`. A real iPhone session with the owner is the one thing that cannot be done here.

## Known limits
- Supplements paused before the history fix have no pause date; their earlier unrecorded days stay missing.
- `StatusMark` says 未核对 where screens say 用量待核对.
- 15 kinds have a guide. 锌, 维生素E, B族, 胶原蛋白, 磷虾油, 护肝片 and plain Omega-3 or DHA have none and are shown as not looked up. Nothing was looked up between two supplements.
- An added supplement whose name states a kind asks that kind's medicine questions (`kindsNamed` in `kind-guide.ts`); its amount is text (`amountText`) and is checked with `BottleCheck.tsx`.
- Someone who set up with the demo set before the demo was kept apart (`enterDemo` in `src/lib/store.ts`) keeps those days' records, marked 示例. New demos never reach the real records.

## Product search, photo and barcode
- Ways in, all in `src/features/onboarding2/AddPanel.tsx`: search (`LabelResults`), photo (`PhotoFinder`, also in setup's photo step and in AddMore), barcode (`BarcodeFinder`, several in one photo), pasted Live Text (`LabelTextFinder`). All of them add through `useAdder` (`src/features/recognize/Adder.tsx`), which asks first when `twinOf` (`src/lib/duplicates.ts`) finds the same or perhaps the same bottle in the list.
- Photo: the person touches every bottle; the page reads the words in a worker (`src/features/recognize/reader/`, PP-OCRv6 tiny + onnxruntime-web, 9.5 MB in `public/ocr/`, asked for before the one download); `src/lib/bottle-text.ts` matches each bottle. Every touched bottle has a row, read or not, with a field to type its name. Nothing is preselected. The photo never leaves the page.
- Search: slips in up to three words, short words, missing spaces, common Chinese mix-ups. Always a question. Numbers and codes are never changed. A count that is not in the data is named, then other sizes are shown.
- Another label for a supplement in the list: `relabelItem` in `store.ts`, screen `Relabel.tsx` on the page of a typed supplement. Name, time, plan, words and records stay; the amount is unverified again; for a new bottle the old picture goes. The five sample bottles cannot be relabelled.
- Pictures: `src/lib/photos.ts` (IndexedDB `pill-reminder-photos`; `putPhoto`, `getPhoto`, `deletePhoto`, `allPhotos`, `clearPhotos`; at most 600 px). An item points at its picture with `photoId`, so a backup needs both the state and `allPhotos()`, and restores with `putPhoto({...photo})` under the same id. `reset()` clears them. `ProductSlot` picks the picture for any item id: checked packshot, own photo, packshot of exactly that label, empty frame. No background removal (`docs/BACKGROUND-REMOVAL.md`).
- Data: `public/data/dsld-index.tsv.gz` (line 1 is metadata, with `retrievedOn` 2026-12-23). 152,648 label rows, all readable; 117,341 have brand, name, size and barcode. Rebuild with `scripts/dsld/build_index.py`; the shape is frozen.
- Benchmark (`docs/research/12-recognition-gap-and-benchmark.md`, section 6): reader in the app 22 of 29 fronts and 9 of 12 bottles in group photos, no wrong product; tuned on these same pictures, so not a holdout. On the owner's real photo: 3 of 5 bottles named, 1 said to be missing from the data, 1 not read.
- Wrong products offered beside the right one, for typed names: GNC Calcimate 1000 with D-3; three Doctor's Best Ubiquinol for CoQ10.
- Not working or untested: everything about a real iPhone (time, memory, camera photos, storage in private browsing), 2 of 5 real barcode photos, Chinese-market products, BioSil 90 and Nordic magnesium glycinate (absent from the data). On a plain http address the reader is asked for again after each reload. Five Chinese brand aliases are unverified: 新章, 科克兰, 索尔加, 康宝莱, 优莎娜.
- Checked in headless Chromium at 390 and 320 px: photo to list, typed name, duplicate question, new label, own picture after a reload, failed download.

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
