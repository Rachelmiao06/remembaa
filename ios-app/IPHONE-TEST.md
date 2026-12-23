# Test on a real iPhone, about 40 minutes

Use made-up supplements and times. The phone needs a passcode, with Silent Mode and Focus off. Start before 20:30, because nothing rings after 21:30.

"Locked" means really locked: turn the screen face down, or look away, so Face ID does not unlock it.

## Put it on the phone
1. Xcode → Settings… → Accounts → add your Apple Account. A name with "(Personal Team)" appears. Free is enough.
2. Connect the iPhone with a cable. Unlock it and tap Trust.
3. On the iPhone: Settings → Privacy & Security → Developer Mode → on, then restart. The line appears only after Xcode has seen the phone.
4. In Xcode open `ios-app/ios/App/App.xcodeproj`. Click App at the top of the left list, then target App → Signing & Capabilities → Team: your Personal Team.
5. Choose the iPhone at the top of the window and press Run (▶).
6. If the phone says the developer is not trusted: Settings → General → VPN & Device Management → your account → Trust. Then Run again.

## Get ready
Finish the setup with 鱼油 only, and choose 每天 when it asks for the days. Then it asks what the locked phone may show: choose one, press 打开提醒 and allow notifications. Check its amount with 核对用量. The reminder comes half an hour after breakfast, so to get one in three minutes, open 我的手记 → 个人资料与作息 and set 早饭 to 27 minutes ago. The page shows the time it will come.

## Test
| # | Do | Should happen | Result |
|---|---|---|---|
| 1 | Swipe the app away in the app switcher. Lock the phone and wait. | At that time: **sound**, and the **screen lights up** | |
| 2 | Without unlocking, find the buttons. No hints: note what you try first and how long it takes. | ✓ 都吃好啦, 15 分钟后提醒, 查看并记录 | |
| 3 | Press 15 分钟后提醒. Leave the phone locked. | It goes away and **comes back after 15 minutes** | |
| 4 | Still locked, press ✓ 都吃好啦. | No passcode is asked for, and the reminder disappears | |
| 5 | Unlock and open the app. | 鱼油 is ticked **once**, at the time of the press | |
| 6 | Restart the phone, unlock it, open the app. | The same one tick | |
| 7 | Set 早饭 to 27 minutes ago again and untick 鱼油. **Restart the phone and do not open the app.** Unlock it once. | The reminder still comes | |
| 8 | Take a photo of a bottle with 拍下瓶身 and let it be read. Close and reopen the app. | It opens the camera, reads without the internet, and the picture is still there | |
| 9 | Turn on Airplane Mode and use 今天 and 我的手记. | Everything works | |

If step 4 says "刚才那一下没记上", saving on a locked phone failed. Write that down: it is the most important result.

A free account's copy stops opening after 7 days. Press Run again to renew it; do not delete the app first, because that deletes its records.
