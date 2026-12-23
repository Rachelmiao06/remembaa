// What several screens say or offer, held in one place each: the greeting by the hour, the choices in an
// item's sheet, the words about photos, and one name for one thing.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as nodeModule from "node:module";
import { existsSync, readFileSync, readdirSync } from "node:fs";

type Next = (specifier: string, context: unknown) => unknown;
(nodeModule as unknown as { registerHooks: (h: { resolve: (s: string, c: unknown, n: Next) => unknown }) => void }).registerHooks({
  resolve: (s, c, next) => {
    if (s.startsWith("@/")) return next(new URL(`../${s.slice(2)}.ts`, import.meta.url).href, c);
    if (s.startsWith("./") && !/\.\w+$/.test(s)) return next(`${s}.ts`, c);
    return next(s, c);
  },
});
const today2 = await import("../features/today2/content.ts");
const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("greeting: every hour gets the greeting of its part of the day, and the sheep says 早 only in the morning", () => {
  const at = (hhmm: string) => today2.helloAt(hhmm, null);
  const said: [string, string, string][] = [
    ["04:59", "夜深了", ""], ["05:00", "早上好", "早!"], ["10:59", "早上好", "早!"], ["11:00", "中午好", ""], ["12:59", "中午好", ""],
    ["13:00", "下午好", ""], ["17:59", "下午好", ""], ["18:00", "晚上好", ""], ["22:59", "晚上好", ""], ["23:00", "夜深了", ""], ["00:00", "夜深了", ""], ["01:28", "夜深了", ""],
  ];
  for (const [time, hello, word] of said) assert.deepEqual([time, at(time).greeting, at(time).word], [time, hello, word]);
  assert.equal(today2.helloAt("01:28", "妈").greeting, "妈，夜深了");
});

test("item sheet: a typed supplement offers what a known one offers, and a recorded one can be undone there", async () => {
  const { sheetOptions } = await import("../features/today2/options.ts");
  const { buildDay } = await import("../features/today/model.ts");
  const { adoptExtras, moveSupplement } = await import("./day.ts");
  const { hydrate } = await import("./store.ts");
  const T = "2026-12-23";
  let s = adoptExtras({ ...hydrate({ onboarded: true, routineSince: "2026-12-20" }, T), extras: ["辅酶Q10"] });
  s = { ...s, ...moveSupplement(s, "extra-1", "morning", T) };
  const pair = (st: typeof s, date: string, time: string) => {
    const mode = date === T ? "today" : date < T ? "past" : "future";
    const rows = buildDay(st, date, T, time).rows.filter((r) => r.slot.momentId === "morning");
    const of = (id: string) => sheetOptions(rows.find((r) => r.id === id)!, mode);
    assert.deepEqual(of("extra-1"), of("omega"), `${date} ${time}`);
    return of("extra-1");
  };
  assert.deepEqual(pair(s, T, "06:00"), ["skip"]);
  assert.deepEqual(pair(s, T, "08:40"), ["skip", "unsure", "later"]);
  assert.deepEqual(pair(s, T, "21:00"), ["skip", "unsure", "later"]);
  assert.deepEqual(pair(s, "2026-12-24", "08:40"), []);
  const yesterday = "2026-12-22";
  assert.deepEqual(pair(s, yesterday, "08:40"), ["skip", "unsure"]);
  for (const [mark, want] of [["taken", ["undo"]], ["skipped", ["undo", "taken"]], ["unsure", ["undo", "taken"]]] as const) {
    const rec = { mark, at: `${T}T08:41:00` };
    const done = { ...s, intake: { [T]: { "morning:extra-1": rec, "morning:omega": rec } } };
    assert.deepEqual(pair(done, T, "08:45"), want);
  }
});

/** Every string of a words object, functions left out. */
const words = (o: unknown): string[] => (typeof o === "string" ? [o] : o && typeof o === "object" ? Object.values(o).flatMap(words) : []);

