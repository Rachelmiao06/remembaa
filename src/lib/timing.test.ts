// What a supplement is taken for decides its time before convenience does, and never over the bottle or the person.
import assert from "node:assert/strict";
import { test } from "node:test";
import { addPicked, customIds, dayOf, moveSupplement, placeCustom, placementOf, UNKNOWN } from "./day.ts";
import type { SeenOnPhoto } from "./find-bottles.ts";
import { acceptDay, choicesFor, offerFor, proposeDay, purposePatch, timedBy, toAsk } from "./first-day.ts";
import { hydrate, type State } from "./store.ts";
import { KINDS } from "./kinds.ts";
import { aimOf, purposesFor, ruleFor, TIMING } from "./timing.ts";

const T = "2026-12-23";
const empty = (): State => { const s = hydrate({}, T); return { ...s, photo: "none", items: Object.fromEntries(Object.entries(s.items).map(([id, it]) => [id, { ...it, included: false }])) }; };
const seen = (like: string): SeenOnPhoto => ({ brand: null, ids: [], own: [], inside: [], like });
function list(...found: [string, string?][]): State {
  let s = empty();
  for (const [name, like] of found) {
    s = { ...s, ...addPicked(s, name, null) };
    const k = customIds(s).find((x) => s.items[x].name === name)!;
    if (like) s = { ...s, items: { ...s.items, [k]: { ...s.items[k], seen: seen(like) } } };
  }
  return s;
}
const id = (s: State, name: string) => customIds(s).find((k) => s.items[k].name === name)!;
const at = (s: State) => Object.fromEntries(proposeDay(s).flatMap((m) => m.entries.map((e) => [s.items[e.id].name, m.id])));
const why = (s: State, name: string) => proposeDay(s).flatMap((m) => m.entries).find((e) => s.items[e.id].name === name)!.reason;
const say = (s: State, name: string, p: Parameters<typeof purposePatch>[2]): State => ({ ...s, ...purposePatch(s, id(s, name), p) });

test("the owner's list: theanine and magnesium for sleep go before bed, the rest stays with meals", () => {
  let s = list(["鱼油", "omega"], ["复合维生素", "multivitamin"], ["茶氨酸", "theanine"], ["甘氨酸镁", "magnesium"]);
  assert.notEqual(at(s)["茶氨酸"], "bedtime", "nobody said sleep yet");
  assert.notEqual(at(s)["甘氨酸镁"], "bedtime");
  s = say(say(s, "茶氨酸", "sleep"), "甘氨酸镁", "sleep");
  assert.deepEqual(at(s), { 鱼油: "morning", 复合维生素: "morning", 茶氨酸: "bedtime", 甘氨酸镁: "bedtime" });
  s = { ...s, ...acceptDay(s) };
  assert.equal(dayOf(s).find((m) => m.id === "bedtime")!.entries.length, 2);
});

test("the other answers have times of their own, and not sure is not sleep", () => {
  const s = list(["茶氨酸"], ["镁"]);
  assert.equal(at(say(s, "茶氨酸", "calm"))["茶氨酸"], "afternoon");
  assert.equal(at(say(s, "茶氨酸", "focus"))["茶氨酸"], "morning");
  assert.equal(at(say(s, "镁", "relax"))["镁"], "evening");
  for (const p of ["unsure", "daily"] as const) assert.notEqual(at(say(s, "镁", p))["镁"], "bedtime");
});

test("a purpose changes a time only where one is known for it", () => {
  const s = list(["茶氨酸"], ["镁"], ["维生素C"], ["鱼油"]);
  assert.deepEqual(["茶氨酸", "镁", "维生素C", "鱼油"].map((n) => timedBy(s, id(s, n))), [true, true, false, false]);
  assert.ok(["维生素C", "鱼油"].every((n) => choicesFor(s, id(s, n)).length > 0), "anybody may note a purpose about anything");
  assert.deepEqual(choicesFor(s, id(s, "茶氨酸")).map((x) => x.label), ["改善睡眠", "白天放松", "帮助专注", "暂时不确定"]);
});

