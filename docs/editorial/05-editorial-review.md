# 05 · Editorial review of 03 (fish oil, magnesium glycinate)

Independent review of clarity, engagement and naturalness only, 2026-12-23. Accuracy is another reviewer's job; suspected problems are marked **(accuracy?)** and were not researched. Nothing was edited. Reader in mind: the owner's mother, about sixty, not a science reader, iPhone.

**How it was read.** `docs/design/editorial-preview.html` rendered in headless Chrome from a temporary local `http.server` (stopped afterwards), at 2600 px wide and as 390 px crops at 2x of every rewritten frame. Toggles clicked with real mouse events over the DevTools protocol: fish oil 按一粒 / 按两粒, magnesium 氧化镁 / 柠檬酸镁 / 甘氨酸镁. Eight screenshots are in `docs/editorial/review-screens/`. Not checked: a real phone, dark mode, a screen reader.

**Verdict in one paragraph.** Magnesium works: it answers a question she really has (why three capsules), in sentences a person would say, and the cart picture teaches something words cannot. Fish oil does not yet work for her: it is correct, tidy and cold, it hands her six numbers and three English terms in thirty seconds, and its title is about other people's bottles. Both pieces are far better than the baseline. Neither is ready to be the pattern, mainly because a new template is already forming (same box, same "不等于更好" caveat, same closing sentence) and because the "30 秒" sheet is still a 50 to 70 second sheet.

## 1. Length against budget (counted from 03; 汉字, with Latin words and numbers as tokens in brackets)
| Depth | Budget | Fish oil | Magnesium |
|---|---|---|---|
| Today line | ≤ ~20 | 12 (+3: Omega-3, EPA, DHA); wraps to two lines at 390 px | 15; two lines |
| Sheet, everything she reads (question, answer, box, analogy, dose line, link, source) | 150–180 | 206 (+23) = **over**, about 45–55 s | 278 (+7) = **well over**, about 60–70 s |
| Article prose | 450–650 | 513 (+43), fine | 596 (+13), fine |
| Article question box, on top of the prose | (not budgeted) | 84 | **172**, which makes the article about 770 |

The writer's counts (107 and 137) leave out the box, the link and the source line. She reads those too. The sheet is 885 and 875 CSS px tall, taller than one iPhone screen, and the 这一次 / 今天不吃 / 不确定吃没吃 actions are now below the fold.

## 2. Fish oil
**What she will remember tomorrow:** 「1000 毫克不全是 Omega-3」, perhaps 「像毛重」. The writer's takeaway is 「看鱼油先找 EPA 和 DHA 那两行，再看那是几粒的量」. Partial match: the sheet never tells her to look for those two lines, and the "几粒的量" half is buried in a sentence about 1280.
### Today line (3 s) · clarity 2 · engagement 2 · naturalness 3
- Clarity 2: three foreign terms in one glance for a reader who does not read English. Engagement 2: it is an instruction about a bottle she already bought, repeated every morning. Naturalness 3: 「瓶上要找…两行」 is clipped label-speak, nobody says 「瓶上」.
- It does not open on something she wonders. The link under it, 「这一粒里有什么」, is closer to her question than the line is.
- Rewrite: **「瓶上写的 1000，是整粒油有多重」** (13 字, no jargon, makes her ask "那 Omega-3 呢").
### Sheet (30 s) · clarity 3 · engagement 3 · naturalness 3
- Clarity 3: the first sentence answers 「占多少」 with four numbers (1000, 640, 550, 1280); the whole sheet has six (plus 300 and 1100). Engagement 3: 毛重 and 「少吞几粒」 are good, but they arrive third. Naturalness 3: reads as a careful note, not as someone talking.
- The question is fair but is the writer's question. Hers is closer to 「1000 毫克，都是有用的吗？」.
- Jargon: **Omega-3 is never explained on the sheet.** EPA and DHA get 「研究得最多的两种」, which is enough. 「浓缩过」 passes.
- 「心律不齐过，也把…这个数带上」: 「心律不齐过」 is not something anyone says. → 「心跳不齐过的话，把这个数也带上」.
- **The link contradicts the sheet.** She has just read "640", and the link says 「为什么只有三百是 Omega-3」. The 300 belongs to other bottles. It does not say what she will learn. → 「读下去：一粒鱼油里的三层数字」.
- Source line: 「同名产品 321716 号（2024 年录入）· 记录读过」 is our filing system. → 「数字来自美国 NIH 的标签库，还没和你这瓶对过。」
- Safety: placed second, attributed to the bottle, calm. Good. It is the best-behaved box of the four.
### Article (2 min) · clarity 4 · engagement 3 · naturalness 3
- Clarity 4: 「三层数字…越往里，数越小」 is a clean idea, said once, then drawn. Engagement 3: strong first two paragraphs, then it becomes an audit and ends on atrial-fibrillation statistics. Naturalness 3: several sentences are about our method, not about her bottle.
- Opening: the supermarket scene is right and the first sentence earns the second. The third sentence loses her: 「我们在美国 NIH 的标签库里调出 11 瓶名字就叫…的，11 瓶都是这个数」. 「调出」 is database-speak, NIH is unexplained, and the eleven ids belong in the sources. → 「我们查了 11 瓶这样的鱼油，瓶瓶都是 300。」
- Title: about the common bottle, not hers, and three lines tall in heavy serif at 390 px. → 「一粒 1000 毫克的鱼油，里面有三个数」 or keep the question and change 三百 to match the opening scene explicitly (「别人家的 1000 毫克，为什么只有三百？」 is livelier but drifts toward mischief at a competitor; the first is safer).
- Still translated or committee-written:
  - 「毛重和净重这个比法有一处不贴切：称东西时去掉的是包装…」 A meta-sentence about our own analogy, and the first time 净重 appears at all. → 「不过毛重去掉的是包装，这里去不掉：剩下的也是油，一样吃进肚子。」
  - 「这一点有研究可以对照。」 Scaffolding, and 「这一点」 points at nothing (the paragraph before is about packaging).
  - 「净重高，说的是同样的量少吞几粒，没有说更好。」 The third time this caveat is made (sheet, 「浓缩两个字不能当数字用」, here). Say it once.
  - 「两项我们都只读到摘要。」 Honest, but it belongs in 这篇依据什么, where it already is. In the prose it reads as a disclaimer.
  - The 房颤 sentence runs past 70 字 with four numbers. 「每一千人里…37 个…34 个，这点差别分不清是不是碰巧」 is the good half; keep that, cut the rest.
