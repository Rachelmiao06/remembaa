# Remembaa?

Turn a photo of your supplement bottles into a daily routine you can check off.

> Did I take the fish oil this morning, or was that yesterday?

Open Today and look for the bottle you recognize. You'll see when you planned to take it, how much you confirmed, and whether you already checked it off. If you can't remember, you can say so.

**[Try it](https://mie.rachelmiao.com)** · [Quick start](#quick-start) · [Run locally](#run-locally)

The app's interface is in Simplified Chinese for now, under the name 记得咩？. This page describes it in English, and an English interface is planned.

## How it works

1. **Start with the bottles on your shelf.** Photograph several together, scan a barcode, or type a name. Remembaa? reads the photo on your device and looks for matching products. If all you know is "fish oil," start there.
2. **Review the matches in one place.** Compare the names and directions with your bottles. Correct a match, photograph the back label, or leave a detail for later. You can start tracking without filling in every amount.
3. **Fit reminders around your day.** Choose your times for morning, midday, evening, and bedtime. Three bottles at breakfast get one reminder. Each bottle gets its own check mark.
4. **Record what happened.** Mark an item as taken, skipped, or unsure. Choosing unsure stops further reminders for that dose and keeps it out of your taken count.

## What the app reads and what you decide

A label might say "3 capsules daily." That tells you the daily total. It leaves open whether you take them together or at different times.

Remembaa? keeps those two facts separate. You decide how to split the amount across your routine. Only the per-dose amounts you confirmed appear in reminders, and only if you choose to show them.

## Quick start

Set up Remembaa? on the phone of the person who will use it. On an iPhone, reminders need iOS 16.4 or later.

1. Open [mie.rachelmiao.com](https://mie.rachelmiao.com) in Safari and choose Share → Add to Home Screen. Install first: Safari and the Home Screen app keep separate records.
2. Open the sheep icon, add your bottles, and review your schedule.
3. In My Journal → Reminders, choose what appears on the lock screen and allow notifications. You can show names and amounts, names alone, or a private reminder.

## Two tabs for everyday use

| Tab | What you'll find |
|---|---|
| **Today** | A timeline with your own bottle photos. Check off an item, undo a tap, or open a bottle to see its directions and read about its ingredients. |
| **My Journal** | A calendar of past entries. Correct a record, change weekdays, set up a repeating cycle, or pause a supplement. |

Want to share how the week went? Choose what to include, preview a summary image, and send it yourself. Family members don't get automatic access to your journal.

## Good to know

- **Photos and records stay on your device.** If you turn on reminders, the server receives your push subscription and your upcoming reminder times, nothing else. Your phone adds the supplement names and amounts locally.
- **You can check things off offline.** Once the app has loaded, it saves entries without a connection. Push reminders need internet access.
- **Back up before switching phones.** Removing the Home Screen icon or clearing browser data deletes your records. Go to My Journal → Backup & Restore first.
- **Check the bottle in your hand.** Product matches come from the NIH Dietary Supplement Label Database, which covers products sold in the US. Formulas change, and similar packages can have different directions.
- **This is not medical advice.** Remembaa? organizes what the label says. It doesn't set a dose or tell you what is safe to take together, and its educational content hasn't had a full clinical review. Ask a pharmacist or clinician about personal dosing and interactions.

## Run locally

From the repository root, with Node.js 24 and npm:

```bash
npm ci
npm run dev
```

Open [localhost:3000/onboarding](http://localhost:3000/onboarding) to try setup. Run `npm test` for the automated checks. See the [web push guide](docs/WEB-PUSH.md) to run the separate reminder service and test delivery.

## Why I built this

I built this for my mother. I wanted to help her make sense of a shelf full of English labels, and I didn't want every morning to start with a text from me asking, "Did you take them?"

In Chinese, 记得 means "remember," and 咩 is the sound a sheep makes. In English, the sheep says baa. That's how 记得咩？ became Remembaa?

*A little reminder that someone cares.*
