// More than once a day: confirmed on the bottle, each time has its own moment, reminder and record, in the setup and later. And a hint from similar products stays a hint.
// BASE=http://127.0.0.1:3272 node twice.mjs
import { start, B, OUT, KEY, st, txt, wide } from './lib.mjs';
setTimeout(() => { console.log('FAIL timeout'); process.exit(1); }, 85000);
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', n, v ? '' : String(x).slice(0, 700)); };
const D = '2026-12-24', AT = new Date(D + 'T08:40:00-05:00');
const it = (name, more = {}) => ({ name, included: true, custom: true, sure: true, verified: false, amount: 0, amountText: '', food: 'any', moment: null, ...more });
const says = (times, when = 'with') => ({ way: { unit: '粒', each: [2, 2], times: [times, times], day: null }, when, same: true, on: D, source: { kind: 'photo', on: D, words: 'Take two capsules' } });
const off = Object.fromEntries(['multivitamin', 'omega', 'biosil', 'magnesium', 'theanine'].map((k) => [k, { name: k, included: false }]));
const daily = (ids) => Object.fromEntries(ids.map((i) => [i, { schedule: [{ from: '2026-12-01', rule: { kind: 'daily' }, source: 'me' }] }]));
const btn = (p, n) => p.getByRole('button', { name: n }), wait = (p, ms = 450) => p.waitForTimeout(ms), item = async (p, id) => (await st(p)).items[id];
const run = async (n, path, items, more, f) => { let x; try { x = await start({ viewport: { width: 390, height: 844 } }); x.c.setDefaultTimeout(8000); const p = await x.c.newPage(); await p.clock.setFixedTime(AT); await p.goto(B + '/onboarding');
  await p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [KEY, { onboarded: true, routineSince: '2026-12-01', photo: 'none', who: 'other', extras: Object.values(items).map((i) => i.name), items: { ...off, ...items }, intake: {}, profile: { plans: daily(Object.keys(items)) }, ...more }]);
  await p.goto(B + path); await wait(p, 900); await f(p); if (x.errs.length) ok(n + ': no errors', false, x.errs.slice(0, 3)); } catch (e) { ok(n, false, e.message); } finally { await x?.b.close(); } };
