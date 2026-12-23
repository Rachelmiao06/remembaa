# Status: 记得咩？

Updated 2026-12-23. Nothing is pushed or deployed. There is no GitHub repository.

| | Branch | State |
|---|---|---|
| V1 (stable) | `claude/v1-release-usability-testing-87c674` | On the phone preview |
| V2 | `claude/v2` | V1 plus sharing, backup, facts panel, text size |
| iPhone app | `claude/ios-app` | In progress |
| Recognition | `claude/recognition-v2` | In progress |
| Evidence | `claude/evidence-v2` | In progress |

## Test it
- iPhone on the same Wi-Fi, or this Mac: http://192.168.1.26:3220/ . The Mac must be on. The number can change with the router.
- Calendar reminder on the iPhone: `docs/design/iphone-reminder-test.md`.

## Works, checked in Chrome at phone size
- Setup from nothing: search, kind, barcode photo or a typed name; interrupted setup resumes; the demo is kept apart from real records.
- Today: tick, undo, skipped, unsure, corrections, midnight, time zones, two open tabs.
- Plans: daily, weekdays, fixed time, cycles, when needed, not known. No confirmed days, no reminder.
- Journal: profile, supplements, month, plans, health context with optional period dates, 我的补剂搭配.
- V2: family picture, backup and restore with a password, form of address, text size, amounts from the facts panel.

## Simulated or limited
- In the browser, reminders show only while the page is open. The phone rings through the calendar file or, later, the iPhone app.
- The label database has US labels only. Search confirms no amount.
- The password for a backup needs a secure address: this Mac's own `localhost`, or the app. On the phone preview the file is saved without one.

## Not verified
- A real iPhone: Safari, camera barcode, reminder sound, VoiceOver.

## Before a public release
- A pharmacist reviews every safety text.
- Rights to the product pictures.
- Hosting, and a paid Apple Developer membership for the app.