test("the confirmed bottle comes before what it is for", () => {
  assert.equal(aimOf({ kind: "镁", purpose: "sleep", when: "with" })!.moment, "evening");
  const mg = [{ code: "mg", name: "镁" }], ml = [{ code: "ml", name: "褪黑素" }];
  assert.deepEqual([ruleFor(mg, { when: "bed", by: "bottle" }).when, ruleFor(mg, { when: "bed", by: "bottle" }).basis], ["bed", "required"]);
  assert.equal(ruleFor(ml, { when: "with", by: "bottle" }).when, "with");
  assert.equal(ruleFor(ml, null).when, "bed");
});

test("a time the person set comes before what it is for", () => {
  let s = list(["茶氨酸"]);
  s = { ...s, ...placeCustom(s, id(s, "茶氨酸"), "morning") };
  s = say(s, "茶氨酸", "sleep");
  assert.equal(at(s)["茶氨酸"], "morning");
});

test("with medicines, or not sure, the sentence sends to the pharmacist", () => {
  for (const meds of ["yes", "unsure"] as const) assert.match(why(say({ ...list(["茶氨酸"]), meds }, "茶氨酸", "sleep"), "茶氨酸"), /先问药师/);
});

test("iron and calcium get a meal each, whatever convenience would say", () => {
  const s = list(["铁"], ["钙"]);
  assert.deepEqual(at(s), { 铁: "morning", 钙: "evening" });
  assert.match(why(s, "铁"), /分开吃/);
});

test("a day that is already there does not move: the time is offered, once", () => {
  let s = list(["茶氨酸"]);
  const k = id(s, "茶氨酸");
  s = { ...s, ...placeCustom(s, k, "morning"), onboarded: true, routineSince: T };
  assert.equal(toAsk(s), null, "a time the person chose is not questioned");
  const old: State = { ...s, items: { ...s.items, [k]: { ...s.items[k], proposed: UNKNOWN.proposed } } };
  assert.equal(toAsk(old), k, "one an earlier version placed for convenience is asked about");
  s = { ...s, ...purposePatch(s, k, "sleep") };
  assert.deepEqual(placementOf(s, k).current, ["morning"], "nothing moved by the answer");
  assert.equal(offerFor(s, k)!.moment, "bedtime");
  const kept: State = { ...s, items: { ...s.items, [k]: { ...s.items[k], timeOffer: false } } };
  assert.equal(offerFor(kept, k), null);
  assert.equal(toAsk(kept), null, "declined: not asked again");
  const moved: State = { ...s, ...moveSupplement(s, k, "evening", T) };
  assert.equal(offerFor(moved, k), null, "choosing another time answers it too");
  assert.deepEqual(placementOf({ ...s, ...moveSupplement(s, k, "bedtime", T) }, k).current, ["bedtime"]);
});

test("every kind the app names has an entry, and every sentence is short, plain and promises nothing", () => {
  for (const kind of KINDS.map((k) => k.name)) assert.ok(TIMING[kind], kind);
  const said = Object.keys(TIMING).flatMap((kind) => [TIMING[kind].rule?.reason, TIMING[kind].hint, ...[undefined, ...purposesFor(kind).map((p) => p.id)].flatMap((purpose) =>
    [null, "with", "empty", "bed"].flatMap((when) => [false, true].map((medicines) => aimOf({ kind, purpose, when: when as never, food: "with", medicines })?.reason)))]).filter((x): x is string => !!x);
  for (const x of said) {
    assert.ok(x.length <= 40, `${x.length}: ${x}`);
    assert.equal(x.match(/。/g)?.length, 1, x);
    assert.doesNotMatch(x, /研究|最佳|应该|必须|有效|保证|安全|\d+ ?(mg|毫克|克)/, x);
  }
});
