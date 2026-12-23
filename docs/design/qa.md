# Visual QA: shared components against the approved demonstration

Date: 2026-12-22. Branch `iteration-1`. Reference: `docs/design/system.html`. Under test: `src/components/ui/` and the tokens in `src/app/globals.css`, shown on `/preview` (`src/features/preview/`).

**Verdict: fit for the page builders to rely on at 390 and 430.** No blocker. At the phone widths the demonstration was drawn for, the components reproduce it almost to the pixel. The defects are at 320 wide, in the focus ring, and in a few unguarded edge cases.

## How it was checked

- Headless Chrome, driven over its debugging port so the viewport is really 320, 390, 430 and 768 wide (plain `--window-size` cannot go below 500).
- The preview prints computed type and box sizes of 50 elements; the same numbers were read from the demonstration's Today and Journal screens (390 inner width) and compared line by line.
- The fonts actually painted were read from the browser for 12 elements on each side.
- Screenshots of both were compared side by side at 2x.
- Keyboard: Tab, Space, Enter and Escape were sent as real key events.

`/preview` takes `?only=system|today|journal|states|long|sheet`, `?sheet=1` and `?focus=tab|check|action`. Its readout is the hidden `#qa-readout` element.

## What matches

| Area | Result |
|---|---|
| Fonts painted | Identical on all 12 probes. Display 900: Iowan Old Style Black for Latin and numerals, Songti SC Black for Chinese. Display 400: Iowan Roman, Songti SC Regular. UI: PingFang SC Regular and Medium. |
| Type sizes, weights, letter spacing | Identical on every probe: time 46/46 at -0.46px, name 25/30, now name 32/38.4, amount 36/36, now amount 54/54, kicker 14 at 2.8px, status 14 at 1.12px, label 17 at 2.04px, day 31/35.65, index 104/89.44 at -4.16px, section number 62/52.7. |
| Positions on Today | Row, picture box, name, purpose, amount, status, checkbox, time taken: same x, and y within 0.5px. Peeking sheep 106x80 at the same place. Timeline end 140px tall in both. |
| Positions on Journal | Section head, all seven strip days, the today bar, marks 26px, legend marks 15px, index numerals: identical to 0.1px. |
| Drawings | All 42 path strings of the sheep, the checkbox states and the day marks are the same as in the demonstration. Pen stroke 1.6px, tick 2.6px, dash and question mark 2.2px. |
| Pen filter | The three filters exist once per page; `ui-pen-s` is applied to checkboxes and day marks, `ui-pen` to the sheep, the grain to the coloured detail. The wobble and the grain paint the same as in the demonstration. |
| Rules | Same CSS on both sides: 1.5px structure, 1px hairline, 5px bar 64px wide, 13px node. |
| Tokens | All 9 colours and all 15 type sizes compute to the documented values. |
| Colour rule | No text in an accent colour anywhere on the preview. Status is shown by underline, dots or brackets, never by colour. |
| Contrast | Ink on white 18.4, soft ink on white 7.7, ink on butter 13.5, soft ink on butter 5.6, ink on blue 6.9, ink on pink 10.0, ink on sage 9.3. All pass AA as used. |
| Touch targets | Checkbox 48x48 and 64x64, tab 195x87, text actions 44 high. One exception, finding 10. |
| Checkbox | Space cycles the state. It is read as "鱼油，吃了" with checked true, false, or mixed for skipped and unsure. |
| Sheet | Opens as a modal dialog, focus moves to 关上, Tab stays inside, Escape and a tap outside close it, focus returns to the opener. 430 wide at most, full width at 320 and 390. |
| Reduced motion | The sheet's animation is cut to 0.01ms. Nothing else animates. |
| 768 wide | The 430 column sits centred on paper. Nothing stretches. |
| Lifted sheep | Centred on the tab (75%); the demonstration's fixed 232px is 3.5px to the right. The component is the more correct one. |

## Findings

Ordered by severity. There is no blocker.

