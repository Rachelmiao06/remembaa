// One page for every supplement, and five taps that always do the same, on Today and in the Journal. At 390 x 844.
// Runs against the example list, not an empty build: node scripts/reading-example.mjs 3262 --detail, then BASE=http://127.0.0.1:3262 node detail.mjs
import { start } from './lib.mjs';
const BASE = process.env.BASE ?? 'http://127.0.0.1:3262', SHOTS = process.env.SHOTS;
/** Every way into the list: the app's own bottles, typed, a mixture, found by its label, and one nobody recognised. `learn`: how many explanations. */
const ALL = [['复合维生素', 1], ['鱼油', 1], ['BioSil', 1], ['茶氨酸', 1], ['甘氨酸镁', 1], ['维生素D3 + K2', 2], ['BioAstin 虾青素', 1], ['没认出的一瓶', 0]];
const ORDER = 'name record dose learn care plan manage sources';
let bad = 0;
const ok = (what, yes, more = '') => { if (!yes) bad++; if (!yes || process.env.V) console.log(yes ? 'ok  ' : 'FAIL', what, yes ? '' : more); };
const partsOf = (root) => root.locator('[data-detail] [data-part]').evaluateAll((l) => l.map((e) => e.dataset.part).join(' '));
/** How far from the top of what scrolls an element stands. */
const topOf = (p, sel) => p.evaluate((s) => { const e = [...document.querySelectorAll(s)].at(-1); const d = e?.closest('dialog'); return e ? Math.round(e.getBoundingClientRect().top - (d?.getBoundingClientRect().top ?? 0)) : null; }, sel);
const atTop = (y, room) => y !== null && y >= 0 && (y < 120 || room);

