# The installed web app and its reminders

Chosen on 2026-12-23 as the way to reach the phone. The iPhone app in `ios-app/` is kept as it is for later.

## Parts
- The app: the same V2, made into plain files by `npm run build:web` (into `web-app/www`). `web-app/sw.js` keeps it usable without a connection.
- The push server: `web-app/server/worker.mjs`, one Cloudflare Worker with one small store per phone. It wakes at the next time and sends.
- Between them: `src/push/`. `web.ts` answers the same calls as the iPhone bridge, so Today, the settings and the plan (`src/native/plan.ts`) are shared.

## What leaves the phone
| Sent to the push server | Never sent |
|---|---|
| The push address the browser made, with its two keys | Names, amounts, kinds, photos |
| The coming times, up to a month | Records, period dates, medicines, answers |

- The push itself says only 该看看今天的安排啦 and its time, encrypted. The phone looks the time up in its own list (IndexedDB `jidemie-push`) and writes the words, by the lock-screen choice.
- The server can see that a time was taken away, for example after a record. As any website it sees the IP address. Logs are off.
- The phone proves who it is with a random key of its own. The server stores only the hash of it.
- Forgotten: at once when reminders are turned off in the app; at the next opening when notifications were turned off in the phone's settings; when the push address no longer exists, and a week after the last time in the list.

## What anyone can see
- Everything in `web-app/www` is public. `build.mjs` stops when a picture is not on its list, or when a trace of this Mac, its owner or a key is in a file.
- No photos of real bottles and no shop pictures: the build draws plain bottles instead (`web-app/bottles/`, `src/lib/drawn.ts`) and calls them 示意图. The local V2 and the iPhone app keep their pictures.
- Third-party parts: fonts (SIL Open Font License), photo reading (Apache 2.0, MIT), label index (NIH DSLD). Their licences are beside them.
- The push server answers only to a phone's own key, only for known push services, at most 60 calls a minute from one address. `guard.mjs` tries the rest.

## Rules
- One notification for a group. The same push twice is still one. A group that is recorded, paused or moved is taken off the list at once; if a push is already under way it says 安排已经更新 without a sound.
- Not sent when more than 15 minutes late. Kept for a phone without a connection for 45 minutes at most.
- Opening a notification records nothing. 吃好啦 does.
- The list reaches a month ahead, and its last notification asks to open the app.
- If the list could not be handed over, Today says so and tries again each minute, on opening, and when the connection returns. A phone whose own push service does not answer counts as that.

## Limits
- iPhone: iOS 16.4 or later, and only from the Home Screen. Safari and the Home Screen app keep separate records, so the install page comes before setup.
- The sound is the phone's own. Silent Mode and Focus apply.
- After travel to another time zone the times are right again once the app is opened.
- A change of web address starts an empty app. Choose the address before anyone installs it.
- Deleting the icon deletes the records. A backup file is the way back.
- Web Push cannot run in the iPhone simulator: `webpushd` is stopped by code signing (iOS 27.3).

## Test
- `node web-app/keys.mjs` once, then `TEST_PUSH_ORIGIN=http://127.0.0.1:3239 node web-app/local.mjs 3231`, then `scripts/browser-checks/run-web.sh http://127.0.0.1:3231`, and after it `BASE=http://127.0.0.1:3231 node scripts/browser-checks/guard.mjs`.
- `npm test` includes the server, with the published example of RFC 8291.

## Online since 2026-12-23
Pages project `jidemie`, Worker `jidemie-push`, one CNAME `mie` at Porkbun. The domain's other records and nameservers are as before. The project was created with `--force`: the newer kind needs the domain's nameservers at Cloudflare. Later deploys go without it.
- 2026-12-24, commit e92cef0, version 7c7ecf6fd806 (deployment cdad6a66): three-step setup, supplement explanations, bottle cutouts. Only the pages; the Worker did not change. To go back: Cloudflare, Pages, `jidemie`, Deployments, 441c433d, Rollback.
- 2026-12-24, commit cba99eb, version 1affec135eae (deployment cc5fcaab): cutouts tried again with the original kept, 睡前 and the purpose of a supplement, the home screen icon. Only the pages; the Worker did not change. To go back: Cloudflare, Pages, `jidemie`, Deployments, cdad6a66, Rollback.
- 2026-12-24, commit cf045ee, version a16eab113368 (deployment 185c21f6): any supplement placed by its label or left without a time, a time slot for each confirmed time of the day, similar labels only as a hint. Only the pages; the Worker did not change. To go back: Cloudflare, Pages, `jidemie`, Deployments, cc5fcaab, Rollback.

## Put it online (needs the owner's yes each time)
In `web-app/`, signed in to Cloudflare by the owner:
1. Set `VAPID_SUBJECT` to the final address.
2. `npx wrangler deploy -c wrangler.push.json`, and the three `VAPID_…` values with `npx wrangler secret put … -c wrangler.push.json`.
3. `npm run build:web`, then `npx wrangler pages deploy --branch main` in `site/`.
4. First add `mie.rachelmiao.com` in the Pages project, then one CNAME `mie` → the project's `pages.dev` address at Porkbun. The other order gives error 522. Change no other record and no nameserver.
5. `BASE=https://mie.rachelmiao.com LIVE=1 node scripts/browser-checks/guard.mjs`.
Stay on the free plan: over its limit calls fail, nothing is charged.
Keep the same keys: with new ones each phone signs up again when it is opened.
