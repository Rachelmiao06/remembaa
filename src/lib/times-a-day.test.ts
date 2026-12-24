// Taken more than once a day: every time has a moment, a reminder and a record of its own, and none is dropped without a word.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeStates } from "./backup.ts";
import { addPicked, customIds, dayOf, missingOf, momentsOf, moveSupplement, perDayOf, slotsOf, slotsOn, timesADay, unplacedOf, withMoments } from "./day.ts";
import { acceptDay, proposeDay, settled, toPlace } from "./first-day.ts";
import type { When } from "./directions.ts";
import type { FromLabel } from "./label-directions.ts";
import { confirmPatch } from "./planning-view.ts";
import { hydrate, type ItemState, type State } from "./store.ts";
import type { MomentId } from "./supplements.ts";
import { planForPhone } from "../native/plan.ts";

const T = "2026-12-24";
const label = (times: [number, number], when: When | null = "with", same = true): FromLabel =>
  ({ way: { unit: "粒", each: [1, 1], times, day: null }, when, same, on: T, source: { kind: "photo", on: T, words: "" } }) as FromLabel;
function list(...names: string[]): State {
  const h = hydrate({}, T);
  let s: State = { ...h, photo: "none", items: Object.fromEntries(Object.entries(h.items).map(([k, it]) => [k, { ...it, included: false }])) };
  for (const n of names) s = { ...s, ...addPicked(s, n, null) };
  return s;
}
const idOf = (s: State, name: string) => customIds(s).find((k) => s.items[k].name === name)!;
const set = (s: State, name: string, p: Partial<ItemState>): State => ({ ...s, items: { ...s.items, [idOf(s, name)]: { ...s.items[idOf(s, name)], ...p } } });
const checked = (s: State, name: string, times: [number, number], when: When | null = "with") => set(s, name, { verified: true, amountText: "1 粒", fromLabel: label(times, when) });
const where = (s: State) => dayOf(s).flatMap((m) => m.entries.map((e) => `${m.id}:${s.items[e.id].name}`));
const X = "某某草本";
/** A routine that is under way, with this one at these moments. */
function going(at: MomentId[], p: Partial<ItemState> = {}): { s: State; id: string } {
  let s = checked(list(X), X, [2, 2]);
  const id = idOf(s, X);
  s = { ...s, onboarded: true, routineSince: "2026-12-01", items: { ...s.items, [id]: { ...withMoments(s.items[id], at), ...p } } };
  return { s: { ...s, profile: { ...s.profile, remindersOn: true, reminderLock: "names", ...confirmPatch(s, [id], "daily", T) } }, id };
}

test("a checked label with twice a day and food gets breakfast and dinner; without a time the person chooses both", () => {
  let s = checked(list(X), X, [2, 2]);
  assert.deepEqual(proposeDay(s).map((m) => m.id), ["morning", "evening"]);
  s = { ...s, ...acceptDay(s), onboarded: true };
  assert.deepEqual([where(s), unplacedOf(s)], [[`morning:${X}`, `evening:${X}`], []]);
  for (const when of [null, "empty", "bed", "before"] as const) {
    const o = checked(list(X), X, [2, 2], when);
    assert.deepEqual([proposeDay(o), toPlace(o).length], [[], 1], `${when}: nothing is invented`);
  }
});

test("an unchecked label plans once at most; a range plans once", () => {
  const s = set(list(X), X, { verified: false, fromLabel: label([2, 2]) });
  assert.equal(perDayOf(s.items[idOf(s, X)]), 1);
  assert.equal(perDayOf(set(list(X), X, { verified: true, fromLabel: label([2, 2], "with", false) }).items[idOf(s, X)]), 1, "said not to be the same bottle");
  assert.equal(perDayOf(checked(list(X), X, [1, 2]).items[idOf(s, X)]), 1);
});

