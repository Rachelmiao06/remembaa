// The Journal shows what plan.ts, review.ts and reminders.ts compute, and nothing else. State goes through the store, as on screen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { answers, included, itemOf, reminderStateOf, routineItems } from "./day.ts";
import { SAMPLE_PLANS, durationSoFar, reviewPrompt } from "./plan.ts";
import { confirmPatch, contextOf, contextPatch, familyView, planOf, planPatch, planView, routineView } from "./planning-view.ts";
import { summaryForFamily } from "./reminders.ts";
import { REVIEW_CLOSING, reviewRoutine, reviewText } from "./review.ts";
import { safetyFor } from "./safety.ts";
import { SUPPLEMENTS } from "./supplements.ts";
import type { State } from "./store.ts";

const T = "2026-12-23";
const KEY = "pill-reminder-prototype-v1";
type Store = typeof import("./store.ts");
let copies = 0;
async function open(patch: Partial<State> = {}, data = new Map<string, string>()) {
  (globalThis as { window?: unknown }).window = { localStorage: { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) } };
  const store = (await import(`./store.ts?planning=${++copies}`)) as Store;
  store.update(patch);
  return { store, data, s: () => JSON.parse(data.get(KEY) as string) as State };
}
const mine = { onboarded: true, routineSince: "2026-12-01" } as const;
const keep = (s: State, ...ids: string[]): State["items"] => Object.fromEntries(Object.entries(s.items).map(([k, it]) => [k, { ...it, included: ids.includes(k) }]));

test("sample data: the demo plan, field by field marked, with the library's own lines", async () => {
  const s = (await open()).s();
  for (const p of SAMPLE_PLANS) {
    const v = planView(s, p.supplementId, T);
    assert.deepEqual(v.plan, p);
    assert.equal(v.duration, durationSoFar(p, T).label);
    assert.deepEqual(v.prompt, reviewPrompt(p, T));
    assert.equal(v.longTerm?.text, safetyFor(p.supplementId)?.answers.find((a) => a.id === "long-term")?.text);
    assert.equal(v.review, null);
    assert.equal(v.end, null);
  }
});

test("once the routine is the person's own, no demo duration, reason or plan is shown as theirs", async () => {
  const o = await open(mine);
  for (const x of SUPPLEMENTS) {
    const v = planView(o.s(), x.id, T);
    assert.deepEqual([v.plan.why, v.plan.startedAbout, v.plan.startedOn, v.plan.kind, v.prompt], [undefined, undefined, undefined, "unknown", null]);
  }
});

test("a typed supplement: unknown stays unknown, its own start and dates count, and it is called by its name", async () => {
  const o = await open({ ...mine, extras: ["辅酶Q10"] });
  const id = "extra-1";
  let v = planView(o.s(), id, T);
  assert.equal(v.longTerm, null);
  assert.equal(v.prompt, null);
  assert.ok(v.missing.length > 0 && v.missing.every((m) => m.text.includes("「辅酶Q10」")));
  o.store.updateProfile({ startedOn: { [id]: "2026-01" } });
  o.store.updateProfile(planPatch(o.s(), id, { kind: "fixed", reviewOn: { date: "2026-12-30", setBy: "me" }, plannedUntil: { date: "2027-06-01", setBy: "clinician" } }));
  v = planView(o.s(), id, T);
  assert.equal(v.duration, "11 个月");
  assert.match(v.review ?? "", /2026-12-30/);
  assert.match(v.end ?? "", /2027-06-01/);
  assert.equal(v.plan.status, "active");
  assert.equal(o.s().items[id].included, true);
  o.store.updateProfile(planPatch(o.s(), id, { reviewOn: undefined, plannedUntil: undefined }));
  v = planView(o.s(), id, T);
  assert.deepEqual([v.review, v.end], [null, null]);
  assert.match(v.prompt?.text ?? "", /「辅酶Q10」/);

  const r = routineView(o.s(), T)!;
  assert.deepEqual(r.typed.map((x) => x.name), ["辅酶Q10"]);
  assert.ok(r.missingBy.find((x) => x.id === id)!.rows.some((t) => t.includes("「辅酶Q10」没有任何资料")));
  for (const t of reviewText(r.review)) assert.ok(!t.includes("extra-") && !t.includes("「这一样」"), t);
});

test("the review on screen is the library's: same totals, questions, limits and closing line, for the sample data", async () => {
  const s = (await open()).s();
  const r = routineView(s, T)!;
  const lib = reviewRoutine({ items: included(s).map((x) => itemOf(s, x)), profiles: SUPPLEMENTS, plans: SAMPLE_PLANS, answers: answers(s), context: {}, today: T });
  assert.deepEqual(r.review, lib);
  assert.equal(r.review.closing, REVIEW_CLOSING);
  assert.deepEqual([...r.askTotals, ...r.otherTotals].map((x) => x.key).sort(), lib.intake.map((x) => x.key).sort());
  assert.deepEqual([...r.missingAll, ...r.missingBy.flatMap((x) => x.rows)].sort(), [...new Set(lib.missing.map((m) => m.text))].sort());
  assert.equal(r.checks.find((c) => c.id === "medicines")?.state, "not-run");
  assert.ok(r.checks.every((c) => c.state !== "ran"));
});

test("nothing raised is still not a finished check", async () => {
  const o = await open(mine);
  o.store.update({ items: keep(o.s(), "biosil"), extras: ["辅酶Q10"], meds: "no" });
  const r = routineView(o.s(), T)!;
  assert.equal(r.asks, 0);
  assert.ok(r.checks.every((c) => c.state === "not-run"), "nothing was read about either of them");
  assert.ok(r.missingBy.length === 2 && r.missingAll.length > 0);
  o.store.update({ items: keep(o.s()), extras: [] });
  assert.equal(routineView(o.s(), T), null);
});

