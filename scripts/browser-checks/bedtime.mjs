// 睡前: in the setup chosen by the person, never assumed, kept across midnight; and for a day that is already there, offered and never moved.
// BASE=http://127.0.0.1:3231 node bedtime.mjs
import { start, B, OUT, KEY, st, txt, wide } from './lib.mjs'; import fs from 'fs';
setTimeout(() => { console.log('FAIL timeout'); process.exit(1); }, 85000);
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', n, v ? '' : String(x).slice(0, 700)); };
const PHOTO = fs.readFileSync(new URL('../../docs/reference/mom-supplements.webp', import.meta.url));
const btn = (p, n, o) => p.getByRole('button', { name: n, ...o }), wait = (p, ms = 500) => p.waitForTimeout(ms);
const of = (s, name) => Object.values(s.items).find((i) => i.included && i.custom && i.name === name);
const run = async (n, f, opt = {}) => { let x; try { x = await start({ viewport: { width: 390, height: 760 }, ...opt }); x.c.setDefaultTimeout(9000); await f(await x.c.newPage(), x); if (x.errs.length) ok(n + ': no errors', false, x.errs.slice(0, 3)); } catch (e) { ok(n, false, e.message); } finally { await x?.b.close(); } };
const shot = (p, name) => p.screenshot({ path: OUT + `bedtime-${name}.png` });

const setup = run('setup', async (p, { c }) => {
  await p.goto(B + '/onboarding'); await wait(p);
  await p.locator('input[type=file]').first().setInputFiles({ name: 'a.webp', mimeType: 'image/webp', buffer: PHOTO });
  await p.locator('h1', { hasText: /对照一下瓶子/ }).waitFor({ timeout: 40000 }); await btn(p, '确认并继续').click(); const t0 = Date.now(); await p.locator('h1', { hasText: '你的一天' }).waitFor(); console.log('step 2 after', Date.now() - t0, 'ms'); await wait(p);
  await p.locator('[data-place]').waitFor(); const place = p.locator('[data-place]'), pick = (name) => place.getByRole('group', { name: new RegExp(name + '.*放在什么时候') });
  let t = await txt(p); ok('setup: asks no purpose', !/主要是为了什么/.test(t), t);
  ok('setup: only theanine waits for a time, with what is known; its label puts magnesium at a meal', await pick('').count() === 1 && await pick('茶氨酸').count() === 1 && /为了睡眠可以选睡前/.test(await place.innerText()), await place.innerText());
  ok('setup: nothing is before bed until it is chosen', !(await p.locator('section[aria-label*="睡前"]').count()), t);
  ok('setup: nothing is chosen in advance', await place.locator('[aria-pressed=true]').count() === 0); await shot(p, 'setup-asked'); await p.screenshot({ path: OUT + 'bedtime-setup-asked-full.png', fullPage: true });
  await pick('茶氨酸').getByRole('button', { name: '睡前' }).click(); await wait(p, 300); ok('setup: the question is gone once answered', await place.count() === 0);
  const f = p.getByLabel('平时几点睡').first(); ok('setup: the bedtime is asked now, and is optional', await f.count() === 1 && (await txt(p)).includes('选填')); await f.fill('23:00'); await wait(p);
  t = await txt(p); const at = await p.locator('[aria-label="22:30 睡前"]').innerText().catch(() => ''); ok('setup: theanine at 睡前 22:30, by the person', /茶氨酸/.test(at) && !/镁/.test(at) && !of(await st(p), '茶氨酸').proposed, at + t); ok('setup: not wider than the phone', await wide(p) <= 0);
  await shot(p, 'setup-placed'); await p.screenshot({ path: OUT + 'bedtime-setup-full.png', fullPage: true });
  await p.getByRole('radio', { name: /^是的/ }).check(); await btn(p, '确认安排').click({ force: true }); await wait(p); const s = await st(p); ok('setup: kept', of(s, '茶氨酸').moment === 'bedtime' && s.bedtime === '23:00', JSON.stringify(of(s, '茶氨酸')));
  await btn(p, '暂时不用').click(); await wait(p, 900); await p.screenshot({ path: OUT + 'bedtime-today-full.png', fullPage: true }); t = await txt(p); ok('Today: a group 睡前 at 22:30', /22:30/.test(t) && /睡前/.test(t), t); ok('Today: asks nothing twice', !/主要是为了什么/.test(t), t);
});

/* A person who set it up with an earlier version, which put theanine and magnesium at breakfast to save a reminder. */
const old = (bedtime) => { const it = (name) => ({ included: true, custom: true, sure: true, name, amount: 0, verified: false, food: 'any', moment: 'morning', proposed: '先和其他补剂放在一起，可以改。瓶身写了时间，就按瓶身。' }); return { onboarded: true, routineSince: '2026-12-01', photo: 'none', extras: ['茶氨酸', '甘氨酸镁'], items: Object.fromEntries([...['multivitamin', 'omega', 'biosil', 'magnesium', 'theanine'].map((k) => [k, { name: k, included: false }]), ['extra-1', it('茶氨酸')], ['extra-2', it('甘氨酸镁')]]), intake: {}, ...(bedtime ? { bedtime } : {}) }; };
const put = async (p, s) => { await p.goto(B + '/onboarding'); await p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [KEY, s]); await p.goto(B + '/'); await wait(p, 900); };

