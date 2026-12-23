// 我的补剂搭配: findings, one request and limits never mix; nothing clinically meaningful is lost;
// no unchecked number passes as what she takes; an incomplete look never reads as reassurance.
import { test } from "node:test";
import assert from "node:assert/strict";
import { comboView, named, toLookUp, type Combo, type Finding } from "./combo.ts";
import { routineView } from "./planning-view.ts";
import type { State } from "./store.ts";
import { keepFacts } from "./label.ts";
import { byId } from "./supplements.ts";

const T = "2026-12-23";
const KEY = "pill-reminder-prototype-v1";
let copies = 0;
async function view(patch: (s: State) => Partial<State> = () => ({})): Promise<{ s: State; v: Combo }> {
  const data = new Map<string, string>();
  (globalThis as { window?: unknown }).window = { localStorage: { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) } };
  const store = (await import(`./store.ts?combo=${++copies}`)) as typeof import("./store.ts");
  store.update({ onboarded: true, routineSince: "2026-12-01" });
  store.update(patch);
  const s = JSON.parse(data.get(KEY) as string) as State;
  return { s, v: comboView(s, T)! };
}
const front = (f: Finding) => [f.title, f.found, f.matters, f.next].join("");
const verified = (s: State) => ({ items: Object.fromEntries(Object.entries(s.items).map(([k, it]) => [k, { ...it, sure: true, verified: true }])) });

test("the five bottles: two findings, one request, and every finding says what, why and what next", async () => {
  const { v } = await view();
  assert.deepEqual(v.findings.map((f) => f.id), ["amount:magnesium", "medicines"]);
  for (const f of v.findings) for (const line of [f.title, f.found, f.matters, f.next]) assert.ok(line.length > 0 && line.length < 60, line);
  assert.deepEqual(v.findings[0].supplementIds, ["multivitamin", "magnesium"]);
  assert.equal(v.request?.ids.length, 5);
  assert.equal(v.request?.ids[0], "multivitamin", "the bottle a finding is waiting for comes first");
  assert.deepEqual(v.unseen, ["BioSil 胶原"]);
});

test("every warning of the review is still there, word for word, and in one finding only", async () => {
  const all: Partial<State>[] = [{}, { meds: "yes", thinner: "yes", bp: "unsure" }, { meds: "no" }];
  for (const patch of all) {
    const { s, v } = await view(() => patch);
    const r = routineView(s, T)!;
    assert.deepEqual(v.findings.flatMap((f) => f.questions.map((q) => q.id)).sort(), r.questions.map((q) => q.id).sort());
    assert.ok(r.askTotals.every((t) => v.findings.some((f) => f.id === `amount:${t.key}`)));
  }
  const { s, v } = await view((s) => ({ profile: { ...s.profile, context: { pregnancy: { updatedOn: T, private: true }, upcomingSurgery: { updatedOn: T, private: true } } } }));
  assert.deepEqual(v.findings.flatMap((f) => f.circumstances.map((c) => c.id)).sort(), routineView(s, T)!.circumstances.map((c) => c.id).sort());
  assert.ok(v.findings[0].kind === "circumstance" && v.findings[0].certain, "what she told us comes first, opened");
});

test("a medicine she takes comes before a number nobody checked; an unanswered question is no error", async () => {
  assert.equal((await view(() => ({ meds: "yes", thinner: "yes" }))).v.findings[0].id, "medicines");
  const { v } = await view();
  const med = v.findings.find((f) => f.id === "medicines")!;
  assert.match(med.title, /^如果/);
  assert.equal(med.certain, false);
  assert.doesNotMatch(v.findings.map(front).join(""), /没有?回答|没填|缺/);
});

test("saying only that she takes medicines is never turned into a medicine she named", async () => {
  const some = (await view(() => ({ meds: "yes" }))).v.findings.find((f) => f.id === "medicines")!;
  assert.ok(some.certain && !some.questions.some(named));
  const thinner = (await view(() => ({ meds: "yes", thinner: "yes" }))).v.findings.find((f) => f.id === "medicines")!;
  assert.deepEqual([...new Set(thinner.questions.filter(named).map((q) => q.ask))], ["thinner"]);
});

