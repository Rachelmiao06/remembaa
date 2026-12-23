# Brief: a warm pill reminder for one relative in China

`pill-reminder` is a placeholder folder name. Rachel will pick a cute, intuitive name later.

## What Rachel wants (2026-12-22)
- A very pretty visual app for one relative in China, who uses an iPhone.
- At pill time it shows real photos: which supplement it is and how to take it. Other reminders do not show what to take.
- Cute and warm, so it also reminds them of the family member who made it.
- It must send notifications.

## Suggested by Claude, not yet agreed
1. Alert rings, they tap Open.
2. Full-screen page: photo of the bottle and the pill, large Chinese text (amount, before or after food), optional recorded voice.
3. They tap 吃好啦 and a photo or voice note from family opens.
- Version 1 keeps everything on the phone, no server. Missed-dose alerts and sending new photos from the US are version 2.
- One check-in per scheduled dose, so a reward never encourages an extra pill. Doses come from the label or their doctor, never from AI.

## Checked in Apple's documentation
- iOS does not let an app open its own page at a set time. The person taps an alert first.
- AlarmKit (iOS 26+): rings through silent mode and Focus. Shows a title and buttons, no photo in what we read. A custom button can open the app. https://developer.apple.com/videos/play/wwdc2025/230/
- Local notifications: scheduled on the phone without a server, can repeat, can carry an image. https://developer.apple.com/documentation/usernotifications/unnotificationattachment
- TestFlight: each build lasts 90 days. The Apple Developer Program is $99 a year. The China App Store can require an ICP filing.

## Not checked
- TestFlight in mainland China. The relative's iOS version. Home-screen web app notifications in China.
- This Mac has no Xcode in /Applications (only command line tools), which a native iPhone app needs.

## Closest products (from listings and articles, none tried)
- 守药闹钟: full-screen pill photo and voice, found on Android only. https://sj.qq.com/appdetail/com.example.shouyao
- 蚂蚁阿福, Apple Health Medications, iReminder 时光提醒, Pill Buddy.
- Idea sheet row 30: https://docs.google.com/spreadsheets/d/1vQxu54TP4oooEiq5yhi--q84k_zGOp959BRuHTeiRoY/edit
