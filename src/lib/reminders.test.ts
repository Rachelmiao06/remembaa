import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_LATER_SNOOZES,
  MAX_MEAL_SNOOZES,
  MAX_NUDGES_PER_MOMENT,
  STRINGS,
  applySnooze,
  dueNow,
  emptyLedger,
  fill,
  markDelivered,
  nextReminders,
  snoozeChoices,
  summaryForFamily,
  type FamilySummary,
  type Now,
  type Reminder,
  type ReminderState,
  type StringKey,
} from "./reminders.ts";
import type { IntakeMark } from "./intake.ts";
import type { Moment } from "./schedule.ts";

const D = "2026-12-22";
const at = (time: string, date: string = D): Now => ({ date, time });
const entry = (id: string) => ({ id, amount: 1, kind: "flex" as const, reason: "" });

const MOMENTS: Moment[] = [
  { id: "morning", label: "早饭后", time: "08:30", entries: [entry("omega"), entry("vitd")] },
  { id: "afternoon", label: "下午，两餐之间", time: "15:30", entries: [entry("probiotic")] },
  { id: "evening", label: "晚饭后", time: "19:00", entries: [entry("magnesium"), entry("omega")] },
];
const ITEMS: ReminderState["items"] = {
  omega: { name: "鱼油", food: "with" },
  vitd: { name: "维生素 D", food: "any" },
  probiotic: { name: "益生菌", food: "empty" },
  magnesium: { name: "镁", food: "with" },
};
const NAMES = Object.values(ITEMS).map((i) => i.name);

function make(over: Partial<ReminderState> = {}): ReminderState {
  return {
    date: D,
    moments: MOMENTS,
    items: ITEMS,
    lifecycle: {},
    marks: {},
    settings: { remindersOn: true, privacy: false },
    ledger: emptyLedger(),
    ...over,
  };
}
const mark = (state: ReminderState, slot: string, m: IntakeMark, time = "08:40"): ReminderState => ({
  ...state,
  marks: { ...state.marks, [slot]: { mark: m, at: `${D}T${time}:00` } },
});
const forMoment = (rs: Reminder[], id: string) => rs.filter((r) => r.momentId === id);
/** Show everything that is due at `time`, as a delivery layer would. */
function deliver(state: ReminderState, time: string): { state: ReminderState; shown: Reminder[] } {
  const shown = dueNow(nextReminders(state, at(time)), at(time));
  return { state: shown.reduce((s, r) => markDelivered(s, r, at(time)), state), shown };
}

const FORBIDDEN = ["补吃", "补上", "漏了", "忘了吃", "错过", "没按时", "赶紧", "必须"];
const NEVER_SAID = [...FORBIDDEN, "漏服", "漏吃", "现在吃", "马上", "再吃一次", "快点", "坚持", "连续", "！", "!"];

// --- 1. Group by time -------------------------------------------------------

test("1: one reminder per moment, listing its items, never one per supplement", () => {
  const rs = nextReminders(make(), at("08:30"));
  assert.equal(rs.length, 3);
  assert.deepEqual(rs.map((r) => r.momentId), ["morning", "afternoon", "evening"]);
  const morning = rs[0];
  assert.equal(morning.kind, "due");
  assert.equal(morning.at, "08:30");
  assert.deepEqual(morning.items, ["omega", "vitd"]);
  assert.equal(morning.title, "早饭后 · 08:30");
  assert.equal(morning.body, "这会儿有 2 样：鱼油、维生素 D。");
  assert.deepEqual(dueNow(rs, at("08:30")).map((r) => r.momentId), ["morning"]);
});

test("1: reminders off means nothing at all", () => {
  assert.deepEqual(nextReminders(make({ settings: { remindersOn: false, privacy: false } }), at("08:30")), []);
});

// --- 2. Progress ------------------------------------------------------------