test("unchecked amounts are never her confirmed intake, nor a firm comparison", async () => {
  for (const patch of [() => ({}), verified]) {
    const { v } = await view(patch);
    const mg = v.findings.find((f) => f.id === "amount:magnesium")!;
    assert.equal(mg.unverified, true, "ticking the number of capsules checks no milligrams");
    assert.match(mg.found, /可能达到欧洲/);
    assert.match(mg.compared!, /美国 350 毫克，欧洲 250 毫克/);
    assert.match(mg.found, /复合维生素的镁含量尚未确认/);
    assert.ok(mg.amounts.every((a) => !a.confirmed));
    assert.match(v.view.askTotals[0].text, /还没对过瓶身/);
    assert.match(v.view.askTotals[0].text, /仅按这些未核对的数字比较，正好到了欧洲/);
  }
});

test("our own gaps are never her tasks, and stay readable in the details", async () => {
  const { v } = await view();
  const shown = v.findings.map(front).join("");
  assert.doesNotMatch(shown, /原文|没有人查过|还没写计划|参考数字的/);
  assert.match(v.limits.join(""), /尚未查证/);
  assert.match(v.limits.join(""), /背面/);
  assert.match(v.limits.join(""), /不能据此判断“没有超过”/);
});

test("nothing found, everything ticked, or only unknown bottles: never reassurance", async () => {
  const none = await view((s) => ({ meds: "no", extras: ["妈妈的那瓶"], items: Object.fromEntries(Object.entries(s.items).map(([k, it]) => [k, { ...it, included: k === "biosil", sure: true, verified: true }])) }));
  assert.equal(none.v.findings.length, 0);
  assert.equal(none.v.request, null);
  assert.deepEqual(none.v.unseen, ["BioSil 胶原", "妈妈的那瓶"]);
  assert.ok(none.v.limits.length > 3);
  const { v } = await view(verified);
  assert.equal(v.request, null, "nothing more is asked of her once she checked them");
  for (const c of [none.v, v]) assert.doesNotMatch([...c.findings.map(front), ...c.limits].join(""), /安全|放心|没问题|都很好|不用担心/);
});

test("the name she gave a bottle is the one shown; a large fish-oil amount is raised", async () => {
  const { v } = await view((s) => ({ items: { ...s.items, omega: { ...s.items.omega, amount: 6, name: "早上那瓶" } } }));
  const f = v.findings.find((x) => x.id === "amount:epa-dha")!;
  assert.match(f.title, /早上那瓶/);
  assert.match(f.matters, /心/);
});

test("the next step and its button are about the same bottle, and the check form says what to look for", async () => {
  const { s, v } = await view();
  const mg = v.findings.find((f) => f.id === "amount:magnesium")!;
  assert.deepEqual(mg.action, { kind: "check", id: "multivitamin" });
  assert.match(mg.next, /^查看复合维生素背面标签上的镁含量/);
  assert.deepEqual(toLookUp(s, T, "multivitamin"), ["镁"]);
  assert.deepEqual(toLookUp(s, T, "magnesium"), [], "its amount was read");
  // The capsules were checked, the milligrams were not: the button stays, on the bottle the text names.
  for (const patch of [verified, (s: State) => ({ items: { ...s.items, multivitamin: { ...s.items.multivitamin, sure: true, verified: true } } })]) {
    const f = (await view(patch)).v.findings.find((x) => x.id === "amount:magnesium")!;
    assert.deepEqual(f.action, { kind: "check", id: "multivitamin" });
    assert.match(f.next, /^查看复合维生素背面标签上的镁含量/);
  }
  const med = v.findings.find((f) => f.id === "medicines")!;
  assert.deepEqual(med.action, { kind: "medicines" });
  assert.match(med.next, /^先填写用药情况/);
  assert.equal((await view(() => ({ meds: "yes" }))).v.findings.find((f) => f.id === "medicines")!.action, null);
});

test("what is not confirmed is titled as possible", async () => {
  for (const patch of [() => ({}), verified]) {
    const { v } = await view(patch);
    for (const f of v.findings.filter((f) => f.unverified)) assert.match(f.title, /可能/);
    assert.ok(v.findings.flatMap((f) => f.questions).filter((q) => q.id === "multivitamin-thinner").every((q) => q.text.startsWith("可能含维生素 K")));
  }
});