/* Bottles nothing is known about: no time, no reminder, and the setup can still be finished. */
const unknown = run('unknown', async (p) => {
  const it = (name) => ({ included: true, custom: true, sure: true, name, amount: 0, verified: false, food: 'any', moment: null }), s = old(); s.onboarded = false; s.setupStep = 'routine'; s.extras = ['某某牌 NMN', '灵芝孢子粉', '麦角硫因']; for (const k of ['extra-1', 'extra-2']) delete s.items[k]; s.extras.forEach((n, i) => { s.items[`extra-${i + 1}`] = it(n); });
  await p.goto(B + '/onboarding'); await p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [KEY, s]); await p.goto(B + '/onboarding'); await p.locator('[data-place]').waitFor(); let t = await txt(p); await p.screenshot({ path: OUT + 'bedtime-unknown-full.png', fullPage: true });
  ok('unknown: asked once for all three, nothing at breakfast', /这几瓶你平时什么时候吃/.test(t) && await p.locator('section[aria-label*="早"]').count() === 0, t);
  await p.getByRole('radio', { name: /^是的/ }).check(); await btn(p, '确认安排').click(); await wait(p, 900); t = await txt(p); ok('unknown: the last step says why there is no reminder', /还没定什么时候吃，所以先不提醒/.test(t) && !(await btn(p, '开启提醒').count()), t); await shot(p, 'unknown-ready');
  await btn(p, '进入今天').click(); await wait(p, 900); t = await txt(p); ok('unknown: Today lists them as without a time', /还没定时间/.test(t) && /麦角硫因/.test(t), t); await shot(p, 'unknown-today'); ok('unknown: not wider than the phone', await wide(p) <= 0);
  await p.getByRole('group', { name: /NMN/ }).getByRole('button').first().click(); await wait(p); ok('unknown: one tap places it', Object.values((await st(p)).items).find((i) => i.name === '某某牌 NMN').moment === 'morning');

});

const kept = run('before', async (p) => {
  await p.clock.install({ time: new Date('2026-12-24T10:00:00-05:00') }); await put(p, old());
  let s = await st(p), t = await txt(p); ok('before: asked on Today, one at a time', (t.match(/主要是为了什么/g) || []).length === 1, t); ok('before: nothing moved', s.items['extra-1'].moment === 'morning' && s.items['extra-2'].moment === 'morning'); await shot(p, 'asked');
  await p.getByRole('radio', { name: '改善睡眠' }).click(); await wait(p); t = await txt(p); s = await st(p); ok('before: offered, still not moved', /挪到睡前 22:00/.test(t) && s.items['extra-1'].moment === 'morning', t); await shot(p, 'offered');
  await btn(p, /^挪过去/).click(); await wait(p); s = await st(p); ok('before: moved by the press only', s.items['extra-1'].moment === 'bedtime' && s.items['extra-2'].moment === 'morning', JSON.stringify(s.items['extra-1']));
  await p.getByRole('radio', { name: '改善睡眠' }).click(); await wait(p); await btn(p, /^保持现在的时间/).click(); await wait(p); await p.reload(); await wait(p, 900); s = await st(p); t = await txt(p); ok('before: declined stays, and is not asked again', s.items['extra-2'].moment === 'morning' && !/主要是为了什么|挪到/.test(t), t);
});

const night = run('night', async (p) => {
  const s = old('01:00'); for (const k of ['extra-1', 'extra-2']) Object.assign(s.items[k], { moment: 'bedtime', purpose: 'sleep' });
  await p.clock.install({ time: new Date('2026-12-24T23:50:00-05:00') }); await put(p, s); ok('night: shown as 00:30, not 24:30', /00:30/.test(await txt(p)) && !/24:30/.test(await txt(p)), await txt(p));
  await p.clock.fastForward(45 * 60000); await wait(p, 800); ok('night: at 00:35 still the evening\'s day', /二十四|24/.test((await txt(p)).slice(0, 60)), (await txt(p)).slice(0, 200)); await shot(p, 'after-midnight');
  await p.locator('main [role=checkbox], main input[type=checkbox]').first().click(); await wait(p); const i = (await st(p)).intake; ok('night: recorded under the evening', Object.keys(i['2026-12-24'] ?? {}).some((k) => k.startsWith('bedtime')) && !Object.keys(i['2026-12-25'] ?? {}).length, JSON.stringify(i));
  await p.goto(B + '/journal'); await wait(p, 900); await p.getByText('甘氨酸镁').first().click(); await wait(p, 900); let d = await txt(p); await shot(p, 'journal-night'); ok('night: its page says 00:30 too', /00:30/.test(d) && !/24:30/.test(d), d);
  await p.locator('[data-part=record] [role=checkbox], [data-part=record] input[type=checkbox]').first().click(); await wait(p); const j = (await st(p)).intake; ok('night: the page in the Journal records under the evening', Object.keys(j['2026-12-24'] ?? {}).length === 2 && !Object.keys(j['2026-12-25'] ?? {}).length, JSON.stringify(j));
  await p.locator('#manage > summary').click(); await wait(p, 300); ok('page: what it is taken for can be changed there', await p.locator('#manage').getByRole('radio', { name: '改善睡眠' }).isChecked()); await shot(p, 'detail-manage');
  await p.goto(B + '/journal?v=calendar'); await wait(p, 900); d = await txt(p); ok('night: the calendar never says 24:30', !/24:30/.test(d), d); await p.goto(B + '/'); await wait(p, 900);
  await p.clock.fastForward(4 * 3600000); await wait(p, 800); ok('night: the new day at 04:35', !/24/.test((await txt(p)).slice(0, 40)), (await txt(p)).slice(0, 120));
});
await Promise.all([setup, unknown, kept, night]); console.log(bad ? `${bad} FAILED` : 'ALL PASS'); process.exit(bad ? 1 : 0);
