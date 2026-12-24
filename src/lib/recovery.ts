// Saved data that cannot be read, and saves that do not go through. Pure functions plus the one copy
// of what the screens say about it. The raw text is always kept aside before anything is written over it.
import type { State } from "./store.ts";

/** Set when the saved records could not be read. `key`: where the raw text was kept; null: it could not be copied, so it was left in place. */
export type Recovery = { at: string; key: string | null };
export type StorageLike = Pick<Storage, "getItem" | "setItem">;

export const NOTICE = {
  title: "以前的记录没读出来",
  body: "存在这台手机上的那份打不开了。原来的内容单独留着，没有删，需要重新设置一次。",
  bodyInPlace: "存在这台手机上的那份打不开了。原来的内容还在原处，没有动，需要重新设置一次。",
  today: "今天要是已经记过，这里也看不到，以你记得的为准。",
  again: "重新设置",
  keepGoing: "先用示例",
  seen: "知道了",
  saveFailed: "这会儿存不进手机。你改的先留在这一页，关掉就没了。",
} as const;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const orMissing = (v: unknown, ok: (v: unknown) => boolean) => v === undefined || ok(v);
const isClock = (v: unknown) => typeof v === "string" && /^\d{1,2}:\d{2}$/.test(v);
const isItem = (v: unknown) => isObj(v) && typeof v.name === "string";
const isRecord = (v: unknown) => isObj(v) && ["taken", "skipped", "unsure"].includes(v.mark as string) && typeof v.at === "string";
const isDay = (v: unknown) => isObj(v) && Object.values(v).every(isRecord);
const isProfile = (v: unknown) => isObj(v)
  && ["why", "startedOn", "lifecycle", "sharing", "plans", "context"].every((k) => orMissing(v[k], isObj))
  && ["goals", "seenTips", "needsReview"].every((k) => orMissing(v[k], Array.isArray))
  && orMissing(v.familyNote, (x) => typeof x === "string")
  && orMissing(v.quietAfter, isClock);

const KNOWN = ["items", "extras", "intake", "profile", "onboarded", "photo", "who", "view", "log", "overrides", "breakfast", "dinner"];

/** The saved state, or null when the text is not one: broken JSON, or an object of another shape. */
export function parseSaved(raw: string): Partial<State> | null {
  let v: unknown;
  try { v = JSON.parse(raw); } catch { return null; }
  if (!isObj(v) || !KNOWN.some((k) => k in v)) return null;
  const ok = orMissing(v.items, (x) => isObj(x) && Object.values(x).every(isItem))
    && orMissing(v.extras, (x) => Array.isArray(x) && x.every((n) => typeof n === "string"))
    && orMissing(v.intake, (x) => isObj(x) && Object.values(x).every(isDay))
    && orMissing(v.profile, isProfile)
    && orMissing(v.overrides, isObj)
    && orMissing(v.log, isObj)
    && orMissing(v.callName, (x) => typeof x === "string")
    && orMissing(v.breakfast, isClock)
    && orMissing(v.dinner, isClock)
    && (v.bedtime === null || orMissing(v.bedtime, isClock));
  return ok ? (v as Partial<State>) : null;
}

/** Copies the raw text to a key of its own, never over an earlier copy. Returns the key, or null when it could not be written. */
export function keepAside(storage: StorageLike, mainKey: string, raw: string, date: string): string | null {
  try {
    const base = `${mainKey}.unreadable-${date}`;
    for (let n = 1; ; n++) {
      const key = n === 1 ? base : `${base}-${n}`;
      const there = storage.getItem(key);
      if (there === raw) return key;
      if (there !== null) continue;
      storage.setItem(key, raw);
      return key;
    }
  } catch { return null; }
}
