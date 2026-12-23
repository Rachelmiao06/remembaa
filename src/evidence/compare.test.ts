// Traceability and wording only: green does not mean a value is scientifically right or right for one person.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";
import { SUPPLEMENTS } from "../lib/supplements.ts";
import { compare, convert, worthAsking, type Comparison, type Intake, type Part, type Person } from "./compare.ts";
import { INGREDIENTS, REFERENCE_VALUES, SOURCES, SUM_GROUPS } from "./data.ts";
import { saysLimit, scanReassurance } from "./scan.ts";
import { render } from "./templates.ts";

const LIB = { values: REFERENCE_VALUES, ingredients: INGREDIENTS, groups: SUM_GROUPS };
const adult: Person = { age: 55, conditions: [] };
const part = (ingredientId: string, amount: number | null, more: Partial<Part> = {}): Part => ({ productId: "x", ingredientId, form: null, amount, unit: INGREDIENTS.find((i) => i.id === ingredientId)!.unit, confirmed: true, basis: "elemental", ...more });
const run = (sumGroup: string, parts: Part[], more: Partial<Intake> = {}) => compare({ sumGroup, parts, unreadLabels: [], person: adult, nothingElseCounts: true, ...more }, LIB);
const of = (all: Comparison[], id: string) => all.find((c) => c.row?.id === id)!;
const text = (c: Comparison) => render(c, SUM_GROUPS).text;

/** Every row, at several amounts, forms and states. Used for the rules that must hold everywhere. */
function* everyCase(): Generator<{ intake: Intake; results: Comparison[] }> {
  const people: Person[] = [adult, { age: null, conditions: null }, { age: 30, conditions: [], pregnant: true }, { age: 15, conditions: ["kidney-disease"] }];
  for (const g of SUM_GROUPS) {
    const mine = INGREDIENTS.filter((i) => i.sumGroups.includes(g.id));
    const values = REFERENCE_VALUES.filter((v) => v.sumGroup === g.id && v.value !== null).map((v) => v.value!);
    for (const ingredient of mine) for (const form of [null, ...ingredient.forms.map((f) => f.id)])
      for (const amount of [null, 1, ...values.flatMap((v) => [v * 0.99, v, v * 1.01])])
        for (const confirmed of [true, false]) for (const basis of ["elemental", "unknown", "compound"] as const)
          for (const unreadLabels of [[], ["m"]]) for (const nothingElseCounts of [true, false]) for (const person of people) {
            const intake: Intake = { sumGroup: g.id, parts: [part(ingredient.id, amount, { form, confirmed, basis })], unreadLabels, person, nothingElseCounts };
            yield { intake, results: compare(intake, LIB) };
          }
  }
}

test("below is said only of a complete, confirmed, scope-matched number", () => {
  let below = 0;
  for (const { intake, results } of everyCase()) for (const c of results) {
    if (c.kind !== "below-in-scope" && c.kind !== "supplements-only-part") continue;
    assert.equal(c.row.kind, "UL");
    assert.ok(intake.parts.every((p) => p.confirmed && p.amount !== null) && intake.unreadLabels.length === 0, JSON.stringify(intake));
    if (c.kind === "below-in-scope") {
      below++;
      assert.notEqual(c.row.scope, "total");
      assert.deepEqual(c.open, []);
      assert.ok(c.amount! < c.row.value!);
    }
  }
  assert.ok(below > 0, "the case exists, so the rule is really tested");
});

test("a number that counts and reaches a value is always said, however unsure it is", () => {
  for (const { intake, results } of everyCase()) {
    const [p] = intake.parts;
    const mineral = INGREDIENTS.find((i) => i.id === p.ingredientId)!.elementalBasis;
    for (const c of results) {
      if (!c.row || c.row.value === null || c.kind === "does-not-apply" || p.amount === null) continue;
      if (p.form !== null && c.row.forms.excluded.includes(p.form)) continue;
      if (mineral && p.basis === "compound") continue;
      const reached = p.amount >= c.row.value - 1e-9;
      assert.equal(worthAsking([c]).length === 1, reached, `${c.row.id} ${p.amount} ${c.kind}`);
      if (reached && !p.confirmed) assert.ok(c.open.includes("unconfirmed"));
    }
  }
});

test("one unread bottle does not silence a warning from the others", () => {
  const all = run("zinc", [part("zinc", 30, { confirmed: false }), part("zinc", null)]);
  const eu = of(all, "efsa-zinc");
  assert.equal(eu.kind, "over-limit");
  assert.match(text(eu), /还没对过瓶身.*实际可能更多/);
  assert.equal(of(all, "nasem-zinc").kind, "not-concluded");
});