- Jargon: 房颤 is explained in passing, good (「一种心律不齐」 → 「心跳乱了节奏的一种」 is more spoken). 安慰剂 is not explained. NIH is not explained. 「2200 毫克」 in the box does not say of what.
- **The ending is wrong for her.** The last thing she reads is a paragraph of trial arithmetic about a heart condition. Her last memory will be 房颤, not the label skill, and the safety prompt arrives twice (box, then ending) which turns calm into worry. Move the research paragraph up to follow 「越往里，数越小」 (it is the reason the inner number matters) and end on the bottle.
- **(accuracy?)** The box mentions 「一天四粒的吃法」. Naming a higher dose, even to say "ask", is a suggestion to a reader who had not thought of it. **(accuracy?)** 「把这个数带给医生看」 next to 「每天超过 1 克的试验里更明显」 and 「每天是 1100 毫克」 invites her to conclude she is over a line.
### Analogy (毛重)
Clear and familiar from food packaging; the market word she actually uses is 「连皮称 / 去皮」, worth trying. It carries the right relation (one number is the whole, the one you want is inside). It breaks in two places: tare is thrown away, so she may conclude the other 360 mg is filler or that she was short-changed (the article answers with 「没有谁少装」, the sheet does not); and "higher net weight" reads as better value (answered three times, which is two too many). Three layers on a two-layer analogy is handled by the picture, not the words; that is fine.
### Illustration · clarity 3 · engagement 3 · fit with the voice 4
- It does explain what words make hard: nesting. The three brackets under one bar are the best part. One line of justification each: clarity 3 because the two-softgel state misleads; engagement 3 because nothing invites a tap; fit 4 because it is quiet and uses the tokens.
- **Two-softgel state is the weak one.** The second softgel is a thin outline peeking out on the right; it does not read as "two". The bar keeps its length while its total goes from 1000 to 2000, and the comparison bar above stays at one softgel, so the two bars are silently on different scales. She will read 720 and 700 as the same amount. Either double the top bar too or hide it in this state.
- **The sheep is mostly decorative here.** It holds a line at a boundary the bracket already marks, and it overlaps the label 「你这一瓶，一粒」. In the magnesium figure it does real work; here it could go.
- Toggle: looks like a segmented control, selected state is unmistakable, 44 px tall (meets the tap token), 15 px text. Nothing says it can be tapped. A sixty-year-old may never touch it. Add a plain cue (「点一下，换成两粒看」).
- Legibility: text inside the SVG renders at 12 to 13 px, below the 14 px meta token; the grey note 「两瓶写明 EPA 加 DHA：250、260」 at 12 px is the least readable thing on the page. In the sheet's static bar 「整粒 1000」 touches the rounded right edge and the sage segment has no label.
- Motion: there is none (no transition, no animation in the stylesheet), so reduced motion is not a concern; but a state change is then only a change of digits, easy to miss. The caption changes without `aria-live`.

