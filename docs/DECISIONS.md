# Decisions

- 2026-12-22 · Build self-service with manually assisted research
  - Decision: Design the self-service experience for a general user; research, verification and scheduling are done by hand at first.
  - Why: You want to validate a potentially scalable product, with your mom as the first real user and not the architectural limit.
  - Not: Family-first reminder app (fastest for one user, narrow learning)
  - Not: Fully automated organizer (scales, months before a first user, errors reach users unchecked)
  - Scope: Product
  - Source: conversation

- 2026-12-22 · Support "myself" and "someone I care about"
  - Decision: Both setups share one product logic; the family experience is optional.
  - Why: Family Mode should be optional.
  - Scope: Setup
  - Source: conversation

- 2026-12-22 · Start as a mobile-first Progressive Web App
  - Decision: Build a web app that installs to the home screen, for iPhone and Android browsers, prioritizing an iPhone 14 and Simplified Chinese.
  - Why: reason not given
  - Not: Native iPhone app (alarm-style ring; needs Xcode and a $99 yearly Apple membership)
  - Scope: Platform
  - Source: conversation

- 2026-12-22 · Keep prototype data on the device
  - Decision: Iteration 1 has no backend, accounts, paid APIs or public deployment, and sends no health information or photos to external services.
  - Why: reason not given
  - Scope: Data
  - Source: conversation

- 2026-12-22 · Mark every amount as sample, unverified or confirmed
  - Decision: An amount that was not checked against the bottle is labeled and never shown as a medical instruction.
  - Why: reason not given
  - Scope: Supplement cards
  - Source: conversation

- 2026-12-22 · Organize the app around Today and Journal
  - Decision: Today (the daily reminder) and Journal (profiles, explanations, rationale, history) are the only permanent destinations; other experiences are contextual flows.
  - Why: reason not given
  - Scope: Navigation
  - Source: conversation

- 2026-12-22 · Agree the visual direction before styling screens
  - Decision: A shared design system comes from the approved visual direction and UX structure before either page is styled.
  - Why: You are not settled on the visual ideas yet.
  - Scope: Design system
  - Source: conversation

- 2026-12-22 · Use Playful Editorial Minimalism as the visual direction
  - Decision: A white or neutral canvas, selective high-saturation accents, expressive typography, editorial composition, flat surfaces and an illustration-led identity influenced by the dusty-pink sheep.
  - Why: It should feel like a beautifully art-directed independent digital publication with the simplicity of a daily utility.
  - Not: Lilac and blush on near-white, as in the first sketches (you were not settled on it)
  - Not: Three directions side by side (you chose the direction yourself)
  - Scope: Design system
  - Source: conversation

- 2026-12-22 · Explain supplements beyond the label, with sources
  - Decision: The app explains what a nutrient does and what evidence supports, in three depths (one line on Today, a short sheet, a Journal article), each with its source. It separates what a nutrient does, whether supplementing helps, what is known about this person and what is uncertain.
  - Why: After a month, someone should be able to explain in their own words why they take each supplement, and know what to ask a doctor or pharmacist.
  - Not: Unsupported health claims or personalized medical prescriptions
  - Replaces: the "stay inside the label" condition of "Build self-service with manually assisted research"
  - Scope: Supplement details, Today, Journal
  - Source: conversation

- 2026-12-22 · Define the product by Understand, Follow and Connect
  - Decision: Understanding and daily execution have equal priority; family connection is optional sharing with explicit consent. Navigation stays Today and Journal.
  - Why: reason not given
  - Scope: Product
  - Source: conversation

