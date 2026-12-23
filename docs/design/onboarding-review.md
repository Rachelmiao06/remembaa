# Onboarding review: /onboarding (before) and /onboarding-2 (after)

Measured 2026-12-22 in headless Chrome at 390×844 on the running app. Paths: a daughter sets up for her
mother with the sample photo and answers "no medicines"; and "myself". Characters are Chinese characters
visible on each screen when the person leaves it (select options excluded).

## Before and after

| | Before, mother | After, mother | Before, myself | After, myself |
|---|---|---|---|---|
| Screens | 9 | 4 | 9 | 4 |
| Required taps | 12 | 6 | 11 | 5 |
| Required text inputs | 0 | 0 | 0 | 0 |
| Characters to read | 1,239 | 484 | 1,218 | 477 |
| Decisions before a routine | 6 | 5 | 6 | 4 |
| Time to first value (estimate) | about 43 s | about 12 s | about 37 s | about 12 s |
| Time to the routine (estimate) | about 160 s | about 36 s | about 153 s | about 33 s |

First value is the moment the person sees their own supplements as a tidy list. Both times are
**estimates, not measurements**: every visible character read at 5 characters a second, 1.5 s a tap,
1 s for the photo-to-list transition. Real people skim, so the absolute numbers are high; the ratio is the point.
Decisions before: who, photo source, the list, medicines, why started, meal times. After: photo source,
the list, (who: only when it is for family), meal times, medicines.

## Copy audit (characters, mother path)

| Stage | Before | After | What went |
|---|---|---|---|
| A. Add | 183 (who + photo) | 46 | Framing tips, two honesty paragraphs (now the 〔演示〕 tag, one line on tap), option subtitles |
| B. Check products | 285 | 35 | Amounts, sources, back-photo and its explanation: identity only here |
| C. Personalize | 250 (meds, why, meals, hand-off) | 58 | "Why we ask" paragraphs, the why-started step, the hand-off screen |
| Routine | 410 | 345 | Intro paragraph, the pink block; a duplicate "not proof of safety" sentence |
| Extras | 111 | 0 | Reminders, sharing and the note already live in the Journal |
| Total | 1,239 | 484 | |

Kept on purpose: 未核对 on every amount, why each item sits where it does, overlapping ingredients,
pharmacist questions, and 没查到问题，不等于一起吃没问题。

## Walkthroughs (390×844, screenshots looked at)

**A. First time, for themself.** 5 taps. May hesitate: 拍下你的补剂 does not open a camera in the prototype
(it shows the sample set; only the 〔演示〕 tag says so) and 先看看示例 does the same thing. On the routine,
调整 under each of six rows is repetitive.

**B. Daughter for her mother.** 6 taps; 家人 reveals 怎么称呼家人？ with 妈 filled in, and the question becomes
妈在吃医生开的药吗？. May hesitate: 自己 is shown selected by default, so she must notice and switch;
she may not know her mother's medicines (不确定 opens two follow-ups; leaving it blank is allowed and says so).

**C. New to supplements and to apps.** Opened the demo line, typed a name, unticked and re-ticked a
bottle, renamed one, went back and forward (answers kept, transition not replayed), cleared the medicine
answer, moved 鱼油 to the evening and confirmed its amount. May hesitate: a name is editable but nothing
says so; the tick box means "this is mine", which the butter strip 是 / 不是 explains only for one bottle;
English brand lines are cut off; the routine is still long (345 characters) because verification lives there.

## Checked at other sizes

375×667 and 320×568 with a 20px root size: the primary action is visible without scrolling on every
screen, no sideways scroll, every target at least 44px. At 320 with larger text the three-step strip on
the first screen is partly below the fold, and the shared timeline label (早饭后) wraps one character a line.

## After the independent review (2026-12-22)

Fixed in `src/features/onboarding2/` only, re-walked in headless Chrome at 390×844, 320×568 and with a 20px root size.

