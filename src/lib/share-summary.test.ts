// The picture for the family: numbers that agree with the app, four states kept apart, and nothing private on it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hydrate, type State } from "./store.ts";
import { slotsOn } from "./day.ts";
import { shiftDate, slotKey, type IntakeMark } from "./intake.ts";
import { cleanRange, lastWeek, nameable, pictureName, shareSummary, textOf, wordsOf } from "./share-summary.ts";

const T = "2026-12-23";
const base = (over: Partial<State> = {}): State => hydrate({ onboarded: true, routineSince: "2026-12-20", photo: "sample", ...over }, T);
const slots = (s: State, d = T) => slotsOn(s, d).map((x) => slotKey(x.momentId, x.id));
const day = (s: State, marks: IntakeMark[], d = T) => Object.fromEntries(marks.map((mark, i) => [slots(s, d)[i], { mark, at: `${d}T08:00:00` }]));
const today = { from: T, to: T };

test("today: planned and recorded agree with the day, and unrecorded is said to be unknown", () => {
  const s0 = base();
  const s = { ...s0, intake: { [T]: day(s0, ["taken", "taken", "skipped", "unsure"]) } };
  const v = shareSummary(s, today, T);
  const n = slots(s).length;
  assert.deepEqual([v.planned, v.recorded, v.taken, v.skipped, v.unsure, v.unrecorded], [n, 4, 2, 1, 1, n - 4]);
  const text = textOf(wordsOf(v));
  assert.match(text, /^记得咩？🐑\n12 月 23 日\n/);
  assert.match(text, /已记录 4 次/);
  assert.match(text, /已服用 2 次，未服用 1 次，不确定 1 次/);
  assert.match(text, /没有记录，不代表没有服用/);
  assert.doesNotMatch(text, /漏|错过|忘/);
});

test("all taken: the short form, with the quiet closing line or her own words", () => {
  const s0 = base();
  const s = { ...s0, intake: { [T]: day(s0, slots(s0).map(() => "taken")) } };
  const w = wordsOf(shareSummary(s, today, T));
  assert.deepEqual([w.detail, w.open, w.closing], [null, null, "今天也有好好照顾自己。"]);
  assert.equal(wordsOf(shareSummary(s, today, T), "  周末 \n 回家 ").closing, "周末 回家");
});

test("nothing recorded: no praise and no blame. Nothing planned: said as that", () => {
  const w = wordsOf(shareSummary(base(), today, T));
  assert.equal(w.closing, null);
  const none = wordsOf(shareSummary(base(), { from: "2026-12-01", to: "2026-12-01" }, T));
  assert.deepEqual([none.plan, none.record, none.open], ["这一天没有安排补剂", null, null]);
});

test("nothing private is on it by default, and a picked name brings only its own name and counts", () => {
  const s0 = base({ meds: "yes", medsNote: "华法林", who: "other", callName: "妈咪", extras: ["私密补剂"] });
  const s: State = { ...s0, intake: { [T]: day(s0, ["taken"]) }, profile: { ...s0.profile, familyNote: "留言内容", why: { omega: "doctor" }, context: { menstruation: { note: "经期备注", updatedOn: T } } as never } };
  const text = textOf(wordsOf(shareSummary(s, lastWeek(T), T)));
  for (const x of [...Object.values(s.items).map((i) => i.name), "华法林", "妈咪", "留言内容", "经期", "医生", "粒", "mg"]) assert.ok(!text.includes(x), x);
  const id = slotsOn(s, T)[0].id;
  const one = textOf(wordsOf(shareSummary(s, today, T, [id, "not-there"])));
  assert.ok(one.includes(`${s.items[id].name}：已服用 1 次`));
  for (const [k, it] of Object.entries(s.items)) if (k !== id) assert.ok(!one.includes(it.name), it.name);
});

test("a week counts only days that had a plan, and a day before the routine is not unrecorded", () => {
  const s0 = base();
  const y = shiftDate(T, -1);
  const s = { ...s0, intake: { [y]: day(s0, slots(s0, y).map(() => "taken" as const), y) } };
  const v = shareSummary(s, lastWeek(T), T);
  assert.deepEqual([v.days.length, v.daysPlanned, v.daysRecorded], [7, 4, 1]);
  assert.equal(v.days[0].planned, 0);
  assert.equal(v.planned, 4 * slots(s0).length);
  assert.equal(pictureName(v), "记得咩-2026-12-17-2026-12-23.png");
  assert.ok(nameable(s, lastWeek(T)).length > 0);
});

test("own range: in order, never in the future, at most 31 days", () => {
  assert.deepEqual(cleanRange("2026-12-10", "2026-12-12", T), { from: "2026-12-10", to: "2026-12-12" });
  assert.deepEqual(cleanRange("2026-12-15", "2026-12-12", T), { from: "2026-12-12", to: "2026-12-12" });
  assert.deepEqual(cleanRange("2026-01-01", "2027-01-01", T), { from: "2026-11-23", to: T });
  assert.deepEqual(cleanRange("", "", T), { from: T, to: T });
});
