# 记得咩？ on iPhone: feasibility and prototype

2026-12-23. Isolated experiment. The rest of the project was not changed, and nothing was signed or deployed. You installed Xcode yourself.

## Answer

**Probably yes.** Keep the web app, wrap it as an iPhone app with Capacitor, and add one small native Swift part that owns the reminders. No server is needed. The whole path works in Apple's iPhone **simulator**: the reminder arrives with the app closed and the phone locked, 都吃好啦 records without opening the app, and the record is there on reopening. It has **not** been tried on a real iPhone.

## In plain words

The app you have is a web page. A web page cannot make a locked iPhone ring at 8:30 without a server. An iPhone app can, even with no internet. So we put your existing pages inside an iPhone app and write one new small piece, the bell. When your mom presses 都吃好啦, the bell writes it down by itself, and the pages show it next time they open.

## The four options

| Option | Locked-phone reminder with 都吃好啦 | What is rebuilt | Verdict |
|---|---|---|---|
| A. Current web app + Web Push | Needs a server to send every reminder. No offline schedule. | Server, subscriptions | No |
| B. Capacitor, official plugin only | Buttons exist, but the tap is handed to the web page and held in memory until that page is running | Little | Not enough alone |
| **B + small Swift part** | Swift saves the tap before telling iOS it is finished | About 500 lines of Swift, plus a bridge | **Recommended** |
| C. Separate Swift companion app | Works, but there are two apps, and Safari's records are out of its reach | Second app and syncing | No |
| D. Full SwiftUI | Works | Every screen | Not justified now |

Why not the official plugin alone: in version 9.0.1 and Capacitor 9.2.1, a button tap goes to JavaScript, and iOS is told "done" straight away. If the page is not running yet, nothing has been saved. (Read in `LocalNotificationsHandler.swift` and `NotificationRouter.swift`; not run.)

## What Apple allows

| Topic | Finding |
|---|---|
| Buttons on local notifications | iOS starts the app in the background for a tap. No server. [1][2] |
| Seeing the buttons | The buttons are **not visible at first**. In the simulator (iOS 27.3), swiping the notification left and pressing **View** showed them. Press and hold, the usual way, did not open them with my simulated finger. Try both on her phone; this is the biggest usability risk. |
| Locked phone | Apple warns that strongly protected files cannot be opened then [1]. The prototype uses a lighter protection level. |
| Offline | Local notifications need no network. About 64 can wait at once. The prototype plans 56, which is 14 days for its two groups and about 9 for three. The plan extends whenever she opens the app or presses a recording or snooze button. If she does neither for that long, reminders stop. |
| Silent Mode and Focus | An ordinary notification makes no sound in Silent Mode and can be held back by a Focus. Time Sensitive passes a Focus [3] but needs paid membership [4]. |
| AlarmKit | iOS 26 or later. Rings through Silent Mode and Focus [5]. Its stop button should never mean "taken". Keep it as an optional louder bell. |
| Sound and pictures | Custom sound under 30 seconds [6]. A sheep picture (JPEG, GIF, PNG) can be attached [7]. |
| Privacy | The app can hide names and amounts itself, and supplies neutral text for when the phone hides previews. |

## Your existing work