test("photos: nothing promises that a bottle is recognised, and the sample bottles are named as a demonstration", async () => {
  const { COPY } = await import("../features/onboarding2/content.ts");
  const { T } = await import("../features/today/content.ts");
  const said = [...words(COPY.add), ...words(COPY.photo), ...words(COPY.manual), ...words(T)];
  for (const x of said) assert.doesNotMatch(x, /帮你认|认出每|没认出来|识别|从拍一张照片开始/, x);
  /* Exactly one line on the welcome screen says it cannot, and it says so plainly. */
  assert.deepEqual(words(COPY.add).filter((x) => /演示版/.test(x)), [COPY.add.demo]);
  assert.match(COPY.add.demo, /还不会认/);
  assert.match(COPY.photo.sub, /还不会认/);
  assert.match(COPY.manual.help, /自己写|照着/);
  assert.match(COPY.add.sample, /示例演示/);
  assert.match(COPY.photo.sample, /示例演示/);
  assert.doesNotMatch(read("lib/schedule.ts"), /拍一下/, "a photo of the back is not read either");
});

test("one name for one thing on Today, in the Journal and in the first-time flow", async () => {
  const { COPY } = await import("../features/onboarding2/content.ts");
  const { T } = await import("../features/today/content.ts");
  const { J } = await import("../features/journal2/content.ts");
  const journal = await import("../features/journal/content.ts");
  const { FAMILY } = await import("../features/planning/content.ts");
  const { STRINGS } = await import("./reminders.ts");
  const { PLAN_STATUS_LABEL } = await import("./plan.ts");
  assert.equal(today2.C.pending, J.pending);
  assert.equal(journal.T.unverifiedAmount, J.pending);
  assert.ok(COPY.manual.samples.includes(J.pending));
  assert.equal(T.familyNote, J.familyNote);
  assert.ok(STRINGS.familyTitleAnon.startsWith("家人"));
  assert.equal(PLAN_STATUS_LABEL.paused, J.paused);
  assert.equal(journal.MARK_LABEL.skipped, "没吃");
  assert.match(read("features/journal/AboutMe.tsx"), /J\.about|T\.about/);
  assert.match(read("features/journal/Family.tsx"), /T\.family\}/);
  assert.equal(journal.T.about, J.about);
  assert.equal(journal.T.family, J.family);
  /* Counts are doses everywhere. */
  assert.equal(today2.C.countAria(1, 6), "6 次里记了 1 次");
  assert.ok(FAMILY.nothing.includes(journal.T.shareDaily));
  assert.match(journal.T.shareDaily, /几次/);
  assert.match(today2.C.planned(6, 3), /3 个时段/);
  assert.match(COPY.routine.summary(6, 3), /3 个时段/);
});

test("titles: every step of the first-time flow has its own", async () => {
  const { titleOf } = await import("../features/onboarding2/titles.ts");
  const steps = ["add", "photo", "products", "you", "routine"];
  const all = [...steps.map((step) => titleOf({ step })), titleOf({ add: "1" })];
  assert.equal(new Set(all).size, all.length);
  assert.equal(titleOf({}), titleOf({ step: "add" }));
  assert.equal(titleOf({ step: "nonsense" }), titleOf({ step: "add" }));
  assert.match(read("app/onboarding/page.tsx"), /titleOf\(await searchParams\)/);
});

test("no screen in use links to an earlier screen", () => {
  const root = new URL("../features/", import.meta.url);
  const live = ["today2", "journal2", "onboarding2", "planning"];
  for (const dir of live) {
    if (!existsSync(new URL(`${dir}/`, root))) continue;
    for (const f of readdirSync(new URL(`${dir}/`, root)).filter((x) => /\.tsx?$/.test(x))) {
      assert.doesNotMatch(readFileSync(new URL(`${dir}/${f}`, root), "utf8"), /"\/(old|today-2|journal-2|onboarding-2|draft|compare)/, `${dir}/${f}`);
    }
  }
});

test("the family sees the same counts as Today and the Journal, also when one was paused after it was recorded", async () => {
  const { slotKey } = await import("./intake.ts");
  const { slotsOn } = await import("./day.ts");
  const { familyView } = await import("./planning-view.ts");
  const { hydrate } = await import("./store.ts");
  const T = "2026-12-23";
  let s = hydrate({ onboarded: true, routineSince: "2026-12-20", intake: { [T]: { "morning:omega": { mark: "taken", at: `${T}T08:41:00` } } } }, T);
  s = { ...s, profile: { ...s.profile, lifecycle: { omega: "paused" }, sharing: { ...s.profile.sharing, on: true } } };
  const slots = slotsOn(s, T);
  const { counts } = familyView(s, T).summary!;
  assert.equal(counts.taken, slots.filter((x) => s.intake[T][slotKey(x.momentId, x.id)]).length);
  assert.equal(counts.taken + counts.skipped + counts.unsure + counts.unrecorded, slots.length);
});