/** The routine with amounts copied from the back label, the way the form saves them: confirmed, on the profile kept with the item. */
const withPanel = (id: string, amounts: Record<string, number>, over: Partial<State["items"][string]> = {}) => (s: State): Partial<State> => {
  const base = byId(id);
  const source = { kind: "user-confirmed" as const };
  const kept = { ...keepFacts(base, T), facts: { ...base.facts, servingUnits: { value: base.facts.servingUnits.value, status: "confirmed" as const, source } }, ingredients: base.ingredients.map((i) => (amounts[i.key] === undefined ? i : { ...i, perServing: { value: amounts[i.key], status: "confirmed" as const, source } })) };
  return { items: { ...s.items, [id]: { ...s.items[id], sure: true, verified: true, kept, ...over } } };
};

test("once the missing amount was typed, the text and the button move on together", async () => {
  const { s, v } = await view(withPanel("multivitamin", { magnesium: 8.4 }));
  const mg = v.findings.find((f) => f.id === "amount:magnesium")!;
  assert.deepEqual(toLookUp(s, T, "multivitamin"), []);
  assert.deepEqual(mg.action, { kind: "check", id: "magnesium" }, "the other bottle, and the text names it");
  assert.match(mg.next, /^核对甘氨酸镁的标签/);
  assert.match(mg.found, /可能超过欧洲的每日参考上限/, "250 plus 8.4 is above 250");
});

test("the comparison is compare(): each authority by name, what is not a limit never called one, and what is open said", async () => {
  const mg = (await view()).v.findings.find((f) => f.id === "amount:magnesium")!;
  assert.match(mg.compared!, /计算范围也不同，均不是个人用量建议/);
  assert.match(mg.compared!, /是否计算在内，部分机构没有写明/);
  assert.match(mg.compared!, /镁本身的重量，还是整个化合物的重量/);
  const oil = (await view((s) => ({ items: { ...s.items, omega: { ...s.items.omega, amount: 10 } } }))).v.findings.find((f) => f.id === "amount:epa-dha")!;
  assert.match(oil.found, /超过欧洲评估过的每日摄入量/);
  assert.match(oil.compared!, /只评估到每日 5000 毫克。这不是上限，也没有评估心律/);
  assert.doesNotMatch(oil.found, /上限/);
  // Between 2 and 5 grams it is still raised, without a number that would read as room.
  const some = (await view((s) => ({ items: { ...s.items, omega: { ...s.items.omega, amount: 4 } } }))).v.findings.find((f) => f.id === "amount:epa-dha")!;
  assert.equal(some.compared, null);
  const folate = (await view(withPanel("multivitamin", { folate: 1200 }))).v.findings.find((f) => f.id === "amount:folate")!;
  assert.match(folate.compared!, /单位不同，因此未作比较/);
  assert.match(folate.amounts[0].text, /膳食叶酸当量/);
  assert.match(folate.next, /咨询药师/);
});

test("a typed bottle of a known kind brings its questions, under its own name and as a general case; others stay not looked up", async () => {
  const { s, v } = await view((s) => ({ meds: "yes", thinner: "yes", extras: ["鱼油", "妈妈的那瓶"], items: Object.fromEntries(Object.entries(s.items).map(([k, it]) => [k, { ...it, included: k === "biosil" }])) }));
  const med = v.findings.find((f) => f.id === "medicines")!;
  assert.equal(med.questions.length, 1);
  const q = med.questions[0];
  assert.equal(s.items[q.supplementId].name, "鱼油");
  assert.deepEqual(med.supplementIds, [q.supplementId]);
  assert.match(q.text, /这是鱼油的一般情况，这一瓶尚未核对。$/);
  assert.match(med.found, /抗凝药/);
  assert.ok(med.certain && named(q));
  assert.deepEqual(v.unseen, ["BioSil 胶原", "妈妈的那瓶"]);
  assert.match(v.limits.join(""), /鱼油：自行添加，只有这一类的一般情况/);
  assert.match(v.limits.join(""), /妈妈的那瓶：自行添加，暂无成分和用药资料/);
});
