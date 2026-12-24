// The web app with its push server, end to end: `node web-app/local.mjs 3231` with TEST_PUSH_ORIGIN=http://127.0.0.1:3239, then BASE=http://127.0.0.1:3231 node push.mjs
// This file plays the browser maker's push service: it receives what the server really sends, opens it with the phone's keys and
// hands it to the service worker while no page is open. Takes about two minutes, because the server's clock is real.
import http from 'node:http'; import crypto from 'node:crypto'; /* Notifications need the whole browser, not its headless shell. */
process.env.CHROMIUM ??= process.env.HOME + '/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
import { start, B, KEY, st, txt, OUT } from './lib.mjs';
let bad = 0; const ok = (v, m) => { console.log((v ? 'ok   ' : 'FAIL ') + m); if (!v) bad++; };
const u = (b) => Buffer.from(b).toString('base64url'), H = (salt, ikm, info, n) => Buffer.from(crypto.hkdfSync('sha256', ikm, salt, info, n));
const me = crypto.createECDH('prime256v1'); me.generateKeys(); const auth = crypto.randomBytes(16), pub = me.getPublicKey();
const open = (b) => { const salt = b.subarray(0, 16), n = b[20], theirs = b.subarray(21, 21 + n), body = b.subarray(21 + n);
  const ikm = H(auth, me.computeSecret(theirs), Buffer.concat([Buffer.from('WebPush: info\0'), pub, theirs]), 32), k = H(salt, ikm, 'Content-Encoding: aes128gcm\0', 16), iv = H(salt, ikm, 'Content-Encoding: nonce\0', 12);
  const d = crypto.createDecipheriv('aes-128-gcm', k, iv); d.setAuthTag(body.subarray(-16)); const t = Buffer.concat([d.update(body.subarray(0, -16)), d.final()]); return JSON.parse(t.subarray(0, t.lastIndexOf(2)).toString()); };
const got = []; let reply = 201;
const svc = http.createServer((q, r) => { const c = []; q.on('data', (x) => c.push(x)); q.on('end', () => { got.push({ at: Date.now(), path: q.url, ttl: q.headers.ttl, auth: q.headers.authorization, msg: open(Buffer.concat(c)) }); r.writeHead(reply).end(); }); }).listen(3239, '127.0.0.1');
const until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await f(); if (v) return v; await new Promise((r) => setTimeout(r, 200)); } return null; };

/* A time zone in which it is mid-morning now, so that nothing falls in the quiet hour. */
const off = ((10 - new Date().getUTCHours()) + 36) % 24 - 12, tz = off === 0 ? 'Etc/GMT' : `Etc/GMT${off > 0 ? '-' : '+'}${Math.abs(off)}`;
const local = (ms) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(ms), day = (ms) => new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(ms);
const { b, c, errs } = await start({ timezoneId: tz }); await c.grantPermissions(['notifications'], { origin: B });
const FAKE = ({ p256dh, auth, key }) => { let on = false; const raw = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (x) => x.charCodeAt(0));
  const sub = () => ({ options: { applicationServerKey: raw(key).buffer }, toJSON: () => ({ endpoint: 'http://127.0.0.1:3239/p/1', keys: { p256dh, auth } }), unsubscribe: async () => { on = false; return true; } });
  PushManager.prototype.subscribe = async () => { on = true; return sub(); }; PushManager.prototype.getSubscription = async () => (on ? sub() : null); };
const key = await (await fetch(B + '/api/push/key')).text(); await c.addInitScript(FAKE, { p256dh: u(pub), auth: u(auth), key });