**Kept:** all screens, planning and explanation logic, search data, the look.
**New:** the Swift reminder part, a bridge (web sends the day's plan; Swift returns records), an export/import for old records.
**Changed in the web app:** I exported a scratch copy as plain files and it ran, including saving a tick. To get there I had to:
- turn off `cacheComponents` and `partialPrefetching`;
- remove the calendar-file route and the page that uses it;
- replace the generated manifest with a file;
- simplify the per-step title on `/onboarding`;
- remove four redirect-only pages.

**Records:** the web app's own parser and history code read a record made by the Swift code, with no conversion. An iPhone app has its own storage, so records in Safari do not move by themselves: they need an export and an import.

**Branches:** there is no single latest one. `claude/v1-release-usability-testing-87c674` has all of `iteration-1` plus the newest working features, so I used it. `claude/pill-reminder-ux-overhaul-56aa7d` (secondary screens) and `redesign-declutter` (Today and Journal) hold newer design work that is not merged. `main` is far behind.

## What I built and what is proven

`Jidemie/Core` holds the rules and saving. `Jidemie/App` holds notifications and a plain test screen. Synthetic data only.

All results below are from the **simulator** (iPhone 17e, iOS 27.3), not an iPhone. "Closed" means the app's process was not running.

| You asked for | Result in the simulator |
|---|---|
| 1. Schedule in two minutes | Works. A 20-second button was added for quicker tests. |
| 2. Arrives while closed | Works. iOS logged the locked-phone delivery on time. The simulator's screen stayed dark until woken; check on an iPhone that it lights up. |
| 3. Shows a sample routine | Works, with all three privacy settings. |
| 4. Completed from the notification | Works. iOS started the closed app in the background; the phone stayed on the lock screen. |
| 5. Saved locally | Works. All 3 items were on disk about 2 seconds later and survived closing the app again. |
| 6. Reopen and see history | Works. |
| 7. Snooze and no duplicates | Snooze is saved and scheduled 15 minutes ahead; recording cancels it and that group's other reminders for the day. I did not wait to see the snoozed reminder ring. |

Your decisions, tried on the lock screen:

| Case | Result |
|---|---|
| One amount unchecked | Buttons are 查看并记录 and 15 分钟后提醒. No 都吃好啦. |
| Opening the notification itself | Opens the right group. Records nothing. |
| 查看并记录 | Opens the right group. Records nothing. |
| Amount became unchecked after the reminder arrived, then 都吃好啦 | Records nothing and says "安排有变化，还没有记录". |
| Item ticked in the app while its reminder is showing | That reminder disappears; the other group's stays. |
| Names hidden while a reminder is showing | That reminder disappears (after the fix below). |

Midnight, a repeated press and partly finished groups are covered by the rule checks only: 39 of 39 pass.

**Found and fixed while testing:** an error message before permission was given, and old reminders that kept showing names after names were hidden.

Screenshots are in `evidence/`.
Run the checks: `./checks/run.sh`

## Cost

| | Money | Limits |
|---|---|---|
| Prototype | $0 | Xcode is free. The simulator needs no membership. |
| Your own iPhone, free account | $0 | Expires every 7 days, then reinstall from the Mac. Up to 3 devices and 3 apps [8]. No push, no Time Sensitive [4]. |
| Mom's iPhone, lasting | **$99 a year** [9] | One membership covers all your personal apps. |
| Server | $0 | None needed. |

- **Ordinary local notifications on a free account:** Apple lists no special capability for them [4].
- **AlarmKit on a free account:** not in Apple's capability list [4], and one developer reports it on a real iPhone with a free account [10]. Likely, not confirmed.
- **Free is not practical for your mom:** someone with your Mac would have to reinstall it every 7 days.

### Getting it to China
1. **TestFlight (start here).** Up to 90 days per build [11], so a new build about every 80 days. The first external build is reviewed. TestFlight is listed in the China App Store (checked today); her Apple account and network are untested.
2. **Direct install on her registered iPhone (Ad Hoc).** Up to 100 iPhones a year [12]. Needs her device number, and renewal about once a year.
3. **Unlisted App Store link.** No 90-day limit; needs full App Review [13]. In the China mainland store some apps need an ICP filing number [14]. Whether this one does is unclear.

## Effort

- **Recommended route:** about one to two hours of Claude's working time for the wrapper, bridge, import and fixes, now that Xcode is in place. This is a rough estimate. Your part is the phone tests, then about two weeks of real use.
- **Full SwiftUI:** several times that, and you would review every screen again.
- **Upkeep:** a new TestFlight build about every 80 days, and one check after each yearly iOS release.

## Decisions made (2026-12-23) and how the prototype follows them

1. **都吃好啦 is offered only when everything still unrecorded in the group has a confirmed product and a checked amount.** It records all of it or nothing.
2. **Lock screen setting:** nothing, names only (the default), or names with checked amounts.
3. **Anything unverified:** the buttons are 查看并记录 and 15 分钟后提醒.
4. **Tapping the notification body** only opens the group.
5. **Everything is checked again at the moment of the press.** If a product, amount or group changed, moved or went away, nothing is recorded and a short notice asks her to look. A notification can be answered on its own day and until 04:00 the next morning.
6. **An unknown or unconfirmed schedule never becomes a daily reminder.** The prototype has only fixed daily sample groups, so this is a rule for the next version.

Before this goes into the product, `DECISIONS.md` (2026-12-22, one checkbox per supplement, no group tap) and `docs/NOTIFICATIONS.md` (no amounts in reminders) need the matching update. Not edited here, to leave the other sessions alone.

Every sample item in the web app starts with an unchecked amount, so she will see 查看并记录 until amounts are checked.

## Next step

One session with an iPhone, following `IPHONE-TEST.md`. A free Apple account is enough and the app lasts 7 days. It needs you to sign in to Xcode yourself. Check the iOS version in 设置 → 通用 → 关于本机.

The simulator cannot settle these, so test them on the phone:
- a phone **locked with a passcode**, then 都吃好啦 (the simulator has no passcode, so saving to a locked phone is unproven);
- how easily the buttons are found;
- sound, the screen lighting up, Silent Mode and a Focus;
- airplane mode, and after a restart;
- the snoozed reminder ringing after 15 minutes.

## Sources (read 2026-12-23)

1. https://developer.apple.com/documentation/usernotifications/declaring-your-actionable-notification-types
2. https://developer.apple.com/documentation/usernotifications/handling-notifications-and-notification-related-actions
3. https://developer.apple.com/documentation/usernotifications/unnotificationinterruptionlevel/timesensitive
4. https://developer.apple.com/help/account/reference/supported-capabilities-ios
5. https://developer.apple.com/documentation/alarmkit/scheduling-an-alarm-with-alarmkit
6. https://developer.apple.com/documentation/usernotifications/unnotificationsound
7. https://developer.apple.com/documentation/usernotifications/unnotificationattachment
8. https://developer.apple.com/support/compare-memberships/
9. https://developer.apple.com/programs/whats-included/
10. https://developer.apple.com/forums/thread/848412 (a developer's post, not Apple)
11. https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/
12. https://developer.apple.com/help/account/devices/devices-overview
13. https://developer.apple.com/support/unlisted-app-distribution/
14. https://developer.apple.com/help/app-store-connect/reference/app-information/app-information

From general knowledge, not from a page read today: press and hold, ordinary notifications in Silent Mode, the yearly Ad Hoc renewal, one membership covering several apps. The 64 limit is documented for Apple's older notification API and reported by developers for the current one.
