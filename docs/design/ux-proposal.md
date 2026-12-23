# 记得咩？ UX and language proposal (Phase 1)

Status: waiting for the owner's approval. The current app is unchanged. Written 2026-12-23 against commit `44ff7d7`.

- Side by side: `/proposal/compare` on port 3230
- Proposal alone: `/proposal`
- Code: `src/features/proposal/`, `src/app/proposal/`

The preview uses synthetic people and keeps its state in memory. Assessment results come from the app's real rules (`routineView`); only grouping, order and wording are new.

## 1. Main problems, by user impact

| # | Problem | Evidence | Proposal |
|---|---|---|---|
| 1 | The whole-routine review hides its findings | 3,880 px long. It opens with what the system compared, then 31 missing items, then the findings | Conclusion, completeness, findings, actions, evidence. 2,183 px for the same person |
| 2 | It lists gaps nobody can close | No screen lets a person record a back label or confirm an ingredient amount, yet every review reports both | Separate "待补充的信息" (can be done) from "暂时无法补充的信息" (ask a pharmacist) |
| 3 | One settings page does seven jobs | 个人资料与作息 has 40 buttons: identity, meals, goals, reminders, tips, medicines, health changes, review queue | Four focused places, each reached from a row that shows its current value |
| 4 | Safety questions are the hardest to find | Medicines and 近况 are two folded sections at the bottom of that page, apart from each other | One page, 用药与健康状况, that ends by saying what the answers produced |
| 5 | Functional text is written as chat | "这份手记是给谁的", "给自己用的时候，先用不上", "随餐吃的那几样" | The writing guide below |
| 6 | Some settings do nothing | 健康目标 is saved and never read. 安排有了变化 (family sharing) is not built | Say so, or remove. See decisions |
| 7 | Every control looks the same | Yes/no, one-of-many, many-of-many and on/off are all black rectangles | One control per behaviour |
| 8 | A supplement page mixes management and reading | 鱼油 is 5,603 px, with 38 buttons | Two tabs: 服用管理, 补剂说明. The full article is 2,906 px |

Lengths were measured at 390 px wide with folds closed, using the same synthetic person.

## 2. Information architecture

今天 and 我的手记 stay the only two destinations.

```
我的手记
├ 服用记录        week strip → month
├ 我的补剂        time and amount on each row → 服用管理 | 补剂说明
├ 补剂组合评估     state visible on the overview → assessment
├ 个人信息
│  ├ 个人资料与作息   who, nickname, meals
│  ├ 健康目标        sheet, one question
│  └ 用药与健康状况   medicines and circumstances together
└ 偏好设置
   ├ 服用提醒        in-app and calendar
   ├ 家人共享
   └ 每日补剂知识、小羊动画   switches, no page
```

Differences from your starting hypothesis:

- **Intake history comes first**, because it is the part that changes every day.
- **The assessment is its own block**, not a row in the supplement list. It is the most valuable and least discoverable feature.
- **Educational content is one switch**, so it gets no page.
- **The medicines row shows only "1 项待补充" or "已填写"**, never the content. The overview may be seen by other people.

### What happens to each piece of information

| Information | Has an effect? | Proposal |
|---|---|---|
| 为谁管理 | Yes: greeting, reminders | Keep |
| 昵称 | Only when managing for family | Show only then |
| Meal times, skips breakfast | Yes: schedule | Keep, and show the resulting schedule below |
| 健康目标 | **No** | Decision 1 |
| Medicines, blood thinner, blood pressure | Yes: questions for a pharmacist | Keep. Never preselect an answer |
| Health circumstances | Yes: questions for a doctor | Keep, merged with medicines |
| 服用原因 (per supplement) | Yes: order of the explanation | Keep, on the supplement |
| Quiet time, hide names | Yes: in-app reminders | Show only when reminders are on |
| 安排有了变化 | **No**, not built | Hide until built |

## 3. Chinese writing guide

### Principles

1. **Name the thing.** 那几样, 这些 and 看一看 become 随餐服用的补剂, 补剂组合评估.
2. **Labels are nouns, buttons are verbs.** 昵称, 用餐时间; 添加, 查看咨询清单.
3. **Say a limit once, where it matters.** State what is supported before what is not.
4. **Explain a consequence, not a control.** "随餐服用的补剂将根据用餐时间安排" helps; "点一下选上" does not.
5. **Uncertainty is a fact, not an apology.** State what is unknown and what to do next.
6. **Hide what does not apply** instead of explaining why it does not apply.

### Voice by context

| Context | Voice | Example |
|---|---|---|
| Greeting, sheep | Warm, playful | Keep the existing sheep lines |
| Completion | Quietly encouraging | 今天的补剂已全部记录 |
| Navigation, buttons | Short, direct | 查看咨询清单 |
| Settings, forms | Precise | 此时间后不再提醒 |
| Education | Curious, evidence-based | 没有明显感觉，是否代表没有效果？ |
| Safety | Calm, explicit about uncertainty | 复合维生素的含量未知，实际总量只会更高。 |
| Error | What happened, how to recover | 无法保存更改。请检查设备存储空间后重试。 |
| Missing information | What is missing, what to do | 是否服用抗凝药尚未填写 |

### Terms

| Use | Instead of |
|---|---|
| 补剂 | 这几样, 单子上的, 东西 |
| 服用 | 吃 (in functional text; the sheep may say 吃) |
| 补剂组合评估 | 整体看一看, 回顾 |
| 评估范围 | 对照了什么 |
| 未核对 / 已核对 | 没认准, 用量待核对, 还没核对 |
| 待确认产品 | 没认准 |
| 健康状况 | 近况 |
| 当前用药 | 在吃的药 |
| 服用原因 | 当初为什么吃 |
| 未填写 | 还没记, 先不回答 |
| 咨询医生或药师 | 带着瓶子问问 |
| 参考上限 | 公开的数字 |

