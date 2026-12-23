# 10 · Ringing a real iPhone alarm from the web app, without going native

2026-12-23. Proof of concept: `/alarm-poc` (`src/features/alarm-poc/`). Shortcut recipe: `docs/design/alarm-shortcut-recipe.md`.

## Verdict

**Worth one iPhone session before any native work; not yet a product.** A web page can hand the day's schedule to one Apple Shortcut, and that Shortcut can create real alarms: repeating Clock alarms for certain, and very probably Urgent Reminders too. On this Mac (macOS 26.6.2) the Shortcuts action *Add New Reminder* contains an **Urgent / 紧急** parameter. That is new information: no Apple page or article I could read mentions it.

What it will not be: silent or automatic. The phone asks before it opens Shortcuts, before it lets the Shortcut touch Reminders or Clock, and before it deletes anything. The mother needs about 6–8 taps once and 2–3 taps per schedule change (estimates, untested). And **nothing in this report was run on an iPhone**.

Three findings that shape the choice:
1. *Add New Reminder* has no repeat parameter. An urgent reminder made by a Shortcut fires once. Clock's *Add Alarm* has Repeat.
2. A Clock alarm carries only a label. No link, no note. A reminder carries a URL and a note.
3. Urgent Reminders need iCloud Reminders. Supplement names in a reminder title would be health information leaving the device, which `CLAUDE.md` forbids. Clock alarms stay on the phone.

## How to read the labels

- **DOCUMENTED**: an Apple page says so (source number in brackets).
- **EXPERIMENTALLY VERIFIED**: I ran or read it on this Mac. For Shortcuts actions that means: read from macOS 26.6.2's own action definitions (`MobileTimerSupport`/`RemindersAppIntents` metadata, WorkflowKit strings). It proves the action exists in this Shortcuts generation, not that iOS on her phone shows it.
- **ASSUMPTION NEEDING AN iPHONE TEST**: everything else, including things I believe from experience.

## The nine questions

Approach 1 = Reminders with Urgent alarms. Approach 2 = one installable Shortcut (the vehicle for 1 and 3). Approach 3 = Clock alarms made by the Shortcut.