## 3. Magnesium glycinate
**What she will remember tomorrow:** 「甘氨酸是搭档，所以要三粒」. The writer's takeaway is 「名字前半截是搭档。看镁，找成分表里「镁」那一行，再看那是几粒的量」. The first half matches exactly. The second half (find the 镁 row) she will not carry, and does not need: it is a shopping skill for a bottle she is not buying.
### Today line (3 s) · clarity 4 · engagement 4 · naturalness 5
- Clarity 4: explains the name she reads every day; 「大半是它」 may land as "it is mostly filler". Engagement 4: slightly mischievous, and the link 「为什么是三粒」 is the best link of the four. Naturalness 5: a sentence a daughter would say.
- If the filler reading worries the owner: **「三粒才 250 毫克镁，其余是它的搭档」**.
### Sheet (30 s) · clarity 4 · engagement 4 · naturalness 4
- Clarity 4: question, then 「因为」, then the reason; one idea. Engagement 4: it is her own question. Naturalness 4: 「镁不单独待着」, 「一成四」, 「账就不一样」 are spoken Chinese.
- First sentence earns the second. This is the model opening.
- Unit switch: 250 **毫克** then 1.8 **克** then 0.4 **克**. She has to convert in her head. → 「要带上不到两克的粉」 and 「氧化镁不到半克就够」, or stay in 毫克 throughout.
- 「氧化镁…只要 0.4 克粉」 can read as "the other kind is the efficient one, mine is poor value". The caveat follows, but see §4 on the caveat.
- Box: three conditions in 82 字, headed 带去问药师 while the first item says 「先问医生」. 「肾功能明显下降的人，镁吃多了更容易出问题」 is the one line of the four boxes that reads as an alarm. → 「肾不太好的话，先问医生再吃。」 「镁是加在一起算的」 is good.
- Link: 「氧化镁、柠檬酸镁、甘氨酸镁差在哪，搭档管什么、不管什么」 is 25 字 and two promises. → 「读下去：搭档管什么，不管什么」.
- Source line: 「PubChem 的分子量（读过）」 means nothing to her. → 「250 毫克来自瓶子正面；背面的成分表还没读到，1.8 克是我们算的。」
### Article (2 min) · clarity 3 · engagement 4 · naturalness 4
- Clarity 3: the story is clear, but 172 字 of box stand between the title and the first sentence; at 390 px the box fills the whole first screen. Engagement 4: opens on a detail of her own bottle and answers at once. Naturalness 4: mostly a person talking; a handful of stiff lines below.
- Title 「氧化镁、柠檬酸镁、甘氨酸镁，差在哪？」 is a comparison-shopper's question with three chemical names. She owns one bottle. The sheet's question is hers. → 「三粒胶囊，为什么才 250 毫克镁？」 with the comparison as the second half of the piece.
- Box bullet 3 is the weakest passage in either piece: 258, 8.4, 350, 250, two regulators, and 「欧洲那张表也没写甘氨酸镁算不算在内」. She will take away "I am over the European limit". **(accuracy?)** and editorially an alarm dressed as a footnote. → 「这瓶加上复合维生素，一天一共约 258 毫克镁。这个数合不合适，带着两个瓶子问药师。」 The limits go to the sources or to the pharmacist's page.
- Still translated or committee-written:
  - 「MedlinePlus 写，镁吃多了的不适并不常见，这类人除外。」 Unexplained source name in a warning, and 「这类人除外」 is an English sentence in Chinese words. → 「镁吃多了一般问题不大，肾不太好的人例外，先问医生。」
  - 「有一项试验用的也是甘氨酸镁，每粒 893 毫克粉，含镁 125 毫克，比例对得上。」 This checks our arithmetic for us, not for her. Cut; keep it in the sources.
  - 「这句话目前没有依据。」 → 「这话还没人正经比过。」
  - 「搭档是哪种，没有通常以为的那么要紧」 ("less relevant than is often thought"). → 「搭档是哪种，没大家说的那么要紧」.
  - 「它还管别的吗？能说准的不多。」 Third question mark in the piece. The writer's own alternative is better: 「它还管不管别的，能说准的不多。」
