// The installed app's own helper on the phone: keeps the app usable without a connection, and turns a push into words.
// build.mjs puts the version and the lists in. The values it reads are written by src/push/web.ts.
const VERSION = "__VERSION__";
const CORE = __CORE__;
/** Large files that photo reading and search need: fetched after the app is in use, kept across versions while unchanged. */
const LARGE = __LARGE__;
const APP = `app-${VERSION}`, BIG = "large";

const put = async (cache, url) => {
  const r = await fetch(url, { cache: "no-cache" });
  if (!r.ok || r.redirected) throw new Error(`${r.status} ${url}`);
  await cache.put(url, r);
};

self.addEventListener("install", (e) => e.waitUntil((async () => {
  const cache = await caches.open(APP);
  const have = await Promise.all(CORE.map(async (u) => ((await cache.match(u)) ? null : u)));
  const todo = have.filter(Boolean);
  /* A few at a time: a slow line must not have sixty requests open at once. All of them, or this version is not used. */
  await Promise.all(Array.from({ length: 6 }, async () => { while (todo.length) await put(cache, todo.shift()); }));
})()));

self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== APP && k !== BIG) await caches.delete(k);
  const big = await caches.open(BIG);
  for (const r of await big.keys()) if (!LARGE.includes(pathOf(r.url))) await big.delete(r);
  await self.clients.claim();
})()));

self.addEventListener("message", (e) => {
  if (e.data === "use-now") self.skipWaiting();
  if (e.data === "fetch-large") e.waitUntil((async () => {
    const big = await caches.open(BIG);
    for (const u of LARGE) if (!(await big.match(u))) await put(big, u).catch(() => {});
  })());
});

/** With the version of a large file kept in its address, so a new one is never mistaken for the old. */
const pathOf = (u) => { const x = new URL(u); return x.pathname + x.search; };
const largeOf = (path) => LARGE.find((u) => u.split("?")[0] === path);

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/") || url.pathname === "/alarm-poc/calendar") return;
  e.respondWith((async () => {
    const cache = await caches.open(APP);
    const path = url.pathname.length > 1 ? url.pathname.replace(/\/$/, "") : "/";
    const hit = await cache.match(path);
    /* A kept copy carries its own address, and a worker started from it would lose what the page wrote behind the "#" (reading a photo failed). A new answer has none. */
    if (hit) return e.request.destination === "worker" || url.search ? new Response(hit.body, { status: hit.status, headers: hit.headers }) : hit;
    const large = largeOf(path);
    if (large) {
      const big = await caches.open(BIG);
      const kept = await big.match(large);
      if (kept) return kept;
      const r = await fetch(large);
      if (r.ok) e.waitUntil(big.put(large, r.clone()));
      return r;
    }
    try { return await fetch(e.request); }
    catch (err) {
      if (e.request.mode === "navigate") { const home = await cache.match("/"); if (home) return home; }
      throw err;
    }
  })());
});

/* ---- reminders ---- */
function kv(mode, act) {
  return new Promise((done, fail) => {
    const o = indexedDB.open("jidemie-push", 1);
    o.onupgradeneeded = () => o.result.createObjectStore("kv");
    o.onerror = () => fail(o.error);
    o.onsuccess = () => {
      const db = o.result, t = db.transaction("kv", mode), r = act(t.objectStore("kv"));
      t.oncomplete = () => { db.close(); done(r.result); };
      t.onerror = t.onabort = () => { db.close(); fail(t.error); };
    };
  });
}
const LOOK = { icon: "/assets/icons/icon-192.png", badge: "/assets/icons/icon-192.png", lang: "zh-CN" };

/** Which time this push is for. The system may hand it over as text, or as the notification it would show itself. */
function timeOf(e) {
  try { const at = e.data?.json()?.at; if (at !== undefined) return at; } catch { /* not text */ }
  const link = e.notification?.navigate ?? e.proposedNotification?.navigate;
  const r = link ? new URL(link).searchParams.get("r") : null;
  return r ? Number(r) : null;
}

/** Always shows something: a push without a notification would cost the permission. */
async function show(at) {
  const say = (title, body, more = {}) => self.registration.showNotification(title, { body, ...LOOK, ...more });
  if (at === "test") return say("记得咩？", "这是一条试发的提醒，不会记录任何东西。", { tag: "test" });
  const rings = await kv("readonly", (s) => s.get("rings")).catch(() => undefined);
  if (!rings) return say("记得咩？", "该看看今天的安排啦", { tag: "plain" });
  const now = rings.filter((r) => r.at === at);
  /* Recorded, paused or changed since the server was told, and it has not heard of that yet. */
  if (!now.length) return say("记得咩？", "安排已经更新，这会儿没有要提醒的。", { tag: "plain", silent: true });
  for (const r of now) {
    const intake = r.kind !== "notice" && r.kind !== "end";
    await say(r.title, r.body, { tag: `${r.day}|${r.moment}`, renotify: true, data: { group: `${r.day}|${r.moment}`, day: r.day, moment: intake ? r.moment : "" } });
  }
}
self.addEventListener("push", (e) => e.waitUntil(show(timeOf(e))));

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const d = e.notification.data;
  e.waitUntil((async () => {
    /* Written down first: on some versions of iOS the app opens at its first page whatever address is asked for. */
    if (d?.moment) await kv("readwrite", (s) => s.put({ day: d.day, moment: d.moment, tapped: Date.now() }, "open")).catch(() => {});
    const open = (await self.clients.matchAll({ type: "window" }))[0];
    if (open) { await open.focus().catch(() => {}); open.postMessage("tapped"); return; }
    await self.clients.openWindow("/");
  })());
});
