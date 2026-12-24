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
  assert.equal(today2.helloAt("01:28", "妈咪").greeting, "妈咪，夜深了");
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

test("photos: nothing promises that every bottle is recognised, and the sample bottles are named as a demonstration", async () => {
  const { COPY } = await import("../features/onboarding2/content.ts");
  const { T } = await import("../features/today/content.ts");
  const said = [...words(COPY.add), ...words(COPY.photo), ...words(COPY.manual), ...words(T)];
  for (const x of said) assert.doesNotMatch(x, /帮你认|认出每|没认出来|识别|从拍一张照片开始/, x);
  /* The welcome screen says that the photo stays here and that the person, not the app, decides what it is. */
  assert.match(COPY.add.demo, /不出手机.*你说了算/);
  assert.match(COPY.photo.sub, /不上传/);
  const { PHOTO } = await import("../features/recognize/content.ts");
  assert.match(PHOTO.count(5, 3), /5 瓶.*3 瓶.*2 瓶没认出来/, "bottles that were not read are always counted");
  assert.match(PHOTO.check, /数一数.*认错/);
  assert.match(PHOTO.ask(10), /10 MB/);
  assert.match(COPY.add.sample, /示例演示/);
  assert.match(COPY.add.first(10), /10 MB/, "the download is said before the photo that starts it");
  assert.match(COPY.photo.missed, /漏了哪瓶/, "a bottle that was missed has a way in");
  assert.doesNotMatch(read("lib/schedule.ts"), /拍一下/, "the old line about a photo of the back stays out of the schedule");
});

test("one name for one thing on Today, in the Journal and in the first-time flow", async () => {
  const { COPY } = await import("../features/onboarding2/content.ts");
  const { T } = await import("../features/today/content.ts");
  const { J } = await import("../features/journal2/content.ts");
  const journal = await import("../features/journal/content.ts");
  const { STRINGS } = await import("./reminders.ts");
  const { PLAN_STATUS_LABEL } = await import("./plan.ts");
  const { D } = await import("../features/detail/content.ts");
  assert.equal(D.check, "核对用量");
  assert.match(D.checkAria("鱼油"), /^核对用量/);
  assert.ok(COPY.manual.samples.includes(journal.T.unverifiedAmount));
  assert.equal(T.familyNote, J.familyNote);
  assert.ok(STRINGS.familyTitleAnon.startsWith("家人"));
  assert.equal(PLAN_STATUS_LABEL.paused, journal.T.paused);
  assert.equal(journal.MARK_LABEL.skipped, "没吃");
  assert.match(read("features/journal/AboutMe.tsx"), /J\.about|T\.about/);
  assert.equal(journal.T.about, J.about);
  assert.equal(journal.T.family, J.family);
  /* Counts are doses everywhere. */
  assert.equal(today2.C.countAria(1, 6), "6 次里记了 1 次");
  /* Sharing is a picture the person sends: the page says so, and has no switch that would suggest more. */
  const { SHARE } = await import("../features/share/content.ts");
  assert.equal(SHARE.title, J.family);
  assert.match(SHARE.lead, /不会自动发送/);
  assert.doesNotMatch(read("features/share/SharePage.tsx"), /SwitchRow|sharing/);
  assert.match(today2.C.planned(6, 3), /3 个时段/);
  assert.match(COPY.routine.summary(6, 3), /3 个时段/);
});

test("titles: every step of the first-time flow has its own", async () => {
  const { titleOf } = await import("../features/onboarding2/titles.ts");
  const steps = ["add", "products", "routine", "ready"];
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

test("a reminder's link: puts its own group on top only while something in it is unrecorded", async () => {
  const { asksYesterday, momentIn, linkedPeriod } = await import("../features/today2/link.ts");
  assert.equal(momentIn("?moment=evening&now=09:00"), "evening");
  assert.equal(momentIn("?now=09:00"), null);
  assert.equal(momentIn("?moment="), null);
  assert.equal(asksYesterday("?moment=evening&day=2026-12-22", "2026-12-23"), true); // opened after midnight
  for (const x of ["2026-12-21", "2026-12-23", ""]) assert.equal(asksYesterday(`?day=${x}`, "2026-12-23"), false);
  const day = [{ id: "morning", rows: [{ record: {} }, {}] }, { id: "evening", rows: [{ record: {} }] }];
  assert.equal(linkedPeriod("morning", day), "morning"); // one of two still open
  assert.equal(linkedPeriod("evening", day), null); // all recorded
  assert.equal(linkedPeriod("afternoon", day), null); // not on today's list
  assert.equal(linkedPeriod("jdm-morning", day), null);
  assert.equal(linkedPeriod(null, day), null);
});

test("the sheep: one answer per record, the same for 不确定 and 今天不吃, and asleep once everything is recorded or it is night", async () => {
  const { motionOf, poseOf } = await import("../features/sheep/cues.ts");
  const at = { mode: "today", allDone: false, noted: false, night: false } as const;
  assert.equal(poseOf(at), "wait");
  assert.equal(poseOf({ ...at, noted: true, night: true }), "note");
  assert.equal(poseOf({ ...at, noted: true, allDone: true }), "sleep");
  assert.equal(poseOf({ ...at, night: true }), "sleep");
  assert.equal(poseOf({ ...at, mode: "past" }), "sleep");
  assert.equal(poseOf({ ...at, mode: "future", night: true }), "wait");
  const cue = { n: 1, mark: "taken", finishes: false } as const;
  assert.equal(motionOf("wait", null), null);
  assert.equal(motionOf("wait", cue), "nod");
  assert.equal(motionOf("note", cue), "jot");
  assert.equal(motionOf("note", { ...cue, finishes: true }), "arrive");
  assert.equal(motionOf("sleep", { ...cue, finishes: true }), "curl");
  for (const pose of ["wait", "note", "sleep"] as const) assert.equal(motionOf(pose, { ...cue, mark: "skipped" }), motionOf(pose, { ...cue, mark: "unsure" }));
});

test("the sheep's switch: on for data saved before it existed, and an explicit off is kept", async () => {
  const { sheepMoves } = await import("./profile.ts");
  const { hydrate } = await import("./store.ts");
  const old = hydrate({ onboarded: true }, "2026-12-23");
  assert.equal(sheepMoves(old.profile), true);
  const off = hydrate({ profile: { ...old.profile, sheepMotion: false } }, "2026-12-23");
  assert.equal(sheepMoves(off.profile), false);
});

test("the sheep's motions are short, play once and stop for reduced motion", () => {
  const css = read("features/sheep/sheep.module.css");
  assert.doesNotMatch(css, /infinite|forwards|both/);
  for (const [, seconds] of css.matchAll(/animation: [\w-]+ ([\d.]+)s/g)) assert.ok(Number(seconds) <= 0.6, seconds);
  const outside = css.replace(/@media \(prefers-reduced-motion: no-preference\) \{[\s\S]*?\n\}/, "");
  assert.doesNotMatch(outside, /animation: (?!none)/);
});
