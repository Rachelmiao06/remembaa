// The same rules for any supplement, not for the five the app began with: 78 names, looked up in the real label files, through the real setup.
// The names were written down before the rules were run on them. A new name belongs at the end; none is taken out because it fails.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { test } from "node:test";
import { addPicked, customIds, dayOf, unplacedOf } from "./day.ts";
import { acceptDay, proposeDay, purposePatch, ruleOf, timedBy, toPlace } from "./first-day.ts";
import { questionsNamed } from "./kind-guide.ts";
import { pickedFrom } from "./label.ts";
import { findFor, parseDirections } from "./label-directions.ts";
import { parseIndex } from "./label-index.ts";
import { itemNameOf, searchLabels } from "./product-search.ts";
import { hydrate, type State } from "./store.ts";
import { NO_RULE } from "./timing.ts";

const T = "2026-12-24";
const open = (f: string) => gunzipSync(readFileSync(new URL(`../../public/data/${f}`, import.meta.url))).toString();
const X = parseIndex(open("dsld-index.tsv.gz")), D = parseDirections(open("dsld-directions.tsv.gz"));

const NAMES = [
  "NOW Valerian Root",
  "Natrol Melatonin 3mg",
  "Himalaya Ashwagandha",
  "Solgar Gentle Iron 25",
  "Thorne Creatine",
  "NOW GABA",
  "Life Extension NAC",
  "Culturelle Probiotic",
  "Metamucil Fiber",
  "Nature's Way St John's Wort",
  "Gaia Herbs Turmeric",
  "NOW 5-HTP",
  "Nature's Way Black Cohosh",
  "Thorne Berberine",
  "Host Defense Lion's Mane",
  "NOW Rhodiola",
  "Saw Palmetto Nature's Way",
  "NOW Glycine",
  "Nutricost Caffeine",
  "OLLY Sleep",
  "NOW ZMA",
  "Nature Made Calcium Magnesium Zinc",
  "PreserVision AREDS 2",
  "Athletic Greens AG1",
  "Ritual Essential for Women",
  "Nature's Bounty Hair Skin Nails",
  "Cellucor C4",
  "NOW Super Enzymes",
  "Olly Goodbye Stress",
  "Red Yeast Rice NOW",
  "Garcinia Cambogia",
  "汤臣倍健 蛋白粉",
  "正官庄 红参",
  "Swisse 护肝片",
  "DHC ビタミンC",
  "同仁堂 灵芝孢子粉",
  "爱乐维",
  "Zhou Nutrition Iron",
  "某某牌 NMN",
  "Sleep Support",
  "女士综合",
  "免疫力",
  "Nordic Naturals Ultimate Omega",
  "Carlson Vitamin E",
  "NOW Vitamin K2",
  "Garden of Life Iron Vegan",
  "Jarrow Alpha Lipoic Acid",
  "Doctor's Best Lutein",
  "NOW L-Tryptophan",
  "Gaia Herbs Echinacea",
  "Nature's Way Milk Thistle",
  "Solgar Selenium",
  "NOW Potassium Citrate",
  "Bulletproof Collagen",
  "Life Extension Pregnenolone",
  "Nutricost Creatine Monohydrate",
  "NOW Taurine",
  "Swanson Cranberry",
  "Doctor's Best Nattokinase",
  "Nature Made CoQ10",
  "NOW Kava Kava",
  "Centrum Silver",
  "One A Day Prenatal",
  "Emergen-C",
  "Airborne",
  "Osteo Bi-Flex",
  "ZzzQuil Pure Zzzs",
  "Natrol Relaxia Night Calm",
  "Thorne Basic Nutrients",
  "MegaFood Blood Builder",
  "Optimum Nutrition Pre-Workout",
  "Synthroid Support Thyroid Support Complex",
  "善存银片",
  "养生堂 天然维生素E",
  "FANCL カルシウム",
  "Blackmores 月见草油",
  "某某牌 麦角硫因",
  "关节",
];

/** A setup with this one supplement: the package that is found first, or only the typed name. */
function one(name: string): { s: State; id: string } {
  const h = hydrate({}, T);
  const s: State = { ...h, photo: "none", items: Object.fromEntries(Object.entries(h.items).map(([k, it]) => [k, { ...it, included: false }])) };
  const f = searchLabels(X, name, 5);
  const p = f.is === "found" ? [...f.candidates[0].packs].sort((a, b) => Number(a.offMarket) - Number(b.offMarket) || b.year - a.year)[0] : null;
  const next = { ...s, ...addPicked(s, p ? itemNameOf(p) : name, p ? pickedFrom(p, X.meta, { by: "name" }, T) : null) };
  return { s: next, id: customIds(next)[0] };
}
const ALL = NAMES.map((name) => ({ name, ...one(name) }));
const of = (name: string) => ALL.find((x) => x.name === name)!;
const placed = (s: State) => proposeDay(s, D).flatMap((m) => m.entries.map((e) => ({ at: m.id, reason: e.reason })));