test("each time has its own reminder and its own record", () => {
  const { s, id } = going(["morning", "evening"]);
  assert.deepEqual(slotsOf(s).map((x) => x.momentId), ["morning", "evening"]);
  const groups = (x: State) => planForPhone(x, T).groups.filter((g) => g.day === T && g.items.some((i) => i.id === id)).map((g) => g.moment);
  assert.deepEqual(groups(s), ["morning", "evening"]);
  const once: State = { ...s, intake: { [T]: { [`morning:${id}`]: { mark: "taken", at: "x" } } } };
  assert.deepEqual(slotsOn(once, T).map((x) => x.momentId), ["morning", "evening"], "recording one leaves the other open");
});

test("a second time that is missing is said and waits; the first does not move", () => {
  const { s, id } = going(["morning"]);
  assert.deepEqual([missingOf(s.items[id]), unplacedOf(s).map((x) => [x.id, x.placed]), where(s)], [1, [[id, true]], [`morning:${X}`]]);
  const both = { ...s, ...moveSupplement(s, id, "bedtime", T) };
  assert.deepEqual([momentsOf(both.items[id]), unplacedOf(both)], [["morning", "bedtime"], []]);
  assert.deepEqual(moveSupplement(s, id, "morning", T), {}, "never twice in one moment");
  const enough = { ...s, items: { ...s.items, [id]: timesADay(s.items[id], 1) } };
  assert.deepEqual([unplacedOf(enough), where(enough)], [[], [`morning:${X}`]], "once is the person's own word");
});

test("moving one time takes its record of today along and leaves the other", () => {
  const { s, id } = going(["morning", "evening"]);
  const day = { [`morning:${id}`]: { mark: "taken" as const, at: "a" }, [`evening:${id}`]: { mark: "skipped" as const, at: "b" } };
  const past = "2026-12-20";
  const m = { ...s, intake: { [T]: day, [past]: day } }, moved = { ...m, ...moveSupplement(m, id, "afternoon", T, "evening") };
  assert.deepEqual(momentsOf(moved.items[id]), ["morning", "afternoon"]);
  assert.deepEqual(Object.keys(moved.intake[T]).sort(), [`afternoon:${id}`, `morning:${id}`]);
  assert.deepEqual(moved.intake[past], day);
  assert.deepEqual(moveSupplement(m, id, "morning", T, "evening"), {}, "not onto the other");
});

test("three times a day, more or fewer, and what was saved before", () => {
  const { s, id } = going(["morning"]), it = s.items[id];
  const three = timesADay(it, 3);
  assert.equal(missingOf(three), 2);
  assert.deepEqual(momentsOf(timesADay(withMoments(three, ["bedtime", "morning", "evening"]), 2)), ["morning", "evening"]);
  const old = hydrate(JSON.parse(JSON.stringify({ ...s, items: { ...s.items, [id]: { ...it, fromLabel: undefined } } })), T);
  assert.deepEqual([momentsOf(old.items[id]), missingOf(old.items[id])], [["morning"], 0]);
  const kept = hydrate(JSON.parse(JSON.stringify({ ...s, items: { ...s.items, [id]: withMoments(three, ["morning", "afternoon", "evening"]) } })), T);
  assert.deepEqual(momentsOf(kept.items[id]), ["morning", "afternoon", "evening"]);
});

test("a backup brings both records of one day", () => {
  const { s, id } = going(["morning", "evening"]);
  const rec = (at: string) => ({ mark: "taken" as const, at });
  const file: State = { ...s, intake: { [T]: { [`morning:${id}`]: rec("a"), [`evening:${id}`]: rec("b") } } };
  const here: State = { ...s, intake: { [T]: { [`morning:${id}`]: rec("a") } } };
  assert.deepEqual(Object.keys(mergeStates(here, file).intake[T]).sort(), [`evening:${id}`, `morning:${id}`]);
});

test("iron and calcium are not put together when one of them is taken twice", () => {
  const s = checked(list("铁", "钙"), "钙", [2, 2]);
  assert.deepEqual([proposeDay(s), toPlace(s).length], [[], 2]);
  assert.match(toPlace(s)[0].reason, /分开吃/);
});

test("words that wait for the bottle go once it was checked", () => {
  assert.equal(settled("标签写随餐吃。标签写每天 2 次，先排一次，和瓶子核对后再排其余的。"), "标签写随餐吃。");
});
