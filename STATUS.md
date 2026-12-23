# Status: 记得咩？ V1

Updated 2026-12-23. Tested commit: `0e9e262` on `iteration-1` (type check, lint and 225 unit tests pass). Nothing is pushed or deployed.

## Test it
- On this Mac: http://localhost:3210/
- On an iPhone on the same home Wi-Fi: http://192.168.1.26:3210/ (the Mac must be on; the number changes if the router gives the Mac a new address)
- Reminder test on the iPhone: follow `docs/design/iphone-reminder-test.md`

## V1 scope (frozen 2026-12-23)
1. Set up: add supplements by exact product, by kind, or by typing a name.
2. Today: see what to take and when, record taken / skipped / unsure, undo.
3. Journal: each supplement's page, history and corrections, pause, archive, delete, profile.
4. Explanations for fish oil and magnesium (revision 3.3).
5. Routine review, long-term plan, health context, family sharing preview.
6. A real reminder on the iPhone through a calendar file.
7. Product search and barcode reading in the add screen.

## Works
- Journeys 1 to 5 in the browser at phone size, including typed supplements.
- Records follow a supplement when its time changes; past days keep their own list.
- Unreadable saved data is kept aside and announced.
- Two open tabs keep each other's records. A tap after the phone wakes goes to the new day. A first visit opens setup; an interrupted setup resumes at the last screen; the demo is optional and kept apart from real records. Ticks on the sample day from before that change are dropped when setup ends; those of a supplement the person added stay.
- 手机提醒 in the Journal opens the calendar reminder page.
- Tried in Chrome at iPhone size: midnight, time zone, interrupted setup, duplicates, medicine answers, pause and corrections, sharing consent, unreadable data.
- Sheep micro-interactions, with an off switch.

## Simulated
- Photo recognition: nothing is recognised.
- In-app reminders: a band on Today while the app is open. The phone does not ring.
- Family sharing: a preview on one phone, labelled 尚未开放. No switch, nothing is sent. Real sharing is a future milestone (`docs/SPEC.md`, section 10).

## Not finished
- Journey 6: built, never run on an iPhone.
- Journey 7: search over 152,648 products and barcode reading are in the add screen. A pick keeps its label record (database, label id, version, dates, facts); it confirms no formula and no amount. Not tried with a real iPhone camera.
- Evidence layer steps 1 to 4: in progress, changes no screen.

## Blockers
- An iPhone is needed for: the reminder test, Safari behaviour, barcode reading with the camera.
- A pharmacist has not reviewed any safety text. Required before release, not before local testing.
- Chinese-market products are not in the label database.

## Not verified
- Safari on a real iPhone.