test("every supplement either gets a time with a source, or waits for the person: never breakfast because nothing is known", () => {
  for (const { name, s, id } of ALL) {
    const day = placed(s), wait = toPlace(s, D);
    assert.equal(day.length + wait.length, 1, name);
    if (day.length) assert.match(day[0].reason, /标签|页面|瓶身|随餐|有油的一餐|睡前/, `${name}: ${day[0].reason}`);
    else {
      const kept: State = { ...s, ...acceptDay(s, D), onboarded: true };
      assert.deepEqual([dayOf(kept).flatMap((m) => m.entries), unplacedOf(kept).map((x) => x.id)], [[], [id]], `${name} has no time, so nothing can remind of it`);
    }
  }
});

test("what the label says about time is followed, whatever the ingredient", () => {
  for (const { name, s, id } of ALL) {
    const f = findFor(D, id, s.items[id]), day = placed(s)[0];
    if (f.is !== "found" || f.like) continue;
    if (f.advice.when === "bed") assert.equal(day.at, "bedtime", name);
    if (f.advice.when === "with") assert.ok(["morning", "evening"].includes(day.at), name);
    if (f.advice.when === "empty") assert.equal(day.at, "afternoon", `${name}: between meals`);
    if (f.advice.when === "before") assert.equal(day, undefined, name);
  }
});

test("sleep as a purpose moves only what has something known about sleep", () => {
  for (const { name, s, id } of ALL) {
    const before = placed(s)[0]?.at, after = placed({ ...s, ...purposePatch(s, id, "sleep") })[0]?.at;
    if (!timedBy(s, id)) assert.equal(after, before, name);
  }
});

test("a name nobody knows says so and asks nothing it cannot use", () => {
  for (const name of ["某某牌 NMN", "免疫力", "Host Defense Lion's Mane", "NOW Glycine"]) {
    const { s, id } = of(name);
    assert.equal(ruleOf(s, id, D).reason, NO_RULE, name);
    assert.equal(timedBy(s, id), false, name);
  }
});

test("ingredients known to act on medicines are asked about, alone and in a mixture", () => {
  for (const [name, kind] of [["Nature's Way St John's Wort", "圣约翰草"], ["Red Yeast Rice NOW", "红曲"], ["NOW 5-HTP", "5-HTP"], ["NOW L-Tryptophan", "色氨酸"], ["Thorne Berberine", "小檗碱"], ["Doctor's Best Nattokinase", "纳豆激酶"],
    ["NOW Kava Kava", "卡瓦"], ["NOW Potassium Citrate", "钾"], ["Carlson Vitamin E", "维生素E"], ["正官庄 红参", "人参"], ["Himalaya Ashwagandha", "南非醉茄"], ["NOW Valerian Root", "缬草"], ["Gaia Herbs Echinacea", "圣约翰草"], ["Gaia Herbs Echinacea", "北美黄连"],
    ["OLLY Sleep", "褪黑素"], ["Sleep Support", "缬草"], ["Athletic Greens AG1", "南非醉茄"], ["Athletic Greens AG1", "复合维生素"], ["Centrum Silver", "复合维生素"], ["Nordic Naturals Ultimate Omega", "鱼油"]])
    assert.ok(questionsNamed(of(name).s.items[of(name).id]).some((q) => q.id.startsWith(`kind:${kind}:`)), `${name}: ${kind}`);
  for (const q of ALL.flatMap(({ s, id }) => questionsNamed(s.items[id]))) assert.match(q.text, /问|联系医生/, q.id);
});

test("what similar products say never sets a time: it is a hint beside the choice, and named as one", () => {
  let hints = 0;
  for (const { name, s } of ALL) {
    assert.ok(placed(s).every((e) => !/同类/.test(e.reason)), name);
    for (const w of toPlace(s, D)) if (/同类/.test(w.reason)) { hints++; assert.match(w.reason, /^仅供参考：/, name); }
  }
  assert.ok(hints > 0);
});

test("a label that says more than once a day is never planned as once without a word", () => {
  let n = 0;
  for (const { name, s, id } of ALL) {
    const f = findFor(D, id, s.items[id]), t = f.is === "found" && !f.like ? f.advice.choices[0].way.times : null;
    if (!t || t[0] !== t[1] || t[0] < 2) continue;
    n++;
    const said = [...placed(s), ...toPlace(s, D)];
    assert.ok(said.every((e) => e.reason.includes(`每天 ${t[0]} 次`)), `${name}: ${said[0].reason}`);
    const a = (f as Extract<typeof f, { is: "found" }>).advice;
    const c: State = { ...s, items: { ...s.items, [id]: { ...s.items[id], verified: true, fromLabel: { way: a.choices[0].way, when: a.when, source: a.source, same: true, on: T } } } };
    const at = placed(c).length;
    assert.ok(at === t[0] || (at === 0 && toPlace(c, D).length === 1), `${name}: every time, or all of them asked`);
  }
  assert.ok(n > 3, `${n} such labels`);
});