test("each authority answers for itself", () => {
  assert.deepEqual(run("vitamin-b6", [part("vitamin-b6", 50)]).map((c) => [c.row!.id, c.kind]), [["nasem-vitamin-b6", "supplements-only-part"], ["efsa-vitamin-b6", "over-limit"]]);
});

test("a number that is not a UL is never called a limit, and never read as room to take more", () => {
  const iron = of(run("iron", [part("iron", 42)]), "efsa-iron");
  assert.equal(iron.kind, "over-reference");
  assert.ok(!saysLimit(text(iron)) && text(iron).includes("40 毫克"));
  const omega = run("epa-dha", [part("epa", 650), part("dha", 450)]);
  assert.deepEqual(omega.map((c) => c.kind), ["reference-only", "reference-only"]);
  for (const c of omega) assert.ok(!/\d/.test(text(c)) && text(c).includes("心律"), text(c));
  for (const { results } of everyCase()) for (const c of results) if (c.row && c.row.kind !== "UL") assert.notEqual(c.kind, "over-limit");
});

test("forms: only what the authority names is counted without a doubt", () => {
  const folate = run("folate", [part("folate", 1200, { form: "methylfolate" })]);
  assert.deepEqual(of(folate, "efsa-folate").open, []);
  assert.deepEqual(of(folate, "nasem-folate").open, ["form"]);
  assert.equal(of(run("vitamin-a", [part("vitamin-a", 9000, { form: "beta-carotene" })]), "nasem-vitamin-a").kind, "not-concluded");
});

test("DFE is not converted, and a unit that cannot be converted leaves the question open", () => {
  assert.equal(convert(680, "mcg DFE", "mcg", INGREDIENTS.find((i) => i.id === "folate")), null);
  assert.equal(convert(4000, "IU", "mcg", INGREDIENTS.find((i) => i.id === "vitamin-d")), 100);
  const c = of(run("folate", [part("folate", 1700, { unit: "mcg DFE", form: "folic-acid" })]), "nasem-folate");
  assert.equal(c.kind, "not-concluded");
  assert.ok(c.open.includes("unit"));
});

test("age and circumstances pick the rows, and never drop a warning", () => {
  const calcium = (age: number | null) => run("calcium", [part("calcium", 2200)], { person: { age, conditions: [] } }).map((c) => [c.row!.id, c.kind]);
  assert.deepEqual(calcium(55), [["nasem-calcium-51", "over-limit"], ["efsa-calcium", "supplements-only-part"]]);
  assert.deepEqual(calcium(30), [["nasem-calcium-19-50", "supplements-only-part"], ["efsa-calcium", "supplements-only-part"]]);
  assert.deepEqual(calcium(null).filter(([, k]) => k === "over-limit"), [["nasem-calcium-51", "over-limit"]]);
  const kidney = run("magnesium", [part("magnesium", 200, { form: "oxide" })], { person: { age: 55, conditions: ["kidney-disease"] } });
  assert.ok(kidney.every((c) => c.kind === "not-concluded"));
});

test("a DHA or EPA figure is used only for the products it was written for", () => {
  assert.equal(run("dha", [part("dha", 1200)])[0].kind, "over-reference");
  const mixed = [part("epa", 1300), part("dha", 900)];
  assert.equal(compare({ sumGroup: "dha", parts: [mixed[1]], unreadLabels: [], person: adult }, LIB, mixed)[0].kind, "does-not-apply");
  assert.equal(compare({ sumGroup: "epa", parts: [mixed[0]], unreadLabels: [], person: adult }, LIB, mixed)[0].kind, "does-not-apply");
});

test("no record is not checked, never nothing found", () => {
  for (const g of ["theanine", "omega3-total", "never-heard-of-it"]) {
    const [c] = run(g, []);
    assert.equal(c.kind, "not-checked");
    assert.match(text(c), /还没对照过。没对照过，不等于没问题/);
  }
});

