// The first-time setup in its three steps: all five bottles found, some of them, none, the reader failing, by hand; what is asked, what is never asked, and what is kept.
// BASE=http://127.0.0.1:3231 node setup.mjs
import { start, B, OUT, KEY, st, txt, wide } from './lib.mjs'; import fs from 'fs';
setTimeout(() => { console.log('FAIL timeout'); process.exit(1); }, 85000);
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', n, v ? '' : x); };
const PHOTO = fs.readFileSync(new URL('../../docs/reference/mom-supplements.webp', import.meta.url));
const btn = (p, n, o) => p.getByRole('button', { name: n, ...o }), wait = (p) => p.waitForTimeout(500);
const mine = async (p) => Object.entries((await st(p))?.items ?? {}).filter(([, i]) => i.custom && i.included).map(([id, i]) => ({ id, ...i }));
/* The same photo with some of it out of focus, made in the page so that no copy is written. */
const blurred = (p, areas) => p.evaluate(async ([b64, areas]) => { const im = new Image(); im.src = 'data:image/webp;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  for (const [x, w] of areas) { g.save(); g.beginPath(); g.rect(x * c.width, 0, w * c.width, c.height); g.clip(); g.filter = `blur(${c.width / 40}px)`; g.drawImage(im, 0, 0); g.restore(); } return c.toDataURL('image/jpeg', .9).split(',')[1]; }, [PHOTO.toString('base64'), areas]).then((s) => Buffer.from(s, 'base64'));
const pick = (p, buffer, name = 'a.webp', mimeType = 'image/webp') => p.locator('input[type=file]').first().setInputFiles({ name, mimeType, buffer });
const run = async (n, f, opt = {}) => { let x; try { x = await start({ viewport: { width: 390, height: 760 }, ...opt }); x.c.setDefaultTimeout(9000);
  await x.c.addInitScript(() => { Object.defineProperty(navigator, 'standalone', { value: true }); window.asked = 0; if (window.Notification) { Object.defineProperty(window.Notification, 'permission', { get: () => window.asked ? 'denied' : 'default' }); window.Notification.requestPermission = async () => { window.asked++; return 'denied'; }; } });
  const out = []; x.c.on('request', (r) => { if ((!r.url().startsWith(B) && !/^(data|blob):/.test(r.url())) || !/^(GET|HEAD)$/.test(r.method())) out.push(r.method() + ' ' + r.url()); });
  const p = await x.c.newPage(); await p.goto(B + '/onboarding'); await wait(p); await f(p, x); ok(n + ': nothing left the phone', out.length === 0, out.slice(0, 2)); }
  catch (e) { bad++; console.log('FAIL', n, e.message.slice(0, 500)); } finally { const e = (x?.errs || []).filter((y) => !/ERR_FAILED|Failed to load|Failed to fetch/.test(y)); if (e.length) { bad++; console.log('FAIL', n, 'errors', e.slice(0, 3)); } await x?.b.close(); } };
const found = (p) => p.locator('h1', { hasText: /找到 \d 瓶|没找到/ }).waitFor({ timeout: 40000 });
await run('five', async (p) => {
  await pick(p, PHOTO); await found(p); const t = await txt(p); ok('five: all five by themselves', t.includes('找到 5 瓶'), t.slice(0, 200));
  for (const n of ['BioSil 胶原', '甘氨酸镁', '复合维生素', '鱼油', '茶氨酸', 'Nordic Naturals', 'New Chapter']) ok('five: shows ' + n, t.includes(n)); ok('five: no year, record or package in sight', !/年的标签|标签资料|粒装|选具体包装/.test(t));
  const a = await mine(p); ok('five: own picture, nothing confirmed', a.length === 5 && a.every((i) => i.photoId && !i.verified && !i.label && !i.amountText && !i.amount), JSON.stringify(a.map((i) => [i.name, !!i.photoId, i.verified])));
  ok('five: one black button', await btn(p, /^下一步/).count() === 1); await btn(p, /^下一步/).click(); await wait(p); let r = await txt(p); ok('five: the day is there at once', /先这样排/.test(r) && a.every((i) => r.includes(i.name)));
  ok('five: 需要时 is not in setup', !r.includes('需要时') && !r.includes('只记录')); await btn(p, /还差一题/).click({ force: true }); await wait(p); ok('five: no way on before the days are answered', /step=routine/.test(p.url()));
  await btn(p, '还没确定').click(); await btn(p, '就这样排').click(); await wait(p); r = await txt(p); ok('five: unknown days, no reminder offered', r.includes('先不提醒') && await btn(p, '打开提醒').count() === 0 && await btn(p, '先选锁屏上显示什么').count() === 0, r.slice(-200));
  await btn(p, /返回/).first().click(); await wait(p); await btn(p, '有几样不一样').click(); await wait(p); const b = btn(p, '鱼油', { exact: true }).last(); await b.click(); await wait(p); await p.screenshot({ path: OUT + 'setup-some.png', fullPage: true });
  await p.evaluate(() => { window.said = new Set(); new MutationObserver(() => document.querySelectorAll('button').forEach((b) => window.said.add(b.innerText.trim()))).observe(document.body, { childList: true, subtree: true, characterData: true }); });
  await btn(p, '就这样排').click(); await wait(p); ok('five: the black button does not change under a finger', !await p.evaluate(() => window.said.has('进入今天'))); r = await txt(p); ok('five: only the open one stays without a reminder', r.includes('有 1 样还没定'), r.slice(-300)); ok('five: permission not asked yet', await p.evaluate(() => window.asked) === 0);
  await btn(p, '先选锁屏上显示什么').click({ force: true }); await p.waitForTimeout(700); ok('five: still not asked', await p.evaluate(() => window.asked) === 0 && /step=ready/.test(p.url())); ok('five: the choice is in view', await btn(p, '不显示').isVisible());
  await btn(p, '不显示').click(); await wait(p); ok('five: the preview hides the names', !/鱼油|甘氨酸镁/.test(await p.locator('[data-notice]').innerText())); await p.screenshot({ path: OUT + 'setup-ready.png' });
  await btn(p, '打开提醒').click(); await wait(p); ok('five: asked once, then Today', await p.evaluate(() => window.asked) === 1 && new URL(p.url()).pathname === '/', [p.url(), await p.evaluate(() => window.asked)]); await p.screenshot({ path: OUT + 'setup-today.png' }); ok('five: four are due today, the open one is not, none counted as taken', /0\/4/.test(await txt(p)) && await wide(p) <= 0, (await txt(p)).slice(0, 300));
});
const medicine = run('medicine', async (p, { c }) => {
  await btn(p, '手动添加').first().click(); await wait(p); const f = p.getByPlaceholder('搜索品牌、产品或成分'); for (const n of ['鱼油', '复合维生素', '辅酶Q10']) { await f.fill(n); await p.waitForTimeout(250); await btn(p, /手动添加「|^添加/).last().click(); await wait(p); }
  ok('by hand: three in the list', (await txt(p)).includes('安排这 3 种'), (await txt(p)).slice(-200)); await btn(p, /^下一步/).click(); await wait(p); ok('by hand: medicine is asked for the names', (await txt(p)).includes('在吃医生开的药吗'));
  await p.getByRole('group', { name: /医生开的药/ }).getByRole('button', { name: '有', exact: true }).click(); await wait(p); let r = await txt(p); ok('medicine: warnings are open', /建议问药师/.test(r) && /华法林/.test(r) && r.includes('不代表同时服用没有问题'), r.slice(0, 600));
  await p.reload(); await wait(p); r = await txt(p); ok('interrupted: same step, same answer', /step=routine/.test(p.url()) && /华法林/.test(r)); await p.close(); const q = await c.newPage(); await q.goto(B + '/'); await q.waitForURL(/step=routine/); await wait(q);
  await btn(q, '是的').click(); await btn(q, '就这样排').click(); await wait(q); await q.reload(); await wait(q); ok('interrupted: at the last step too', (await txt(q)).includes('准备好啦')); await btn(q, '先不用，进入今天').click(); await wait(q); ok('later: Today at once, not asked', new URL(q.url()).pathname === '/' && await q.evaluate(() => window.asked) === 0 && !(await st(q)).profile.remindersOn);
});
await medicine;
await Promise.all([run('partly', async (p) => {
  await pick(p, await blurred(p, [[.58, .42]]), 'b.jpg', 'image/jpeg'); await found(p); let t = await txt(p); ok('partly: three found, the others not made up', t.includes('找到 3 瓶') && !t.includes('鱼油') && !t.includes('茶氨酸'), t.slice(0, 200));
  const im = p.locator('img[alt^="你拍的瓶子"]'), bx = await im.boundingBox(); await im.click({ position: { x: bx.width * .69, y: bx.height * .55 }, force: true }); await wait(p); const f = p.getByLabel(/这瓶叫什么/).last(); await f.waitFor(); await p.screenshot({ path: OUT + 'setup-partly.png', fullPage: true });
  await f.fill('深海鱼油'); await f.press('Enter'); await wait(p); const a = await mine(p); ok('partly: named in the row, with its own picture', a.length === 4 && a.some((i) => i.name === '深海鱼油' && i.photoId && !i.verified), JSON.stringify(a.map((i) => i.name)));
  await btn(p, /改名/).first().click(); await wait(p); const e = p.locator('li input').first(); await e.fill('头发那瓶'); await e.press('Enter'); await wait(p); ok('partly: a wrong name is corrected in place', (await mine(p)).some((i) => i.name === '头发那瓶')); await btn(p, /^下一步/).click(); await wait(p); ok('partly: goes on', (await txt(p)).includes('深海鱼油'));
}), run('none', async (p) => {
  await pick(p, await blurred(p, [[0, 1]]), 'c.jpg', 'image/jpeg'); await found(p); const t = await txt(p); ok('none: says so, adds nothing', t.includes('照片里没找到瓶子') && (await mine(p)).length === 0, t.slice(0, 200)); await p.screenshot({ path: OUT + 'setup-none.png' });
  await btn(p, '手动添加').click(); await wait(p); await p.getByPlaceholder('搜索品牌、产品或成分').fill('妈妈的钙片'); await p.waitForTimeout(250); await btn(p, /手动添加「/).click(); await wait(p); ok('none: by hand from there', await btn(p, '下一步，安排这 1 种').count() === 1);
}), run('failed', async (p, { c }) => {
  await c.route(/\.(onnx|ort|wasm)(\.|\?|$)|\/reader\//, (r) => r.abort()); await pick(p, PHOTO); await p.getByText('照片没读成').waitFor({ timeout: 20000 }); await p.screenshot({ path: OUT + 'setup-failed.png' }); ok('failed: a way on by hand and a way back', await btn(p, '手动添加').count() > 0 && await btn(p, '再试一次').count() === 1);
  await c.unroute(/\.(onnx|ort|wasm)(\.|\?|$)|\/reader\//); await btn(p, '再试一次').click(); await found(p); ok('failed: the second try reads it', (await txt(p)).includes('找到 5 瓶'));
}, { serviceWorkers: 'block' })]);
console.log(bad ? `${bad} FAILED` : 'ALL PASS'); process.exit(bad ? 1 : 0);
