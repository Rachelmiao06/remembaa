import { test } from "node:test";
import assert from "node:assert/strict";
import { GUIDE_KINDS, KIND_MEDICINE, KIND_ROWS, guideFor, kindOfItem, kindQuestions, itemsAsking } from "./kind-guide.ts";
import { KINDS } from "./kinds.ts";
import type { SavedLabel } from "./label.ts";
import type { Answers } from "./schedule.ts";

const NONE: Answers = { meds: null, thinner: null, bp: null, breakfast: "08:00", dinner: "18:30", skipsBreakfast: false };
const kind = (name: string) => kindOfItem({ name, custom: true });
const label = (own: string[], inside: string[] = []): SavedLabel => ({
  database: "DSLD", labelId: 1, version: { entered: 2024, offMarket: false, dataDate: "2026-12-01", dataHash: null }, retrievedOn: null,
  facts: { brand: "B", name: "N", count: null, form: null, size: null, own, inside }, others: [],
});

test("every guide has the six rows in order, short text, sources that were read, and is one of the kinds", () => {
  assert.equal(GUIDE_KINDS.length, 15);
  for (const k of GUIDE_KINDS) {
    const g = guideFor(k)!;
    assert.ok(KINDS.some((x) => x.name === k), k);
    assert.ok([...g.today].length <= 20, `${k}: ${g.today}`);
    assert.deepEqual(g.rows.map((r) => r.title), [...KIND_ROWS]);
    for (const r of g.rows) {
      const n = r.text.split("。").filter((x) => x.trim()).length;
      assert.ok(n >= 1 && n <= 5 && !/[；;]/.test(r.text), `${k}: ${r.text}`);
      for (const s of r.s ?? []) assert.ok(g.sources[s - 1], `${k}: source ${s}`);
    }
    assert.ok(g.rows[2].s, `${k}: what is supported needs a source`);
    for (const s of g.sources) assert.ok(s.url?.startsWith("https://") && !/没能打开|只读了摘要/.test(s.read) && !s.url.includes("ods.od.nih.gov/factsheets"), s.name);
    for (const q of g.questions) assert.ok(q.sourceRead && q.status === "unverified" && /问|联系医生/.test(q.text) && KIND_MEDICINE[q.id], q.id);
  }
});

test("a guide is about the kind, sets no amount, names no source in a sentence and never reassures", () => {
  for (const k of GUIDE_KINDS) {
    const g = guideFor(k)!;
    for (const t of [g.today, g.lead, ...g.rows.map((r) => r.text), ...g.questions.map((q) => q.text)]) {
      assert.doesNotMatch(t, /这一瓶|你这瓶/, t);
      assert.doesNotMatch(t, /(每日|每天|一天|一日|每次|一次)[^。，、；]{0,8}[0-9一二两三四五六七八九十半]+ ?[粒片颗]|\d+ ?(毫克|微克|国际单位|mg|mcg|IU)/, t);
      assert.doesNotMatch(t, /NCCIH|MedlinePlus|NIH|工作组|研究所|资料(提到|指出|说|显示)/, t);
      assert.doesNotMatch(t, /安全|放心|没问题|建议你|你需要|你应该|补吃|补服|加量|减量/, t);
    }
  }
});

test("a kind nobody read about has no guide", () => {
  for (const k of ["锌", "胶原蛋白", "维生素E", "维生素B族", "磷虾油", "护肝片", "", "toString"]) assert.equal(guideFor(k), null, k);
});

test("the kind of a typed name: the plain names, their aliases, and what stands beside them", () => {
  for (const [name, want] of [
    ["鱼油", "鱼油"], ["深海鱼油软胶囊", "鱼油"], ["Fish Oil 1000 mg", "鱼油"], ["鱼油 Omega-3", "鱼油"], ["复合维生素", "复合维生素"], ["多维元素片", "复合维生素"], ["善存 复合维生素", "复合维生素"],
    ["维生素D3 2000 IU", "维生素D"], ["Vitamin D3", "维生素D"], ["钙片", "钙"], ["碳酸钙", "钙"], ["甘氨酸镁", "镁"], ["Magnesium Glycinate", "镁"], ["益生菌", "益生菌"], ["CoQ10", "辅酶Q10"], ["辅酶Q10", "辅酶Q10"],
    ["维C泡腾片", "维生素C"], ["铁剂", "铁"], ["叶酸片", "叶酸"], ["维生素B12", "维生素B12"], ["B12", "维生素B12"], ["叶黄素", "叶黄素"], ["氨糖", "氨糖"], ["褪黑素软糖", "褪黑素"], ["L-Theanine 200mg", "茶氨酸"], ["茶氨酸", "茶氨酸"],
  ]) assert.equal(kind(name), want, name);
});

