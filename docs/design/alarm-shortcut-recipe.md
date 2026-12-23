# Recipe: the companion Shortcut 「记得咩闹钟」, built by hand

Written 2026-12-23. For technical validation only: nothing here was run on an iPhone. Research and labels: `docs/research/10-ios-alarm-workarounds.md`. Page that feeds it: `/alarm-poc`.

**Where the action names come from.** English names and parameters were read on this Mac (macOS 26.6.2) from the system's own Shortcuts action definitions, not from memory. Simplified Chinese names marked ✓ were read from the same system's zh_CN tables; names marked ? are my guess and may read differently on the phone. iOS may show a slightly different set than macOS: search the action list by the English or Chinese name.

**The name matters.** The Shortcut must be called exactly `记得咩闹钟`. The web page finds it by name; renamed, the button does nothing useful.

## What the Shortcut receives

One text, JSON, either as Shortcut Input (from the link) or on the clipboard:

```json
{"v":1,"app":"记得咩？","list":"记得咩？","privacy":false,
 "moments":[{"id":"jdm-morning","t":"07:30","title":"记得咩？ 早饭后","note":"复合维生素、鱼油","names":["复合维生素","鱼油"],"url":"http://…/?moment=morning"}]}
```

`id` is stable per moment. `title` is what a lock screen may show; in privacy mode it is only 「记得咩？」 and `note` is 「该看看今天的安排啦」. No amounts, ever.

## Shared opening (both variants)

Shortcut details (ⓘ): leave **Show in Share Sheet** off, set the accepted input to **Text** only, and under "If there's no input" choose **Get Clipboard** (获取剪贴板 ✓). That one setting makes both the link and the 「复制日程」 fallback work.

| # | Action (English) | 中文 | Set it to |
|---|---|---|---|
| 1 | Get Dictionary from Input | 从输入中获取字典 ✓ | Input: Shortcut Input (快捷指令输入 ✓) |
| 2 | Set Variable | 设定变量 ✓ | Name `Plan` |
| 3 | Get Dictionary Value | 获取字典值 ? | Get **Value** for key `v` in `Plan` |
| 4 | If | 如果 ✓ | `Dictionary Value` **is not** `1` → inside: Show Alert (显示提醒 ?) 「日程格式对不上，请先更新快捷指令。」, then Stop This Shortcut (停止执行此快捷指令 ✓). End If. |
| 5 | Get Dictionary Value | 获取字典值 ? | Get **Value** for key `moments` in `Plan` → this is the list to loop over |

## Variant A: Reminders, with the Urgent alarm

Needs iOS 26.2+, Reminders turned on in iCloud, and Settings › Apps › Reminders › Allow Reminders to Access › **Alarms** on (Apple, support.apple.com/102484). The alarm rings only on the device Find My uses as "my location".

Before the first run, create the list by hand once: Reminders › Add List › name `记得咩？`, in the **iCloud** account. (A Create List 创建列表 action exists, but a list that already exists would be created twice.)

| # | Action | 中文 | Set it to |
|---|---|---|---|
| A1 | Find Reminders | 查找提醒事项 ✓ | where **List** is `记得咩？` AND **Is Completed** is false |
| A2 | Remove Reminders | 移除提醒事项 ✓ | Reminders: the result of A1. iOS asks to confirm the deletion each run; the action's own description says so. |
| A3 | Repeat with Each | 重复每一项 ✓ | Input: the `moments` list from step 5 |
| A4 | ‣ Get Dictionary Value ×4 | 获取字典值 ? | From **Repeat Item** (重复项目 ✓): `t`, `title`, `note`, `url`. Rename each result so it is easy to pick. |
| A5 | ‣ Add New Reminder | 添加新提醒事项 ? | **Reminder** (title): `title` · **List**: `记得咩？` · **Alert** (提醒 ✓): Alert, **Trigger** (触发条件 ✓) At Time (时间是 ✓), **Time**: the `t` variable (text like `07:30` is accepted: the field takes a date or time written as text) · expand ▸ **Urgent** (紧急 ✓): on · **URL**: `url` · **Notes**: `note` |
| A6 | End Repeat | | |
| A7 | Show Notification | 显示通知 ✓ | 「闹钟设好了，一共 `Count` 个时段。」 (or Stop and Output 停止并输出 ✓ with the same text, so an x-callback link gets a `result`) |

