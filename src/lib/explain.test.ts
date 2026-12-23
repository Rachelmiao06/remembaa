import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { EXPLAIN, EXPLAIN_IDS, SHEET_MAX, TODAY_MAX, WHY_OFFERED, WHY_SKIPPED, arrange, explanationOf, lensKey, lineText, type Line, type TextLine } from "./explain.ts";
import { glanceFor } from "./literacy.ts";
import type { WhyStarted } from "./profile.ts";

/** One for each Chinese character and one for each number or Latin word, as in docs/editorial/03. */
const count = (t: string) => (t.match(/[\u4e00-\u9fff]|[A-Za-z]+|\d+(?:[.%]\d*)?/g) ?? []).length;
const isText = (l: Line): l is TextLine => !("figure" in l);
const keysOf = (id: string): (string | null)[] => [null, ...Object.keys(explanationOf(id)!.answers)];

function sheetText(id: string, key: string | null): string {
  const e = explanationOf(id)!;
  const a = arrange(id, key)!;
  const question = a.lens ? a.lens.line + EXPLAIN.change : EXPLAIN.why + EXPLAIN.pick + EXPLAIN.skip;
  return [e.ask.title, e.ask.sheet, e.lead, question, ...a.rows.flatMap((r) => [r.title, ...r.lines.map((l) => l.t)]), EXPLAIN.readAll, EXPLAIN.compiled].join("\n");
}

function sentences(id: string, key: string | null): string[] {
  const a = arrange(id, key)!;
  return [
    ...a.rows.flatMap((r) => [`${r.id} ${r.title}`, ...r.lines.map((l) => `${r.id} ${l.t}`)]),
    ...a.parts.flatMap((p) => [`${p.no} ${p.title}`, ...p.open.map((l) => `${p.no} open ${lineText(l)}`), ...p.more.map((l) => `${p.no} more ${isText(l) ? lineText(l) : "figure"}`)]),
  ];
}

const allText = (id: string) => {
  const e = explanationOf(id)!;
  return [e.today, e.lead, e.title, e.unread, e.ask.title, e.ask.sheet, ...e.ask.article.map(lineText), ...sentences(id, null), ...Object.values(e.answers).map((x) => x.line), ...e.sources.flatMap((s) => [s.name, s.read, s.usedFor])];
};

test("fish oil and magnesium have an explanation, and Today's line is its first depth", () => {
  assert.deepEqual(EXPLAIN_IDS, ["omega", "magnesium"]);
  assert.equal(explanationOf("theanine"), null);
  assert.equal(explanationOf("constructor"), null);
  for (const id of EXPLAIN_IDS) assert.equal(glanceFor(id)!.text, explanationOf(id)!.today);
});

test("budgets: Today at most 20, the sheet at most 180 after every answer, and no semicolons anywhere", () => {
  for (const id of EXPLAIN_IDS) {
    assert.ok(count(explanationOf(id)!.today) <= TODAY_MAX, id);
    for (const key of keysOf(id)) assert.ok(count(sheetText(id, key)) <= SHEET_MAX, `${id} ${key}: ${count(sheetText(id, key))}`);
    for (const t of [...allText(id), ...Object.values(EXPLAIN)]) assert.doesNotMatch(t, /[；;]/, t);
  }
});

test("nine parts in the reader's order, each with a visible answer, and every source number exists", () => {
  for (const id of EXPLAIN_IDS) {
    const e = explanationOf(id)!;
    assert.deepEqual(e.parts.map((p) => p.no), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const p of e.parts) {
      assert.ok(p.title && p.open.length > 0, `${id} ${p.no}`);
      assert.ok(p.no === 9 || p.more.length > 0, `${id} ${p.no}`);
    }
    for (const l of [...e.ask.article, ...e.parts.flatMap((p) => [...p.open, ...p.more.filter(isText)])]) {
      for (const n of l.parts.flatMap((r) => r.s ?? [])) assert.ok(e.sources[n - 1], `${id}: source ${n}`);
    }
    assert.match(lineText(e.parts[8].open[0]), new RegExp(`^${id === "omega" ? e.sources.length : e.sources.length - 1} 份资料`));
    for (const r of e.rows) assert.ok(e.parts.some((p) => p.no === r.part), `${id} ${r.id}`);
  }
});

