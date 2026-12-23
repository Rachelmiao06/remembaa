# Can reminders ring reliably? (researched 2026-12-22)

Short answer: a web app alone cannot ring reliably on iPhone or Android, least of all in mainland China.
In-app animation is separate: it only plays once the app is open.

| Route | What is known | Status |
|---|---|---|
| iPhone web push | Needs iOS 16.4+, installed to the Home Screen, permission from a tap, and a server sending every reminder. A web app cannot schedule its own alerts. | Confirmed (WebKit) |
| iPhone web push: sound in silent mode, subscriptions expiring silently | Reported in forums and WebKit bug 273063. | Unverified |
| iPhone web push delivery in mainland China | No authoritative source found. | Unverified, test on the real phone |
| Android Chrome web push | Depends on Google's push service, which is unreachable in mainland China. | Unverified (vendor doc, forums) |
| Phone's Clock alarm | Rings in Silent and Do Not Disturb. Set once, by hand. | Confirmed (Apple) |
| Calendar file (.ics) alarms | Behavior varies. | Unverified |
| Shortcuts time-of-day automation | Can run without asking; needs manual setup. | Confirmed (Apple) |
| WeChat mini program long-term subscription messages | Likely unavailable to individuals. | Unverified |
| Native app with AlarmKit (iOS 26+) | Breaks through Silent and Focus. A 26.2 beta regression was reported. Needs Xcode and a paid developer account. | Confirmed (Apple) |
| TestFlight | Builds expire after 90 days. Availability with a China-region Apple ID unverified. | Mixed |
| Hosting | `.vercel.app` can be blocked or slow in mainland China; a custom domain is less likely blocked, not guaranteed. | Vendor statement |

## Recommended first test on the iPhone 14
1. Two or three repeating Clock alarms labelled with the moment (早饭后, 下午, 晚饭后), set once over a video call. The alarm is the sound.
2. The web app, opened from the Home Screen, is the "what to take" screen.
3. Web push only as an extra nudge, never the only reminder.
If this works for two weeks, a native app with AlarmKit is the reliable long-term route.

## Must be tested on the real phone
iOS version; whether the site loads on her network; whether a web push arrives, with sound, and still arrives after two weeks; whether a TestFlight invite installs.

## Sources
webkit.org/blog/13878 · bugs.webkit.org/show_bug.cgi?id=273063 · support.apple.com/en-us/118444 · support.apple.com/guide/shortcuts/apdfbdbd7123 · developer.apple.com/documentation/alarmkit · developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview · developer.chrome.com/docs/web-platform/notification-triggers · vercel.com/kb/guide/accessing-vercel-hosted-sites-from-mainland-china · developers.weixin.qq.com/miniprogram/dev/framework/open-ability/subscribe-message.html
