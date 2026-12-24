# Spec: 记得咩？

Rewritten 2026-12-22 to match the approved decisions in `docs/DECISIONS.md`. Replaces the iteration-1 spec.
Tagline: 记得吃，也记得有人惦记你。 Folder name: `pill-reminder`.

## Who it is for
- Adults who take several supplements, and family members who help someone else manage theirs.
- First real user: the owner's mom, on an iPhone 14 in mainland China, reading Simplified Chinese.

## What it does
Three values: **Understand** what each supplement is and why, **Follow** a personal daily timeline, **Connect** with family, optionally.
Two permanent destinations: **Today** (今天) and **Journal** (我的手记). Everything else is a flow or a sheet opened from one of them.

## Limits that always hold
- The app organizes what the label and authoritative sources say. It never sets a dose, never says supplements are "safe together", never suggests a make-up dose, never tells anyone to start, stop or change a supplement.
- Every amount carries a status: sample, unverified or confirmed. An unverified amount is never worded as an instruction.
- Retrieved or researched information is never marked confirmed for the person's actual bottle until they check it against the bottle.
- An incomplete check is never presented as proof of safety. No overall safety score.
- A day without a record is "not recorded", never "missed".
- Data stays on the device. No health information or photo goes to an external service.
- Before any release, a pharmacist has reviewed every explanation (precautions, evidence, directions). Until then each article says it was not reviewed.

## Status words used below
- **Prototype**: must work in the current prototype, with local data.
- **Simulated**: the prototype imitates it and says so.
- **Production**: required before real use; not built yet. Listed so it stays visible.

## Requirements

### 1. Onboarding
- Working: three steps, one task each, headed by a marked line and a sheep. (1) 对照一下瓶子: a photo is read as soon as it is chosen. Every bottle is a row with the person's own picture, a Chinese name, the maker and a pen (name, package, remove). A bottle without a name has a filled field; 没认出的先跳过 keeps it unnamed. The photo is closed after reading and opens again to touch a bottle that was missed. (2) X的一天: one line per time with its bottles; a tap opens it to move one. Then 每次吃几粒: what the label says for each, to confirm, correct or leave for later. Then who it is for and meal times, the medicine question, what to ask a pharmacist, and last 这些都是每天吃的吗？ as two radio options with nothing chosen. 还没定，稍后再选 leaves the days open: no reminder. (3) 到点提醒你？: the notification as it will come, what the locked phone shows (nothing chosen in advance), 开启提醒 or 暂时不用, then Today. When nothing can be reminded of, the step says why and only opens Today. Nothing found or proposed counts as confirmed.
- Prototype: answers are kept when going back; one primary action per screen, visible without scrolling on an iPhone 14.
- Entry: someone without a routine always starts here, also from Today, the Journal and the reminder page; leaving in the middle resumes at the last screen; someone with a routine goes straight to Today.
- Demo: a choice on the first screen, never the default. It has storage of its own for one tab, is labelled on every page, and ends when the app is closed or setup begins. Nothing from it enters the person's records.
- Working: a photo of one or more bottles is read on the device. The first screen says that the first photo loads a reader of about 10 MB. What it finds is never a confirmed product, amount or schedule. An ingredient word cut off by the bend of a bottle is completed when it fits one ingredient only, and a label that says only its own name keeps it ("BioAstin 虾青素") when every label record with that name holds the same ingredient. A bottle whose name was not read has an empty name to fill in. No photo is sent anywhere and none is required.
- Production: label data beyond the United States, and checks with new pictures on real phones.

### 2. Today
- Prototype: a timeline of the day grouped by time: after breakfast, afternoon, after dinner and 睡前. A time follows safety, the confirmed bottle, the person's own choice, then its label and ingredients; with nothing known it stands under 还没定时间, without a reminder, until the person picks a time; each supplement shows picture, name, and the confirmed amount with how to take it, or the way to find it out (核对用量). A row has no text about what the supplement does; that is on its page. A supplement taken more than once a day has a time slot, a reminder and a record for each time; one that is not chosen yet is shown as missing.
- Prototype: five taps, the same for every supplement on Today and in the Journal. Bottle or name: its page. Book: its explanation (shown only when there is one). Amber "i": what to ask a pharmacist (shown only when there is something). Amount or 核对用量: the check of the amount. Box: record or undo.
- Prototype: the item that is due is emphasized; earlier unrecorded items stay visible without blame; previous and next days can be opened.
- Prototype: only immediately relevant precautions and upcoming review reminders appear here.