const T = day(Date.now()), dueMs = (Math.floor(Date.now() / 60000) + (Date.now() % 60000 > 30000 ? 2 : 1)) * 60000, daily = { schedule: [{ from: '2026-01-01', rule: { kind: 'daily' }, source: 'me' }] };
const ids = ['multivitamin', 'omega', 'biosil', 'theanine', 'magnesium'];
const S = { onboarded: true, routineSince: '2026-01-01', who: 'other', callName: '妈妈', schema: 2, breakfast: local(dueMs - 30 * 60000), extras: [], intake: {}, profile: { remindersOn: false, plans: Object.fromEntries(ids.map((i) => [i, daily])) }, items: { multivitamin: { name: '复合维生素', included: true, sure: true, backPhoto: false, verified: true, amount: 1, food: 'with', since: '' } } };
const sent = []; c.on('request', (r) => { if (/api\/push/.test(r.url()) && r.method() !== 'GET') sent.push({ m: r.method(), u: r.url(), body: r.postDataJSON?.() ?? null }); });
let p = await c.newPage(); await p.goto(B + '/journal'); await p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [KEY, S]); await p.goto(B + '/');
/* One amount is checked against the bottle, the others are not. */
await p.getByRole('button', { name: '打开提醒' }).click(); ok(await p.getByRole('button', { name: '打开提醒' }).isDisabled(), 'nothing is chosen in advance'); ok(await until(async () => /推送地址/.test(await txt(p)), 3000), 'says what leaves the phone');
await p.getByText('名称和已核对的用量').click(); await p.screenshot({ path: OUT + 'push-setup.png', fullPage: true }); await p.getByRole('button', { name: '打开提醒' }).click();
const put = await until(() => sent.find((x) => x.m === 'PUT'), 8000); ok(put && Object.keys(put.body).sort().join() === 'auth,endpoint,p256dh,times' && put.body.times.every(Number.isInteger), 'only a push address and times leave the phone');
ok(put?.body.times.includes(dueMs / 60000) && put.body.times.length > 60, `a month of times is kept there (${put?.body.times.length})`);
if (!put) { console.log('stopped: the server was never told', errs); process.exit(1); }
const sw = () => c.serviceWorkers()[0]; ok(await until(() => sw(), 5000), 'the service worker runs'); await until(() => p.evaluate(() => navigator.serviceWorker.controller !== null), 15000);
await until(() => p.evaluate(async () => (await caches.keys()).some((x) => x.startsWith('app-')) && !(await navigator.serviceWorker.getRegistration()).installing), 20000);
await p.close(); ok(c.pages().length === 0, 'the app is closed');

const keep = await c.newPage(); await keep.goto('about:blank'); /* a blank page, so that the browser itself stays */
const cdp = await c.newCDPSession(keep).catch(() => null); let reg = null;
const deliver = async (msg) => { await sw().evaluate((m) => { const e = new PushEvent('push', { data: m }); self.dispatchEvent(e); }, JSON.stringify(msg)); await new Promise((r) => setTimeout(r, 700)); };
const shown = () => sw().evaluate(async () => (await self.registration.getNotifications()).map((n) => ({ title: n.title, body: n.body, tag: n.tag, silent: n.silent, data: n.data })));
const first = await until(() => got[0], 110_000); ok(first && first.at - dueMs >= 0 && first.at - dueMs < 5000, `the push leaves the server at its time (${first ? ((first.at - dueMs) / 1000).toFixed(1) : '-'} s after)`);
ok(first && !/维生素|鱼油|妈/.test(JSON.stringify(first.msg)) && first.msg.at === dueMs / 60000, 'nobody on the way can read a name in it: ' + first?.msg.notification.body); ok(first?.ttl === '2700' && /^vapid t=/.test(first.auth), 'signed, and not kept for later than 45 minutes');
await deliver(first.msg); let n = await shown(); console.log('     ', JSON.stringify(n));
ok(n.length === 1 && n[0].title.startsWith('妈妈，早饭') && (n[0].body.match(/ · /g) || []).length === 2, 'one notification for the whole group, in the phone\'s own words'); ok(/复合维生素 1 片/.test(n[0].body) && (n[0].body.match(/\d/g) || []).length === 1, 'the checked amount is shown, the unchecked ones are not');
await deliver(first.msg); ok((await shown()).length === 1, 'the same push twice is one notification');

