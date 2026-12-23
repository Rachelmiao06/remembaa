# Status: 记得咩？

Updated 2026-12-23. The web app is online as a testing release: https://mie.rachelmiao.com (Cloudflare, free plan). It is not promoted and not medically validated. There is no GitHub repository.

One version to continue: branch `claude/v2`. It holds the installable web app (the chosen way, see `docs/WEB-PUSH.md`) and the iPhone app (kept for later). V1 stays on `claude/v1-release-usability-testing-87c674`. Points to go back to: tags `checkpoint-v1-2026-12-23` and `checkpoint-v2-2026-12-23`.

## Test it
- iPhone app: `ios-app/IPHONE-TEST.md`.
- Phone preview in the browser, same Wi-Fi: http://192.168.1.26:3220/ . The Mac must be on. Its records are separate from the app's; a backup file moves them.

## Works
Checked by unit tests, by browser walk-throughs at phone size and, where marked, in the iPhone simulator (iOS 27.3).
- Setup from nothing and after an interruption: search, kind, photo of several bottles, barcode photo, typed name. Setup by hand in the simulator.
- Today: tick, undo, corrections, skipped, unsure, past days, midnight.
- Plans: daily, weekdays, fixed time, cycles, courses, pauses, when needed. No confirmed days, no reminder.
- Amounts: a number shows on Today only after 核对用量.
- Journal, explanations with sources, 我的补剂搭配, optional period dates, family picture.
- Backup and restore with pictures. Simulator: onto a clean installation.
- Reminders with the app closed. Simulator: 都吃好啦, 15 分钟后提醒, 查看并记录, stale and repeated presses, three lock-screen choices.

- Installed web app, on this Mac: a push at its time with the app closed, one per group, tap to the group, 吃好啦, offline use, pause, lost permission. Also one push through Google's real push service in Chrome.
- Simulator (iOS 27.3): adding to the Home Screen, own icon, setup there, the permission question.

## Limited
- In a plain browser tab on an iPhone there are no reminders. They need the Home Screen app and a deployed address.
- The label database has US labels only. Some bottles are not read from a photo; the name can be typed.
- 15 kinds have an explanation. 锌, 维生素E, B族, 胶原蛋白, 磷虾油, 护肝片 and plain Omega-3 or DHA have none and are shown as not looked up.
- Interactions between two supplements were not researched. The app says so.
- Ordinary notifications: Silent Mode and Focus can hide them. At most 30 days are planned ahead; opening the app plans further.

## Not verified
- A reminder at its planned time on an iPhone. The owner reported on 2026-12-23 that the 20-second test push from the live address arrived on their iPhone, through Apple. From the live address a planned push reached Chrome on the Mac with the app closed, 6.5 seconds after its time.
- The site opened from mainland China.
- Anything else on a real iPhone: sound, screen, Silent Mode, a press while locked with a passcode, restart, camera, storage, VoiceOver.
- A real midnight from press to history in one run; a change of time zone on this build.

## Before anyone relies on it
- The real-iPhone test passes.
- A pharmacist reviews `docs/PHARMACIST-REVIEW.md`: 277 statements, seven priorities. None has been reviewed by a professional. Automated checks are not a review.
- Signing that does not end after 7 days. The free kind stops opening then.
- For a public release also: real product pictures with usage rights. The testing release shows drawn bottles.