- **B1** 手动输入 opens an empty list. A typed item is kept, counted, and shown on the routine under 还没排 until the person picks a time; its amount reads 吃多少照瓶身 · 未核对, with no purpose, dose or food rule, and it counts as one thing to ask a pharmacist.
- **M1** An unanswered bottle makes the button read 确认 4 样，1 样待定, comes first in the list, keeps 没认准 and its 是 / 不是 on the routine, and its 对过瓶身 box is disabled until 是. 不是 removes it.
- **M2** The routine has its own rows: sans times 23px, names 18px, body 17px, meta 14 to 15px, hairlines only, editing inline instead of a sheet. 1,246px tall at 390 (was 2,519).
- **M3** 有 N 件事建议问药师 sits directly under the title and expands in place; 没查到问题，不等于一起吃没问题。 sits above the start button.
- **M4** Questions that match a "yes" come first under 和妈的回答有关; one line says what the answers changed (medicines, skipped breakfast).
- **M5** 拍下你的补剂 opens the camera; the next screen says 〔演示〕还认不了你的照片，先用 5 样示例代替。照片不出这台手机。 The demo path is named 〔演示〕不拍，用示例试试.
- **M6** A fade and arrow above the footer when content continues; the three-step strip is dropped under 620px height; a new follow-up question scrolls clear of the footer; tighter spacing on short screens.
- **Minor** 24-hour time text over the native field; 最后看一眼 instead of a counter; an emptied name is restored; 先选一样 dimmed; the chevron uses history back; own tick labels (在单子里 / 没算进去); the picked photo is shown; English names wrap to two lines.

Counts at 390×844: screens 4 on every path. Myself (demo set, bottle answered, medicines skipped): 5 taps, 493 characters. Mother on a blood-pressure medicine: 8 taps, 530 characters. Typed list (one item, time picked): 6 taps and 1 text input, 269 characters.

Not done here, needs other owners: Today does not show typed items or the 没认准 mark after the flow (`src/lib/day.ts`, Today); the overlap sentence still says 拍一下瓶身背面 (`src/lib/schedule.ts`).

## Refinement of 2026-12-23: three levels of knowledge

Only `src/features/onboarding2/` changed. This replaces two notes above: the header 〔演示〕 tag is gone, and a
photo of one's own no longer turns into the five demo bottles. Earlier counts and tap totals were not measured again.

**Welcome.** One centred column: sheep and wordmark, tagline right under it, the three steps, one line that
says recognition is simulated, one plain black action. The sheep is drawn in this folder without 早!. The picture is
CSS around the product cutouts of `public/assets/products/` (omega, multivitamin, theanine): no generated
image, no photo of a table. On load the three bottles leave the photo and the day draws itself, 1.4 s, once,
nothing waits for it; with reduced motion the end state is there at once.

**Adding by hand** (`Manual.tsx`, `AddPanel.tsx`)

| The person knows | What they do | What is saved |
|---|---|---|
| The product | Search, pick, answer 和你手上这瓶一样吗？ | One of the five bottles: `included`, `sure`, amount still 未核对. A label record: a typed item with its brand in the name, no amount |
| The kind | Tap a kind, or 说不准，先记「鱼油」 on a result | A typed item 鱼油: no brand, amount or time |
| Any name | 找不到？手动添加「…」 | A typed item with that name |
| Nothing | Photograph the bottle | Nothing yet. The photo screen says it was not recognised and offers the list with the photo beside it, another photo, or the demo set |

**Where results come from.** `label-products.json`: 30 products cut from `scripts/dsld/results.json` (NIH DSLD,
CC0, retrieved 2026-12-22) by `build-label-products.py`. Brand, name, count, label year and market flag only;
the Chinese names are ours. Shown under 公开标签资料，没对过你这一瓶, with an empty slot for a picture. No request
is made while typing.

**The list survives** back, forward, a reload (state in the store, step in the URL) and a trip to the
welcome screen or a photo. A bottle picked by hand is also kept across a look at the demo set, except after a
reload in the middle of that look.

**Walked in headless Chrome** at 390×844, every path to Today: demo set, uncertain bottle, unrecognised photo, by product,
by kind, own name, demo plus typed. An empty list does not continue: the button says 先添加一样, and pressing
it explains and focuses the search. Layout also looked at in 375×667, 320×568 and 320×568 with 20px text: no sideways scroll, no
target under 44px. At 320×568 with 20px text the three steps are partly below the fold.

**Open, other owners.** An item has no field for the product it was matched to, so a label record is only recognised
by its unchanged name (`src/lib/store.ts`). Today does not show 没认准.