- 2026-12-22 · Track each supplement with its own checkbox on a daily timeline
  - Decision: Today is a scrollable timeline; each supplement is recorded individually with its actual time. An unrecorded supplement is never assumed missed.
  - Why: reason not given
  - Not: One tap that marks a whole group (the UX wireframes' proposal)
  - Scope: Today
  - Source: conversation

- 2026-12-22 · Draw illustrations in the Rainy Day pen-line language
  - Decision: Thin imperfect black outlines on white, with one unexpected detail colored in bubblegum pink, cornflower blue, butter yellow or occasional sage green; deadpan faces, gentle humor, handwritten lettering. The sheep stays the central character, redrawn in this language, and interacts with type, navigation, the timeline and checkboxes.
  - Why: It should feel like an independent illustrator collaborated with a meticulous editorial designer on a very simple daily utility.
  - Not: Fully colored cartoon characters, pastel wellness looks, repeated mascot stickers
  - Replaces: the dusty-pink sheep as the illustration reference in "Use Playful Editorial Minimalism as the visual direction"; its layout, whitespace and typography direction stay
  - Scope: Design system
  - Source: conversation

- 2026-12-22 · Show each product as a clean cutout with recorded provenance
  - Decision: Every supplement image is an isolated bottle on a transparent background, from a verified official image of the exact product, or else the person's own photo with its background removed. Each image records its source and usage rights. Search uses product names, never the person's photo.
  - Why: Rectangular crops of the original photo break the visual consistency, particularly on colored backgrounds.
  - Not: A similar-looking different product; packaging or label text invented by generative AI
  - Not: Treating an image match as verification of dose or formulation
  - Scope: Product imagery, all screens
  - Source: conversation

- 2026-12-22 · Let the sheep's motion carry time, progress, reminders and family messages
  - Decision: The sheep sleeps on the time, wakes with a yellow trumpet for a reminder, walks the timeline, reacts to each checkbox, celebrates a finished routine, delivers a family envelope and sleeps at day's end. Motion never delays a tap, respects reduced motion and plays silently. It is reviewed as an isolated prototype before it enters the app.
  - Why: The sheep is a recurring character that lives inside the product.
  - Not: Bouncing icons, heavy confetti, repeating loops
  - Scope: Today, notifications
  - Source: conversation

- 2026-12-22 · Name the product 「记得咩？」
  - Decision: The product is called 「记得咩？」, with the tagline "记得吃，也记得有人惦记你。" The voice is warm, understated and slightly mischievous: affectionate without sentimentality, playful without being childish, never guilt-inducing or patronizing, in natural conversational Chinese. Sheep wordplay is used sparingly.
  - Why: The name combines an everyday reminder with the sound of a sheep, and carries the meaning of someone remembering and caring about you.
  - Not: "pill-reminder" and "保健品小管家" (working names); forcing "咩" into every sentence
  - Scope: Brand, all user-facing text
  - Source: conversation

- 2026-12-22 · Accept a label revision of the same product as its image
  - Decision: The magnesium bottle keeps the retailer image, which is the same product, strength and count with a differently worded benefit line. The registry marks it as a label revision.
  - Why: reason not given
  - Not: A cutout from your own photo
  - Scope: Product imagery
  - Source: conversation

- 2026-12-22 · Add long-term supplement planning and safety education
  - Decision: Journal gains 我的补充计划: per supplement, the reason, start, schedule, planned duration, review date, end date, status, open questions and schedule changes, for ongoing, fixed-duration, clinician-directed recurring and as-needed plans. Supplement details answer safety questions in everyday language with sources and explicit uncertainty. A whole-routine review covers duplicates, cumulative confirmed intake, upper limits, documented interactions and missing information. Optional, user-initiated context updates (menstruation, pregnancy, new medicine, surgery, new symptoms) ask only relevant follow-ups. Today shows only immediately relevant precautions and upcoming reviews.
  - Why: The product answered what to take today; people also need to know whether it could harm them, how long they have taken it and when to reassess.
  - Not: Invented cycling schedules, or assuming a supplement should stop after a set time
  - Not: An overall numerical safety score, or treating an incomplete check as safe
  - Not: A full menstrual tracker; changing doses or pausing because of menstrual status alone
  - Not: Sharing sensitive context with family by default
  - Scope: Journal, supplement details, onboarding, Today
  - Source: conversation

- 2026-12-22 · Rebuild onboarding in three stages, in a separate preview
  - Decision: A revised first-time flow runs at /onboarding-2 beside the existing one: add supplements, review the identified products, personalize the routine, then the proposed routine shown in the real Today layout with verification as part of that review. Optional personalization and family sharing move to later. Copy is cut to short, natural Chinese, with one demo-mode indicator in place of repeated explanations.
  - Why: The first version had too much friction, too much explanatory copy and overly heavy type, and did not feel clear, effortless or premium.
  - Not: Removing safety checks to reduce the number of screens
  - Not: New features at this stage
  - Scope: Onboarding
  - Source: conversation

- 2026-12-22 · Keep serif type for the wordmark and editorial moments only
  - Decision: Functional interface text uses PingFang SC (the system sans-serif): page headings 26–28px semibold, question labels 18–20px medium, body 16–17px, secondary 14–15px, buttons 17px medium. The expressive serif stays for the 记得咩？ wordmark (40–44px) and occasional editorial moments. Not every heading or option is bold; heavy black dividers give way to spacing and alignment.
  - Why: The heavy serif was overused.
  - Scope: Onboarding first; other screens when you ask
  - Source: conversation

- 2026-12-22 · Calm the visual hierarchy of Today and Journal, in a separate preview
  - Decision: An alternative Today and Journal run beside the current ones with all functions kept. Today: one compact date row, a short greeting with progress, one small sheep, the current group actionable at once, a small timeline accent in place of the full-width yellow band, later groups compact and expandable. Journal: a small masthead, a compact profile entry, a simple seven-day strip, equal rows for every supplement, family sharing as one row while inactive. Functional text uses the system sans-serif (page title 28–32px, section heading 19–22px, timeline time 22–24px, product name 17–18px, body 16–17px, secondary 14–15px); serif only in selective expressive moments. The current design is not discarded.
  - Why: The interface was visually exhausting: too many elements competed for attention and the primary tasks sat below decorative content.
  - Not: Removing any existing function
  - Not: Presenting an unverified amount as an instruction
  - Scope: Today and Journal previews; onboarding already follows the type rule
  - Source: conversation
  - Replaces: the "Onboarding first" scope of "Keep serif type for the wordmark and editorial moments only"

- 2026-12-23 · Use a rounder, handwritten-feeling typeface, and keep the sheep interacting with the type
  - Decision: The revised Today and Journal move from the phone's system font to a rounder, handwritten-feeling Chinese typeface, chosen from candidates shown side by side. The revised Today keeps the clarity of the second version and brings back the first version's sheep standing on the large date, at a size that does not push the supplements down.
  - Why: You do not like the phone's own font and prefer rounder handwritten type. The second version is clearer, but the sheep interacting with the type in the first version is what you like most; it only took too much room.
  - Scope: Revised Today and Journal previews first
  - Source: conversation
  - Replaces: the system sans-serif (PingFang SC) part of "Keep serif type for the wordmark and editorial moments only" and of "Calm the visual hierarchy of Today and Journal, in a separate preview"

- 2026-12-23 · Nobody has to understand supplements already to use 记得咩？
  - Decision: Adding a supplement accepts three levels of knowledge: "I know the exact product" (search the brand, confirm the bottle); "I only know it is fish oil" (add it by kind now, fill in details later); "I know nothing" (take a photo for help identifying it). Incomplete information can be saved. An amount that nobody confirmed is never generated automatically.
  - Why: A product that helps people understand supplements must not require them to understand supplements first. You called this the most important product design principle of 记得咩？.
  - Not: Treating a generic ingredient as a specific product, formulation or dose
  - Scope: Whole product; onboarding first
  - Source: conversation

- 2026-12-23 · Pair typefaces by role, with handwriting only in emotional moments
  - Decision: Brand logo keeps the current expressive Songti-style serif. Dates and times use a numeral face with character. Supplement names use a medium-weight rounded face. Body text and amounts use a clear, slightly rounded face. What the sheep says uses handwriting. The revised Today header is the sheep standing on a 48–56px date, about 120px tall in all, and the first screen puts the supplements to take now ahead of fitting all three time groups.
  - Why: Handwriting only where there is feeling keeps the warmth without looking childish; fitting three groups into one screen would cost readability.
  - Scope: Revised Today and Journal previews first
  - Source: conversation
  - Replaces: the single-typeface wording of "Use a rounder, handwritten-feeling typeface, and keep the sheep interacting with the type"

- 2026-12-23 · Structure each supplement explanation around the reader's questions, with optional personalization
  - Decision: Each explanation follows nine parts in order: what it is and does; why people take it; which benefits are realistically supported; how someone might judge whether it helps; how to take it by verified directions; possible harms and precautions; long-term use and reasons to reassess; interesting science and label-reading skills; sources and last review date. Safety information is visible at once; everything else opens on demand. The first time someone opens a supplement they may answer "你当初为什么开始吃它？" (doctor, family, a specific goal, "其实我也不太清楚"); the answer only reorders what is shown first.
  - Why: The product should work for different people with different motivations, and chemistry or label arithmetic must earn its place through relevance to the reader's decisions.
  - Not: Another mandatory onboarding step; changing the scientific evidence by the answer; inferring that the person needs the supplement
  - Scope: Supplement explanations at all three depths; fish oil and magnesium first, as a proposal until reviewed
  - Source: conversation

- 2026-12-23 · Make the revised onboarding, Today and Journal the one product preview, in typeface set A
  - Decision: The revised onboarding, the Today with the small sheep header and the revised Journal become the product at the main addresses, as one coherent local preview. Typeface set A is used: Fraunces for dates and times, Resource Han Rounded for names and body, Yozai handwriting for the sheep's words, the current serif for the logo. The earlier screens stay in the code, unlinked, until you say to remove them.
  - Why: You want to experience the product as a whole, not as disconnected preview pages.
  - Not: Sets B and C; more separate preview pages
  - Scope: Whole product, local preview only
  - Source: conversation
  - Replaces: "in a separate preview" of "Calm the visual hierarchy of Today and Journal, in a separate preview", and the preview-only status of the revised onboarding

- 2026-12-23 · Put revision 3.2 of the fish oil and magnesium explanations into the local prototype
  - Decision: Revision 3.2 replaces the earlier fish oil and magnesium text in the local prototype. Health claims that are not verified stay out of the normal experience. The app gives no personalized medical recommendation. A professional review stays a requirement before any release.
  - Why: reason not given
  - Not: Waiting for a pharmacist before the local prototype changes
  - Scope: Fish oil and magnesium explanations, local prototype only
  - Source: conversation
  - Replaces: "Do not replace the existing content until I have reviewed these two examples"

- 2026-12-23 · Use the sheep micro-interactions in the product where they improve the experience
  - Decision: The existing sheep micro-interactions go into the product where they help. Each is short, optional and never blocks an action.
  - Why: reason not given
  - Not: Keeping motion only in the prototype page
  - Scope: Onboarding, Today, Journal
  - Source: conversation
  - Replaces: "Do not integrate into production until I have reviewed the motion prototype"

- 2026-12-23 · Build the first four steps of the evidence layer, with six rules for evidence
  - Decision: Steps 1 to 4 of the evidence architecture are built now, incrementally and without changing a screen: sources, ingredients, reference values with a comparison function, and sentence templates with a check against reassuring wording. Six rules apply. A study read only as an abstract may be stored for research, but never supports a health conclusion shown to the user by itself. Manufacturer instructions, scientific evidence, personal context and the user's own plans are kept separate. Uncertainty is preserved without hiding a warning that may matter. Safety-critical content needs a qualified professional review before public release. Source updates, corrections and retractions are tracked. Automated tests enforce traceability and are not scientific validation.
  - Why: reason not given
  - Not: Waiting until after the iPhone test; showing abstract-only findings as support, even when marked
  - Scope: Evidence data and logic; no screen changes in these steps
  - Source: conversation

- 2026-12-23 · Judge product recognition by the original experience, not by database size
  - Decision: Recognition is measured against the original experience: photographing several bottles together and understanding what they are. Barcode scanning is one input method among others. The priorities are exact product and variant matching, Chinese and English aliases, typo-tolerant search, clear recovery when recognition fails, keeping partially entered information, separating confirmed matches from candidates, and preventing a wrong picture, product or dose from being substituted. A small independent benchmark reports real results.
  - Why: "Database size is not the success metric."
  - Not: Paid services, uploading personal data, a native app
  - Scope: Adding supplements
  - Source: conversation

- 2026-12-23 · Freeze the V1 scope and deliver a working version first
  - Decision: The V1 scope is frozen at the seven journeys listed in STATUS.md. A working, integrated version on the iPhone comes before finishing every workstream. At most three implementation helpers run at once; no new research or review helper starts unless a concrete open problem needs one. STATUS.md and HANDOFF.md are kept current with the tested commit.
  - Why: "Your primary objective is to get a usable, integrated version into my hands as quickly as possible."
  - Not: New features; more disconnected prototypes; repeated reviews of the same material
  - Scope: Whole project until V1 is complete or blocked
  - Source: conversation

- 2026-12-23 · Declutter Today and the Journal: serif mastheads, one status per row, a coloured timeline
  - Decision: Today and the Journal keep their layout and lose boxes, row lines and most underlines. Date, times and headings use the serif face; names and body stay rounded. The timeline is a thin grey line with coloured nodes: butter for morning, pink for afternoon, blue for evening, sage for done. Each row shows one main status. A small amber information icon marks a supplement with pharmacist questions and opens them; important safety warnings stay visible. A verified amount is always shown on Today with its instructions. The bottle and the name both open the details.
  - Why: "保留现有设计的 80%，做一次 visual decluttering（视觉减负）就够了。" "Do not sacrifice essential execution information for visual simplicity."
  - Not: A new visual direction; boxes and card grids; the large first-version date header; a colour block per time slot
  - Scope: Today, Journal, shared tokens
  - Source: conversation
  - Replaces: "Typeface set A" for dates, times and headings; the Today explanation line shown on each row; pink for articles and blue for the Journal as colour meanings

- 2026-12-23 · Move the Today timeline with scrolling: gradient line, highlighter strokes, a sleeping sheep
  - Decision: On Today a coloured line draws along the timeline as the page scrolls and reverses on the way up. Each time gets a highlighter stroke in its colour when its group is read. A node pops once when passed. In the evening group a sleeping sheep rests at the end of the timeline. Scrolling never changes a record, a reminder or the mark of the real current time. All of it follows the 小羊动一动 switch and the reduce-motion setting.
  - Why: "I want to physically scroll through each version and feel the difference." Chosen after the preview: "B + sleeping sheep".
  - Not: The afternoon sheep peeking at the pink node; scroll snapping; animated product pictures or body text
  - Scope: Today
  - Source: conversation

- 2026-12-23 · Refine the Today motion: a travelling drop of colour, one highlight for now, a sheep that seems alive
  - Decision: The timeline stays a thin light grey line. A short, soft gradient travels along it with the reading position, shifting between butter, pink and blue, and does not stay behind. Only the group of the real current time has a highlighter stroke; scrolling past another group leaves none. The sheep rests on top of the date: it breathes, now and then moves an ear or blinks at irregular times, wakes briefly when a supplement is ticked, and stretches and settles when the day is complete. Its parts move one by one; the whole drawing is never scaled or bounced. A node gives one small soft response when it enters the reading area. Timeline elements never overlap the navigation.
  - Why: "The current animations feel a little mechanical and decorative. I want something more organic, subtle and alive." "The animation should feel like a little discovery, not a performance."
  - Not: A line that stays filled with the gradient; a highlight on every time that was scrolled past; glow, neon or strong saturation; repeating loops that distract; more A/B/C rounds
  - Scope: Today
  - Source: conversation
  - Replaces: "Move the Today timeline with scrolling: gradient line, highlighter strokes, a sleeping sheep" for the filled line, the per-group highlighter strokes and the sheep at the end of the timeline

- 2026-12-23 · Show the current time on Today without a highlighter stroke
  - Decision: No time on the Today timeline has a highlighter stroke, the current time included. The current time is shown by its coloured node, the travelling gradient and the type hierarchy. The yellow highlighter stays under the selected tab of the bottom navigation only.
  - Why: reason not given
  - Not: A highlighter under the current time; a highlighter under any time that was scrolled past
  - Scope: Today timeline
  - Source: conversation
  - Replaces: "Refine the Today motion: a travelling drop of colour, one highlight for now, a sheep that seems alive" for the highlighter stroke under the current time

- 2026-12-23 · Draw the Today timeline as a hand-drawn line that fills with colour
  - Decision: The Today timeline is a hand-drawn, slightly uneven pen line. As the page scrolls the whole line fills with colour along its length, from butter through pink to blue, and unfills on the way back up.
  - Why: "感觉好像是好丑。我喜欢之前那种手绘的……就是整个线都会变成彩色这种。"
  - Not: A straight, even line; a short patch of colour that travels and leaves the rest grey
  - Scope: Today timeline
  - Source: conversation
  - Replaces: "Refine the Today motion: a travelling drop of colour, one highlight for now, a sheep that seems alive" for the thin grey line with a travelling gradient

- 2026-12-23 · Keep each Today timeline node in its own colour when its group is done
  - Decision: The morning node stays butter, the afternoon node pink and the evening node blue, also when every supplement of the group is recorded. Completion is shown by the ticks and the count beside the time.
  - Why: "因为它这个线的渐变是黄、粉、蓝呀，所以我觉得它那个也应该是黄、粉、蓝呀。"
  - Not: A node that turns sage when its group is complete
  - Scope: Today timeline
  - Source: conversation
  - Replaces: "Declutter Today and the Journal: serif mastheads, one status per row, a coloured timeline" for sage as the node colour of a finished group

- 2026-12-23 · Keep the sheep standing on the date; it sleeps only when the day is recorded
  - Decision: On Today the sheep stands on the date as before, with its cup, at the same size and place. It breathes, now and then blinks or moves an ear, and looks up when a supplement is ticked. When everything for the day is recorded it stretches and lies down asleep.
  - Why: reason not given ("换回之前的。")
  - Not: A small sheep lying asleep on top of the date all day
  - Scope: Today header
  - Source: conversation
  - Replaces: "Refine the Today motion: a travelling drop of colour, one highlight for now, a sheep that seems alive" for the sheep resting asleep on top of the date

- 2026-12-23 · Start new users in setup, and keep the demo apart
  - Decision: Someone without a routine enters setup automatically and resumes at the last screen. Someone with a routine goes to Today. The sample supplements are an explicit optional demo with storage of its own; its records never reach the real ones.
  - Why: A new user landed on Today with sample supplements, and setup was hidden behind a small link.
  - Not: Sample supplements as the first thing a new user sees
  - Scope: Entry to the app, setup, demo
  - Source: conversation

- 2026-12-23 · Label family sharing as a preview until it is real
  - Decision: No switch or wording may suggest that a family member receives anything. The page is labelled 尚未开放. Cross-device sharing by consent is a future milestone; no cloud infrastructure is built now.
  - Why: The feature is entirely local and simulated.
  - Not: A sharing switch that sends nothing
  - Scope: Family sharing
  - Source: conversation

- 2026-12-23 · Let a confirmed schedule decide which days ask and remind
  - Decision: A supplement can be planned daily, on chosen weekdays, for a fixed time, in cycles, when needed, or with its duration or its days not known yet. The person types every length and date, sees a month preview, and confirms. A confirmed complete cycle continues by itself after a pause. A pause by hand never ends by itself: on a day the person chose, the app asks. A schedule whose days are not known is never read as daily. Earlier versions are kept, so past days are not rewritten.
  - Why: "Never invent cycle lengths or assume supplements require scheduled breaks." "If the user explicitly confirmed a complete recurring cycle, follow that schedule. Otherwise, ask for confirmation before resuming after a pause." "an unknown or unconfirmed supplement schedule must never default to daily reminders."
  - Not: An end date typed on its own changing the days
  - Not: A daily calendar alarm for something that is not taken every day
  - Scope: Plans, Today, Journal, reminders, calendar export
  - Source: conversation (first quote); the owner's words as passed on by the release and iOS sessions (second and third)
  - Replaces: "Not: Invented cycling schedules" stays true; the rule that no plan ever changes the days does not

- 2026-12-23 · Record period dates as optional private context
  - Decision: Start and end dates may be typed under 用药与健康状况, with what a clinician said in the person's own words. They show in the month and choose which sourced questions are listed. Nothing is predicted, and no schedule, reminder or amount changes. They are never in the family summary, a reminder, the calendar file or an address.
  - Why: "Never automatically stop, resume or modify intake based solely on menstruation or predicted dates." "Do not build a full period-tracking application."
  - Scope: Health context, records
  - Source: conversation

- 2026-12-23 · Use the proposal's home pages, with the sheep on the date and the coloured line kept
  - Decision: On Today every group is open, with a smaller bottle, the amount beside the name and one line about the supplement. The header, the sheep standing on the date and the hand-drawn yellow, pink and blue line stay as they were. 我的手记 shows the week, the plans, every supplement with its time and amount, one card for the combination, then 个人信息 and 偏好设置. An unchecked amount follows "Show an unchecked amount only where it is checked".
  - Why: The owner prefers the proposal's home pages and finds 我的手记 clearer there.
  - Not: The proposal's own header and gradient on Today
  - Scope: Today, Journal
  - Source: conversation
  - Replaces: groups folded into one line on Today; the words 没认准 on the rows of 我的手记, now 待确认产品 as in the proposal (Today and the sheets keep their own words)

- 2026-12-23 · Treat a supplement without a confirmed schedule as not confirmed, never as daily
  - Decision: A supplement saved before schedules existed, or left open in setup, stays on Today and can be recorded as before. It gives no reminder of any kind, no calendar alarm and no future planned day until the person confirms its days: 每天 for one or for all shown, or another pattern, at the top of 服用计划. Today says so once on top when reminders are on, and in one line under the list until it is done. The last setup step and the add screen ask 哪几天服用 as an optional question (每天, 需要时, 还没定); 还没定 keeps it off the day's line. Anything outside the screens reads `scheduleState` in `src/lib/day.ts`, and only "due" may remind or complete a group.
  - Why: "an unknown or unconfirmed supplement schedule must never default to daily reminders."
  - Not: Reading a routine confirmed before schedules existed as "every day"
  - Scope: Reminders, Today, Journal, setup, calendar export, phone app
  - Source: the owner's words as passed on by the release session, which made this choice as delivery owner. The owner then confirmed it directly: "Unconfirmed schedules must never default to daily reminders. Users can still save the supplement and access its information without setting a schedule."

- 2026-12-23 · Share a picture with the family instead of connecting phones
  - Decision: 分享给家人 makes a small picture and its text on this phone: today, the last 7 days, or a chosen range of up to 31 days. It shows counts only: planned, recorded, taken, skipped, unsure and not recorded. A supplement's name appears only when it is picked for that one picture; the choice is not kept. Medicines, amounts, conditions, period dates, reasons and notes can never appear. It is shown before it is saved, copied or handed to the phone's own share sheet. Nothing is sent by itself.
  - Why: "No accounts, invitations, remote access, binding codes, cloud DB." Not recorded is not the same as missed.
  - Not: A family account, a connection between phones
  - Scope: Family sharing
  - Source: conversation (delivery brief)
  - Replaces: Label family sharing as a preview until it is real (its rule that nothing may suggest something was sent stays)

- 2026-12-23 · Back up to a file the person keeps
  - Decision: 备份与恢复 writes everything to one file, with an optional password. Restoring first shows what is in the file and what would change, then offers to add what is missing (records already on this phone always stay) or to replace, with a way back. The app itself sends the file nowhere.
  - Why: "Never silently overwrite newer records." Records live on one phone only.
  - Not: Cloud backup now; the options are in `docs/CLOUD-BACKUP.md`
  - Scope: Data
  - Source: conversation (delivery brief)

- 2026-12-23 · Ask how to address someone, and never default to 妈
  - Decision: 妈妈 and 妈咪 are offered, any other form can be typed, and empty means no form of address. The old default 妈 in saved data becomes 妈妈 once.
  - Why: "Use 妈妈 or 妈咪 for my family's selected address. Never default to 妈."
  - Scope: Greetings, reminders
  - Source: conversation (delivery brief)

- 2026-12-23 · Count amounts typed from the facts panel as checked
  - Decision: The amounts in the facts panel can be copied from the bottle, one by one. Only what was filled in counts as checked in 我的补剂搭配; empty stays unknown. A new bottle clears them.
  - Why: Every recommended action must lead to the form that settles it.
  - Scope: Supplement page, 我的补剂搭配
  - Source: delivery owner, from the brief; reversible

- 2026-12-23 · Show an unchecked amount only where it is checked
  - Decision: Until the person has compared the amount with the bottle, Today shows 核对用量 › in its place, and 我的手记, the supplement's page, its sheet and the setup draft say 用量待核对. The number itself stands only on the screen where it is checked. A confirmed amount and its instructions stay on Today as they were.
  - Why: "For unverified amounts, please show “核对用量 ›” on Today, and keep the unverified number inside the verification screen only." "Preserve confirmed amounts and instructions on Today."
  - Not: A dotted number, or a number with 待核对 beside it
  - Open: explanation texts in `explain.ts` and `literacy.ts` still quote public label directions such as 每日两粒, marked as not checked. They are being changed on `claude/evidence-v2`.
  - Scope: Today, Journal, supplement pages, setup
  - Source: conversation
  - Replaces: the dotted unchecked amount in "Use the proposal's home pages, with the sheep on the date and the coloured line kept"

- 2026-12-23 · Keep sources in one closed list at the end of a page
  - Decision: No source number, 来源 line or kind label stands in or under the text any more. Each supplement page, its sheet on Today, 我的补剂搭配 and the period notes end with one closed 参考资料: every source with its link, what it is used for, and 来源未核对 where nobody read the original. Safety text and 未核对 about the person's own bottle stay where they are.
  - Why: "我不想要哪里都是饮用 很distracting" (饮用 read as 引用, citations).
  - Not: Removing the sources; the numbers and links stay in the data
  - Scope: Supplement pages, Today's sheet, combination page, health context
  - Source: conversation

- 2026-12-23 · Build the iPhone app around the same web screens, with reminders in Swift
  - Decision: Capacitor carries the exported web app; Swift plans the notifications and answers their buttons. The web store stays the only record. The web app is unchanged in a browser.
  - Why: "Integrate the latest stable web application into the native iPhone app." "Connect the native notification actions to the actual Today and Journal records, with one consistent source of truth."
  - Not: Rewriting the screens in Swift; a paid membership, a server or the App Store for now
  - Scope: iPhone app
  - Source: conversation

- 2026-12-23 · Complete a group from the lock screen only when everything in it is checked
  - Decision: ✓ 都吃好啦 is there only when every supplement left is identified and its amount checked; otherwise 查看并记录. Tapping the notification never records. Before reminders are first turned on the person chooses what the lock screen shows: names and checked amounts, names only, or no supplement content, each with a preview. Nothing is chosen in advance. An unchecked amount never shows.
  - Why: "[Supplement names and verified amounts]" as the reminder's text. "Allow verified amounts in notifications with explicit user-controlled privacy settings." "Never assume an unverified dose. Never automatically mark an uncertain item as taken. Provide a privacy option for lock-screen content."
  - Scope: iPhone app, reminders
  - Source: conversation. The three choices: "let users explicitly choose what appears on the lock screen", as passed on by the release session.

- 2026-12-23 · Offer reminders after setup, then with one quiet line on Today
  - Decision: In the iPhone app the question opens once when setup ends, if something has confirmed days. Otherwise, and if it was only closed, Today keeps one quiet line, 到时间提醒你？. iOS asks for permission only after 打开提醒. 暂不需要, or turning reminders off later, ends the offer on that phone. If the phone refuses notifications while reminders are on, the line says so until it is solved.
  - Why: Reminders are off until chosen, and nobody would look for them in the settings.
  - Scope: iPhone app, Today
  - Source: delivery owner; reversible

- 2026-12-23 · Let the amount of a supplement the person added be checked too
  - Decision: One 核对用量 form serves every supplement. For one the person added, the fields start empty: they copy the number, the unit and the way of taking it from the bottle and confirm. Only then does the amount show on Today, in the Journal and, if they choose so, in a reminder. A new label, a changed amount, or taking it off the list and adding it again opens the check again.
  - Why: Before, only the five reference products could ever be checked, so an added supplement could never have a confirmed amount.
  - Not: Suggesting a number from a search result, a barcode or a photo
  - Scope: Today, Journal, setup, reminders
  - Source: delivery owner, from the brief ("Unverified amounts must never appear as instructions"); reversible

- 2026-12-23 · Say in words on Today when a supplement concerns a medicine the person takes
  - Decision: The row shows 与正在用的药有关，先问药师 when one of its questions is about a medicine they said they take. A mixture keeps the questions of every ingredient its name states.
  - Why: "Do not hide important safety warnings behind decorative icons or collapsed sections."
  - Scope: Today, supplement sheet, combination page
  - Source: conversation

- 2026-12-23 · Explanations state what was read, never how much to take
  - Decision: A store page may set a default time, never a fixed one. Reference values are compared per authority, and only a tolerable upper intake level is called 上限. Explanations never say how much to take. The guides per kind are general; a kind that is not certain has none and is shown as not looked up.
  - Why: The evidence work found these to be the points where a source could be read as an instruction.
  - Scope: Explanations, kind guides, combination page
  - Source: delivery owner, from the brief ("Keep confirmed, uncertain and missing information distinguishable"); reversible

- 2026-12-23 · Ask in setup about a medicine only when something in the list concerns it, also for added supplements
  - Decision: Blood thinners and blood pressure medicine are asked about when any supplement in the list has a question about them, by its bottle or by the kinds its name states. In the setup draft, questions about a medicine the person said they take start open.
  - Why: A list of only added supplements was never asked, so a warning about warfarin could stay general.
  - Scope: Setup
  - Source: delivery owner, from a walk-through; reversible

- 2026-12-23 · One version for the web and the iPhone
  - Decision: `claude/v2` holds everything, the iPhone app in `ios-app/` included. V1 stays as it was, with tags `checkpoint-v1-2026-12-23`, `checkpoint-v2-2026-12-23` and `checkpoint-v2-before-iphone-merge` to go back to.
  - Why: "Maintain one canonical integrated version. Preserve a rollback checkpoint."
  - Scope: Repository
  - Source: conversation

- 2026-12-23 · Fix what the independent review confirmed
  - Decision: A supplement deleted and added again has no confirmed days. A name with vitamin K (K1, K2, D3K2, MK-7) asks about blood thinners, and setup says when only part of a mixture was looked up. Restoring on a phone that is still in setup takes the settings of the file and keeps what was already added.
  - Why: Each could go wrong without anyone noticing: reminders nobody confirmed, a missing warfarin question, lost settings.
  - Scope: Schedules, medicine questions, restore
  - Source: independent review of c5afac7; reversible

- 2026-12-23 · Setup never says "nothing to ask" to someone on a medicine
  - Decision: When a medicine is taken, or may be, and no question is listed, the headline asks to see the pharmacist first.
  - Why: The app does not know which medicine it is. "目前没有要特别问药师的事" read as an all-clear.
  - Scope: Last page of setup
  - Source: final walk-through in the simulator; reversible

- 2026-12-23 · The installed web app with Web Push is the first way to reach the phone
  - Decision: The owner chose it over the iPhone app, which is kept unchanged. The push server stores the push address and times only; the phone writes every word. A tap opens the group, and 吃好啦 records.
  - Why: No $99 membership and no weekly reinstall; one address to send.
  - Scope: Delivery, reminders
  - Source: owner, brief of 2026-12-23. Hosting is recommended, not approved

- 2026-12-23 · Put a test release online at mie.rachelmiao.com
  - Decision: The web app runs on Cloudflare's free plan at a subdomain. It is a testing release: not promoted, hidden from search, and not presented as medically validated.
  - Why: To receive a real notification on the iPhone with the web app completely closed.
  - Not: A free pages.dev address
  - Not: Paid services, or moving the domain's nameservers
  - Scope: Delivery
  - Source: conversation

- 2026-12-23 · Publish drawn bottles instead of product photos
  - Decision: The public web app shows plain drawn bottles with blank labels, called illustrations. The local V2 and the iPhone app keep the recorded product images.
  - Why: The family's photos must not be public, and the shop pictures have no public usage rights.
  - Scope: Public web app
  - Source: conversation

- 2026-12-23 · Set up in three steps that decide as little as possible
  - Decision: The photo is read by itself, a proposed day is shown at once and can be changed, and the last step previews Today and the notification. Nothing found or proposed counts as confirmed.
  - Why: "The primary objective is to reduce user decisions and interactions, not simply reduce the number of screens."
  - Not: Touching each bottle before it is read (kept only for a bottle that was missed)
  - Not: Choosing a time and days for every supplement
  - Not: Weakening safety requirements to achieve simplicity
  - Scope: Setup
  - Source: conversation
  - Replaces: 2026-12-22 · Rebuild onboarding in three stages, in a separate preview
  - Details: `find-bottles.ts` groups the lines read into bottles, `first-day.ts` proposes the day. Medicines and pharmacist questions stand between the day and the question about days.

- 2026-12-23 · Ask once in setup whether everything is taken daily
  - Decision: 这些都是每天吃的吗？ has three answers: 是的, 有几样不一样, 还没确定. Only the exceptions are set one by one, and an open answer gives no reminder.
  - Why: "Unknown schedules must never default to daily reminders."
  - Scope: Setup, reminders
  - Source: conversation

- 2026-12-23 · Move "as needed" to the advanced plan settings
  - Decision: 需要时 is no longer part of setup. In the plan settings it is called 只记录，不提醒.
  - Why: reason not given
  - Scope: Setup, supplement plan
  - Source: conversation

- 2026-12-23 · Turn on reminders in the last step of setup
  - Decision: The last step previews the notification. The person chooses whether names show on the locked phone, then presses 打开提醒, and only then the phone asks for permission. Without it, Today keeps its one quiet line.
  - Why: "Let the user enable reminders directly. Request notification permission only after explicit action."
  - Scope: Setup, reminders
  - Source: conversation
  - Replaces: 2026-12-23 · Offer reminders after setup, then with one quiet line on Today

- 2026-12-23 · Give each setup step one task, in the structure of your sketch
  - Decision: Step 1 compares the bottles in a plain list with the photo closed. Step 2 shows one line per time and asks about daily use with two options, and 还没定，稍后再选 stands under the button. Step 3 shows only the notification and the choice to turn it on; the preview of Today is gone. Type, colours, radius and the person's own bottle photos stay as they are.
  - Why: "还是有点不清楚" (still a bit unclear)
  - Not: The serif headings and the product pictures of the sketch
  - Not: Leaving out the medicine question and the pharmacist questions, which the sketch does not show
  - Not: Choosing 每天都吃 or the lock screen text in advance, as the sketch shows
  - Scope: Setup
  - Source: conversation, sketch of 2026-12-23
  - Replaces: the preview of Today in "Set up in three steps that decide as little as possible", and the three answers side by side in "Ask once in setup whether everything is taken daily"

- 2026-12-23 · Look up the label's directions and ask for a confirmation
  - Decision: The app looks up what the maker's label says for an identified product and shows it. The person confirms it in one tap, corrects it, or leaves it for later.
  - Why: "The app should do the research and preparation. The user should primarily confirm or correct the result." "我每次到底吃几粒？"
  - Not: An empty form to copy the bottle into
  - Not: Confirming an amount without the person, or making them confirm before they can go on
  - Scope: Setup, Today, Journal
  - Source: conversation
  - Details: `public/data/dsld-directions.tsv.gz` is built from the NIH label database by `scripts/dsld/`; the whole file is loaded, so a request never tells what somebody takes. Magnesium comes from the maker's page. Serving size, the number for a day, the number each time, and strength are kept apart. A day's number becomes one time only when it equals one serving, and the screen says so. Labels that disagree, or a maker that was not read, lead to a question about the bottle first. What the person takes and what the label says are saved apart (`fromLabel`).
  - Replaces: 2026-12-23 · Let the amount of a supplement the person added be checked too

- 2026-12-23 · Read the directions from a photo of the back
  - Decision: A photo of the back label is read on the device. Its words are shown beside the result, and nothing is saved until the person confirms.
  - Why: "If back-label recognition is not currently functional, investigate and implement a practical solution or clearly report its limitations. Do not simulate recognition."
  - Scope: Setup, Today, Journal
  - Source: conversation
  - Details: `src/lib/back-label.ts`. The photo is not kept. A number that was hardly legible is never turned into an amount.

- 2026-12-23 · Show how many on Today, or the way to find out
  - Decision: Under each name stands the confirmed amount, or 查看瓶身用量 › when there is a label to look at, or 补充用量 › when there is none. Unconfirmed numbers stay on the confirmation screen.
  - Why: "The dosage should be immediately visible once confirmed." "Remove unnecessary educational paragraphs from the Today list."
  - Not: More cards, explanations or confirmation screens
  - Scope: Today
  - Source: conversation
  - Details: The button counts what is left (这 4 样都吃了). The reminder's paragraph is gone; 稍后提醒 stands under the button where a later reminder can come. Safety lines stay.
  - Replaces: 2026-12-23 · Show an unchecked amount only where it is checked

- 2026-12-23 · Record what was taken without a confirmed amount
  - Decision: A supplement or a whole group can be recorded, also from the lock screen, when its amount is not confirmed. That confirms no amount.
  - Why: "Even if dosage information has not been verified. Recording an item as taken does not confirm its dosage."
  - Scope: Today, reminders, iPhone app
  - Source: conversation
  - Details: A bottle nobody is sure about still has no one-press record on the lock screen. Names and confirmed amounts are joined with " · ". Totals use confirmed amounts only.
  - Replaces: 2026-12-23 · Complete a group from the lock screen only when everything in it is checked

- 2026-12-23 · Explain supplements as an illustrated science magazine
  - Decision: A supplement opens a short first screen, then two to four questions as illustrated pieces, then an optional 看看研究怎么说 that shows what a study did and found.
  - Why: "The current content feels like a medical audit report." "Would my mother voluntarily tap another question because she genuinely wants to learn something?"
  - Not: Ten identical sections for every product; generic disclaimers after every paragraph; a new mascot; invented comparisons, breaks or doses
  - Scope: Magnesium, fish oil, vitamin D and vitamin K, in a local preview; the other supplements keep the earlier explanation until you have seen these four
  - Source: conversation
  - Details: `src/lib/reading.ts` (text, sources, study numbers), `src/features/reading/` (page and drawings). Warnings stay open on the first screen. The question 你当初为什么开始吃它？ is no longer asked for these supplements; earlier answers stay stored. A professional review stays a requirement before any release.
  - Replaces: 2026-12-23 · Structure each supplement explanation around the reader's questions
  - Replaces: 2026-12-23 · Put revision 3.2 of the fish oil and magnesium explanations into the local prototype (the text only)

- 2026-12-23 · Show what a supplement does and what studies found on its first screen
  - Decision: Every supplement answers at once, one sentence each: what it is and does in the body, then what taking it did in people. How a study was done, its numbers and its paper are behind 查看研究详情.
  - Why: "I do not want a list of questions that users must click through to discover what a supplement does. I want the ANSWER immediately visible." "The user should understand what this supplement is, what it may actually help with, and why we believe that, within 10 seconds of opening the page."
  - Not: Questions that must be opened; metaphors and storytelling; general physiology in place of a benefit; repeated disclaimers; positive conclusions a study does not support
  - Scope: All supplements the app can name and the five samples, on Today and Journal. A mixture such as D3+K2 has no explanation of its own.
  - Source: conversation
  - Details: `src/lib/readings.ts` (texts, studies), `src/lib/reading.ts` (rules), `src/features/reading/`. A line about a medicine you said you take, or are not sure about, stands above the answers; the others stand open below them. A professional review stays a requirement before any release.
  - Replaces: 2026-12-23 · Explain supplements as an illustrated science magazine

- 2026-12-23 · Explain fish oil and magnesium in plain words, without studies or numbers
  - Decision: The page says what it is, what it generally does and how that works, then what to watch for and why. No study, number or placebo comparison stands in the text. The sources are in the closed 参考资料.
  - Why: "The goal is to help the user to understand what, in general, this is, in a very intuitive way." "The current writing is scientifically cautious but educationally unhelpful." "They don't care about any fucking research with the numbers."
  - Not: Study summaries on the page; a list of what has not been proven; a benefit made larger than it is
  - Scope: Fish oil and magnesium. The other supplements keep the earlier texts until you have approved these two.
  - Source: conversation
  - Details: `plain` in `src/lib/reading.ts` and `src/lib/readings.ts`. Warnings stay open, with the reason for each.
  - Replaces: 2026-12-23 · Show what a supplement does and what studies found on its first screen (fish oil and magnesium only)

- 2026-12-23 · Explain every supplement in plain words, and keep the writing rules in one place
  - Decision: All 24 supplements use the form approved for fish oil and magnesium: what it is, what it does and why, what to watch for. The pages about single studies are removed. The rules are in `docs/WRITING.md`, and the tests refuse study language and numbers.
  - Why: "可以都按照这个修改。" "Set rules. … See the back and forth and use this as a trace, and set rules. From now on, we are not making the same mistake again."
  - Not: Study pages behind a button; a rule that exists only in a chat
  - Scope: Every text that explains a supplement, on Today and Journal, now and later
  - Source: conversation
  - Details: `src/lib/readings.ts`, `src/lib/reading.test.ts`, `src/features/reading/`. A small effect is said in one short phrase, and every warning stays open. A professional review stays a requirement before any release.
  - Replaces: 2026-12-23 · Show what a supplement does and what studies found on its first screen
  - Replaces: 2026-12-23 · Explain fish oil and magnesium in plain words, without studies or numbers (its scope)

- 2026-12-23 · Never repeat 帮助可能不大
  - Decision: The phrase is gone from every supplement. A small effect is said by the verb, such as 皮肤可能会润一点. Where people might rely on something that does little, the line says what to do instead.
  - Why: "帮助也可能不大。不要天天说这个。"
  - Not: A closing remark that repeats from page to page; an effect made larger than it is
  - Scope: Every text that explains a supplement
  - Source: conversation
  - Details: Rules 5 to 7 in `docs/WRITING.md`; `src/lib/reading.test.ts` refuses the phrase and any longer sentence part that stands on more than two pages.
  - Replaces: 2026-12-23 · Explain every supplement in plain words, and keep the writing rules in one place (only its line about a small effect)

- 2026-12-23 · Follow the owner's own 维生素 D and 茶氨酸 texts for every supplement
  - Decision: Each text gives a full definition, then the background, what the supplement does about it, and what that means for the body. Terms are used and explained at once. An effect that is not settled may say 部分研究发现，可能……, without numbers.
  - Why: "你的那个 logic 不对，整体。" "发现这是什么问题了吗？"
  - Not: Clipped, chatty sentences with steps left out; ingredient names without an explanation; saying what a product does not contain
  - Scope: All 24 supplements. The two texts you wrote are used word for word.
  - Source: conversation
  - Details: `docs/WRITING.md` holds both texts and the logic. `src/lib/reading.test.ts` checks the definition, the length, numbers, and phrases that repeat.
  - Replaces: 2026-12-23 · Explain every supplement in plain words, and keep the writing rules in one place (its short form, and its ban on mentioning a study at all)

- 2026-12-24 · Cut each bottle out of the person's own photo, on the phone
  - Decision: Every bottle photo is shown without its background. The rectangle appears at once and is replaced when the cutout is ready. Photos kept earlier are cut out as well.
  - Why: "你没有把它给一个一个抠出来，像个 sticker 一样。"
  - Not: Keep the rectangles; upload photos to a service; show a cutout that is not clean
  - Scope: Every place that shows the person's own bottle photo
  - Source: conversation
  - Details: SlimSAM-77 (Apache-2.0), 10.3 MB more to download. The size named before the first photo includes it, now 20 MB. `docs/BACKGROUND-REMOVAL.md` has the results and what is not tested.
  - Added later: beside the pictures the app says what to do about a poor cutout: put the bottle upright, photograph it again, and it is cut out anew. The newer photo replaces the older picture. Source: "如果 not satisfy 我的抠图的话，可以讲一下，让他重新端正地拍一下，然后会抠图。"

- 2026-12-24 · Place supplements by what they are taken for
  - Decision: The purpose decides the proposed time before convenience does. It ranks below safety, the confirmed bottle and a time the person chose. Fewer reminders come last.
  - Why: "The current scheduling algorithm appears to prioritize fewer reminder groups over the user's actual purpose."
  - Not: Assume that magnesium or theanine is taken for sleep; read a study protocol as the best time
  - Scope: Scheduling
  - Source: conversation
  - Details: `src/lib/timing.ts` holds the purposes, the reasons and the sources; `src/lib/first-day.ts` applies them. Only theanine and magnesium are asked about. Iron and calcium get a meal each.

- 2026-12-24 · Give 睡前 a time of its own
  - Decision: 睡前 is a fourth time of day, 30 minutes before the usual bedtime, or 22:00 when none is given. It belongs to the evening before, also after midnight.
  - Why: "Add a genuine 睡前 time slot, separate from dinner."
  - Not: Put a supplement there only because the time is free
  - Scope: Scheduling and reminders
  - Source: conversation
  - Details: It rings after the quiet hour has begun, once, and ends an hour after its time. `src/lib/night.ts`, `Rules.swift`, `docs/NOTIFICATIONS.md`.

- 2026-12-24 · Offer a new time, never move a confirmed one
  - Decision: On a day that is already set up, the app asks what the supplement is for and offers the time. Only a press moves it. A refusal is remembered.
  - Why: "Do not silently change existing confirmed schedules."
  - Scope: Scheduling
  - Source: conversation

- 2026-12-24 · Retry cutouts and keep the original photo
  - Decision: A bottle photo that was not cut out is tried again by itself. The original piece of the photo is kept, and 重新抠图 on the page of the bottle cuts it anew.
  - Why: "Automatically retry eligible existing photos without requiring the user to photograph everything again."
  - Not: Show another product picture in its place
  - Scope: Every place that shows the person's own bottle photo
  - Source: conversation
  - Details: At most three tries a day; a new version of the cutter tries every rectangle again. `src/lib/photos.ts`, `src/features/recognize/sticker.ts`.

- 2026-12-24 · Open the same detail page for every supplement
  - Decision: Every supplement opens one page with the same order, from Today and from the Journal, however it was added.
  - Why: "The user should never need to understand how the product was added to understand how to use it."
  - Not: Different layouts for the app's own bottles, typed entries and unrecognised bottles; a management tab before the explanation
  - Scope: Supplement details
  - Source: conversation
  - Details: `src/features/detail/Detail.tsx`. Warnings about the person's own medicines stand above the explanation. Time, name, picture, history and status are in one closed part at the end.

- 2026-12-24 · Give each tap in a list one meaning
  - Decision: Bottle or name opens the page, the book the explanation, the amber "i" the pharmacist questions, 核对用量 the amount check, and the box records or undoes.
  - Why: "These must have distinct, predictable purposes. Do not overload one icon with multiple meanings."
  - Not: 查看瓶身用量 and 补充用量 as two names for one action; an "i" that only says a supplement was not looked up
  - Scope: Today and Journal lists
  - Source: conversation
  - Details: `src/features/detail/marks.tsx`, `src/lib/marks.ts`, checked by `scripts/browser-checks/detail.mjs`. The book shows only when there is something to read.
  - Replaces: 2026-12-23 · Show how many on Today, or the way to find out (only its wording 查看瓶身用量 and 补充用量)

- 2026-12-24 · Attach explanations to ingredients, not to brands
  - Decision: An explanation is shown when the ingredient is established, for any brand. A mixture shows one for each ingredient. An ambiguous name shows none and offers identification.
  - Why: "An unfamiliar brand of L-theanine still receives L-theanine education when the ingredient is established." "Do not attach an article based on an ambiguous name alone."
  - Not: No explanation for mixtures; guessing fish oil from the word Omega-3
  - Scope: Every text that explains a supplement
  - Source: conversation
  - Details: `contentsOf` in `src/lib/kind-guide.ts`; the table is `docs/COVERAGE.md`. 虾青素 was added.
  - Replaces: 2026-12-23 · Show what a supplement does and what studies found on its first screen (only that a mixture gets no explanation)

- 2026-12-24 · Leave a supplement without a time when nothing is known
  - Decision: One rule places every supplement by its label, its ingredients, or what most labels say. With none of these it has no time and no reminder until the person chooses.
  - Why: "核心目标是让系统能够合理处理不同补剂，而不是只适用于我家的五瓶。有可靠信息就使用，没有就明确说明，不要强行给出建议。"
  - Not: Breakfast as the default for unknown supplements; a purpose that moves the time by itself; a question about purpose for each bottle in the setup; a new scheduling engine
  - Scope: Scheduling
  - Source: conversation
  - Details: `ruleFor` in `src/lib/timing.ts`, `src/lib/first-day.ts`, `src/lib/usual-times.json`, checked by `src/lib/any-supplement.test.ts`. Any supplement can be given a purpose where its time is changed; only magnesium and theanine then offer a time.
  - Replaces: 2026-12-24 · Place supplements by what they are taken for

- 2026-12-24 · Give each confirmed time of the day its own slot
  - Decision: A product confirmed as taken two, three or four times a day has that many time slots, each with its own reminder and record. A time that is not chosen yet is shown as missing on Today. The number of times goes down only when the person says so.
  - Why: "A product with confirmed twice-daily directions must support two separate time slots, reminders and independent records. Never silently reduce the frequency."
  - Not: Moving a time that is already set when the second one is added; planning a second time from a label that nobody compared with the bottle; "once a day" chosen in advance when an amount is entered by hand
  - Scope: Scheduling
  - Source: conversation
  - Details: `also` and `perDay` in `src/lib/store.ts`, `momentsOf`, `perDayOf` and `missingOf` in `src/lib/day.ts`, checked by `src/lib/times-a-day.test.ts`. With breakfast and dinner on a label that asks for food or allows any time; otherwise the person chooses. A label that says "1 to 2 times" is planned once, and says so.

- 2026-12-24 · Show timing from similar products only as a suggestion
  - Decision: What most labels of similar products say is a hint beside the choice, marked 仅供参考. It never sets a time or a reminder. Only the label of the product itself, the checked bottle or a known ingredient places a supplement.
  - Why: "Treat timing inferred from similar product labels as an optional suggestion only. Clearly distinguish it from verified product-specific directions."
  - Not: A time filled in from similar labels; the same wording for both
  - Scope: Scheduling
  - Source: conversation
  - Details: `ruleFor` in `src/lib/timing.ts`, checked by `src/lib/any-supplement.test.ts`
  - Replaces: 2026-12-24 · Leave a supplement without a time when nothing is known (only that what most labels say places a supplement)