test("an answer changes the order only: the same sentences are there for every answer", () => {
  for (const id of EXPLAIN_IDS) {
    const plain = sentences(id, null);
    assert.equal(new Set(plain).size, plain.length);
    for (const key of keysOf(id)) {
      assert.deepEqual([...sentences(id, key)].sort(), [...plain].sort(), `${id} ${key}`);
      const a = arrange(id, key)!;
      if (a.lens) assert.deepEqual(a.parts.slice(0, a.lens.parts.length).map((p) => p.no), a.lens.parts);
    }
    assert.deepEqual(sentences(id, "no-such-answer"), plain);
  }
  assert.match(arrange("omega", "memory")!.parts[0].more.filter(isText).map(lineText)[0], /记忆力/);
});

test("the answer comes from what the supplement's page already keeps", () => {
  for (const id of EXPLAIN_IDS) {
    for (const w of [...WHY_OFFERED, "deficiency"] as WhyStarted[]) if (w !== "goal") assert.ok(explanationOf(id)!.answers[lensKey(id, w, undefined)!], `${id} ${w}`);
    for (const g of explanationOf(id)!.goals) assert.equal(lensKey(id, "goal", g.id), g.id);
    assert.equal(lensKey(id, undefined, undefined), null);
    assert.equal(lensKey(id, undefined, WHY_SKIPPED), null);
    assert.equal(lensKey(id, "goal", undefined), null);
    assert.equal(lensKey(id, "goal", "doctor"), null);
  }
});

test("the precautions come before everything else at both depths, and cannot be folded", () => {
  const src = (f: string) => readFileSync(new URL(`../features/explain/${f}`, import.meta.url), "utf8");
  for (const f of ["ExplainSheet.tsx", "ExplainArticle.tsx"]) {
    const body = src(f).slice(src(f).lastIndexOf("  return (\n    <>"));
    const box = body.indexOf("<SafetyBox");
    assert.ok(box > 0, f);
    for (const later of ["<WhyAsk", "a.rows.map", "a.parts.map"]) assert.ok(!body.includes(later) || body.indexOf(later) > box, `${f}: ${later}`);
  }
  const box = src("parts.tsx").slice(src("parts.tsx").indexOf("function SafetyBox"), src("parts.tsx").indexOf("function Words"));
  assert.doesNotMatch(box, /[^-]hidden|details|<button|aria-expanded/);
  for (const id of EXPLAIN_IDS) assert.match(explanationOf(id)!.ask.title + explanationOf(id)!.ask.sheet, /医生/);
});

test("the status of the text stays visible, and what was not verified is not stated", () => {
  assert.match(EXPLAIN.compiled, /整理于 2026-12-23，未经药师审阅/);
  assert.match(EXPLAIN.notReviewed, /尚未经药师审阅/);
  assert.match(sheetText("omega", null), /公开标签资料.*未与你这瓶核对/);
  assert.match(lineText(explanationOf("omega")!.parts[4].open[0]), /公开标签资料，尚未与你这一瓶核对/);
  // The magnesium directions stood on a page that does not open, and what is in this bottle on its unread back.
  const mg = allText("magnesium").join("\n");
  assert.doesNotMatch(mg, /一天一次|商品页面|随餐|1800/);
  assert.equal(explanationOf("magnesium")!.directionsUnread, true);
});

test("no wording that recommends, promises, doses or says safe, and none of the claims rejected in the recheck", () => {
  const forbidden = ["你需要", "你应该", "对你有好处", "对你有帮助", "你缺", "建议你", "放心", "是安全", "很安全", "补吃", "补服", "加量", "减量", "多吃一粒", "少吃一粒", "搭脑细胞要用它", "造不出来", "冠心病出事", "得益多一点", "更用得上", "压力反应"];
  for (const id of EXPLAIN_IDS) for (const t of allText(id)) for (const f of forbidden) assert.ok(!t.includes(f), `"${f}" in: ${t}`);
});

test("the proposal files carry the same wording as the app", () => {
  const md = readFileSync(new URL("../../docs/editorial/03-fish-oil-and-magnesium.md", import.meta.url), "utf8");
  const text = md.slice(md.indexOf("### Full text, revision 3.3"), md.indexOf("# Revision 2, kept")).replace(/\*\*|\[[\d ]+\]|〔未核对〕|\s/g, "");
  for (const id of EXPLAIN_IDS) {
    const e = explanationOf(id)!;
    const lines = [e.today, e.lead, e.title, e.ask.sheet, ...e.ask.article.map(lineText), ...e.parts.flatMap((p) => [p.title, ...p.open.map(lineText), ...p.more.filter(isText).map(lineText)])];
    for (const l of lines) assert.ok(text.includes(l.replace(/\s/g, "")), `${id}: ${l}`);
  }
});