const setup = { onboarded: false, routineSince: null, setupStep: 'routine', profile: {} };
await Promise.all([
  run('setup', '/onboarding', { 'extra-1': it('复合片', { verified: true, amountText: '2 粒', fromLabel: says(2) }), 'extra-2': it('草本甲', { verified: true, amountText: '2 粒', fromLabel: says(2, null) }), 'extra-3': it('维生素C') }, setup, async (p) => {
    const place = p.locator('[data-place]'); await place.waitFor(); let t = await txt(p); await p.screenshot({ path: OUT + 'twice-setup.png', fullPage: true });
    ok('setup: with food, breakfast and dinner', (t.match(/复合片/g) || []).length >= 2 && /早饭后/.test(t) && /晚饭后/.test(t), t);
    ok('setup: without a time, a line for each', /每天 2 次，每次选一个时间/.test(await place.innerText()) && /第 1 次/.test(t) && /第 2 次/.test(t), t);
    ok('setup: a similar label is called a reference, and nothing is chosen', /仅供参考：同类产品的标签大多写/.test(await place.innerText()) && await place.locator('[aria-pressed=true]').count() === 0, await place.innerText());
    await place.getByRole('group', { name: /草本甲.*第 1 次/ }).getByRole('button').first().click(); await wait(p);
    ok('setup: one tap places the first, the second is still asked', await place.getByRole('group', { name: /草本甲.*第 2 次/ }).count() === 1 && (await item(p, 'extra-2')).moment === 'morning');
    await place.getByRole('group', { name: /草本甲.*第 2 次/ }).getByRole('button', { name: /睡前/ }).click(); await wait(p);
    const g = await item(p, 'extra-2'); ok('setup: both are kept', g.moment === 'morning' && g.also?.[0] === 'bedtime', JSON.stringify(g)); ok('setup: not wider than the phone', await wide(p) <= 0);
    await p.getByRole('radio', { name: /^是的/ }).check(); await btn(p, '确认安排').click(); await wait(p, 900); ok('setup: what has no time can wait', /还没定时间，先不提醒/.test(await txt(p)), await txt(p)); await p.screenshot({ path: OUT + 'twice-ready.png', fullPage: true });
    await btn(p, /暂时不用|进入今天/).first().click(); await wait(p, 900); t = await txt(p); await p.screenshot({ path: OUT + 'twice-today.png', fullPage: true });
    ok('Today: 维生素C waits', /还没定时间/.test(t) && /维生素C/.test(t), t); ok('Today: three groups', /早饭后/.test(t) && /晚饭后/.test(t) && /睡前/.test(t), t);
  }),
  run('later', '/', { 'extra-1': it('草本甲', { moment: 'morning' }) }, {}, async (p) => {
    await btn(p, /核对用量/).first().click(); const d = p.locator('dialog[open]'); await wait(p); const hand = d.getByRole('button', { name: /手动填写/ }); if (await hand.count()) await hand.click(); await wait(p);
    await d.locator('input[type=text]').first().fill('1'); await d.getByRole('radio', { name: '粒' }).check({ force: true }); await d.getByRole('radio', { name: '没有写' }).check({ force: true }); await d.getByRole('button', { name: '就这样记' }).click(); await wait(p, 200); ok('later: how often is asked, never assumed', /请选择每天几次/.test(await d.innerText()) && !(await item(p, 'extra-1')).verified); await d.getByRole('radiogroup', { name: '每天几次' }).getByRole('radio', { name: '2 次' }).check({ force: true }); await p.screenshot({ path: OUT + 'twice-form.png' }); await d.getByRole('button', { name: /就这样记|确认|保存/ }).last().click(); await wait(p, 700);
    let i = await item(p, 'extra-1'), t = await txt(p); ok('later: twice is kept, the first time stays', i.perDay === 2 && i.moment === 'morning' && !i.also, JSON.stringify(i)); ok('later: Today says one is missing', /每天 2 次，还差 1 次没选时间/.test(t), t); await p.screenshot({ path: OUT + 'twice-missing.png', fullPage: true });
    await p.getByRole('group', { name: /草本甲/ }).getByRole('button', { name: /晚饭后/ }).click(); await wait(p); i = await item(p, 'extra-1'); ok('later: one tap adds it', i.moment === 'morning' && i.also?.[0] === 'evening' && !/还差/.test(await txt(p)), JSON.stringify(i));
    await btn(p, /这 1 样吃了/).first().click(); await wait(p); let day = (await st(p)).intake[D]; ok('later: one is recorded, the other open', Object.keys(day).join() === 'morning:extra-1', JSON.stringify(day));
    await p.reload(); await wait(p, 900); await p.goto(B + '/journal'); await wait(p, 900); t = await txt(p); ok('Journal: both times are listed', /早上、晚上/.test(t), t);
    await p.getByText('草本甲').first().click(); await wait(p, 900); await p.locator('#manage > summary').click(); await wait(p); const m = p.locator('#manage'); ok('manage: a line for each time', await m.getByRole('radiogroup', { name: /第 [12] 次/ }).count() === 2); await m.scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + 'twice-manage.png', fullPage: true });
    await m.getByRole('radiogroup', { name: /第 2 次/ }).getByRole('radio', { name: '睡前' }).check({ force: true }); await wait(p); i = await item(p, 'extra-1'); ok('manage: only that one moves', i.moment === 'morning' && i.also?.[0] === 'bedtime', JSON.stringify(i));
    await m.getByRole('radiogroup', { name: '每天几次' }).getByRole('radio', { name: '1 次' }).check({ force: true }); await wait(p); i = await item(p, 'extra-1'); ok('manage: once again, by the person', i.moment === 'morning' && !i.also && i.perDay === 1 && Object.keys((await st(p)).intake[D]).length === 1, JSON.stringify(i)); ok('manage: not wider than the phone', await wide(p) <= 0);
  }),
  run('enough', '/', { 'extra-1': it('草本甲', { moment: 'morning', verified: true, amountText: '2 粒', fromLabel: says(2) }) }, {}, async (p) => {
    ok('enough: said on Today', /还差 1 次/.test(await txt(p)), await txt(p)); await btn(p, /先只排 1 次/).click(); await wait(p); const i = await item(p, 'extra-1'); ok('enough: once only by the person\'s press', i.perDay === 1 && !/还差/.test(await txt(p)), JSON.stringify(i)); }),
]);
console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(0);