test("two ingredients, a goal, or anything unknown is no kind: a wrong one is worse than none", () => {
  for (const name of [
    "钙镁锌", "叶酸铁片", "钙加维生素D", "维生素D3+K2", "Calcium Magnesium Zinc", "维生素C+E", "维生素AD滴剂", "氨糖软骨素", "软骨素", "铁皮石斛", "铁观音", "鱼肝油", "磷虾油 鱼油", "Omega-3", "DHA", "藻油DHA",
    "护眼", "关节片", "维他命", "镁粉笔", "氢氧化镁", "Vitamin C with Rose Hips", "儿童鱼油", "孕妇叶酸复合片", "妈妈的那瓶", "环境 environ", "", "123",
  ]) assert.equal(kind(name), null, `${name} → ${kind(name)}`);
  assert.notEqual(kind("复合维生素B"), "复合维生素");
});

test("with a saved label, the name on the label decides", () => {
  assert.equal(kindOfItem({ name: "早上那瓶", label: label(["fo"]) }), "鱼油");
  assert.equal(kindOfItem({ name: "Ultimate Omega", label: label(["om"], ["fo"]) }), "鱼油");
  assert.equal(kindOfItem({ name: "Omega", label: label(["om"], ["fx"]) }), null);
  assert.equal(kindOfItem({ name: "钙片", label: label(["ca", "vd"]) }), null);
  assert.equal(kindOfItem({ name: "钙片", label: label(["mg"]) }), null, "the two contradict each other");
  assert.equal(kindOfItem({ name: "某某", label: label([]) }), null);
});

test("the questions of a kind follow the same rules as those of a known bottle", () => {
  const items = [{ id: "extra-1", name: "鱼油", custom: true }, { id: "extra-2", name: "妈妈的那瓶", custom: true }];
  const open = kindQuestions(items, NONE);
  assert.deepEqual(open.questions.map((q) => [q.id, q.supplementId, q.why]), [["kind:鱼油:thinner", "extra-1", "nothing-checked"]]);
  assert.deepEqual(open.notResearched, ["extra-2"]);
  assert.equal(kindQuestions(items, { ...NONE, meds: "yes", thinner: "yes" }).questions[0].why, "answered-yes");
  assert.equal(kindQuestions(items, { ...NONE, meds: "yes", thinner: "no" }).questions.length, 0);
  // "No prescription" says nothing about a self-bought sleep aid.
  assert.deepEqual(kindQuestions([{ id: "x", name: "褪黑素" }], { ...NONE, meds: "no" }).questions.map((q) => q.id), ["kind:褪黑素:otc"]);
  assert.match(guideFor("氨糖")!.questions[0].text, /不应与华法林同时服用/);
});

test("a mixture has no guide, but every ingredient it names keeps its medicine questions", () => {
  const asked = (name: string) => kindQuestions([{ id: "extra-1", name, custom: true }], { ...NONE, meds: "yes", thinner: "yes" }).questions.map((q) => q.id);
  assert.ok(asked("氨糖软骨素").includes("kind:氨糖:thinner"));
  assert.ok(asked("Glucosamine Chondroitin").includes("kind:氨糖:thinner"));
  assert.ok(asked("钙加维生素D").some((x) => x.startsWith("kind:钙:")));
  assert.ok(asked("维生素C+E").includes("kind:维生素C:thinner"));
  assert.ok(asked("儿童鱼油").includes("kind:鱼油:thinner"));
  for (const name of ["铁皮石斛", "软骨素", "妈妈的那瓶", "铁观音"]) assert.deepEqual(asked(name), [], name);
});

test("setup asks about blood thinners also when the list has only added supplements", () => {
  const list = [{ name: "深海鱼油" }, { name: "氨糖软骨素" }, { name: "婆婆给的药丸" }];
  assert.deepEqual(itemsAsking(list, "thinner").map((x) => x.name), ["深海鱼油", "氨糖软骨素"]);
  assert.deepEqual(itemsAsking([{ name: "婆婆给的药丸" }], "thinner"), []);
});

test("vitamin K beside vitamin D or calcium asks about blood thinners, and the rest is said to be open", () => {
  const a = { meds: "yes", thinner: "yes", bp: null, breakfast: "08:00", dinner: "18:30", skipsBreakfast: false } as const;
  for (const name of ["维生素D3K2", "维生素D3+K2", "D3 K2", "钙加维生素K", "维生素K2", "Vitamin D3 K2 MK-7", "维D3 + K"]) {
    assert.ok(kindQuestions([{ id: "x", name }], a).questions.some((q) => q.id === "kind:维生素K:thinner"), name);
    assert.equal(itemsAsking([{ name }], "thinner").length, 1, name);
  }
  for (const name of ["维生素D3", "钙片", "KIRKLAND 维生素D3", "Omega 10K", "辅酶Q10"]) assert.ok(!kindQuestions([{ id: "x", name }], a).questions.some((q) => q.id.includes("维生素K")), name);
  assert.deepEqual(kindQuestions([{ id: "x", name: "鱼油维生素E" }, { id: "y", name: "鱼油" }], a).partly, ["x"]);
});
