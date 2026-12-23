// Who sees what on opening the app: first visit, interrupted setup, a routine, the demo, and data from before.
// Each `open` is the page being loaded; `tab` is what one tab keeps over a refresh, gone when the app is closed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { dateKey, shiftDate } from "./intake.ts";
import { allowedStep, isUntouched, resumeOnboardingHref } from "./resume.ts";
import type { State } from "./store.ts";

const KEY = "pill-reminder-prototype-v1";
const T = dateKey(new Date());
class Box {
  data = new Map<string, string>();
  getItem(k: string) { return this.data.get(k) ?? null; }
  setItem(k: string, v: string) { this.data.set(k, v); }
  removeItem(k: string) { this.data.delete(k); }
}
let copies = 0;
async function open(disk: Box, tab = new Box()) {
  (globalThis as { window?: unknown }).window = { localStorage: disk, sessionStorage: tab };
  const store = (await import(`./store.ts?entry=${++copies}`)) as typeof import("./store.ts");
  /* The state as a screen sees it, without changing or saving anything. */
  const now = (): State => { let seen!: State; try { store.update((s) => { seen = s; throw new Error("look"); }); } catch { /* only looking */ } return seen; };
  return { store, now, tab };
}
const real = (disk: Box) => JSON.parse(disk.data.get(KEY)!) as State;
const samplesOut = (s: State): State["items"] => Object.fromEntries(Object.entries(s.items).map(([id, it]) => [id, it.custom ? it : { ...it, included: false }]));

test("first visit: setup starts at its first screen, and looking writes nothing", async () => {
  const disk = new Box();
  const { now } = await open(disk);
  assert.equal(now().onboarded, false);
  assert.equal(now().demo, false);
  assert.equal(resumeOnboardingHref(now()), "/onboarding");
  assert.equal(disk.data.size, 0);
  for (const step of ["products", "you", "routine"] as const) assert.equal(allowedStep(now(), step), "add", "the samples can never be set up as one's own by address");
});

test("interrupted setup: reopening goes on at the last screen, with every answer", async () => {
  const disk = new Box();
  const a = await open(disk);
  a.store.update((s) => ({ items: samplesOut(s) }));
  a.store.addCustom("妈妈的钙片");
  for (const step of ["photo", "products", "you", "routine"] as const) {
    a.store.update({ setupStep: step });
    assert.equal(resumeOnboardingHref((await open(disk)).now()), `/onboarding?step=${step}`);
  }
  a.store.update({ setupStep: "you", who: "other" });
  const b = (await open(disk)).now();
  assert.deepEqual([b.who, b.extras], ["other", ["妈妈的钙片"]]);
  a.store.update({ setupStep: "nonsense" as never });
  assert.equal((await open(disk)).now().setupStep, null, "an unknown screen is read as none");
});

test("returning: a routine from before the change is untouched by the new fields", async () => {
  const disk = new Box();
  const intake = { [shiftDate(T, -1)]: { "morning:omega": { mark: "taken", at: `${shiftDate(T, -1)}T08:40:00` } } };
  disk.data.set(KEY, JSON.stringify({ onboarded: true, routineSince: shiftDate(T, -3), photo: "sample", extras: ["辅酶Q10"], intake, profile: { familyNote: "早点睡", sharing: { on: true, withName: "小满", dailySummary: true, routineChanges: false } } }));
  const { store, now } = await open(disk);
  assert.equal(now().onboarded, true);
  store.update({});
  const s = real(disk);
  assert.deepEqual([s.onboarded, s.extras, s.intake, s.profile.familyNote, s.profile.sharing.withName], [true, ["辅酶Q10"], intake, "早点睡", "小满"]);
});

test("demo: nothing done in it reaches the real records, over a refresh, and closing the app ends it", async () => {
  const disk = new Box();
  const a = await open(disk);
  a.store.update((s) => ({ items: samplesOut(s), setupStep: "products" }));
  a.store.addCustom("妈妈的钙片");
  const before = disk.data.get(KEY);
  a.store.enterDemo();
  assert.deepEqual([a.now().demo, a.now().extras, isUntouched(a.now())], [true, [], true], "it starts from the samples alone");
  a.store.mark(T, "morning:omega", "taken", T);
  a.store.addCustom("示例里加的");
  a.store.updateProfile({ familyNote: "示例留言" });
  assert.equal(disk.data.get(KEY), before);
  assert.equal(disk.data.size, 1);
  /* Refresh: the same tab goes on with the demo. */
  const b = await open(disk, a.tab);
  assert.deepEqual([b.now().demo, b.now().extras, Object.keys(b.now().intake[T])], [true, ["示例里加的"], ["morning:omega"]]);
  b.store.mark(T, "morning:multivitamin", "taken", T);
  assert.equal(disk.data.get(KEY), before);
  /* Reopened: another tab, no demo, the setup where it was. */
  const c = await open(disk);
  assert.deepEqual([c.now().demo, c.now().extras, resumeOnboardingHref(c.now())], [false, ["妈妈的钙片"], "/onboarding?step=products"]);
  /* Left by the button after the refresh, and without one. */
  for (const x of [b, a]) {
    (globalThis as { window?: unknown }).window = { localStorage: disk, sessionStorage: a.tab };
    x.store.leaveDemo();
    assert.deepEqual([x.now().demo, x.now().extras, x.now().intake, x.now().profile.familyNote], [false, ["妈妈的钙片"], {}, ""]);
  }
  assert.equal(a.tab.data.size, 0);
  a.store.finishOnboarding(T);
  assert.deepEqual([real(disk).extras, real(disk).intake, "demo" in real(disk)], [["妈妈的钙片"], {}, false]);
});

test("demo: a second tab that finishes setup meanwhile is found on leaving", async () => {
  const disk = new Box();
  const demo = await open(disk);
  demo.store.enterDemo();
  const other = await open(disk);
  (globalThis as { window?: unknown }).window = { localStorage: disk, sessionStorage: new Box() };
  other.store.addCustom("妈妈的钙片");
  other.store.finishOnboarding(T);
  other.store.mark(T, "morning:extra-1", "taken", T);
  (globalThis as { window?: unknown }).window = { localStorage: disk, sessionStorage: demo.tab };
  demo.store.mark(T, "morning:omega", "taken", T);
  demo.store.leaveDemo();
  assert.equal(demo.now().onboarded, true);
  assert.deepEqual(Object.keys(demo.now().intake[T]), ["morning:extra-1"]);
});

test("data from before: something added on the sample day is kept, and so is its record; practice ticks are not", async () => {
  const disk = new Box();
  disk.data.set(KEY, JSON.stringify({ onboarded: false, extras: ["辅酶Q10"] }));
  const { store, now } = await open(disk);
  const [id] = Object.keys(now().items).filter((x) => now().items[x].custom);
  store.mark(T, "morning:omega", "taken", T);
  store.mark(T, `morning:${id}`, "taken", T);
  assert.equal(resumeOnboardingHref(now()), "/onboarding", "a way of adding is chosen first, so the samples are not taken for one's own");
  assert.equal(Object.keys(real(disk).intake[T]).length, 2, "nothing is dropped before setup ends");
  store.placeItem(id, "morning", T);
  store.finishOnboarding(T);
  assert.deepEqual(real(disk).extras, ["辅酶Q10"]);
  assert.deepEqual(Object.keys(real(disk).intake[T]), [`morning:${id}`]);
});
