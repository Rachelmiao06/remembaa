# Notification logic: what reminder should exist

`src/lib/reminders.ts` decides WHAT to say and WHEN, as pure functions (time is passed in; no timers, no storage).
HOW it reaches the phone (Clock alarm, web push, native) is delivery: see `docs/REMINDERS.md`. Nothing here rings.
The product name in notifications is 「记得咩？」. The texts made here never show an amount or a dose. In the iPhone app
the person chooses whether checked amounts are shown (`src/native/plan.ts`, see "In the iPhone app" below).

## Situation → what the person gets
| Situation | Result |
|---|---|
| A moment's time arrives (早饭后 08:30, 2 items) | One `due` reminder for the moment, listing its items. Never one per supplement. |
| Some items already recorded | Only what is left, worded as a continuation ("这会儿还剩 1 样"). |
| Everything recorded (taken, skipped or unsure) | Nothing. |
| "过会儿" 10 or 30 min | One `snoozed` reminder at that time. |
| "还没吃饭" | With-food items wait 30 min, then one gentle re-ask. Empty-stomach and any-time items are not held. |
| Moment unrecorded 60 min after its time | One `followup`, at least 60 min after the last nudge. Then nothing. |
| First seen late (app opened hours after) | The same neutral follow-up: "not recorded yet; taken, not taken or unsure, tap once". Never "take it now". |
| Item marked unsure | Counts as recorded. No further reminder, no suggestion to take it again. |
| Before the day's first moment, or at/after the quiet hour (default 21:30, configurable) | Nothing. A snooze that lands in quiet time is dropped. |
| The next day | Nothing about yesterday. Unrecorded stays unrecorded. |
| Paused or archived supplement | Never appears, in reminders or in the family summary. |
| Reminders switched off | Nothing at all. |
| A family message is waiting | A separate `family-message` notice, once per message. No items, no counts, no status. |

## States
taken · skipped (the person said they did not take it: the only confirmed non-intake) · unsure · unrecorded (no information).
No text calls an unrecorded item missed. A test scans every producible string for 补吃, 补上, 漏了, 忘了吃, 错过, 没按时, 赶紧, 必须 and more.

## Caps (per moment, per day)
- 3 notifications in total, of any kind (`MAX_NUDGES_PER_MOMENT`).
- "过会儿" twice; a third press silences the moment (`MAX_LATER_SNOOZES`).
- "还没吃饭" twice; a third press silences the with-food items (`MAX_MEAL_SNOOZES`).
- 1 follow-up. After a cap, items simply stay unrecorded.

## Privacy mode
On: title is 「记得咩？」 and body is "该看看今天的安排啦" (family notice: "有一条新留言，有空看看"). No supplement names, no call name, no health words.
Off: moment label, count and names. `Reminder.items` always holds ids, never names.
Snooze button labels (`actionMeal` etc.) are for in-app use; a delivery layer in privacy mode should not put them on the lock screen.

## Family
- Greeting: with a family setup and greeting on, the title becomes "妈咪，早饭吃好了吗？" (meal moments) or a plain hello. Off in privacy mode.
- Summary (`summaryForFamily`): only when sharing and the daily summary are both on, only the supplements the person chose (`sharedIds`),
  counts by default and names only with `shareNames`. Same four states, with the line "没有记录只是还没记，不代表没吃。"

## Using it
The store keeps a `ReminderLedger` per day and builds `ReminderState` (plan moments, names and food rules, lifecycle, the day's marks, settings, family).
Call `nextReminders(state, now)`; show those in `dueNow(...)`; after showing one call `markDelivered`; on a snooze tap call `applySnooze`.

## Schedules, plan notices and the phone
- A moment only reminds of what is planned that day (`scheduleState` in `src/lib/day.ts` returns "due"). A pause, another weekday, an ended plan, "when needed" and an unconfirmed schedule, including one that was never set, give no intake reminder.
- `src/lib/plan-notices.ts` holds the notices (`pauseStarts` the day before, `review`, `planEnds` on the last day), each with a stable id so it shows once, and the question before resuming a pause made by hand. None of them says to take or stop anything. Menstruation is not read there.
- `phonePlan(state, now)` lists every dated notification of the coming days for a phone app. After any change the old list is cancelled whole and this one is scheduled. Examples: `docs/phone-plan-examples.json`, checked by a test.
- The calendar file repeats daily, so what is not planned every day is left out of it and named on the page.

## 睡前
- Rings 30 minutes before the usual bedtime (22:00 when none is given), never before dinner is over. A bedtime up to 04:00 is the night of the evening before.
- Times after midnight count on inside the app ("24:15" is 00:15) and belong to the evening's day: its records, pauses, weekdays and cycles. Screens show the time on the wall (`src/lib/night.ts`).
- The quiet hour does not silence it, because the hour was chosen for it; the settings say so. It has an end of its own, 60 minutes after its time (`PhoneGroup.until`).
- One reminder, no follow-up: an hour later the person is asleep. A snooze may cross midnight, not the end.
- Until 04:00 Today stays on the evening before when something was planned for 睡前 there.
- The same rule stands in `reminders.ts` (page), `plan.ts` and `rings.ts` (web notifications) and `Rules.swift` (iPhone app). Tests: `night.test.ts`, `ios-app/checks`.

## In the installed web app
See `docs/WEB-PUSH.md`. `src/push/rings.ts` turns the same plan into times and words. There are no buttons on the notification: it opens its group, where 吃好啦 records.

## In the iPhone app
`src/native/plan.ts` turns the same schedules into a 30-day plan; `ios-app/ios/App/App/Phone/Rules.swift` decides what rings and what a press does.
- Per moment: the reminder, a snooze of 15 minutes (at most twice, never into the quiet hour) and one follow-up 60 minutes later. Follow-ups are planned 3 days ahead.
- At most 56 wait at once (iOS keeps about 64). The last one says that the app has not been opened for a while and that opening it brings the reminders back.
- Buttons: ✓ 都吃了, 15 分钟后提醒, 查看并记录. If any supplement left is not identified, ✓ 都吃了 is left out.
- Only ✓ 都吃了 records. Tapping the notification opens Today and records nothing. All or nothing: if the plan changed since the reminder was made, nothing is recorded and it says so.
- A reminder can be answered on its own day and until 04:00 the next morning.
- Lock screen: names with checked amounts, names only, or no supplement content. The person chooses before reminders are first turned on (`profile.reminderLock`), with nothing chosen in advance; without a choice nothing is sent. An unchecked amount never appears.
- The web store is the only record. Presses wait in an outbox until the store has saved them, and each has an id, so each counts once.
