# iPhone reminder test: the Calendar way

About 15 minutes, on your own iPhone. Nobody has run this on an iPhone yet: button names marked (?) are our best guess. Write down what you really see.

**The idea.** The page gives the iPhone's Calendar one event per time of day. Calendar reminds her; the event has a link back to Today. It is a notification, not an alarm clock.

## Before you start
- iPhone on the home Wi-Fi, this Mac awake with the preview running. Use **Safari**, not WeChat.
- Settings › Apps › Calendar › Notifications: just look whether they are allowed. If not, turning them on is your choice; without them nothing can appear.

## The test
1. In Safari open `http://192.168.1.26:3210/alarm-poc` (if that fails: `http://keyans-MacBook-Pro.local:3210/alarm-poc`).
2. Tap 「两三分钟后提醒我」. Safari may ask to allow a calendar invitation (?): allow it. Then tap Add / Add All 「添加 / 全部添加」(?). If it asks which calendar, pick any and note it. If nothing happens: 「别的选项」 › 「存成文件」, then open the saved file.
3. Lock the phone at once. Within 3 minutes you should see 「记得咩？· 试一下 hh:mm」. (Slow adding it? Tap again for a new one.)
4. Tap the notification. Expected (?): Calendar opens the event. Tap the link in it: Today should open.
5. Do steps 2–3 again with the phone on silent, then once more with a Focus on. Turn both back afterwards.
6. Tap 「加到日历」. Calendar should show three daily events: 08:30, 15:30, 19:00 (or your own times).
7. Change breakfast time in the app, return to this page and tap 「加到日历」 again. Look at tomorrow in Calendar: did the morning event move, or are there two?
8. Remove everything, below.

| Check | Works | Does not | What I saw |
|---|---|---|---|
| Adding (count the taps) | | | |
| Appears on the locked phone, on time | | | |
| Makes a sound, silent mode off | | | |
| Silent mode on: sound? vibration? | | | |
| Focus on: does it appear? | | | |
| Tap leads back to Today (count the taps) | | | |
| Today still has my own records | | | |
| Changed time: one event, not two | | | |
| Removing: nothing left | | | |

## Removing everything
Calendar › tomorrow › tap a 「记得咩？」 event › Delete Event 「删除日程」 › if asked, choose all future events (?). Do this once for each time of day (3), and once for each try-out, on today's date. Then search Calendar for 「记得咩」: past days of a daily event may remain; open the earliest one and delete from there. If the phone put them in a calendar of their own, deleting that calendar removes all of them at once. Nothing else was installed.

## What we know
| Documented by Apple or the standard | Verified on this Mac | Hypothetical until your test |
|---|---|---|
| Calendar can alert at the time of an event; an event is removed with Delete Event [1] | The file passes our strict check of the calendar format (RFC 5545) | Safari offers to add the events, and how many taps it takes |
| In silent mode the iPhone plays no alerts but may vibrate; Clock alarms still sound [2] | It holds one daily event per time, one alert each, no names | Sound and look on the lock screen; whether Focus hides it |
| An .ics file can be imported from Mail [3]. We found no Apple page about Safari | The Wi-Fi address serves it as a calendar page; both buttons work in Chrome | The notification opens the event and its link can be tapped |
| A time without a zone means the same clock time anywhere [4] | The same time of day keeps the same ID when its time changes | The iPhone keeps 08:30 when she travels |
| We found no Apple page on adding the same event twice | On this address the browser switches web notifications off (not https) | A second add moves the event instead of doubling it. Until then: delete, then add |

[1] support.apple.com/guide/iphone/iph3d110f84 · [2] …/iph81c7fd7d1 · [3] …/ipha0d932e96 · [4] RFC 5545, 3.3.5. Read 2026-12-23.

## How to read the result
- **Good enough for mom:** adding takes 4 taps or fewer, it appears while locked, and the link opens Today. The link only opens on this Wi-Fi with the Mac on, so real use needs a permanent address first: your decision, later.
- **She keeps her phone on silent:** expect no sound. Then try the Shortcut with Clock alarms (`alarm-shortcut-recipe.md`): louder, but more setup.
- **Opened from the Home Screen icon instead of Safari:** records may be separate there. Test in Safari only.
- **Privacy:** Calendar may sync to iCloud. By default it gets only the title, times and the link. Names go in only if you tick the box.
