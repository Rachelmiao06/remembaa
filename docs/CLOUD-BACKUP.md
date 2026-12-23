# Cloud backup: the simplest secure way, if it is ever wanted

Investigation only. Nothing here is built, and nothing may be set up without the owner's yes.

## Recommendation
Keep the backup file, and in the iPhone app let the person save it to their own iCloud Drive. The app never runs a server, never sees the file, and holds no account.

| Way | Who holds the data | Needs | Cost | Main risk |
|---|---|---|---|---|
| 1. Backup file, saved where the person chooses (built) | The person | Nothing | None | They forget to do it |
| 2. The same file, written to the app's iCloud Drive folder after each day (recommended next) | The person's iCloud | iPhone app, iCloud capability, so a paid Apple Developer membership | Membership only | Not readable on Android; without a password Apple's normal iCloud protection applies |
| 3. CloudKit private database | The person's iCloud | As 2, and native sync code | Membership only | Two copies changed at once must be merged; far more code |
| 4. Own server, encrypted on the phone first | Us, unreadable | Accounts, hosting, legal and privacy work | Monthly | A lost password means lost data; we become responsible for health data |

## If way 2 is chosen
- Write the existing format (`src/lib/backup.ts`) once a day, keep the last 7, and never delete the last good one.
- Keep restoring as it is now: show the contents, show the differences, ask.
- Keep the password option. Store it in the iPhone keychain only if the person agrees.
- Leave it off until the person turns it on, and say plainly that the file goes to their iCloud.

## Not to do
- No sync that merges by itself. Two phones with different records need a person to decide.
- No copy to a server of ours for "convenience": today no health information leaves the phone, and that is a promise the app makes on screen.