| # | Severity | Component | What differs | Expected | Observed | Change |
|---|---|---|---|---|---|---|
| 1 | major | TimelinePeriod | The header breaks at 320. | Label on one line, 57x24; header 73px tall, as at 390. | At 320: "随早餐" stacks one character per line (label box 30x76.5), the count splits into "1 /" and "2", the header is 124.5px tall. "晚饭后" breaks too. The header needs 351px. With a long label the count also splits at 390. | `src/components/ui/TimelinePeriod.tsx:21-27`: `whitespace-nowrap` on the label (25) and the count (27); let the header wrap so the label drops under the time. |
| 2 | major | Focus ring, all components | Utility classes cannot change the focus outline. | Tab bar buttons draw the ring inside, offset -4px (`focus-visible:-outline-offset-4`). | Computed offset is 2px on the tab. The ring's left edge is at x = -2, off screen, and its bottom edge falls below the bar. The global `:focus-visible` rule is outside any layer, so it beats every utility. | `src/app/globals.css:90-91`: put both rules in `@layer base`. Then `src/components/ui/TabBar.tsx:30` works as written. |
| 3 | minor | SevenDayStrip | The legend is 2px wider than the column at 320, so the page scrolls sideways. | Page width 320. | Page width 322; "没安排" spills 2px. The demonstration has the same no-wrap rule and would do the same. | `src/components/ui/SevenDayStrip.tsx:40`: allow wrapping, or reduce the gap. |
| 4 | minor | NowBand | At 320 the second text action wraps and stays indented. | Two actions in a row, or stacked flush left. | "不确定吃没吃" drops to a second line indented 18px; the action row grows from 83 to 127px. | `src/components/ui/NowBand.tsx:46-49`: wrap the two actions in a `flex flex-wrap gap-x-[18px]` box and drop `ml-[18px]`. |
| 5 | minor | SupplementRow, NowBand | Long Latin words are not broken. | Text stays in its column. | At 320 "Glucosamine-" touches the checkbox and "Pneumonoultramicroscopic" runs into the checkbox column. Long Chinese names and purposes wrap well at every width. | `src/components/ui/SupplementRow.tsx:27-28`, `src/components/ui/NowBand.tsx:40-41`: add `break-words`. |
| 6 | minor | SectionHead | No space between title and meta. | A gap; meta on one line. | With a long title at 320 the title touches the meta and the meta wraps to three lines. | `src/components/ui/SectionHead.tsx:14,16`: `gap-x-3` on the row, `shrink-0 whitespace-nowrap` on the meta. |
| 7 | minor | NowBand | The peeking sheep covers whatever is above the band. | The sheep never hides text. | Its 106x80 box sits over the lowest 63px of the previous row, on the right 114px, with a white fill. In the standard case at 390 it clears the status by 27px. A longer amount line would be covered. It also takes taps: no `pointer-events-none`. | `src/components/ui/NowBand.tsx:36`: add `pointer-events-none`; say in the prop comment what space it needs. |
| 8 | minor | NowBand, TabBar, TimelinePeriod | Line height `normal` became 1.5 or 1.2. | "吃了，记一下" 25px on a 34px line; band 294.5px tall. Tab label text 19px from the top. Period header 73px. | Label line 30px, band 290.5px, so everything under it sits 3 to 4px higher. Tab label 20px from the top. Header 73.5px. In Tailwind 4 `leading-normal` is 1.5, not the CSS value `normal`. | `src/components/ui/NowBand.tsx:47`, `TabBar.tsx:30`, `TimelinePeriod.tsx:25`: use `leading-[normal]`. |
| 9 | minor | NowBand with ProductSlot | The picture is wider than its box. | Picture inside the 96x150 box, 14px from the text. | `ProductSlot size="feature"` is 104 wide. The image starts at x = 12, not 16, and is 10px from the text. The `row` size (52x72) fits its 56x80 box. | `src/components/ProductSlot.tsx:4` (main agent): make `feature` 96 wide, or widen the box in `src/components/ui/NowBand.tsx:37`. |
| 10 | minor | TextAction, Sheet | A two-character action is narrower than 44px. | 44x44 at least. | The sheet's "关上" is 34x44. | `src/components/ui/TextAction.tsx:15`: add `min-w-(--tap)`. |
| 11 | minor | PenCheckbox | Disabled looks the same as enabled. | A visible difference and no pointer cursor. | Opacity 1, cursor pointer. | `src/components/ui/PenCheckbox.tsx:52`: add a `disabled:` style. |
| 12 | minor | TimelineEnd | Chinese is slanted. | "Chinese is never slanted" (`globals.css:94`, and the type note in the demonstration). | "4 样，3 个时间。" is set in `type-latin`: Iowan Italic for the numerals, Songti SC Regular with a synthetic slant for the Chinese. The demonstration draws it the same way, so the picture and the rule disagree. | `src/components/ui/TimelinePeriod.tsx:45`. Art Director decides which one holds. |
| 13 | minor | TabBar lifted, Sheep lift | The lifting sheep always wears blue. | One coloured thing per view. | With `lifted` on Today the blue headband appears beside the butter band: two accents. On the Journal's blue note the headband is blue on blue and cannot be seen; the demonstration has the same. | `src/components/ui/TabBar.tsx:41`, `Sheep.tsx:129`. Use `lifted` on Journal only, or let the detail colour follow the tab. |
| 14 | minor | Amount | The light numeral ignores `statusTone`. | Text that passes AA on any accent. | An unverified or sample numeral is always soft ink: 5.6 on butter (passes), 2.9 on blue, 3.9 on sage. No screen puts it on blue or sage today. | `src/components/ui/Amount.tsx:29`: use ink when `statusTone` is `ink`, and keep the regular weight as the signal. |
| 15 | minor | Sheet | `motion-reduce:animate-none` has no effect. | No animation under reduced motion. | Animation name is still `sheet-rise`; the global rule cuts it to 0.01ms, so nothing is seen. | `src/components/ui/Sheet.tsx:37`: `motion-reduce:open:animate-none`, or remove the class. |
| 16 | minor | Body text | Text is thinner than in the demonstration on a Mac. | Default smoothing, as in the demonstration. | `-webkit-font-smoothing: antialiased` thins soft-ink PingFang and Songti Regular in side-by-side screenshots. No effect on iOS. | `src/app/globals.css:86`: remove, or accept. |

