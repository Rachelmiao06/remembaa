// 睡前: asked in the setup only where it matters, placed by the answer, kept across midnight; and for a day that is already there, offered and never moved.
// BASE=http://127.0.0.1:3231 node bedtime.mjs
import { start, B, OUT, KEY, st, txt, wide } from './lib.mjs'; import fs from 'fs';
setTimeout(() => { console.log('FAIL timeout'); process.exit(1); }, 85000);
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', n, v ? '' : String(x).slice(0, 700)); };
const PHOTO = fs.readFileSync(new URL('../../docs/reference/mom-supplements.webp', import.meta.url));
const btn = (p, n, o) => p.getByRole('button', { name: n, ...o }), wait = (p, ms = 500) => p.waitForTimeout(ms);
const of = (s, name) => Object.values(s.items).find((i) => i.included && i.custom && i.name === name);
const run = async (n, f, opt = {}) => { let x; try { x = await start({ viewport: { width: 390, height: 760 }, ...opt }); x.c.setDefaultTimeout(9000); await f(await x.c.newPage(), x); if (x.errs.length) ok(n + ': no errors', false, x.errs.slice(0, 3)); } catch (e) { ok(n, false, e.message); } finally { await x?.b.close(); } };
const shot = (p, name) => p.screenshot({ path: OUT + `bedtime-${name}.png` });
const group = (p, name) => p.getByRole('group', { name: new RegExp(name + '主要是为了什么') });

const setup = run('setup', async (p, { c }) => {
  await p.goto(B + '/onboarding'); await wait(p);
  await p.locator('input[type=file]').first().setInputFiles({ name: 'a.webp', mimeType: 'image/webp', buffer: PHOTO });
  await p.locator('h1', { hasText: /对照一下瓶子/ }).waitFor({ timeout: 40000 }); await btn(p, '确认并继续').click(); const t0 = Date.now(); await p.locator('h1', { hasText: '你的一天' }).waitFor(); console.log('step 2 after', Date.now() - t0, 'ms'); await wait(p);
  let t = await txt(p); ok('setup: asks about theanine and magnesium only', /茶氨酸主要是为了什么/.test(t) && /镁主要是为了什么/.test(t) && !/鱼油主要是为了|复合维生素主要是为了|胶原主要是为了/.test(t), t);
  ok('setup: nothing is before bed until sleep is said', !/睡前\n/.test(t) && !(await p.locator('section[aria-label*="睡前"]').count()), t);
  ok('setup: nothing is chosen in advance', await group(p, '').locator('[aria-pressed=true]').count() === 0); await shot(p, 'setup-asked');
  await group(p, '茶氨酸').getByRole('button', { name: '改善睡眠' }).click(); await wait(p, 300); await group(p, '镁').getByRole('button', { name: '改善睡眠' }).click(); await wait(p, 300);
  const f = p.getByLabel('平时几点睡').first(); ok('setup: the bedtime is asked now, and is optional', await f.count() === 1 && (await txt(p)).includes('选填')); await f.fill('23:00'); await wait(p);
  t = await txt(p); const at = await p.locator('[aria-label="22:30 睡前"]').innerText().catch(() => ''); ok('setup: both at 睡前 22:30, with a reason each', /茶氨酸/.test(at) && /镁/.test(at) && (t.match(/为了睡眠，先放在睡前/g) || []).length === 2, at + t); ok('setup: not wider than the phone', await wide(p) <= 0);
  await shot(p, 'setup-placed'); await p.screenshot({ path: OUT + 'bedtime-setup-full.png', fullPage: true });
  await p.getByRole('radio', { name: /^是的/ }).check(); await btn(p, '确认安排').click({ force: true }); await wait(p); const s = await st(p); ok('setup: kept', of(s, '茶氨酸').moment === 'bedtime' && s.bedtime === '23:00', JSON.stringify(of(s, '茶氨酸')));
  await btn(p, '暂时不用').click(); await wait(p, 900); await p.screenshot({ path: OUT + 'bedtime-today-full.png', fullPage: true }); t = await txt(p); ok('Today: a group 睡前 at 22:30', /22:30/.test(t) && /睡前/.test(t), t); ok('Today: asks nothing twice', !/主要是为了什么/.test(t), t);
});

/* A person who set it up before: theanine and magnesium at breakfast, confirmed. */
const old = (bedtime) => { const it = (name) => ({ included: true, custom: true, sure: true, name, amount: 0, verified: false, food: 'any', moment: 'morning' }); return { onboarded: true, routineSince: '2026-12-01', photo: 'none', extras: ['茶氨酸', '甘氨酸镁'], items: Object.fromEntries([...['multivitamin', 'omega', 'biosil', 'magnesium', 'theanine'].map((k) => [k, { name: k, included: false }]), ['extra-1', it('茶氨酸')], ['extra-2', it('甘氨酸镁')]]), intake: {}, ...(bedtime ? { bedtime } : {}) }; };
const put = async (p, s) => { await p.goto(B + '/onboarding'); await p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [KEY, s]); await p.goto(B + '/'); await wait(p, 900); };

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
await Promise.all([setup, kept, night]); console.log(bad ? `${bad} FAILED` : 'ALL PASS'); process.exit(bad ? 1 : 0);
