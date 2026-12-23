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