### Assessment states

Each has its own shape, so colour is never the only signal.

| State | Meaning |
|---|---|
| 已确认 | The information it rests on was checked against the bottle |
| 需要咨询 | A potential concern for a doctor or pharmacist |
| 评估不完整 | Only part was compared |
| 缺少信息 | Must be added before it can be assessed |
| 未评估 | Not done. This does not mean there is no problem |
| 示例数据 | Demonstration only |

No finding can currently reach 已确认, because the app has no way to confirm an ingredient amount.

## 4. Before and after

| Now | Proposed |
|---|---|
| 改了就算数，不用按保存。都只留在这台手机上。 | 更改将自动保存。 |
| 这份手记是给谁的：我自己 / 帮家人记 | 你在为谁管理补剂？自己 / 家人 |
| 喜欢被怎么叫 | 昵称 |
| 给自己用的时候，先用不上。 | (field hidden) |
| 随餐吃的那几样，跟着这两个时间走。 | 随餐服用的补剂将根据用餐时间安排。 |
| 不怎么吃早饭 | 通常不吃早餐 |
| 想照顾好的事 | 健康目标 |
| 选不选都行。它只帮手记知道你在意什么，不会变成任务。 | 选填，可多选。仅作为个人记录，不影响服用安排和评估结果。 |
| 别的，用自己的话写 | 其他健康目标 |
| 这里的提醒只在“今天”那一页里，手机不会响。 | 打开应用时显示。暂不支持系统通知。 |
| 在吃的药（想说再说） | 当前用药 |
| 近况有变化（想说再说） | 健康状况 |
| 现在有没有在吃医生开的药？ | 目前是否服用处方药？ |
| 整体看一看 · 7 件可以问 | 补剂组合评估 · 2 项需要咨询 · 4 种情况待核对 |
| 几样之间，有没有重复的成分：只对照了一部分 | 成分是否重复：评估不完整 |
| 没查完的，和没查到的，都不能当作没问题的证明。 | 未发现问题，不代表没有风险。 |
| 先问医生 | 以下情况，请先咨询医生或药师 |
| 哪些好处靠得住？ | 作用与依据 |

Seven asks become two findings and four conditions. None was dropped. The two blood thinner questions are combined, and questions about particular medicines are shown as conditions to check, because the app knows only that a prescription is taken, not which one.

### Three depths of explanation

| Depth | Question it answers | 鱼油 |
|---|---|---|
| Today, one line | What is this? | Omega-3 是细胞膜的组成成分 |
| Sheet | Does it work, and should I be careful? | What it is, your schedule, three uses with evidence strength, who should ask first |
| Article | How do we know? | Every use, study details, figure, risks, duration, sources |

鱼油 and 甘氨酸镁 were rewritten from revision 3.3 with the same claims and source numbers. The other three keep their current text in the new structure. The rewritten text needs the same pharmacist review as the original.

## 5. Components

| Behaviour | Component |
|---|---|
| One of two to four | Segmented control |
| One of many | Selectable labels, radio behaviour |
| Several of many | Selectable labels with a tick |
| On or off | Switch |
| Time, date | The phone's own picker |
| Short text | Inline field |
| One question | Sheet |
| Summary | Row with current value |
| Detail and sources | Disclosure |

- **Kept:** colour tokens, type families, sheep, bottles, whitespace, dotted line for unverified.
- **Lines:** only between items that are hard to tell apart. Groups are separated by space.
- **Colour:** blue for a choice in 我的手记, butter for attention, pink for article figures, sage for supported evidence.
- **Boxes:** one tinted block on the overview, for the assessment.
- **New to the token file:** a control radius and two light fills mixed from existing colours. The current system has no rounded corners, so this needs your approval.

## 6. Decisions for the owner

1. **健康目标: remove, or keep as a record only?** Recommendation: remove. It asks for effort and gives nothing back. The preview shows the record-only version. Removing the question would leave saved answers untouched.
2. **Title typeface: rounded or Songti?** Recommendation: rounded, as your brief says. The other session's newest sketch uses Songti. The compare page can switch between them.
3. **Voice rule.** `CLAUDE.md` and `docs/DECISIONS.md` ask for "slightly mischievous, natural spoken Chinese" everywhere. Recommendation: limit that to greetings, completion and the sheep.

## 7. Phase 2, if approved

- **Order:** components and terms, then settings and health pages, then the assessment, then supplement pages, then onboarding, calendar, family and Today wording.
- **Data:** no change to the saved format. New labels map to the values already stored (for example 改善睡眠 is still saved as 睡得好一点).
- **Rule text:** many sentences live in `src/lib`, with wording tests. Changing them means updating those tests, not the rules.
- **Conflicts:** another session is redesigning Today and Journal visually. Phase 2 should start after that work is merged, or be agreed with it first.

## 8. Checked and not checked

- **Checked:** 15 screen and person combinations at 320, 375, 390 and 430 px wide for overflow and button size; the main interactions, Escape and arrow keys; nothing written to storage by the proposal; type check, lint and the 261 existing tests.
- **Not checked:** a real iPhone, a screen reader, large system text, and real first-time users.
- **Not in the preview:** calendar, family sharing, adding a supplement, calendar reminders and onboarding. Their rows open a short notice. Today appears only to show the explanations; its layout is not part of this proposal.