test("a large fish-oil total that asks a heart question is listed among the things to ask", async () => {
  const o = await open(mine);
  o.store.updateItem("omega", { amount: 6 });
  assert.ok(routineView(o.s(), T)!.askTotals.some((x) => x.key === "epa-dha"));
});

test("the count of times and pieces is the one Today shows, also after a move", async () => {
  const o = await open({ ...mine, extras: ["辅酶Q10"] });
  o.store.placeItem("extra-1", "afternoon", T);
  o.store.updateProfile({ lifecycle: { theanine: "paused" } });
  o.store.updateProfile(confirmPatch(o.s(), routineItems(o.s()).map((x) => x.id), "daily", T));
  const { day } = routineView(o.s(), T)!;
  assert.deepEqual([day.products, day.times, day.typed, day.paused], [5, reminderStateOf(o.s(), T).moments.length, 1, 1]);
});

test("context: saved and read back, private, feeds the questions, changes no schedule; taking it away removes it", async () => {
  const o = await open(mine);
  const before = JSON.stringify([o.s().items, o.s().overrides, o.s().profile.lifecycle]);
  o.store.updateProfile(contextPatch(o.s(), "menstruation", { significantChange: true, note: "多了" }, T));
  o.store.updateProfile(contextPatch(o.s(), "upcomingSurgery", {}, T));
  const again = await open({}, o.data);
  const c = contextOf(again.s());
  assert.deepEqual(c.menstruation, { significantChange: true, note: "多了", updatedOn: T, private: true });
  assert.equal(c.upcomingSurgery?.private, true);
  const about = routineView(again.s(), T)!.circumstances.map((x) => x.about);
  assert.ok(about.includes("menstruation") && about.includes("upcomingSurgery"));
  assert.equal(JSON.stringify([again.s().items, again.s().overrides, again.s().profile.lifecycle]), before);
  again.store.updateProfile(contextPatch(again.s(), "menstruation", null, T));
  assert.equal(contextOf(again.s()).menstruation, undefined);
});

test("the family preview is exactly summaryForFamily, whatever was chosen earlier, and holds nothing personal", async () => {
  const o = await open({ ...mine, extras: ["辅酶Q10"], who: "other", callName: "妈咪", medsNote: "华法林" });
  o.store.placeItem("extra-1", "morning", T);
  o.store.mark(T, "morning:extra-1", "taken", T);
  o.store.updateProfile({ why: { omega: "doctor" } });
  o.store.updateProfile(contextPatch(o.s(), "newMedication", { text: "左甲状腺素" }, T));
  const before = familyView(o.s(), T).summary;
  o.store.updateProfile(confirmPatch(o.s(), routineItems(o.s()).map((x) => x.id), "daily", T));
  const off = familyView(o.s(), T);
  assert.deepEqual(before, off.summary, "confirming the days changes no count");
  o.store.updateProfile({ sharing: { on: true, withName: "小满", dailySummary: true, routineChanges: false } });
  const s = o.s();
  const on = familyView(s, T);
  assert.deepEqual(on.summary, summaryForFamily({ ...reminderStateOf(s, T), sharing: s.profile.sharing, callName: "妈咪" }));
  assert.deepEqual(on.summary?.lines, off.summary?.lines);
  assert.equal(on.summary?.counts.taken, 1);
  assert.deepEqual(on.context, []);
  const seen = JSON.stringify(on);
  for (const x of ["辅酶Q10", "华法林", "左甲状腺素", "医生", "新的药", ...SUPPLEMENTS.map((y) => y.nameZh)]) assert.ok(!seen.includes(x), x);
  assert.equal(on.notice, null);
  o.store.updateProfile({ familyNote: "早点睡", sharing: { ...s.profile.sharing, dailySummary: false } });
  const v = familyView(o.s(), T);
  assert.deepEqual(v.summary, on.summary);
  assert.equal(v.notice?.title, "小满给你留了一句话");
  assert.ok(!JSON.stringify(v.notice).includes("早点睡"));
});

test("the person's own start month replaces the demo one", async () => {
  const o = await open();
  o.store.updateProfile({ startedOn: { multivitamin: "2026-11" } });
  const p = planOf(o.s(), "multivitamin");
  assert.deepEqual([p.startedOn, p.startedAbout, p.provenance.started, p.provenance.kind], ["2026-11", undefined, "user-entered", "sample"]);
});

test("近况 marks what is worth another look, says what changed truthfully, and leaves notes alone", async () => {
  const o = await open(mine);
  o.store.updateProfile(contextPatch(o.s(), "menstruation", { note: "来了" }, T));
  assert.deepEqual(o.s().profile.needsReview, []);
  o.store.updateProfile(contextPatch(o.s(), "menstruation", { note: "来了", significantChange: true }, T));
  assert.deepEqual(o.s().profile.needsReview, ["multivitamin"]);
  o.store.updateProfile({ needsReview: [] });
  o.store.updateProfile(contextPatch(o.s(), "menstruation", { note: "来了，量多", significantChange: true }, T));
  assert.deepEqual(o.s().profile.needsReview, [], "typing a note does not ask again");
  const { T: words } = await import("../features/journal/content.ts") as { T: { reviewNote: string; reviewOne: string } };
  for (const t of [words.reviewNote, words.reviewOne]) assert.match(t, /用药的回答或近况/);
});