Three things to know about A5:
- **Urgent exists in the action** on macOS 26.6.2 (parameter `WFUrgent`, label Urgent / 紧急, sitting between Priority and Flag). Whether the iPhone's version shows it is the first thing to look at. If it is missing, the nearest thing is an ordinary timed alert, which does not ring through Silent Mode: stop and use Variant B.
- **There is no repeat parameter.** A reminder made this way fires once. With `t` given as a bare time it lands on the next occurrence of that time. So Variant A is a *daily refill*: either the web app's button is pressed each day, or the loop is extended to create the next 7 days (wrap A4–A5 in a Repeat 7 and add `Adjust Date` + day index to the time).
- **No-delete alternative to A1–A2** (avoids the confirmation): inside the loop, Find Reminders where List is `记得咩？` AND Notes/URL contains the moment `id`; If it has any value → Edit Reminder (编辑提醒事项 ✓) to set the new time; Otherwise → Add New Reminder. Put the `id` at the end of `note` for this.

## Variant B: Clock alarms

Works on any iOS with the Clock actions; no iCloud needed. A Clock alarm repeats by itself and rings through Silent Mode and Focus (Apple, iPhone User Guide "Set an alarm").

| # | Action | 中文 | Set it to |
|---|---|---|---|
| B1 | Find Alarms | 查找闹钟 ? ("在"时钟"App中搜索符合给定条件的闹钟" ✓ is its description) | where **Label** (标签 ✓) **begins with** `记得咩` |
| B2 | If | 如果 ✓ | B1's result **has any value** → Delete Alarms (删除闹钟 ✓) with **Alarms**: B1's result. End If. Expect a confirmation. |
| B3 | Repeat with Each | 重复每一项 ✓ | Input: the `moments` list |
| B4 | ‣ Get Dictionary Value ×2 | 获取字典值 ? | From Repeat Item: `t`, `title` |
| B5 | ‣ Add Alarm | 添加闹钟 ✓ (older name: Create Alarm 创建闹钟 ✓) | **Time** (时间 ✓): `t` · **Name** (名称 ✓): `title` · **Repeat** (重复 ✓): all seven days · **Snooze** (稍后提醒 ✓): on |
| B6 | End Repeat | | |
| B7 | Show Notification | 显示通知 ✓ | 「闹钟设好了，一共 `Count` 个。」 |

What a Clock alarm cannot carry: no URL, no note, no sound choice from Shortcuts (the action has only Time, Name, Repeat, Snooze). The label is the whole message. To get from the alarm back to the app, add one automation on the phone, by hand (automations are per device and cannot be shared by link):

- Shortcuts › Automation › + › **Alarm** › *Is Stopped* (闹钟停止时 ✓) › **Existing**: pick the 记得咩 alarms (after B has run once) › run without asking › action: **Open URLs** (打开URL ✓) with the app's address, e.g. `https://…/?moment=now`.
- Re-pick the alarms after every schedule change: B deletes and recreates them, so the automation loses its targets. Choosing **Any** alarm avoids that, but then her wake-up alarm also opens the app.

## Sharing it afterwards

Share › **Copy iCloud Link** (needs the builder's own iCloud; anyone with the link can add it), or Share › Options › **File** › *Anyone* / *People Who Know Me*. On this Mac `shortcuts sign --mode anyone|people-who-know-me` does the same for a file. The receiver taps **Get Shortcut** / **Add Shortcut**. Permissions cannot be shipped: each phone answers its own "Allow" prompts on first run.

## Failure signs

| What you see | Likely cause |
|---|---|
| The link opens Shortcuts and nothing runs, or "couldn't find shortcut" | Name is not exactly `记得咩闹钟` |
| Step 1 fails or `Plan` is empty | Input did not arrive as text: use 「复制日程」 then 「让快捷指令读剪贴板」 |
| Reminder appears, no alarm at the time | Urgent off or missing; Alarms access off for Reminders; list not in iCloud; another device is the Find My location |
| Two sets of alarms | The Find step matched nothing: label or list name was edited by hand |
