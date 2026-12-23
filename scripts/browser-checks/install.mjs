// The way onto the home screen in the web app build: BASE=http://127.0.0.1:3231 node install.mjs
import { start, B, st, txt, wide, OUT } from './lib.mjs'; let bad = 0; const ok = (v, m) => { console.log((v ? 'ok   ' : 'FAIL ') + m); if (!v) bad++; };
const I = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
for (const [name, ua, re] of [['safari', `${I} Version/26.0 Mobile/15E148 Safari/604.1`, /添加到主屏幕/], ['wechat', `${I} Mobile/15E148 MicroMessenger/8.0.50 Language/zh_CN`, /在 Safari 中打开/], ['chrome', `${I} CriOS/140.0 Mobile/15E148 Safari/604.1`, /复制网址/]]) {
  const { b, c, errs } = await start({ userAgent: ua }); const p = await c.newPage(); await p.goto(B + '/'); await p.waitForTimeout(900); const t = await p.evaluate(() => document.body.innerText);
  ok(re.test(t), `${name}: ${t.split('\n').filter(Boolean)[0]}`); ok((await wide(p)) <= 0, `${name}: fits`); ok(!(await st(p))?.setupStep, `${name}: nothing entered yet`); await p.screenshot({ path: OUT + `install-${name}.png`, fullPage: true });
  if (name === 'safari') { await p.getByText('先看看示例').click(); await p.waitForTimeout(700); ok(/示例/.test(await p.evaluate(() => document.body.innerText)), 'the sample can be looked at first'); ok(!(await st(p))?.onboarded, 'and leaves nothing behind');
    const q = await c.newPage(); await q.goto(B + '/'); await q.getByText('就在这里用').click(); await q.waitForTimeout(700); ok(/onboarding/.test(q.url()), 'staying in the browser still works');
    ok(!(await q.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)), 'nothing large is fetched for a page that is about to be left'); }
  ok(errs.length === 0, `${name}: no errors ${errs.slice(0, 2)}`); await b.close(); }
const m = await (await fetch(B + '/manifest.webmanifest')).json(); ok(m.display === 'standalone' && m.start_url === '/' && m.icons.length === 2, 'the manifest');
console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
