# Independent UX review: /onboarding-2 against /onboarding

Reviewed 2026-12-22 on the running app (headless Chrome over DevTools, fresh storage for each walk) at 390×844,
375×667, 320×568, and 390×844 and 320×568 with a 20px root size. Screenshots: `onboarding-review-screens/`.

## Verdict
- Stages 1 to 3 meet the brief: 4 screens instead of 9, type measured on spec, hairlines only, primary action always in view, answers kept, no medical answer pre-selected.
- Not ready to replace the old flow: 手动输入 ends in a routine of five products the person never entered, and an unresolved bottle can be marked 已核对.
- The routine screen, where the value arrives, is still the heavy serif look she objected to, about three screens long, with the safety line at the very bottom.

## Counts: mine and the builder's (390×844)
Rule for characters: Chinese characters visible when leaving each screen, select options excluded (the builder's rule).

| "Myself" path | Before, builder | Before, mine | After, builder | After, mine |
|---|---|---|---|---|
| Screens | 9 | 9 | 4 | 4 |
| Required taps to Today | 11 | 11 | 5 | 4 if the medicine question is skipped, 5 if answered |
| Taps to see the routine | not given | 9 | not given | 3 |
| Required text inputs | 0 | 0 | 0 | 0 |
| Characters, answering 没有 | 1,218 | 1,245 | 477 | 477 (46 + 35 + 51 + 345) |
| Characters, medicine question skipped | not given | not measured | not given | 671 (routine grows to 524) |
| Decisions before a routine | 6 | 6 | 4 | 5 (the pre-selected 自己 still has to be checked) |
| Time to first value | about 37 s | about 20 s | about 12 s | about 8 s |
| Time to the routine | about 153 s | about 75 s | about 33 s | about 24 s |

| Mother path | Before | After |
|---|---|---|
| Builder, mother answers 没有 | 12 taps, 1,239 characters | 6 taps, 484 characters |
| Mine, mother takes a blood-pressure medicine (有, then 降压药 有) | 13 taps, 1,457 characters | 7 taps, 690 characters |

Time assumptions (estimates, not measurements): 60% of characters read at 8 a second, 1.2 s a tap, 2 s a decision, 1 s for the photo transition.

Disagreements with the builder:
1. The character saving is 61% only when the answer is 没有. For the owner's own case (mother on a blood-pressure medicine) it is 53% (690 against 1,457).
2. Decisions for "myself" are 5, not 4. A default still asks for a look.
3. My times are about half the builder's because I assume skimming. The ratio agrees: about 3× faster to the routine (builder: 4.6×).
4. Everything else the builder measured, I reproduced: screens, taps, 46 / 35 / 58 / 345 characters per stage, 44px targets, no sideways scroll.

## Type, measured with getComputedStyle (stages 1 to 3)
| Element | Spec | Measured |
|---|---|---|
| Family | PingFang / system sans | `-apple-system, "PingFang SC", …` everywhere except the wordmark |
| Wordmark | serif, 40–44 | Iowan Old Style / Songti, 42px, 900 |
| Page heading | 26–28 semibold | 27px, 600 (the pitch on screen 1 is 27px, 400) |
| Question label | 18–20 medium | 19px, 500 |
| Body, options, times | 16–17 | 17px, 400 (selected option 500) |
| Secondary / meta | 14–15 | 15px and 14px, 400 |
| Primary button | 17 medium | 17px, 500, 56px high |

Dividers in stages 1 to 3: 1px `#d8d5cd` between rows only. Passes.

## Findings

### Blocker
**B1. 手动输入 gives the person five products they never entered.** Screen 1 → 手动输入. The list opens as 示例清单 · 5 样 with all five sample bottles ticked and an empty name field below (`C-2-manual.jpg`). Typing 钙片 makes the button say 确认这 6 样, but the routine schedules only the five samples as 你的一天 and says 钙片还没核对，先不排. Nothing in the prototype can verify it. Expected: a list holding only what was typed. Fix: on this path start with the samples unticked or absent, and say plainly on the row that a typed item waits for a person to check it. Count only what will be scheduled.

### Major
**M1. An unresolved bottle is scheduled and can become 已核对.** Ignore the yellow strip on BioSil and tap 确认这 5 样: it goes through, the routine shows it like the others, and in 调整 I set 3 粒 and ticked 对过瓶身 (`C-4-routine-after-edit.jpg`). Identity unknown, amount "confirmed". Expected: identity doubt survives until answered. Fix: keep a 没认准 mark on its routine row and disable 对过瓶身 until 是 is chosen; or make the button read 确认 4 样，1 样待定.

**M2. The routine is the heaviest screen in the flow.** Serif there: times 46px 900, product names 25px 900, amount numerals 36px, counts 16px italic, the summary 20px italic, the sheet title 30px 900; 16 black rules against 0 on the earlier screens (`n390-4-routine.jpg`). It is 2,519px tall (three screens) with six 调整 links. This follows "the real Today look", and the type decision is scoped "onboarding first", so the two instructions collide. Owner's call. Suggested: keep the timeline structure, set names in sans 19px 500, keep serif for the time only.

**M3. The safety content sits below everything, and the button is always in reach.** 有重叠的成分, 带去问药师 and 没查到问题，不等于一起吃没问题 start around 1,700px down. 就这样开始 is sticky, so a person can start without seeing any of it. The line survives; it is not seen. Fix: one line above the button, e.g. 有 5 件事要问药师 ↓, that scrolls to the section.

**M4. Answering the follow-ups changes nothing the person can see.** Mother, 有, 降压药 有: the routine lists the same five questions as when the question is skipped; only the intro sentence differs. The 茶氨酸 and blood-pressure item is not first and not marked. Two extra taps with no visible return. Fix: put the questions that match her answers first under 和妈有关的, the rest under 其他.

**M5. 拍下你的补剂 does not open a camera.** It does exactly what 先看看示例 does. From 从相册选 the chosen photo flashes for half a second and five sample bottles appear. Only the 14px grey 〔演示〕 tag (no hint that it can be tapped) and the subtitle 示例清单 say so. A tester will think it is broken. Fix: show the demo line once, by itself, on arrival at screen 2 (原型先用 5 样示例演示), or label the button 用示例试试 while the prototype cannot read photos.

**M6. Small screens and larger text hide the two questions that matter.** The primary button stays visible at every size. But at 320×568 the three medicine buttons are under the sticky footer (535px against a footer at 488px). At 20px root size the whole medicine question is below the fold at both widths, the 是 / 不是 of the uncertain bottle is hidden at 320, the three-step strip on screen 1 is cut through the bottles (`n320L-1-add.jpg`), and 早饭后 wraps one character a line (`n320L-4-routine.jpg`). With 有 chosen at 390×844 the 降压药 question is cut by the footer (`B-3-you-meds-yes.jpg`). Fix: a soft fade above the footer when content continues; drop the three-step strip below 600px height; `white-space: nowrap` on the period label.

### Minor
- **Time format.** The native time field showed 08:00 AM / 06:30 PM with a clock icon in my Chrome (browser language en-US). It follows the device, not the app. Fix: show the app's own text 18:30 with a chevron, as in the reference, and open the native picker on tap.
- **3 / 3, then one more screen.** The routine has no step mark. After "3 / 3" a long fourth screen is a surprise. Fix: 最后看一眼 in place of the counter.
- **A name can be emptied.** Clear 鱼油: the list row, the routine row and its pharmacist question have no name. Fix: restore the original name on blur.
- **确认这 0 样** stays tappable and then says 至少留一样。 Fix: label 先选一样 and dim it.
- **System back loops.** In-app 返回 pushes a new entry, so the iPhone back swipe after it returns to the screen just left. Fix: `router.back()`.
- **Screen-reader labels are Today's.** The product ticks read 鱼油，吃了 and 对过瓶身，是这个数，还没记. Fix: a label set for "included" and "checked".
- **Chosen photo is never shown** when the person went back and picked again (the transition plays once per visit).
- **Empty pharmacist section.** With 没有 the pink heading 带去问药师 has only the disclaimer under it. The old flow said 按你的回答，目前没有要特别带去问的事. Restore one short line.
- **调整 opens a bottom sheet**, not an inline row; its checkbox is indented off the grid; 好了 is 34px wide.
- **Today after the flow** shows "Tuesday, 2026" in English, and greets 老妈 on the daughter's phone. Outside onboarding; noted.

### Copy (quote → suggestion)
- 说明要求　说明写空腹吃，所以放在两餐之间。 → the tag repeats the sentence. 按说明　要空腹吃，放在两餐之间。
- 草稿。用量还没对过瓶身，都可以调。 → reads as "amounts are adjustable at will". 先排个草稿。用量以瓶身为准，时间可以挪。
- 时间按说明和两顿饭排，不是给你定的量。 → two unrelated ideas, and says 你 when it is for 妈. 时间是照说明和饭点排的；吃多少，以瓶身为准。
- 拍一下瓶身背面就能算。 → nothing here takes that photo. 对过瓶身就能算。
- 核对补剂 (identity) and 未核对 (amount) use one verb for two things she wants kept apart. Title: 是这几瓶吗？
- 随不随餐都可以 → 饭前饭后都行
- 怎么称呼家人？ → 平时怎么叫 TA？
- 单子里有茶氨酸 → gives no reason. 茶氨酸可能影响血压

### Polish
- English brand lines are cut mid-word (Nordic Naturals Magnesium Gl…). Two lines, or brand only.
- Screen 1 has a large empty band between wordmark and pitch at 390×844; the reference fills it with one illustration.
- 没有 / 有 / 不确定: the reference orders 有 first. Either is fine; nothing is pre-selected.

## What held up
- **Defaults.** 自己 is shown selected (stored only on continue); meal times 08:00 and 18:30; 妈 as the name. All editable, none medical, and the reference shows 自己 selected too. Not an objectionable assumption. Every medicine button starts `aria-pressed="false"`; a second tap clears an answer.
- **Skipping keeps the flags.** With no answer the routine lists all five pharmacist questions under 还没回答用药的问题，所以这里什么都没核对。
- **Verification kept.** Every amount shows 未核对 until ticked; the "not proof of safety" line is present on every path.
- **Uncertain bottle.** 是 clears it, 不是 unticks it, re-ticking brings the question back.
- **Back and reload** keep every answer, on all four screens.
- **Keyboard.** Order follows the page; 2px ink focus ring on every control including the file picker; the sheet traps focus and closes on Escape.
- **Reduced motion.** Photo hidden, rows not animated, sheet rise 0.00001s.
- **Targets.** Everything at least 44×44 except 好了 (34 wide).
- **Demo line** is honest: 原型还不会认照片，先用 5 样示例演示。照片不上传。

## The three walks (390×844)
**A. First time, for themself.** 拍下你的补剂: no camera, a list appears; reads 示例清单 and understands late. Does not notice the yellow strip needs an answer; 确认这 5 样 works anyway. Stage 3 is clear in one look; skips the medicine question, reassured by 不答也行. On the routine, scrolls one screen, sees 未核对 six times, taps 就这样开始 without reaching the pharmacist list.

**B. Daughter for her mother.** Has to spot that 自己 is selected and switch; the name row appears inline with 妈, she types 老妈 and the question becomes 老妈在吃医生开的药吗？ (good). Taps 有; two follow-ups appear, the blood-pressure one cut by the footer. Answers it. The routine titled 老妈的一天 shows five questions in the same order as if she had said nothing, and one line still says 你.

**C. New to supplements and to apps.** Taps 〔演示〕 by accident: the line helps. 手动输入: five foreign-named bottles, already ticked; does not know whether to untick them. Types 妈妈吃的那个白瓶子: accepted, 待核对. Unticks all: 确认这 2 样. Goes back, 从相册选: own photo is not shown, same five bottles. 不确定 on medicines opens two questions about 抗凝药 and 华法林 with no way to say "I don't know what that is" except 不确定 again. Routine: own item is not in it. Dead end.

## Not tested
- iPhone Safari itself: the native time picker and its format, the camera and photo sheet, safe-area insets, Dynamic Type (I used a 20px root size as a stand-in), VoiceOver speech.
- Real PingFang rendering weight (headless macOS Chrome resolves `-apple-system`).
- The old flow at sizes other than 390×844, and its mother path beyond the counts above.
- Today and Journal after the flow, beyond the first screen.
- The Next.js dev badge covers the bottom-left corner in every screenshot; it is not part of the app.
