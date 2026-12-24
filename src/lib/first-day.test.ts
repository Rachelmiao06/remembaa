// The proposed day of the first-time setup, the one question about days, and what a photo may and may not settle.
import { test } from "node:test";
import assert from "node:assert/strict";
import { addPicked, customIds, dayOf, placeCustom, renameIn, reminderStateOf, routineItems, scheduleState, UNKNOWN } from "./day.ts";
import { UNNAMED, type SeenOnPhoto } from "./find-bottles.ts";
import { acceptDay, daysAnswer, daysOpen, daysPatch, proposeDay, toPlace, TWICE } from "./first-day.ts";
import { itemsAsking, kindQuestions, questionsNamed, seenOf, sharedNamed } from "./kind-guide.ts";
import { setupStepOf } from "./resume.ts";
import { hydrate, type State } from "./store.ts";
import { SUPPLEMENTS } from "./supplements.ts";

const T = "2026-12-23";
const empty = (): State => { const s = hydrate({}, T); return { ...s, photo: "none", items: Object.fromEntries(Object.entries(s.items).map(([id, it]) => [id, { ...it, included: false }])) }; };
const seen = (x: Partial<SeenOnPhoto> = {}): SeenOnPhoto => ({ brand: null, ids: [], own: [], inside: [], ...x });
function list(...found: [string, SeenOnPhoto?][]): State {
  let s = empty();
  for (const [name, x] of found) {
    s = { ...s, ...addPicked(s, name, null) };
    const id = customIds(s).find((k) => s.items[k].name === name)!;
    if (x) s = { ...s, items: { ...s.items, [id]: { ...s.items[id], seen: x } } };
  }
  return s;
}
const like = (id: string): [string, SeenOnPhoto] => [SUPPLEMENTS.find((x) => x.id === id)!.nameZh, seen({ like: id })];
const at = (s: State) => Object.fromEntries(proposeDay(s).flatMap((m) => m.entries.map((e) => [s.items[e.id].name, m.id])));
const reason = (s: State, name: string) => proposeDay(s).flatMap((m) => m.entries).find((e) => s.items[e.id].name === name)!.reason;
const id = (s: State, name: string) => customIds(s).find((k) => s.items[k].name === name)!;

test("a day is there at once for everything in the list, in few moments while nothing speaks for another, and says where each time comes from", () => {
  const s = list(like("omega"), like("multivitamin"), like("biosil"), ["辅酶Q10"]);
  const day = proposeDay(s);
  assert.equal(day.flatMap((m) => m.entries).length, 4);
  assert.equal(day.length, 1);
  assert.match(reason(s, "鱼油"), /^同名商品页面写随餐吃/);
  assert.equal(reason(s, like("biosil")[0]), TWICE, "twice a day is said, not silently made once");
  assert.match(reason(s, "辅酶Q10"), /有油的一餐/);
  const c = list(["维生素C"]);
  assert.deepEqual([proposeDay(c), toPlace(c)[0].reason], [[], "仅供参考：同类产品的标签大多写随餐吃。"], "a habit of labels is only a hint: it places nothing");
  for (const e of day.flatMap((m) => m.entries)) assert.equal(e.amount, 0, "no amount is proposed");
  for (const m of day) for (const e of m.entries) assert.doesNotMatch(e.reason, /你选的/, "nobody chose yet");
});

test("moving one leaves the others where they were shown, and what was moved is hers", () => {
  let s = list(like("omega"), like("multivitamin"), ["辅酶Q10"]);
  s = { ...s, ...acceptDay(s) };
  s = { ...s, ...placeCustom(s, id(s, "辅酶Q10"), "evening") };
  assert.deepEqual(at(s), { 鱼油: "morning", 复合维生素: "morning", 辅酶Q10: "evening" });
  assert.equal(reason(s, "辅酶Q10"), UNKNOWN.reason);
  s = { ...s, ...acceptDay(s) };
  assert.equal(s.items[id(s, "辅酶Q10")].proposed, undefined);
  assert.deepEqual(dayOf(s).flatMap((m) => m.entries.map((e) => [s.items[e.id].name, m.id])).length, 3);
});

test("without breakfast, what is taken with food moves to dinner, also after it was proposed for the morning", () => {
  let s = list(like("omega"));
  s = { ...s, ...acceptDay(s), skipsBreakfast: true };
  assert.deepEqual(at(s), { 鱼油: "evening" });
  s = { ...s, ...acceptDay(s) };
  assert.equal(s.items[id(s, "鱼油")].moment, "evening");
});