### 3. Per-supplement intake tracking
- Prototype: each supplement has its own record: taken (with time), not taken this time, unsure. A group can be recorded with one press (这 4 样都吃了). Recording never confirms an amount.
- Prototype: a record can be undone or changed, and "unsure" never leads to advice to take it again.

### 4. History and corrections
- Prototype: Journal shows the week and a month record; any day's records can be added, corrected, re-timed or cleared.
- Prototype: days before the routine began show as not scheduled, not as unrecorded.
- Production: past routines are kept, so old days are judged against the routine of that day.

### 5. Supplement literacy, two depths
- Prototype: one page for every supplement, however it was added (`src/features/detail/Detail.tsx`), from Today and from the Journal. Order: name and picture, today's record, amount and time, warnings about the person's own medicines, what it is and does, what to watch for, the plan, management (closed), sources (closed).
- Prototype: an explanation belongs to an ingredient, never to a brand. A mixture shows one for each ingredient. Where the ingredient is not established the page says so and offers to identify the bottle. `docs/COVERAGE.md` lists what is covered.
- Prototype: claims follow `docs/research/02-evidence-methodology.md` once approved; repository paths are never shown as links.
- Production: content for products beyond the five samples.

### 6. Long-term supplement plan (我的补充计划)
- Prototype: per supplement: reason for starting, start or approximate duration, current schedule, planned duration, review date, end date, status, open questions, history of schedule changes. Plan kinds: ongoing, fixed duration, clinician-directed recurring, and 只记录，不提醒.
- Prototype: a review date is distinct from a stop date. No invented cycling: a schedule on weekdays, for a fixed time or in cycles exists only as the person typed, previewed and confirmed it (`src/lib/plan-schedule.ts`). User-entered plans, verified information and sample data are visibly different.

### 7. Whole-routine review
- Prototype: duplicate ingredients, cumulative intake from confirmed amounts only, applicable upper limits with their scope and source, documented interactions, relevant personal circumstances, upcoming reviews, and what is missing or unverified, stated first.

### 8. Personal health context
- Prototype: optional, user-initiated updates: menstruation changes, pregnancy or planning, breastfeeding, a new medicine, upcoming surgery, new symptoms. Only relevant follow-up questions. Never changes a schedule by itself. Private, and excluded from family sharing by default.

### 9. Notifications
- Prototype: reminder rules (one per moment, caps, snooze, quiet hours, privacy mode, no reminder after "unsure") are connected to the app's state.
- Simulated: an in-app preview of the reminder that would be sent. No real notification is delivered.
- Production: reliable delivery on iPhone and Android in mainland China (see `docs/REMINDERS.md`).

### 10. Family sharing and consent
- V2: a small picture and its text, made on this phone, that the person shares themselves. Counts only; a supplement's name only when picked for that picture; never medicines, amounts, conditions, period dates or notes. A family note can be typed on this same phone.
- Simulated: all of it. The app has no server and no account; nothing leaves the device.
- Not planned (owner, 2026-12-23: no accounts, invitations or remote access). If it is ever wanted: invite and connect a family member; sharing across devices by consent; a daily summary of what was recorded; messages, photos and voice notes from family; permission that can be withdrawn at any time, with health information private. Needs a server, accounts and the owner's approval first.

### 11. Product identification and imagery
- Prototype: each product appears as a clean cutout with recorded provenance and match level; a picture match never verifies a dose.
- Under validation: label data from the NIH Dietary Supplement Label Database, and local background removal of the person's own photo when no verified image exists.
- Production: rights cleared for any image shown publicly.

### 12. Data persistence and privacy
- Prototype: selections, edits and records survive a reload; the person's photo stays in memory only; nothing is transmitted.
- V2: backup to a file with an optional password, and restore with a preview (`src/lib/backup.ts`). A cloud copy is not built: `docs/CLOUD-BACKUP.md`.

### 13. Mobile usability and accessibility
- Prototype: every flow works at 390 × 844, 375 × 667 and 430 × 932 without sideways scrolling; tap targets at least 44px; readable contrast; reduced-motion respected; usable with larger text.
- Production: tested on a real iPhone in Safari as a home-screen app, with a screen reader.

## Platform
A mobile-first Progressive Web App. No backend, accounts, paid APIs or deployment without the owner's approval.

## Look
Playful Editorial Minimalism: white canvas, pen-line sheep illustrations, selective accent colour, flat surfaces. Serif type for the wordmark and editorial moments; system sans for functional text (decided for onboarding first).

## Done when (prototype)
Each "Prototype" line above was tried on the running app at phone size by someone who did not build it, and each "Simulated" line says on screen that it is simulated.