test("2: a fully recorded moment (taken or skipped) produces no reminder", () => {
  let s = mark(make(), "morning:omega", "taken");
  s = mark(s, "morning:vitd", "skipped");
  assert.deepEqual(forMoment(nextReminders(s, at("08:45")), "morning"), []);
});

test("2: a partly recorded moment lists only what is left, as a continuation", () => {
  const s = mark(make(), "morning:omega", "taken");
  const [r] = forMoment(nextReminders(s, at("08:45")), "morning");
  assert.deepEqual(r.items, ["vitd"]);
  assert.equal(r.body, "这会儿还剩 1 样：维生素 D。");
  assert.ok(!r.body.includes("鱼油"));
});

// --- 3. Snooze --------------------------------------------------------------

test("3: 过会儿 for 10 or 30 minutes re-asks once at that time", () => {
  let { state: s } = deliver(make(), "08:30");
  s = applySnooze(s, "morning", { kind: "later", minutes: 10 }, at("08:32"));
  let [r] = forMoment(nextReminders(s, at("08:33")), "morning");
  assert.equal(r.kind, "snoozed");
  assert.equal(r.at, "08:42");
  assert.deepEqual(dueNow([r], at("08:41")), []);
  s = markDelivered(s, r, at("08:42"));
  s = applySnooze(s, "morning", { kind: "later", minutes: 30 }, at("08:43"));
  [r] = forMoment(nextReminders(s, at("08:44")), "morning");
  assert.equal(r.at, "09:13");
});

test("3: a meal snooze holds only with-food items and re-asks after 30 minutes", () => {
  let { state: s } = deliver(make(), "08:30");
  s = applySnooze(s, "morning", { kind: "meal" }, at("08:31"));
  const [r] = forMoment(nextReminders(s, at("08:32")), "morning");
  assert.equal(r.kind, "snoozed");
  assert.equal(r.at, "09:01");
  assert.deepEqual(r.items, ["omega"]);
  assert.equal(r.title, STRINGS.mealTitle);
});

test("3: a meal snooze does not block empty-stomach or any-time items", () => {
  const moments: Moment[] = [{ id: "afternoon", label: "下午", time: "15:30", entries: [entry("probiotic"), entry("omega")] }];
  let s = applySnooze(make({ moments }), "afternoon", { kind: "meal" }, at("15:20"));
  const [r] = nextReminders(s, at("15:30"));
  assert.equal(r.kind, "due");
  assert.equal(r.at, "15:30");
  assert.deepEqual(r.items, ["probiotic"]);
  // A moment with no with-food item ignores a meal snooze.
  const only: Moment[] = [{ id: "afternoon", label: "下午", time: "15:30", entries: [entry("probiotic")] }];
  s = make({ moments: only });
  assert.equal(applySnooze(s, "afternoon", { kind: "meal" }, at("15:31")), s);
  assert.ok(!snoozeChoices(s, "afternoon").some((c) => c.kind === "meal"));
});

test("3: meal re-asks stop after the fixed number, then the item stays unrecorded", () => {
  const moments: Moment[] = [{ id: "evening", label: "晚饭后", time: "19:00", entries: [entry("magnesium")] }];
  let s = make({ moments });
  let reasks = 0;
  for (let i = 0, time = 19 * 60; i < 6; i++, time += 5) {
    const hhmm = `${Math.floor(time / 60)}:${String(time % 60).padStart(2, "0")}`;
    s = applySnooze(s, "evening", { kind: "meal" }, at(hhmm));
    const r = nextReminders(s, at(hhmm)).find((x) => x.kind === "snoozed");
    if (r) {
      reasks++;
      s = markDelivered(s, r, at(r.at));
    }
  }
  assert.equal(reasks, MAX_MEAL_SNOOZES);
  assert.deepEqual(nextReminders(s, at("20:30")), []);
  assert.deepEqual(s.marks, {});
  assert.deepEqual(snoozeChoices(s, "evening").filter((c) => c.kind === "meal"), []);
});