## Illustration, against the demonstration and Rainy Day

- Against the demonstration: identical drawings, same sizes in place (peek 106x80, lift 128x107).
- One coloured detail: holds for wait (butter cup), note (butter pencil), read (blue book), lift (blue headband), sleep (sage pillow). Peek has none of its own; it depends on the band under it.
- Deadpan: holds. Dot eyes, a short flat mouth, no smile.
- Thin imperfect pen line: partly. The wobble is a filter over perfect curves, so every stroke closes exactly and has the same weight. Rainy Day has overshoots, small gaps and uneven pressure. At the sizes used this reads as hand-drawn; enlarged it reads as a filtered vector. This is the approved drawing, so it is a note, not a defect.
- The checkbox outline leaves a small nub at its lower left corner, in the demonstration too. It reads as pen.

## Not checked

- **Safari on an iPhone.** Everything here is Chrome on a Mac. Two risks to test on the phone first: whether Songti SC is installed (if not, Chinese headlines fall back to a sans face and the editorial look is lost), and how WebKit paints the SVG pen filters at 2x and 3x.
- The 1.5px rule on a high-density screen. Headless Chrome snaps it to 1px on both sides; the CSS is the same, so it will match the demonstration.
- A screen reader. Roles, names and states were read from the DOM only.
- Text enlarged by the system. Sizes are in px and will not follow it.
- The pages built by the Today, Journal and Onboarding builders.
- Product pictures: the demonstration's are being replaced, so picture differences were ignored.