- Jargon: 氨基酸 is given as a gloss but is itself unexplained (harmless; she has heard the word). 环丙沙星 and 阿仑膦酸钠 are right to name: she will match them to a box at home. 综述 and 失眠评分 pass. 安慰剂 again unexplained.
- Uncertainty is handled well and in three different sentences (结果不一 / 没人比过 / 一项试验，还下不了结论). This is the part most worth keeping.
- Ending 「下回在货架前…先找成分表里「镁」那一行，再看它是几粒的量」 is the fish-oil takeaway with one noun changed. See §4.
### Analogy (搭档, drawn as a cart)
搭档 is a warm, ordinary word and carries the right relation: never alone, has its own weight, the label counts only the magnesium. Where it breaks: a 搭档 is an equal who helps, so she may conclude glycine is a second active ingredient (the sleep paragraph partly answers this, without ever saying what glycine itself does or does not do); and in the picture the partner becomes cargo, which is a second image. It holds because the cart shows only weight. The wrong conclusions available: "longer cart, more in it, stronger" and the opposite, "60% is the efficient one". The caption answers both, in every state.
### Illustration · clarity 5 · engagement 4 · fit with the voice 4
- The best thing in the proposal. The yellow block that never changes size while the cart grows sixfold is exactly what a paragraph cannot do. Clarity 5 for that; engagement 4 because the three buttons are labelled with the three names she has just read, so tapping is obvious; fit 4 because the sheep pulls quietly and nothing winks.
- The sheep does explanatory work: it is why the block and its partner travel together.
- Defects seen in the screenshots: in the 氧化镁 state the flatbed line still runs the full width past the wheels, so the "short cart" looks like a long empty one; about 90 px of blank space sits above the cart; SVG text is 12 to 13 px; 「按不含结晶水的柠檬酸镁算」 is a chemist's footnote, cut or move to sources. Same `aria-live` gap as the fish oil figure. Tap targets are 44 px tall and 74 to 89 px wide, fine.
- The sheet's static bar is clear; its label row (「250 毫克　约 1523 毫克　合起来约 1.8 克，分三粒」) is three facts in one 14 px line.

## 4. Is a new template creeping in? Yes, in five places
1. **The closing skill sentence.** 「先找 EPA 和 DHA 那两行，再看那是几粒的量」 / 「先找成分表里「镁」那一行，再看它是几粒的量」. Read two in a row and the pattern is all she sees, which is the audit's own complaint about the old copy.
2. **The caveat.** 「浓不等于更好，只是同样的量少吞几粒」 / 「净重高…没有说更好」 / 「搭档轻重只决定一粒装得下多少镁，说明不了哪种更好」 / 「车长车短只是搭档的分量，说明不了哪种更好」. Five occurrences across two supplements. It is becoming the new 未核对: a phrase that stops carrying information.
3. **The box.** Same black-square heading, same position (second on the sheet, first in the article), same three-bullet shape. A fixed position is right for safety; a fixed size is not.
4. **The sheet skeleton.** Question, answer, box, analogy, bar, dose line, 读下去, 依据, actions: identical order, ten elements each.
5. **The trap paragraph.** 「这瓶有两处容易看岔」 / 「看标签最容易岔的也在这里」.

The two pieces do have different spines (a nesting picture versus a name explained), and that is real. The frame around the spine is what repeats.

## 5. Tone, safety, metadata, layout
- **Tone.** No guilt, no streaks, no marketing voice, 咩 not used. Magnesium is warm. Fish oil is not: there is no 「你」 until the fifth paragraph, and the only mischief is 「没有谁少装」 and 「标签说了不算」. Neither is cute or patronising. The 「我们」 that reports on its own reading (「我们…调出」, 「我们都只读到摘要」, 「我们读到的资料里」, 「我们只读到一项」) appears four times; once per piece is honesty, more is the writer talking about the writer.
- **Safety.** Early enough everywhere. Calm on both sheets. In the articles it is too much, not too little: the magnesium box is 172 字 with regulators' limits, and fish oil says the heart-rhythm prompt twice.
- **Status tags and sources.** Much quieter than before: one dotted tag per depth, superscript numbers, one source line. Two things are still loud: in 这篇依据什么 each source title is bold 17 px, so eleven record ids are heavier than the body text; and the sheet source lines are written for an auditor (§2, §3 rewrites).
- **Reading experience at 390 px.** About 19 to 20 汉字 per line at 17 px with generous leading: comfortable. Hierarchy is clear on the sheet (name, question, answer). Too many kinds of thing per screen: the sheet has ten, and the first article screen is title plus box with the story starting at about 555 px (fish oil) and 690 px (magnesium). The skip actions moved to the bottom of an 880 px sheet and need a scroll; that is a product decision the Today Builder and the main agent should confirm, not an editorial one.