test("3: never more than the cap of nudges per moment, whatever the person presses", () => {
  let s = make({ moments: [MOMENTS[0]] });
  let shown = 0;
  for (let min = 8 * 60; min < 21 * 60; min += 3) {
    const time = `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
    const step = deliver(s, time);
    s = step.state;
    shown += step.shown.length;
    if (step.shown.length > 0) s = applySnooze(s, "morning", shown % 2 ? { kind: "later", minutes: 10 } : { kind: "meal" }, at(time));
  }
  assert.equal(shown, MAX_NUDGES_PER_MOMENT);
  assert.deepEqual(snoozeChoices(s, "morning"), []);
});

test("3: one 过会儿 past the limit silences the moment", () => {
  let s = make({ moments: [MOMENTS[0]] });
  for (let i = 0; i <= MAX_LATER_SNOOZES; i++) s = applySnooze(s, "morning", { kind: "later", minutes: 10 }, at("08:31"));
  assert.deepEqual(nextReminders(s, at("08:35")), []);
  assert.deepEqual(nextReminders(s, at("12:00")), []);
});

// --- 4. Uncertainty and late arrival ----------------------------------------

test("4: an item marked unsure never produces another reminder that day", () => {
  let s = mark(make({ moments: [MOMENTS[0]] }), "morning:omega", "unsure");
  s = mark(s, "morning:vitd", "unsure");
  for (const time of ["08:30", "09:00", "09:30", "12:00", "20:00"]) assert.deepEqual(nextReminders(s, at(time)), []);
  const partly = mark(make({ moments: [MOMENTS[0]] }), "morning:omega", "unsure");
  for (const time of ["08:30", "09:45", "12:00"]) {
    for (const r of nextReminders(partly, at(time))) {
      assert.deepEqual(r.items, ["vitd"]);
      assert.ok(!r.body.includes("鱼油") && !r.title.includes("鱼油"));
    }
  }
});

test("4: a reminder that arrives late is a neutral follow-up, with no catching up", () => {
  const [r] = nextReminders(make({ moments: [MOMENTS[0]] }), at("11:40"));
  assert.equal(r.kind, "followup");
  assert.equal(r.body, "早饭后的 2 样还没有记录：鱼油、维生素 D。吃了、没吃、记不清，点一下就好。");
  for (const word of NEVER_SAID) assert.ok(!`${r.title}${r.body}`.includes(word), word);
});

// --- 5. States --------------------------------------------------------------

test("5: unrecorded, skipped, unsure and taken stay four different things", () => {
  let s = mark(make({ moments: [MOMENTS[0], MOMENTS[1]] }), "morning:omega", "skipped");
  s = mark(s, "morning:vitd", "unsure");
  const sum = summaryForFamily({ ...s, sharing: { on: true, withName: "小满", dailySummary: true, routineChanges: false }, shareNames: true }) as FamilySummary;
  assert.deepEqual(sum.counts, { taken: 0, skipped: 1, unsure: 1, unrecorded: 1 });
  assert.deepEqual(sum.items?.map((i) => [i.id, i.status]), [["omega", "skipped"], ["vitd", "unsure"], ["probiotic", "unrecorded"]]);
  assert.equal(sum.items?.[2].statusText, "还没有记录");
  assert.ok(sum.lines.includes(STRINGS.summaryFootnote));
  // The reminder for the unrecorded item says "not recorded", nothing stronger.
  const [r] = nextReminders(s, at("17:00"));
  assert.deepEqual(r.items, ["probiotic"]);
  assert.match(r.body, /还没有记录/);
});

// --- 6. Quiet rules ---------------------------------------------------------

test("6: nothing before the day's first moment", () => {
  const family = { callName: "妈咪", greeting: true, message: { id: "m1", at: "06:10", from: "小满" } };
  const rs = nextReminders(make({ family }), at("06:15"));
  assert.deepEqual(dueNow(rs, at("06:15")), []);
  assert.deepEqual(dueNow(rs, at("08:29")), []);
  assert.ok(rs.every((r) => r.at >= "08:30"));
  // A snooze pressed in the app before the day starts cannot pull a reminder earlier either.
  const early = applySnooze(make(), "morning", { kind: "later", minutes: 10 }, at("07:00"));
  assert.ok(nextReminders(early, at("07:05")).every((r) => r.at >= "08:30"));
});

test("6: nothing at or after the quiet hour, which is configurable", () => {
  assert.deepEqual(nextReminders(make(), at("21:30")), []);
  const early = make({ settings: { remindersOn: true, privacy: false, quietAfter: "19:00" } });
  assert.deepEqual(forMoment(nextReminders(early, at("12:00")), "evening"), []);
  // A snooze that would land in quiet time produces nothing.
  let s = deliver(make({ moments: [MOMENTS[2]] }), "19:00").state;
  s = applySnooze(s, "evening", { kind: "later", minutes: 30 }, at("21:10"));
  assert.deepEqual(nextReminders(s, at("21:11")), []);
});

test("6: an overdue moment gets one follow-up, then nothing", () => {
  let s = make({ moments: [MOMENTS[0]] });
  let step = deliver(s, "08:30");
  assert.deepEqual(step.shown.map((r) => r.kind), ["due"]);
  s = step.state;
  assert.deepEqual(dueNow(nextReminders(s, at("09:29")), at("09:29")), []);
  step = deliver(s, "09:30");
  assert.deepEqual(step.shown.map((r) => r.kind), ["followup"]);
  s = step.state;
  for (const time of ["09:31", "10:30", "13:00", "21:00"]) assert.deepEqual(nextReminders(s, at(time)), []);
});

test("6: the follow-up keeps its distance from a snoozed reminder", () => {
  let s = deliver(make({ moments: [MOMENTS[0]] }), "08:30").state;
  s = applySnooze(s, "morning", { kind: "later", minutes: 30 }, at("08:50"));
  s = deliver(s, "09:20").state;
  const [r] = nextReminders(s, at("09:21"));
  assert.equal(r.kind, "followup");
  assert.equal(r.at, "10:20");
});

test("6: after the day ends everything unrecorded stays unrecorded", () => {
  const s = make();
  assert.deepEqual(nextReminders(s, at("08:30", "2026-12-23")), []);
  assert.equal(applySnooze(s, "morning", { kind: "later", minutes: 10 }, at("00:05", "2026-12-23")), s);
  assert.deepEqual(s.marks, {});
});

// --- 7. Privacy -------------------------------------------------------------

test("7: privacy mode shows no supplement names and no health words", () => {
  const HEALTH = ["吃", "药", "服", "补充剂", "保健", "维生素", "胶囊", "粒", "片", "健康", "剂量", "饭", "餐", "样"];
  const family = { callName: "妈咪", greeting: true, message: { id: "m1", from: "小满" } };
  let s = make({ settings: { remindersOn: true, privacy: true }, family });
  const seen: Reminder[] = [];
  for (const time of ["08:30", "09:10", "09:45", "11:00", "15:30", "19:00", "20:10"]) {
    const step = deliver(s, time);
    seen.push(...step.shown, ...nextReminders(s, at(time)));
    s = applySnooze(step.state, "morning", { kind: "meal" }, at(time));
  }
  assert.ok(seen.length > 5);
  for (const r of seen) {
    assert.equal(r.privacy, true);
    assert.equal(r.title, "记得咩？");
    assert.ok(r.body === "该看看今天的安排啦" || (r.kind === "family-message" && r.body === STRINGS.privacyFamilyBody));
    for (const word of [...NAMES, ...HEALTH, "妈咪", "小满"]) assert.ok(!`${r.title}${r.body}`.includes(word), word);
  }
});

test("7: with privacy off, names and count are shown", () => {
  const [r] = nextReminders(make(), at("08:30"));
  assert.equal(r.privacy, false);
  assert.match(r.body, /2 样/);
  assert.ok(r.body.includes("鱼油") && r.body.includes("维生素 D"));
});

// --- 8. Family --------------------------------------------------------------

test("8: a family setup adds a warm greeting with the call name", () => {
  const family = { callName: "妈咪", greeting: true };
  const rs = nextReminders(make({ family }), at("08:30"));
  assert.equal(rs[0].title, "妈咪，早饭吃好了吗？");
  assert.equal(rs[1].title, "妈咪，来看看今天的安排吧。");
  assert.equal(rs[2].title, "妈咪，晚饭吃好了吗？");
  assert.equal(nextReminders(make({ family: { callName: "妈咪", greeting: false } }), at("08:30"))[0].title, "早饭后 · 08:30");
  assert.equal(nextReminders(make(), at("08:30"))[0].title, "早饭后 · 08:30");
});

test("8: a family message is its own notice, with no intake status and no guilt", () => {
  const family = { callName: "妈咪", greeting: true, message: { id: "m1", at: "10:00", from: "小满" } };
  let s = deliver(make({ family }), "08:30").state;
  const rs = nextReminders(s, at("10:00"));
  const notice = rs.filter((r) => r.kind === "family-message");
  assert.equal(notice.length, 1);
  assert.equal(notice[0].momentId, null);
  assert.deepEqual(notice[0].items, []);
  assert.deepEqual(notice[0].snoozes, []);
  assert.equal(notice[0].title, "小满给你留了一句话");
  assert.equal(notice[0].body, "不急，有空再拆。");
  for (const word of [...NAMES, "记录", "样", "吃", ...NEVER_SAID]) assert.ok(!`${notice[0].title}${notice[0].body}`.includes(word), word);
  // Intake reminders never carry the message either.
  for (const r of rs.filter((x) => x.kind !== "family-message")) assert.ok(!`${r.title}${r.body}`.includes("留了一句话"));
  // Announced once.
  s = markDelivered(s, notice[0], at("10:00"));
  assert.deepEqual(nextReminders(s, at("10:05")).filter((r) => r.kind === "family-message"), []);
  // It does not use up the moment's nudges.
  assert.equal(s.ledger.moments.morning?.delivered, 1);
});

test("8: the family summary is built only from what the person chose to share", () => {
  const sharing = { on: true, withName: "小满", dailySummary: true, routineChanges: false };
  let s = mark(make(), "morning:omega", "taken");
  s = mark(s, "evening:magnesium", "skipped");
  assert.equal(summaryForFamily({ ...s, sharing: { ...sharing, on: false } }), null);
  assert.equal(summaryForFamily({ ...s, sharing: { ...sharing, dailySummary: false } }), null);

  const counts = summaryForFamily({ ...s, sharing, callName: "妈咪" }) as FamilySummary;
  assert.equal(counts.to, "小满");
  assert.equal(counts.items, undefined);
  assert.deepEqual(counts.counts, { taken: 1, skipped: 1, unsure: 0, unrecorded: 3 });
  for (const name of NAMES) assert.ok(!counts.text.includes(name), name);
  assert.equal(counts.text, ["妈咪 2026-12-22 的记录", "记了吃过的：1 次", "说了这次不吃的：1 次", "还没有记录的：3 次", "没有记录只是还没记，不代表没吃。"].join("\n"));

  const chosen = summaryForFamily({ ...s, sharing, sharedIds: ["omega"], shareNames: true }) as FamilySummary;
  assert.deepEqual(chosen.items?.map((i) => i.id), ["omega", "omega"]);
  assert.deepEqual(chosen.counts, { taken: 1, skipped: 0, unsure: 0, unrecorded: 1 });
  for (const hidden of ["镁", "益生菌", "维生素 D"]) assert.ok(!chosen.text.includes(hidden), hidden);
  assert.ok(!chosen.text.includes("错过") && !chosen.text.includes("漏"));
});

// --- 9. Paused and archived -------------------------------------------------

test("9: paused or archived supplements never appear", () => {
  const s = make({ lifecycle: { omega: "paused", probiotic: "archived" } });
  const rs = [...nextReminders(s, at("08:30")), ...nextReminders(s, at("12:00")), ...nextReminders(s, at("20:30"))];
  assert.ok(rs.length > 0);
  for (const r of rs) {
    assert.ok(!r.items.includes("omega") && !r.items.includes("probiotic"));
    assert.ok(!`${r.title}${r.body}`.includes("鱼油") && !`${r.title}${r.body}`.includes("益生菌"));
  }
  assert.deepEqual(forMoment(rs, "afternoon"), []);
  // The afternoon moment has no active item, so it does not count as the first moment either.
  const onlyAfternoonArchived = make({ moments: [MOMENTS[1], MOMENTS[2]], lifecycle: { probiotic: "archived" } });
  assert.ok(nextReminders(onlyAfternoonArchived, at("15:30")).every((r) => r.at >= "19:00"));
  const sum = summaryForFamily({ ...s, sharing: { on: true, withName: "小满", dailySummary: true, routineChanges: false }, shareNames: true }) as FamilySummary;
  assert.deepEqual(sum.items?.map((i) => i.id), ["vitd", "magnesium"]);
});

// --- Words ------------------------------------------------------------------

test("no string the module can produce scolds, rushes or says missed", () => {
  const templates = new Set<string>(Object.values(STRINGS));
  const produced = new Set<string>();
  for (const key of Object.keys(STRINGS) as StringKey[]) {
    produced.add(fill(key, { label: "早饭后", time: "08:30", n: 2, names: "鱼油、镁", call: "妈咪", from: "小满", date: D }));
  }
  const families = [undefined, { callName: "妈咪", greeting: true, message: { id: "m1", from: "小满" } }, { callName: "", greeting: true, message: { id: "m2" } }];
  const presses = [null, { kind: "later", minutes: 10 }, { kind: "later", minutes: 30 }, { kind: "meal" }] as const;
  for (const privacy of [false, true]) {
    for (const family of families) {
      for (const press of presses) {
        for (const pre of [false, true]) {
          let s = make({ settings: { remindersOn: true, privacy }, family });
          if (pre) s = mark(mark(s, "morning:vitd", "unsure"), "evening:omega", "skipped");
          for (let min = 6 * 60; min < 23 * 60; min += 7) {
            const time = `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
            for (const r of nextReminders(s, at(time))) produced.add(r.title).add(r.body);
            const step = deliver(s, time);
            s = step.state;
            for (const r of step.shown) {
              if (press && r.momentId) s = applySnooze(s, r.momentId, press, at(time));
            }
          }
          for (const shareNames of [false, true]) {
            const sum = summaryForFamily({ ...s, sharing: { on: true, withName: "小满", dailySummary: true, routineChanges: false }, shareNames, callName: family?.callName });
            if (sum) [sum.title, sum.text, ...sum.lines, ...(sum.items ?? []).map((i) => i.statusText)].forEach((t) => produced.add(t));
          }
        }
      }
    }
  }
  assert.ok(produced.size > 60, `only ${produced.size} strings`);
  for (const text of produced) assert.ok(!text.includes("{"), `unfilled placeholder in "${text}"`);
  for (const text of [...templates, ...produced]) {
    for (const word of NEVER_SAID) assert.ok(!text.includes(word), `"${word}" in "${text}"`);
  }
});

test("brand: the product name titles privacy reminders, and 咩 lives in one string only", () => {
  assert.equal(STRINGS.appName, "记得咩？");
  assert.equal(STRINGS.tagline, "记得吃，也记得有人惦记你。");
  assert.equal(Object.values(STRINGS).filter((t) => t.includes("咩")).length, 1);
  const [r] = nextReminders(make({ settings: { remindersOn: true, privacy: true } }), at("08:30"));
  assert.equal(r.title, STRINGS.appName);
});
