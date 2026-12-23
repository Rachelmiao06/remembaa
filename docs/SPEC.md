# Spec: supplement organizer (working name: pill-reminder)

Approved 2026-12-22. The name is a placeholder.

## Who it is for
- Adults who take several supplements, and family members who help someone else manage theirs.
- First real user: the owner's mom, on an iPhone 14 in mainland China, reading Simplified Chinese.

## The one thing
"Show me what you take. I'll help you understand it and organize it into your day."

## Approach
A self-service experience. Research, verification and schedule preparation are done by hand behind the scenes at first (a manually assisted backend), and automated only after validation.

## Iteration 1: a working, interactive prototype of the core journey
1. Photograph or upload supplements.
2. Identify and confirm products.
3. Choose "myself" or "someone I care about".
4. Give relevant medicine and lifestyle information.
5. Review a personalized proposed routine.
6. Open a supplement card: timing, purpose, unresolved questions.
7. Preview the daily reminder.

Sample data: the five supplements in `docs/reference/mom-supplements.webp`.
Every amount shows its status: sample, unverified or confirmed. An unverified amount is never shown as a medical instruction.

## Not included in iteration 1
- Production backend, accounts, paid APIs, public deployment.
- Sending health information or photos to any external service. Data stays on the device.
- Real label reading by AI. Recognition is mocked.
- Working scheduled reminders. Feasibility on iPhone and Android in mainland China is researched in parallel.

## Platform
A mobile-first Progressive Web App for iPhone and Android browsers.

## Look
Premium, warm, minimal. Near-white background, lilac and blush accents from the English Space palette, real product photos, large type, one primary action per screen.

## Done when (iteration 1)
- The seven steps can be walked from start to end in a browser at phone size.
- Navigation, editing and selections work, and survive a reload.
- Each supplement shows sample, unverified or confirmed status.
