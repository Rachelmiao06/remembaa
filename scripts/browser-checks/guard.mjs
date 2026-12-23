// What a stranger can do to the push server: BASE=http://127.0.0.1:3231 node guard.mjs. With LIVE=1 against the real address: the same, without a push service of its own.
import http from 'node:http'; import crypto from 'node:crypto';
const B = process.env.BASE, live = process.env.LIVE === '1'; let bad = 0; const ok = (v, m) => { console.log((v ? 'ok   ' : 'FAIL ') + m); if (!v) bad++; };
const got = []; const svc = live ? null : http.createServer((q, r) => { q.resume(); got.push(q.url); r.writeHead(201).end(); }).listen(3239, '127.0.0.1');
const me = crypto.createECDH('prime256v1'); me.generateKeys(); const now = Math.floor(Date.now() / 60000);
const end = live ? 'https://web.push.apple.com/check-only-not-a-phone' : 'http://127.0.0.1:3239/p/';
const dev = (n, times = []) => ({ endpoint: end + n, p256dh: me.getPublicKey().toString('base64url'), auth: crypto.randomBytes(16).toString('base64url'), times });
const key = () => crypto.randomBytes(32).toString('hex'), A = key(), Z = key();
const call = async (method, path, k, body, more = {}) => (await fetch(B + path, { method, headers: { ...(k ? { Authorization: `Bearer ${k}` } : {}), ...more }, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) })).status;
const D = '/api/push/device', X = '/api/push/test';
ok(await call('PUT', D, null, dev('a')) === 401, 'no key: refused'); ok(await call('PUT', D, 'abc', dev('a')) === 401, 'a guessed short key: refused'); ok(await call('DELETE', D, null) === 401, 'deleting without a key: refused');
ok(await call('PUT', D, A, dev('a'), { Origin: 'https://evil.example' }) === 403, 'from another website: refused');
ok(await call('PUT', D, A, { ...dev('a'), name: '鱼油' }) === 400, 'a name sent along: refused'); ok(await call('PUT', D, A, { ...dev('a'), endpoint: 'https://evil.example/x' }) === 400, 'an address that is no push service: refused');
ok(await call('PUT', D, A, dev('a', Array.from({ length: 401 }, (_, i) => now + i))) === 400, 'too many times: refused'); ok(await call('PUT', D, A, 'x'.repeat(20_000)) === 400, 'too long: refused'); ok(await call('PUT', D, A, '{') === 400, 'broken text: refused');
for (const [m, u] of [['GET', D], ['POST', D], ['GET', X], ['GET', '/api/push'], ['GET', '/api/push/devices'], ['GET', '/api/']]) ok(await call(m, u, A) === 404, `${m} ${u}: nothing to read`);
ok(await call('POST', X, Z, { seconds: 5 }) === 404, 'a test for a phone that is not there: refused');
if (live) { const s = await fetch(B + '/'); const h = (n) => s.headers.get(n) ?? ''; ok(/noindex/.test(h('x-robots-tag')) && /default-src 'self'/.test(h('content-security-policy')) && h('x-frame-options') === 'DENY', 'hidden from search, and the page talks to its own address only'); }
else {
  ok(await call('PUT', D, A, dev('a', [now + 600])) === 204, 'phone A signs up'); ok(await call('PUT', D, Z, dev('z', [now + 600])) === 204, 'phone Z signs up');
  ok(await call('POST', X, A, { seconds: 5 }) === 204 && await call('POST', X, Z, { seconds: 6 }) === 204, 'both ask for a push'); ok(await call('DELETE', D, Z) === 204, 'Z turns it off before it comes');
  await new Promise((r) => setTimeout(r, 9000)); ok(got.includes('/p/a'), 'A still gets its own: Z could not touch it'); ok(!got.includes('/p/z'), 'Z gets nothing: address and times are gone'); ok(await call('POST', X, Z, { seconds: 5 }) === 404, 'and the server no longer knows Z');
  ok(await call('DELETE', D, A) === 204 && await call('POST', X, A, { seconds: 5 }) === 404, 'A turned off as well');
  let n = 0; for (let i = 0; i < 70 && n !== 429; i++) n = await call('GET', D, A, undefined, {}); ok(n === 429, 'very many calls in a minute are stopped');
}
svc?.close(); console.log(bad ? bad + ' FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
