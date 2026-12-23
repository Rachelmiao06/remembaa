"use client";
// Reminders in the installed web app: the same calls as the iPhone app's bridge (src/native/bridge.ts), answered by Web Push.
// The phone keeps every word. The server gets the push address the browser made, and a list of times.
import { useSyncExternalStore } from "react";
import type { News, Permission } from "../native/bridge.ts";
import type { PhonePlanData } from "../native/plan.ts";
import { onWake } from "../lib/wake.ts";
import { drop, read, write } from "./db.ts";
import { ringsFor, timesOf, type Ring } from "./rings.ts";

/** Only in the build made by web-app/build.mjs: without its server there is nothing that could ring. */
export const PUSH_BUILD = process.env.NEXT_PUBLIC_WEB_PUSH === "1";
export const canPush = () => PUSH_BUILD && typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

/** A reminder stays valid on the phone this long after its time, for a push that comes late. */
const LATE = 120;
const nowMinute = () => Math.floor(Date.now() / 60000);

/** ok: the server has the present list. waiting: it does not yet, and it is tried again by itself. */
export type Health = "ok" | "waiting";
let health: Health = "ok";
const hearing = new Set<() => void>();
const say = (h: Health) => { if (h !== health) { health = h; hearing.forEach((f) => f()); } };
export const usePushHealth = () => useSyncExternalStore((f) => { hearing.add(f); return () => { hearing.delete(f); }; }, () => health, () => "ok" as Health);

export const permission = (): Permission => (Notification.permission === "default" ? "unasked" : Notification.permission);

let plan: PhonePlanData | null = null;
/** What the server last said yes to, in this visit. Empty at the start, so that each visit makes sure once. */
let told = "";
let busy = false, again = false;
let watching = false;
/** While the phone's question is open there is no answer to report: iOS says "denied" until then. */
let asking: Promise<unknown> = Promise.resolve();

/** The phone's own push service sometimes never answers. Then this counts as a failure that is said and tried again, not as silence. */
export function within<T>(seconds: number, work: Promise<T>): Promise<T> {
  let timer = 0;
  const late = new Promise<never>((_, fail) => { timer = window.setTimeout(() => fail(new Error("no answer")), seconds * 1000); });
  return Promise.race([work, late]).finally(() => window.clearTimeout(timer));
}

async function token(): Promise<string> {
  const kept = await read<string>("token");
  if (kept) return kept;
  const made = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
  await write("token", made);
  return made;
}

const api = async (method: string, path: string, key: string | null, body?: object) => {
  const r = await fetch(`/api/push/${path}`, {
    method, keepalive: true, cache: "no-store", signal: AbortSignal.timeout(15_000),
    headers: { ...(key ? { Authorization: `Bearer ${key}` } : {}), ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body && JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`push ${r.status}`);
  return r;
};

const bytes = (b64: string) => Uint8Array.from(atob(b64.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const same = (a: ArrayBuffer | null | undefined, b: Uint8Array) => !!a && a.byteLength === b.length && new Uint8Array(a).every((x, i) => x === b[i]);

async function subscription(): Promise<PushSubscription> {
  const reg = await navigator.serviceWorker.ready;
  const now = await reg.pushManager.getSubscription();
  const key = bytes(await (await api("GET", "key", null)).text());
  if (now && same(now.options.applicationServerKey, key)) return now;
  if (now) await now.unsubscribe();
  return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
}

const unsubscribe = async () => { await (await (await navigator.serviceWorker.ready).pushManager.getSubscription())?.unsubscribe(); };

/** Takes away what is still on the lock screen for a group that has nothing left to record. */
async function clearOld(rings: Ring[]) {
  const reg = await navigator.serviceWorker.ready;
  const live = new Set(rings.map((r) => `${r.day}|${r.moment}`));
  for (const n of await reg.getNotifications()) if (n.data?.group && !live.has(n.data.group)) n.close();
}

/** One at a time, and always the newest list last. */
async function tell() {
  if (!plan) return;
  if (busy) { again = true; return; }
  busy = true;
  try {
    do {
      again = false;
      /* One plan from start to end: a newer one that comes in meanwhile gets a turn of its own. */
      const now: PhonePlanData = plan;
      const rings = ringsFor(now, nowMinute() - LATE);
      /* First on the phone: from here on a push that is already under way says what is true now. */
      await write("rings", rings);
      await write("lock", now.lock);
      await within(4, clearOld(rings)).catch(() => {});
      /* Turned off here, or notifications turned off in the phone's settings: the server forgets this phone. Allowed again, it signs up anew. */
      if (now.on) await asking;
      if (!now.on || permission() !== "granted") {
        const key = await read<string>("token");
        if (key) { await api("DELETE", "device", key); await drop("token"); await within(10, unsubscribe()).catch(() => {}); }
        told = "";
        continue;
      }
      const times = timesOf(rings, nowMinute());
      const s = (await within(40, subscription())).toJSON();
      const body = { endpoint: s.endpoint, p256dh: s.keys?.p256dh, auth: s.keys?.auth, times };
      const text = JSON.stringify(body);
      if (text === told) continue;
      await api("PUT", "device", await token(), body);
      told = text;
    } while (again);
    say("ok");
  } catch { say("waiting"); }
  finally { busy = false; }
}

function watch() {
  if (watching) return;
  watching = true;
  const go = () => { void tell(); };
  onWake(go);
  window.addEventListener("online", go);
  /* Also notices another time zone, and goes on trying after a failure. */
  window.setInterval(go, 60_000);
}

type Opened = { day: string; moment: string; tapped: number };
/** A tap is acted on once, and only soon after it. */
async function opened(): Promise<Opened | undefined> {
  const q = new URLSearchParams(window.location.search).get("r");
  /* The notification the system drew by itself, when the service worker could not: it only knows its time. */
  if (q) {
    window.history.replaceState(window.history.state, "", window.location.pathname);
    const hit = (await read<Ring[]>("rings"))?.find((r) => String(r.at) === q);
    if (hit) return { day: hit.day, moment: hit.moment, tapped: Date.now() };
  }
  const o = await read<Opened>("open");
  if (!o) return undefined;
  await drop("open");
  if (Date.now() - o.tapped > 5 * 60_000) return undefined;
  const here = new URLSearchParams(window.location.search);
  return window.location.pathname === "/" && here.get("moment") === o.moment ? undefined : o;
}

export const web = {
  pull: async (): Promise<News> => ({ answers: [], permission: permission(), open: await opened() }),
  sync: async (next: PhonePlanData) => { plan = next; watch(); await tell(); },
  /** Never asks by itself: the browser only allows the question right after a tap, which is `allow`. */
  ask: async () => { await asking; return { permission: permission() }; },
  /** Call it inside the tap. */
  allow: async () => {
    if (permission() === "unasked") { asking = Notification.requestPermission().catch(() => {}); await asking; }
    told = "";
    void tell();
  },
  openSettings: async () => {},
  test: async (seconds: number) => {
    await tell();
    if (!told || health !== "ok") throw new Error("not ready");
    await api("POST", "test", await token(), { seconds });
  },
};