| # | Question | Reminders + Urgent (1) | Clock alarms (3) |
|---|---|---|---|
| 1 | Can a Shortcut create it? | Urgent flag is a parameter of *Add New Reminder* (`WFUrgent`, 紧急), next to Priority and Flag. Not in Reminders' newer App Intents. **EXPERIMENTALLY VERIFIED** (Mac). Whether a Shortcut-made urgent reminder really rings: **ASSUMPTION NEEDING AN iPHONE TEST**. Nearest fallback: ordinary timed alert (does not break Silent), or approach 3. | *Add Alarm*: Time, Name, Repeat (weekdays), Snooze. **EXPERIMENTALLY VERIFIED** (Mac). |
| 2 | Can the page pass schedule data? | `shortcuts://run-shortcut?name=…&input=text&text=…`, or `input=clipboard`. **DOCUMENTED** [3]. Our payload: 662 bytes JSON → 1,558-character URL, pure ASCII after encoding, Chinese and JSON round-trip exactly; worst case (36 long names) 8.3k characters. **EXPERIMENTALLY VERIFIED**. Apple states no length limit and no prompt [3]; the "Open in Shortcuts?" prompt and the limit are **ASSUMPTION NEEDING AN iPHONE TEST**. Share sheet works but adds taps; a fetched JSON URL needs a server the phone can reach, so no. | Same. |
| 3 | Can the Shortcut be handed over by link? | iCloud link `icloud.com/shortcuts/<id>`; receiver taps *Get Shortcut*; or a file with *Anyone* / *People Who Know Me* signing. **DOCUMENTED** [5]. `shortcuts sign --mode anyone\|people-who-know-me` exists on this Mac. **EXPERIMENTALLY VERIFIED**. Apple does not say an Apple account is needed to make the link, nor anything about mainland China [5][6]: both **ASSUMPTION NEEDING AN iPHONE TEST**. Privately shared ones need *Private Sharing* on at the receiver [7]. | Same. |
| 4 | Recurring, labels, sound, snooze; delete, update? | No repeat parameter: one-shot. *Find Reminders*, *Remove Reminders*, *Edit Reminder* exist. **EXPERIMENTALLY VERIFIED**. Snooze or *Complete* on the alarm screen: community report [13]. | Repeat days, label, snooze on/off: yes. Sound: no parameter. *Find Alarms* (by label, time, enabled), *Delete Alarms*, *Toggle Alarm* exist; no edit-in-place. **EXPERIMENTALLY VERIFIED**. |
| 5 | Deep link back to the app? | URL and Notes are parameters. **EXPERIMENTALLY VERIFIED**. Whether the alarm screen or lock screen makes it tappable, and whether it opens the Home Screen web app or Safari: **ASSUMPTION NEEDING AN iPHONE TEST**. | The alarm carries a label only. **EXPERIMENTALLY VERIFIED**. Route back: an automation "when alarm is stopped → Open URLs" (trigger exists in the strings; Apple's trigger page body was not readable [9]). **ASSUMPTION NEEDING AN iPHONE TEST**. |
| 6 | Update without duplicates? | Dedicated list 「记得咩？」; find → remove → add, or find by id → *Edit Reminder*. Building blocks **EXPERIMENTALLY VERIFIED**; that it leaves exactly one set: **ASSUMPTION NEEDING AN iPHONE TEST**. | Label prefix 「记得咩」; find → delete → add. Same labels. The PoC keeps a stable id per moment (`jdm-morning`). |
| 7 | Locked, Silent, Focus, Sleep? | "Alarms activate even when your device is silenced or a Focus is on." **DOCUMENTED** [1]. Only on the device Find My uses as her location [1]. | Sounds in Silent mode, Do Not Disturb or another Focus. **DOCUMENTED** [11]. |
| 8 | Offline? | Once created, a local alarm should ring offline; but the feature requires iCloud Reminders [1]. **ASSUMPTION NEEDING AN iPHONE TEST**. | Clock alarms are local. Creating them needs no network (web app already loaded). **ASSUMPTION NEEDING AN iPHONE TEST**. |
| 9 | Manual setup and confirmations? | iOS 26.2+, iCloud Reminders on, *Alarms* access for Reminders. **DOCUMENTED** [1]. Removal asks to confirm each time (the action's own description). **EXPERIMENTALLY VERIFIED**. Counts in sections A and B. | Privacy prompts offer *Allow Once / Always Allow / Don't Allow*. **DOCUMENTED** [7]. Which ones appear, and how often: **ASSUMPTION NEEDING AN iPHONE TEST**. |

Comparison only:
- **(5) Web Push.** Works for a Home Screen web app from iOS 16.4, after a tap and a permission; respects Focus; needs a server that sends each push through Apple's service. **DOCUMENTED** [14][15]. Sound, Time Sensitive and scheduled local notifications are not mentioned on either page. It breaks "no backend" and cannot promise sound in Silent mode. Out.
- **(6) Calendar file.** The PoC writes a valid file: one daily event per moment, stable UID, a display and an audio alarm, lines folded at 75 bytes. **EXPERIMENTALLY VERIFIED** (file only). On the phone it is a calendar notification, not an alarm; whether a second import replaces or duplicates: **ASSUMPTION NEEDING AN iPHONE TEST**. A webcal subscription needs a hosted file. Fallback of last resort.
- **AlarmKit (iOS 26, native only).** "It overrides both a device's focus and silent mode, if necessary"; weekly repeats; an *Open* button that launches the app; one permission prompt. **DOCUMENTED** [16]. This is the bar the workarounds are measured against.

## Recommended combination

**PWA + one Shortcut that makes repeating Clock alarms; the reminder path as the second thing to test.**

- Clock is the only carrier that repeats by itself, needs no iCloud, and keeps supplement names off any server.
- Use the privacy title 「记得咩？」 as the alarm label by default; with privacy off, 「记得咩？ 早饭后」. Names never go in the label. (Lock screens show alarm labels and reminder titles.)
- The way back to the routine is the weak point. Best case: she stops the alarm and one automation opens the app (1 interaction). Otherwise: stop, unlock, tap the app icon (3).
- Keep Urgent Reminders in the same test session. If a Shortcut-made urgent reminder rings and shows its URL, it is the richer carrier (note, link, *Complete*), but only with neutral titles and a daily refill, because of findings 1 and 3.
- The in-app rules stay where they are (`src/lib/reminders.ts`). A fixed alarm cannot know she already recorded, cannot do 「还没吃饭」, caps or follow-ups. It is a bell, not the reminder logic.

## A · Prototype setup (what we do by hand now, to validate)

| Step | Who | Effort |
|---|---|---|
| Build 「记得咩闹钟」 from the recipe, variant B then A | Daughter, on an iPhone | ~15 actions, 20–30 min |
| Make the list 「记得咩？」; check iCloud Reminders and *Alarms* access (variant A only) | Daughter | 3 settings |
| Make the dev server reachable from the phone (see test script) | Main agent | 1 config line + restart |
| Optional: automation "alarm stopped → open the app" | Daughter, on the mother's phone | ~8 taps, per device, not shareable [8] |

Everything above can be done by the daughter on the mother's phone in one sitting; that is the realistic first rollout.

## B · Eventual experience for the mother

All counts are **ASSUMPTION NEEDING AN iPHONE TEST**; they are my best reading of [3][5][7].

| Approach | First install | Each schedule change | Single install-and-authorize flow? |
|---|---|---|---|
| 1 · Reminders by hand (no Shortcut) | ~8 taps per moment in Reminders | The same again | No. **ASSUMPTION NEEDING AN iPHONE TEST** |
| 2+3 · Shortcut → Clock | Open link (1) · *Get Shortcut* + *Add Shortcut* (2) · back to the app (1) · 「设置闹钟」 (1) · "Open in Shortcuts?" (1) · allow prompts (1–2). **6–8 taps, 2–3 system prompts, 0 trips to Settings** | 「设置闹钟」 (1) · open prompt (0–1) · confirm deletion (1). **2–3 taps** | Nearly: one link, then prompts on first run. Permissions cannot be shipped inside a shared Shortcut. **ASSUMPTION NEEDING AN iPHONE TEST** |
| 2+1 · Shortcut → Urgent Reminders | As above, plus iCloud Reminders on, *Alarms* access, the list. **8–11 taps, 3–5 prompts, up to 2 trips to Settings** | 2–3 taps, and a refill every day or week (no repeat) | No: Settings toggles sit outside the flow. Requirements **DOCUMENTED** [1] |
| 4 · Clock + "alarm stopped" automation | As 2+3, plus an automation only buildable by hand on that phone [8] | 2–3 taps; re-pick alarms unless it listens to *Any* alarm | No for the automation part. **DOCUMENTED** [8] |
| 5 · Web Push | Add to Home Screen + 1 permission | 0 | Yes, but needs a server. **DOCUMENTED** [15] |
| 6 · Calendar file | Download (1) · *Add All* (1–2) | The same; may duplicate | Yes, but it is not an alarm. **ASSUMPTION NEEDING AN iPHONE TEST** |

## iPhone test script

Phone on iOS 26.2+ and on the same Wi-Fi as this Mac. **The dev server does not work from the phone as it is**: I loaded `/alarm-poc` through the Mac's Wi-Fi address and the page's scripts were refused (403), so the page shows sample data and dead buttons. Simplest fix without deploying: the main agent adds the Mac's Wi-Fi address (`ipconfig getifaddr en0`) to `allowedDevOrigins` in `next.config.ts` and restarts `npm run dev -- --port 3210`. With no code change at all: open `/alarm-poc` on the Mac, copy the 「设置闹钟」 link, and send it to the phone by AirDrop or Notes; that tests everything from step 4 on.

1. iPhone Safari: open `http://<Mac address>:3210/alarm-poc`. *Observe:* three moments with times, not blank; the status band is shown.
2. Build variant B from the recipe. *Observe:* are *Find Alarms*, *Delete Alarms*, *Add Alarm* with Repeat all there? Note the Chinese names.
3. Tap 「设置闹钟」. *Observe:* does Safari ask before opening Shortcuts? Wording, number of taps.
4. Let it run. *Observe:* every prompt, in order (allow access, delete confirmation); can each be set to *Always Allow*?
5. Open Clock. *Observe:* one alarm per moment, right times, repeat every day, label 「记得咩？…」. Chinese intact?
6. Tap 「设置闹钟」 again unchanged. *Observe:* still one set (no duplicates); fewer prompts than the first time?
7. Change a meal time in the app, tap again. *Observe:* the alarm moved; none left behind.
8. Set one alarm 2 minutes ahead. Turn on Silent mode and Sleep Focus, lock the phone, face down. *Observe:* does it ring? Volume? What the lock screen shows.
9. Stop it. *Observe:* where you land; count the interactions to reach Today and the sheep.
10. Add the "alarm is stopped → Open URLs" automation, repeat 8–9. *Observe:* does it run without asking, from the lock screen? Does it open Safari or the Home Screen app, and **is her data there**? (A Home Screen web app may keep separate storage from Safari.)
11. Build variant A. *Observe:* is **Urgent / 紧急** in *Add New Reminder* on the phone?
12. Run it, with one reminder 2 minutes ahead, phone locked and silent. *Observe:* a full alarm or a plain notification? Snooze or Complete? Is the URL tappable, and where does it open?
13. Airplane mode, repeat step 8 for both variants. *Observe:* still rings?
14. 「复制日程」 then 「让快捷指令读剪贴板」. *Observe:* on a plain `http://` address the automatic copy is expected to fail and the text is selected instead; does the Shortcut read it?
15. Rename the Shortcut and tap 「设置闹钟」; then *Copy iCloud Link* and open it on a second phone on a mainland network. *Observe:* the error shown; whether the link opens, and what *Get Shortcut* shows.

## What would still force a native app

- An alarm whose own button opens the routine (AlarmKit's *Open*), in one interaction, without an automation built by hand.
- Schedule changes that reach the alarms with no tap and no prompt.
- The gentle rules: nothing when already recorded, 「过会儿」, 「还没吃饭」, caps, one follow-up, quiet hours.
- One permission prompt instead of a chain; no dependence on a Shortcut's name.
- Android, and real delivery to family.

## Risks

- **Rule conflict.** Reminder titles sync to iCloud and to her other devices. Names there break "no health information goes to any external service". Use neutral titles, or stay with Clock.
- **Storage split.** A link opened from a reminder or an automation may land in Safari while her records live in the Home Screen app. Untested; could decide Safari-tab vs Home Screen.
- **Fragile by name.** Renamed or deleted Shortcut, revoked permission, removed list: the button fails without the page knowing. The page cannot read any result unless she returns through the x-callback link.
- **iOS below 26.2:** no Urgent toggle; Clock variant still works. Community reports say the toggle is missing for non-iCloud lists [12].
- **A bell with no judgement.** It rings even when everything is recorded, and an alarm is louder than this product's voice. Three a day may be too many.
- **Alarm clutter and deletion prompts** in her own Clock list; a wrong *Find* filter could delete her alarms. The recipe filters on the label prefix only.
- **Reliability of automations** on iOS 26 is questioned in forum posts I could not open [10]. Treat as unknown.
- **Moving target.** iOS 27 exists; Apple documents none of the Urgent parameter. It can change without notice.

## Sources (all accessed 2026-12-23)

Read through a fetch tool that loads the whole page and answers questions about it; I did not see raw HTML. "FULL TEXT READ" means the tool had the full page and the relevant sections came back; I asked each time what the page does *not* say.

| # | Source | Status |
|---|---|---|
| 1 | Apple, Use Reminders on your iPhone · support.apple.com/zh-cn/102484 and /en-us/102484 | FULL TEXT READ |
| 2 | This Mac, macOS 26.6.2: Shortcuts action definitions and zh_CN tables for Reminders, Clock, WorkflowKit; `shortcuts` CLI help and `shortcuts list` (read-only) | FULL TEXT READ (local) |
| 3 | Apple, Run a shortcut using a URL scheme · support.apple.com/guide/shortcuts/apd624386f42/ios | FULL TEXT READ |
| 4 | Apple, Use x-callback-url · …/apdcd7f20a6f/ios; Open and create a shortcut · …/apda283236d7/ios; Intro to URL schemes · …/apd621a1ad7a/ios | FULL TEXT READ |
| 5 | Apple, Share shortcuts · …/apdf01f8c054/ios | FULL TEXT READ |
| 6 | Apple (China), 快捷指令共享与隐私 · apple.com.cn/legal/privacy/data/zh-cn/shortcuts-sharing/ | FULL TEXT READ |
| 7 | Apple, Adjust privacy settings · …/apd961a4fc65/ios; Advanced settings · …/apdfeb05586f/ios; Input types · …/apd7644168e1/ios | FULL TEXT READ (deletion settings not on these pages) |
| 8 | Apple, Intro to personal automation · …/apd690170742/ios; Add automations · …/apdfbdbd7123/ios | PARTIAL (no "Run Immediately" wording returned) |
| 9 | Apple, Event triggers · …/apd932ff833f/ios; Enable or disable an automation · …/apd602971e63/ios; Import questions | INACCESSIBLE (only the table of contents came back) |
| 10 | Apple Developer Forums thread 829593 (HTTP 429); Apple Community thread 256211741 (redirect) | INACCESSIBLE; not relied on |
| 11 | Apple, iPhone User Guide, Set an alarm · support.apple.com/guide/iphone/iph2909d3a74/ios | FULL TEXT READ |
| 12 | Search-result summaries of Apple Community threads on the missing Urgent toggle | Community report, snippet only: a lead, not evidence |
| 13 | MacRumors, Set Alarm-Style iPhone Reminders in iOS 26.2; 9to5Mac, iOS 26.4 urgent reminders | Community report, FULL TEXT READ. Neither mentions Shortcuts |
| 14 | WebKit, Web Push for Web Apps on iOS and iPadOS · webkit.org/blog/13878/ | FULL TEXT READ |
| 15 | Apple Developer, Sending web push notifications in web apps and browsers | FULL TEXT READ |
| 16 | Apple Developer, AlarmKit; Scheduling an alarm with AlarmKit | FULL TEXT READ |
| 17 | RFC 5545 (iCalendar) · rfc-editor.org/rfc/rfc5545 | PARTIAL (first 100k characters; alarm sections from memory) |

Not found on any Apple page read: the Urgent parameter in Shortcuts, a URL length limit, the "open in Shortcuts" prompt, iCloud-link availability in mainland China, `x-apple-reminderkit://` as a supported scheme, Time Sensitive for web push, how a reminder link behaves on the lock screen.