async function walk(place) {
  const { b, c, errs } = await start({ viewport: { width: 390, height: 844 } });
  const p = await c.newPage();
  const home = async () => { await p.goto(BASE + (place === 'today' ? '/' : '/journal')); await p.locator('h3 button[aria-label$="打开详情"]').first().waitFor(); };
  const root = () => (place === 'today' ? p.locator('dialog[open]').first() : p.locator('main'));
  const back = async () => { if (place === 'today') { await p.keyboard.press('Escape'); await p.locator('dialog[open]').waitFor({ state: 'detached' }); } else await home(); };
  await home();
  for (const [i, [name, learn]] of ALL.entries()) {
    const say = (x) => `${place} ${name}: ${x}`;
    const row = p.locator('li').filter({ has: p.getByRole('button', { name: `${name}，打开详情`, exact: true }) }).first();
    const page = () => root().locator('[data-detail]');
    /* 1. The name, and the bottle. */
    for (const door of ['name', 'bottle']) {
      await (door === 'name' ? row.getByRole('button', { name: `${name}，打开详情`, exact: true }) : row.locator('button[aria-hidden]').first()).click();
      await page().waitFor();
      ok(say(`${door} opens the same page`), (await partsOf(root())) === ORDER, await partsOf(root()));
      if (door === 'name') {
        ok(say('title'), (await page().locator('h1,h2').first().innerText()) === name);
        ok(say('nothing is wider than the screen'), await p.evaluate(() => [...document.querySelectorAll('[data-detail] *')].every((e) => e.getBoundingClientRect().right <= 391)));
        const text = await page().locator('[data-part=learn]').innerText();
        ok(say('explanations'), learn === 0 ? /还不知道里面是什么/.test(text) && /查找对应的标签/.test(text) : (await page().locator('[data-part=learn] h3').filter({ hasText: '这是什么？' }).count()) >= 1, text.slice(0, 80));
        if (learn > 1) ok(say('one for each ingredient'), (await page().locator('[data-part=learn] > details').count()) === learn);
        ok(say('the page checks the amount'), (await page().locator('[data-part=dose] button').first().getAttribute('aria-label')).includes(`核对用量：${name}`));
        ok(say('what is only managed is closed'), !(await page().locator('#manage').evaluate((e) => e.open)));
        if (SHOTS) { await p.waitForTimeout(350); await p.screenshot({ path: `${SHOTS}a-${place[0]}${i}.png` }); }
      }
      await back();
    }
    /* 2. The amount: the check itself, and no page around it. */
    await row.locator('[data-dose-link]').click();
    const sheet = p.locator('dialog[open]');
    await sheet.waitFor(); await p.waitForTimeout(400);
    ok(say('amount opens the check'), (await sheet.count()) === 1 && (await sheet.locator('[data-detail]').count()) === 0 && (await sheet.locator('input, button').count()) > 1);
    if (SHOTS && i === 3) { await p.waitForTimeout(350); await p.screenshot({ path: `${SHOTS}a-dose-${place}.png` }); }
    await p.keyboard.press('Escape');
    await sheet.waitFor({ state: 'hidden' });
    /* 3. The book: only where there is something to read, and right at it. */
    const book = row.locator('[data-learn-link]');
    ok(say('book'), (await book.count()) === (learn ? 1 : 0));
    if (learn) {
      await book.click(); await page().waitFor(); await p.waitForTimeout(400);
      const y = await topOf(p, '[data-learn]');
      ok(say('book opens at the explanation'), atTop(y, false), String(y));
      if (SHOTS && i === 5) await p.screenshot({ path: `${SHOTS}a-learn-${place}.png` });
      await back();
    }
    /* 4. The "i": only for something to ask, and right at it. */
    const info = row.getByRole('button', { name: /要问药师/ });
    if (learn === 0) ok(say('no "i" for a bottle nobody recognised'), (await info.count()) === 0);
    if (await info.count()) {
      await info.click(); await page().waitFor(); await p.waitForTimeout(400);
      const y = await topOf(p, (await page().locator('[data-mine]').count()) ? '[data-mine]' : '[data-ask]');
      ok(say('"i" opens at what to ask'), atTop(y, false), String(y));
      ok(say('"i" leads to words about it'), /问|药/.test(await page().locator('[data-ask]').innerText()));
      await back();
    }
    /* 5. The box: record and undo, without anything opening. On the row where there is one, and on the page. */
    const said = () => page().locator('[data-part=record]').innerText();
    if (place === 'today') {
      const box = row.getByRole('button', { name: new RegExp(`^${name.replace('+', '\\+')}，还没记`) }).or(row.getByRole('checkbox'));
      await box.first().click(); await p.waitForTimeout(700);
      ok(say('box records'), /已记录/.test(await row.innerText()) && (await p.locator('dialog[open]').count()) === 0, await row.innerText());
      ok(say('the way to the amount stays after recording'), (await row.locator('[data-dose-link]').count()) === 1);
      await row.getByRole('checkbox').first().click(); await p.waitForTimeout(200);
      ok(say('box takes it back'), !/已记录/.test(await row.innerText()));
    }
    await row.getByRole('button', { name: `${name}，打开详情`, exact: true }).click(); await page().waitFor();
    await page().locator('[data-part=record] [role=checkbox]').first().click(); await p.waitForTimeout(700);
    ok(say('box on the page records'), /已记录/.test(await said()), await said());
    await page().locator('[data-part=record] [role=checkbox]').first().click(); await p.waitForTimeout(150);
    ok(say('box on the page takes it back'), !/已记录/.test(await said()));
    /* The amount on the page: the same check, and back on the page after it. */
    await page().locator('[data-part=dose] button').first().click(); await p.waitForTimeout(150);
    ok(say('amount on the page opens the check'), (await p.locator('dialog[open]').count()) === (place === 'today' ? 2 : 1));
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    ok(say('and leads back to the page'), await page().isVisible());
    await back();
  }
  if (SHOTS) await p.screenshot({ path: `${SHOTS}a-${place}.png`, fullPage: true });
  /* The service worker is not part of the example. */
  const real = errs.filter((e) => !/404/.test(e));
  ok(`${place}: no errors`, real.length === 0, real.slice(0, 2).join(' | '));
  await b.close();
}

await Promise.all([walk('today'), walk('journal')]);
console.log(bad ? `FAIL ${bad}` : 'detail: every supplement opens the same page, every tap does one thing');
process.exit(bad ? 1 : 0);