test("no sentence reassures, and only a UL is called 上限", () => {
  const seen = new Set<string>();
  const mixed = compare({ sumGroup: "dha", parts: [part("dha", 900)], unreadLabels: [], person: adult }, LIB, [part("dha", 900), part("epa", 1300)]);
  for (const results of [mixed, ...[...everyCase()].map((c) => c.results)]) for (const c of results) {
    const r = render(c, SUM_GROUPS);
    seen.add(r.templateId);
    assert.deepEqual(scanReassurance(r.text).filter((h) => !h.negated), [], r.text);
    assert.ok(!/undefined|null|NaN|。。|，，|超量|过量|减到/.test(r.text), r.text);
    if (c.row?.kind !== "UL") assert.ok(!saysLimit(r.text), r.text);
    if (c.kind !== "not-checked") assert.ok(r.sourceIds.length > 0 && r.sourceIds.every((id) => SOURCES.some((s) => s.id === id)));
  }
  assert.deepEqual([...seen].sort(), ["below-in-scope", "does-not-apply", "no-limit-set", "not-checked", "not-concluded", "over-limit", "over-reference", "reference-only", "supplements-only-part"]);
});

test("the scan catches reassurance and lets its denial through", () => {
  for (const bad of ["一起吃没问题。", "放心吃。", "这个量很安全", "没超，不会有事", "这不是药，放心吃"]) assert.ok(scanReassurance(bad).some((h) => !h.negated), bad);
  for (const good of ["这不等于没问题", "都不能当作没问题的证明", "欧洲食品安全局没有定上限"]) assert.ok(scanReassurance(good).every((h) => h.negated), good);
});

/** Reassuring words that are in the app today, read one by one. A new one fails here: reword it, or add it with a reason. */
const KNOWN = [
  { file: "safety.ts", clause: "安全须知", why: "the title of the precautions section" },
  { file: "safety.ts", clause: "这一样的安全须知还没有人整理", why: "says the precautions are missing" },
];

function libHits() {
  const dir = new URL("../lib/", import.meta.url);
  return readdirSync(dir).filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts")).flatMap((file) => {
    const sf = ts.createSourceFile(file, readFileSync(new URL(file, dir), "utf8"), ts.ScriptTarget.Latest, true);
    const out: { file: string; line: number; word: string; clause: string; level: string; negated: boolean }[] = [];
    const visit = (n: ts.Node) => {
      if (ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddleOrTemplateTail(n)) {
        for (const h of scanReassurance(n.text)) out.push({ file, line: sf.getLineAndCharacterOfPosition(n.getStart()).line + 1, ...h });
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
    return out;
  });
}

test("no new reassuring wording in src/lib", () => {
  const fresh = libHits().filter((h) => h.level === "reassuring" && !h.negated && !KNOWN.some((k) => k.file === h.file && k.clause === h.clause));
  if (process.env.SHOW) for (const h of libHits()) console.log(`${h.file}:${h.line} [${h.level}${h.negated ? ", denied" : ""}] ${h.clause}`);
  assert.deepEqual(fresh.map((h) => `src/lib/${h.file}:${h.line} ${h.clause}`), []);
});

test("today's five sample bottles", () => {
  const parts: Part[] = SUPPLEMENTS.flatMap((s) => s.ingredients.flatMap((i) => {
    const known = INGREDIENTS.find((x) => (x.appKey ?? x.id) === i.key || x.id === i.key);
    if (!known) return [];
    const per = i.perServing.value;
    const daily = per === null ? null : per * ((s.facts.amount.value ?? NaN) * (s.facts.perDay.value ?? NaN)) / (s.facts.servingUnits.value ?? NaN);
    return [{ productId: s.id, ingredientId: known.id, form: s.id === "magnesium" ? "glycinate" : known.id === "folate" ? "methylfolate" : null, amount: daily, unit: i.unit, confirmed: i.perServing.status === "confirmed", basis: "unknown" as const }];
  }));
  const groups = [...new Set(parts.flatMap((p) => INGREDIENTS.find((i) => i.id === p.ingredientId)!.sumGroups))];
  const all = groups.flatMap((g) => compare({ sumGroup: g, parts: parts.filter((p) => INGREDIENTS.find((i) => i.id === p.ingredientId)!.sumGroups.includes(g)), unreadLabels: ["multivitamin", "biosil"], person: { age: null, conditions: null } }, LIB, parts));
  if (process.env.SHOW) for (const c of all) console.log(c.sumGroup, c.row?.id ?? "-", c.kind, c.amount, c.open.join(","), "\n   ", text(c));
  assert.deepEqual(worthAsking(all).map((c) => [c.row!.id, c.amount, "relation" in c && c.relation]), [["efsa-magnesium", 250, "at"]]);
  assert.equal(all.filter((c) => c.kind === "below-in-scope" || c.kind === "supplements-only-part").length, 0);
  assert.equal(all.find((c) => c.sumGroup === "theanine")!.kind, "not-checked");
});