await sw().evaluate(async () => { const [x] = await self.registration.getNotifications(); self.dispatchEvent(new NotificationEvent('notificationclick', { notification: x })); }); await new Promise((r) => setTimeout(r, 500));
p = c.pages().find((x) => x.url().startsWith(B)) ?? await c.newPage(); await p.goto(B + '/'); await p.waitForURL(/moment=morning/, { timeout: 6000 }).catch(() => {}); ok(/moment=morning/.test(p.url()), 'a tap leads to its own group'); await p.waitForTimeout(600);
const btn = p.locator('#top-group').getByRole('button', { name: '这 3 样都吃了' }); ok(await btn.isVisible(), 'with one clear button'); const box = await btn.boundingBox(); ok(box && box.height >= 44, 'large enough to press'); await p.screenshot({ path: OUT + 'push-today.png' });
ok(Object.keys((await st(p)).intake[T] ?? {}).length === 0, 'opening records nothing'); sent.length = 0; await btn.click(); await p.waitForTimeout(900);
const rec = (await st(p)).intake[T]; ok(Object.keys(rec).filter((k) => k.startsWith('morning:')).length === 3 && Object.values(rec).every((x) => x.mark === 'taken'), 'one press records the group'); ok(!(await btn.isVisible()), 'and the button is gone');
const after = await until(() => sent.find((x) => x.m === 'PUT'), 5000); const hour = dueMs / 60000 + 60; ok(after && !after.body.times.some((t) => t > dueMs / 60000 && t <= hour + 2), 'the follow-up an hour later is taken back');
await p.reload(); await p.waitForTimeout(500); ok(Object.keys((await st(p)).intake[T]).length === 3 && /已记录 3/.test(await txt(p)), 'the record is there after opening again');
await deliver(first.msg); n = await shown(); ok(n.every((x) => !x.title.startsWith('妈妈')) && n.some((x) => x.silent), 'an old push for a recorded group no longer asks: ' + n.map((x) => x.body));

/* No connection */
await c.setOffline(true); await p.goto(B + '/journal'); await p.waitForTimeout(500); ok(/我的手记/.test(await txt(p)), 'the Journal opens without a connection'); await p.goto(B + '/?moment=evening'); await p.waitForTimeout(500); ok(/已记录 3/.test(await txt(p)), 'Today opens without a connection, also from a link');
await p.locator('main [role=checkbox]').last().click(); await p.waitForTimeout(1200); ok(Object.keys((await st(p)).intake[T]).length === 4, 'a record is kept without a connection'); ok(await until(async () => /提醒还没有更新好/.test(await txt(p)), 8000), 'and it says the reminders wait');
sent.length = 0; await c.setOffline(false); await p.evaluate(() => window.dispatchEvent(new Event('online'))); ok(await until(async () => !/提醒还没有更新好/.test(await txt(p)), 8000), 'they catch up by themselves once connected');

/* Schedule changes */
const times = async (change) => { sent.length = 0; await p.evaluate(([k, f]) => { const s = JSON.parse(localStorage.getItem(k)); new Function('s', f)(s); localStorage.setItem(k, JSON.stringify(s)); }, [KEY, change]); await p.reload(); return (await until(() => sent.find((x) => x.m !== 'POST'), 8000)); };
const all = after.body.times.length; let r = await times("s.profile.lifecycle={theanine:'paused'}"); ok(r?.m === 'PUT' && r.body.times.length < all, `a pause takes its times away (${all} → ${r?.body?.times.length})`);
await p.goto(B + '/journal?v=reminders'); await p.waitForTimeout(500); await p.screenshot({ path: OUT + 'push-settings.png', fullPage: true }); got.length = 0; await p.evaluate(() => 0);
/* Permission taken away and given back */
sent.length = 0; await c.clearPermissions(); await p.goto(B + '/'); await p.waitForTimeout(700); ok(await until(() => sent.find((x) => x.m === 'DELETE'), 8000), 'notifications turned off in the phone: the server forgets it'); const t1 = await txt(p); ok(/手机还没有允许通知|还差一步/.test(t1), 'a permission taken away is said on Today'); await p.screenshot({ path: OUT + 'push-denied.png' }); sent.length = 0; await c.grantPermissions(['notifications'], { origin: B }); await p.reload(); ok(await until(() => sent.find((x) => x.m === 'PUT'), 8000), 'allowed again: it signs up anew'); await p.waitForTimeout(900); ok(!/手机还没有允许通知|还差一步/.test(await txt(p)), 'and the line goes when it is back');
r = await times('s.profile.remindersOn=false'); ok(r?.m === 'DELETE', 'switched off, the server forgets this phone'); ok(errs.filter((e) => !/ERR_INTERNET|Failed to load|Failed to fetch/.test(e)).length === 0, 'no errors ' + errs.slice(0, 2));
await b.close(); svc.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
