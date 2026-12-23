// The push server: one small object per phone, holding a push address and a list of times. It wakes at the next time, sends, and sleeps.
import { DurableObject } from "cloudflare:workers";
import { deviceOf, due, messageFor, TOO_LATE, TTL } from "./rules.mjs";
import { send } from "./webpush.mjs";
import { parseCalendarQuery, toCalendar } from "../../src/lib/alarm-export.ts";

const minute = () => Math.floor(Date.now() / 60000);
const NO_STORE = { "Cache-Control": "no-store" };
const answer = (status) => new Response(null, { status, headers: NO_STORE });

export class Phone extends DurableObject {
  async put(device, origin) {
    const s = this.ctx.storage;
    const sent = (await s.get("sent")) ?? 0;
    await s.put({ sub: device.sub, times: device.times.filter((t) => t > sent), origin });
    await this.next();
  }

  async test(seconds) {
    if (!(await this.ctx.storage.get("sub"))) return false;
    await this.ctx.storage.put("test", Date.now() + seconds * 1000);
    await this.next();
    return true;
  }

  async forget() {
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }

  /** The next time to wake. With nothing left to send, this phone is forgotten a week later. */
  async next() {
    const s = this.ctx.storage;
    const [sub, times, test, retry, forgetAt] = await Promise.all([s.get("sub"), s.get("times"), s.get("test"), s.get("retry"), s.get("forgetAt")]);
    /* Turned off while a push was under way: nothing of it stays behind. */
    if (!sub) return this.forget();
    const wakes = [times?.[0] && times[0] * 60000, test, retry?.at].filter(Boolean);
    if (wakes.length) { if (forgetAt) await s.delete("forgetAt"); return s.setAlarm(Math.min(...wakes)); }
    const at = forgetAt ?? Date.now() + 7 * 86400_000;
    await s.put("forgetAt", at);
    return s.setAlarm(at);
  }

  async alarm() {
    const s = this.ctx.storage;
    const sub = await s.get("sub");
    const forgetAt = await s.get("forgetAt");
    if (!sub || (forgetAt && Date.now() >= forgetAt)) return this.forget();
    const test = await s.get("test");
    if (test && Date.now() >= test) {
      await s.delete("test");
      if ((await this.deliver(sub, "test")) === "gone") return this.forget();
    }
    const now = minute();
    const retry = await s.get("retry");
    const { send: at, left } = due((await s.get("times")) ?? [], now);
    /* Written down before it is sent: a wake that is repeated does not send it twice. */
    if (at !== null) await s.put({ times: left, sent: at });
    else if (left.length !== ((await s.get("times")) ?? []).length) await s.put("times", left);
    const what = at ?? (retry && Date.now() >= retry.at && now - retry.time <= TOO_LATE ? retry.time : null);
    if (at !== null || (retry && Date.now() >= retry.at)) await s.delete("retry");
    if (what !== null) {
      const r = await this.deliver(sub, what);
      if (r === "gone") return this.forget();
      if (r === "again") await s.put("retry", { time: what, at: Date.now() + 30_000 });
    }
    await this.next();
  }

  async deliver(sub, at) {
    const { env } = this;
    try {
      const r = await send(sub, messageFor(at, await this.ctx.storage.get("origin")), { ttl: at === "test" ? 300 : TTL, vapid: { publicKey: env.VAPID_PUBLIC, privateKey: env.VAPID_PRIVATE, subject: env.VAPID_SUBJECT } });
      await r.body?.cancel();
      if (r.ok) return "sent";
      /* Only the number: never the address, which stands for one phone. */
      console.log(`push refused ${r.status}`);
      if (r.status === 404 || r.status === 410) return "gone";
      return r.status === 429 || r.status >= 500 ? "again" : "refused";
    } catch { console.log("push failed"); return "again"; }
  }
}

async function phoneOf(request, env) {
  const key = /^Bearer ([0-9a-f]{64})$/.exec(request.headers.get("Authorization") ?? "")?.[1];
  if (!key) return null;
  const name = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key))), (b) => b.toString(16).padStart(2, "0")).join("");
  return env.PHONES.get(env.PHONES.idFromName(name));
}

async function bodyOf(request) {
  if (Number(request.headers.get("Content-Length") ?? 0) > 16_000) return null;
  const text = await request.text();
  if (text.length > 16_000) return null;
  try { return JSON.parse(text); } catch { return null; }
}

/** The calendar file of 手机日历提醒, exactly as the full site makes it. Keeps nothing. */
function calendar(url) {
  const asked = parseCalendarQuery(url.searchParams);
  if (!asked) return new Response("这个地址不完整，请回到上一页重新点一次。", { status: 400 });
  return new Response(toCalendar(asked.items, { origin: url.origin, now: asked.now, instant: new Date(), test: asked.test }), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'inline; filename="jidemie.ics"', ...NO_STORE },
  });
}

const server = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const is = (method, path) => request.method === method && url.pathname === path;
    if (is("GET", "/alarm-poc/calendar")) return calendar(url);
    if (is("GET", "/api/push/key")) return new Response(env.VAPID_PUBLIC, { headers: NO_STORE });
    const from = request.headers.get("Origin");
    if (from && from !== url.origin) return answer(403);
    /* One address cannot fill the free plan for everybody. A phone needs a few calls a day. The address is not kept. */
    if (env.CALLS && !(await env.CALLS.limit({ key: request.headers.get("CF-Connecting-IP") ?? "none" })).success) return answer(429);
    const phone = await phoneOf(request, env);
    if (is("PUT", "/api/push/device")) {
      if (!phone) return answer(401);
      const device = deviceOf(await bodyOf(request), minute(), env.TEST_PUSH_ORIGIN);
      if (!device) return answer(400);
      await phone.put(device, url.origin);
      return answer(204);
    }
    if (is("DELETE", "/api/push/device")) { if (!phone) return answer(401); await phone.forget(); return answer(204); }
    if (is("POST", "/api/push/test")) {
      if (!phone) return answer(401);
      const n = (await bodyOf(request))?.seconds;
      if (!Number.isInteger(n) || n < 5 || n > 120) return answer(400);
      return answer((await phone.test(n)) ? 204 : 404);
    }
    return answer(404);
  },
};
export default server;