## 6. Three strongest lines
1. 「名字的前半截是搭档，最后那个「镁」字才是要补的。」 (magnesium article) The whole piece in one breath, and she can repeat it to a friend.
2. 「没有谁少装。1000 毫克是整粒油的分量，像称东西时的毛重。」 (fish oil article) Answers the suspicion the previous sentence raised, in four characters.
3. 「浓不等于更好，只是同样的量少吞几粒。」 (fish oil sheet) A caveat that is also a concrete picture. Say it once and it is excellent.

## 7. Five weakest lines, with rewrites
1. Today, fish oil: 「鱼油不全是 Omega-3，瓶上要找 EPA 和 DHA 两行」
   → **「瓶上写的 1000，是整粒油有多重」**
2. Sheet, fish oil, first sentence: 「一粒装着 1000 毫克的油，其中 Omega-3 是 640 毫克；Omega-3 里研究得最多的两种，EPA 和 DHA，加起来 550。瓶身正面的 1280，是两粒的 Omega-3。」
   → **「六成多。一粒是 1000 毫克的油，其中 Omega-3（大家吃鱼油冲着去的那类脂肪）有 640。瓶子正面的 1280，是两粒加起来的。」** EPA and DHA move to the bar's bracket and the article.
3. Article, magnesium, box bullet 3: 「加起来的数：这瓶 250 毫克，复合维生素里还有 8.4 毫克，一共 258。补充剂里的镁，美国给的成人上限是 350 毫克，欧洲是 250；两个都不算饭菜里的镁，欧洲那张表也没写甘氨酸镁算不算在内。258 对你合不合适，带着两个瓶子去问。」
   → **「这瓶加上复合维生素，一天一共约 258 毫克镁。这个数合不合适，带着两个瓶子问药师。」**
4. Article, fish oil: 「毛重和净重这个比法有一处不贴切：称东西时去掉的是包装，鱼油里 EPA、DHA 以外的那部分也是油，一样吃进肚子。净重高，说的是同样的量少吞几粒，没有说更好。」
   → **「不过毛重去掉的是包装，这里去不掉：剩下的也是油，一样吃进肚子。」**
5. Article, fish oil, the research paragraph from 「这一点有研究可以对照。」 to 「两项我们都只读到摘要。」
   → **「研究里说的「每天多少」，数的也是 EPA 加 DHA 这一层。有一份把七项大试验合起来看的分析发现，吃鱼油的人里，房颤（心跳乱了节奏的一种）稍多一点。另一项试验里，每一千人出现房颤的是 37 个，没吃鱼油的是 34 个，这点差别分不清是不是碰巧。心脏或心跳有过问题，把你这瓶的数带给医生看。」** Then move it up, and end the article on the bottle: **「你这瓶的三个数，就印在背面那张表里。」**

## 8. Before this becomes the pattern for the other three
**Must change**
1. Count the sheet honestly: everything she reads, box and link included, inside 180 字. At most three numbers on a sheet. Magnesium needs to lose about 100 字, fish oil about 40.
2. One caveat sentence per supplement, said once, in that supplement's own words. No 「不等于更好 / 说明不了哪种更好」 refrain.
3. Rewrite the fish oil Today line and sheet opening so no depth leads with three English terms; explain Omega-3 where it first appears.
4. Fix the two links that mislead (「只有三百」 on a 640 bottle; the 25-字 magnesium link) and the two auditor-style source lines.
5. Cap the article box at three short lines and no regulators' limits; one heading that matches who is to be asked. The story must begin on the first screen.
6. Do not end an article on trial statistics. End fish oil on the bottle; end magnesium on her three capsules (「所以三粒就三粒：多出来的是搭档，不是镁。」), not on a second shelf-skill sentence.
7. Figure fixes: one scale per figure in every state (fish oil two-softgel view); SVG text at 14 px or more; a visible cue that the buttons can be tapped; `aria-live` on the changing caption.
8. Keep 「我们」 to one appearance per piece; "what we read and did not read" lives in 这篇依据什么.
**Do not copy to the others**
- The question-title on both sheet and article. Rotate the openings as 01 §4.4 says; the next piece should open on a scene or a plain fact.
- 「先找…那一行，再看那是几粒的量」 as an ending, and 「容易看岔」 as a paragraph opener.
- The label-reading angle itself. Two of five supplements are now 名字 pieces about reading a number; the next three should take 路线, 讲究 or 误会.
- An interactive toggle in every figure. The cart earns it; the fish oil toggle barely does. A static picture is allowed.
- The sheep in every figure. Where it only stands there, leave it out.
- The fixed ten-part sheet skeleton. Keep the fixed place for the question box; let everything else follow the piece.