test("a new name drops what the old one was proposed for", () => {
  let s = list(like("magnesium"));
  s = { ...s, ...acceptDay(s) };
  const k = customIds(s)[0];
  s = { ...s, ...renameIn(s, k, "钙片") };
  assert.equal(s.items[k].moment, null);
  assert.equal(seenOf(s.items[k]), null, "the photo said magnesium: it no longer speaks for this item");
  assert.match(reason(s, "钙片"), /随餐/, "what is said now is about calcium");
});

test("days: nothing is daily before an answer, and an open answer reminds of nothing", () => {
  let s: State = { ...list(like("omega"), ["辅酶Q10"]), onboarded: true, routineSince: T };
  s = { ...s, ...acceptDay(s) };
  const ids = routineItems(s).map((x) => x.id);
  const rings = (st: State) => reminderStateOf(st, T).moments.flatMap((m) => m.entries.map((e) => e.id)).sort();
  const answer = (except: Record<string, number[]>) => ({ ...s, profile: { ...s.profile, ...daysPatch(s, ids, except, T) } });
  assert.equal(daysAnswer(s, ids), null);
  assert.deepEqual(rings(s), []);
  const open = answer({ [ids[0]]: [], [ids[1]]: [] });
  assert.equal(daysAnswer(open, ids), "open");
  assert.deepEqual(rings(open), []);
  assert.ok(ids.every((k) => scheduleState(open, k, T) === "unconfirmed"));
  assert.equal(dayOf(open).flatMap((m) => m.entries).length, 2, "it stays on Today");
  const all = answer({});
  assert.equal(daysAnswer(all, ids), "all");
  assert.deepEqual(rings(all), [...ids].sort());
  /* 2026-12-23 is a Wednesday. */
  const some = answer({ [ids[1]]: [1, 5] });
  assert.equal(daysAnswer(some, ids), "some");
  assert.deepEqual([scheduleState(some, ids[0], T), scheduleState(some, ids[1], T), scheduleState(some, ids[1], "2026-12-25")], ["due", "off", "due"]);
  const undecided = answer({ [ids[1]]: [] });
  assert.deepEqual([daysAnswer(undecided, ids), scheduleState(undecided, ids[1], T)], ["some", "unconfirmed"]);
  const back = { ...all, profile: { ...all.profile, ...daysOpen(all, ids) } };
  assert.deepEqual([daysAnswer(back, ids), rings(back)], [null, []]);
});

test("one added after the answer is asked about again", () => {
  let s = list(["鱼油"]);
  s = { ...s, profile: { ...s.profile, ...daysPatch(s, routineItems(s).map((x) => x.id), {}, T) } };
  s = { ...s, ...addPicked(s, "钙片", null) };
  assert.equal(daysAnswer(s, routineItems(s).map((x) => x.id)), null);
});

test("what a photo read asks its medicine questions, and never settles an amount or a package", () => {
  const s = list(["复合维生素", seen({ named: "复合维生素", brand: "New Chapter", ids: [1, 2], own: [], inside: ["vk"] })]);
  const typed = (st: State) => customIds(st).map((k) => ({ ...st.items[k], id: k }));
  assert.equal(itemsAsking(typed(s), "thinner").length, 1);
  const it = s.items[customIds(s)[0]];
  assert.deepEqual([it.verified, it.label, it.bottle, it.amountText], [false, undefined, undefined, ""]);
  const none = list([UNNAMED, seen({ unnamed: true })]);
  const asked = kindQuestions(typed(none), { ...none, meds: null } as never);
  assert.equal(asked.notResearched.length, 1, "a bottle without a name counts as not looked up");
});

test("the same ingredient in two bottles is pointed out", () => {
  const s = list(["甘氨酸镁", seen({ own: ["mg"] })], ["复合维生素", seen({ named: "复合维生素", inside: ["mg", "zn"] })]);
  const shared = sharedNamed(customIds(s).map((k) => ({ ...s.items[k], id: k })));
  assert.equal(shared.length, 1);
  assert.equal(shared[0].ids.length, 2);
  const hair = list(["BioSil 胶原", seen({ named: "BioSil 胶原", inside: ["co", "mv"] })], ["复合维生素", seen({ named: "复合维生素", own: ["mv"], inside: ["mv", "vk"] })]);
  const typed = customIds(hair).map((k) => ({ ...hair.items[k], id: k }));
  assert.deepEqual(sharedNamed(typed), [], "a multivitamin is no ingredient of another bottle");
  assert.equal(questionsNamed(typed[1]).filter((q) => q.ask === "thinner").length, 1, "vitamin K is asked about once");
  assert.deepEqual(sharedNamed(customIds(list(["鱼油"])).map((k) => ({ ...list(["鱼油"]).items[k], id: k }))), []);
});

test("a setup saved at a screen that is gone goes on where its content is now", () => {
  assert.deepEqual(["photo", "you", "routine", "ready", "nonsense", null].map(setupStepOf), ["products", "routine", "routine", "ready", null, null]);
});
