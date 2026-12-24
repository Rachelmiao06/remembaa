import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { EXPLAIN, EXPLAIN_IDS, SHEET_MAX, TODAY_MAX, WHY_OFFERED, WHY_SKIPPED, arrange, explanationOf, lensKey, lineText, type Line, type TextLine } from "./explain.ts";
import { TIPS, allLiteracyText, articleFor, glanceFor, sheetFor } from "./literacy.ts";
import { SAFETY_IDS, safetyFor } from "./safety.ts";
import { SUPPLEMENTS } from "./supplements.ts";
import type { WhyStarted } from "./profile.ts";

/** One for each Chinese character and one for each number or Latin word, as in docs/editorial/03. */
const count = (t: string) => (t.match(/[\u4e00-\u9fff]|[A-Za-z]+|\d+(?:[.%]\d*)?/g) ?? []).length;
/** Lines the owner's two rules of 2026-12-23 changed after the proposal: no unchecked amount, no source named in a sentence. */
const LATER = ["厂家称，这一瓶支持心脏", "关于甘油三酯，", "关于冠心病，", "用量和服用方式请以瓶身", "已读到的试验中", "以上均为厂家的说法", "上述助眠试验只持续"];
/** A source named inside a sentence. Sources stand in 参考资料 at the end; the sentence says how sure it is. */
const CITES = /NCCIH|MedlinePlus|\bNIH\b|预防服务工作组|国家科学院|医学百科|参考表|写的是：没|资料(没有)?(提到|指出|说|写|提醒|显示)|原话|照抄/;
/** A number of capsules or tablets for a day or for one time. "每 2 粒含" is a strength and passes. */
const HOW_MUCH = /(每日|每天|一天|一日|每次|一次)[^。，、；]{0,8}[0-9一二两三四五六七八九十半]+ ?[粒片颗]/;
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

test("all five products have an explanation, and Today's line is its first depth", () => {
  assert.deepEqual(EXPLAIN_IDS, ["omega", "magnesium", "multivitamin", "biosil", "theanine"]);
  assert.deepEqual([...EXPLAIN_IDS].sort(), SUPPLEMENTS.map((s) => s.id).sort());
  assert.equal(explanationOf("vitamin-c"), null);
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
    assert.match(lineText(e.parts[8].open[0]), new RegExp(`^${id === "magnesium" ? e.sources.length - 1 : e.sources.length} 份资料`));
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

test("what concerns the person's own medicines stands before the explanation, and neither it nor the other precautions can be folded", () => {
  const read = (f: string) => readFileSync(new URL(`../features/${f}`, import.meta.url), "utf8");
  const page = read("detail/Detail.tsx").slice(read("detail/Detail.tsx").indexOf("export function Detail("));
  const order = ["<RecordLines", 'data-part="dose"', "<MyCare", "<Learn", "<CareNotice", 'data-part="plan"', 'data-part="manage"', 'data-part="sources"'].map((x) => page.indexOf(x));
  assert.ok(order.every((x, i) => x > (order[i - 1] ?? 0)), String(order));
  const care = read("reading/Parts.tsx").slice(read("reading/Parts.tsx").indexOf("export function MyCare"), read("reading/Parts.tsx").indexOf("/** A line break"));
  assert.doesNotMatch(care, /Fold|details|<button|aria-expanded/);
  for (const id of EXPLAIN_IDS) assert.match(explanationOf(id)!.ask.title + explanationOf(id)!.ask.sheet, /医生/);
});

test("the status of the text stays visible, and what was not verified is not stated", () => {
  assert.match(EXPLAIN.compiled, /整理于 2026-12-23，未经药师审阅/);
  assert.match(EXPLAIN.notReviewed, /尚未经药师审阅/);
  assert.match(lineText(explanationOf("omega")!.parts[4].open[0]), /^用量和服用方式请以瓶身为准。.*尚未与你这一瓶核对/);
  // The magnesium directions stood on a page that does not open, and what is in this bottle on its unread back.
  const mg = allText("magnesium").join("\n");
  assert.doesNotMatch(mg, /一天一次|商品页面|随餐|1800/);
  for (const id of EXPLAIN_IDS) assert.equal(explanationOf(id)!.directionsUnread, true);
});

test("no wording that recommends, promises, doses or says safe, and none of the claims rejected in the recheck", () => {
  const forbidden = ["你需要", "你应该", "对你有好处", "对你有帮助", "你缺", "建议你", "放心", "是安全", "很安全", "补吃", "补服", "加量", "减量", "多吃一粒", "少吃一粒", "搭脑细胞要用它", "造不出来", "冠心病出事", "得益多一点", "更用得上", "压力反应"];
  for (const id of EXPLAIN_IDS) for (const t of allText(id)) for (const f of forbidden) assert.ok(!t.includes(f), `"${f}" in: ${t}`);
});

test("the proposal files carry the same wording as the app", () => {
  const md = readFileSync(new URL("../../docs/editorial/03-fish-oil-and-magnesium.md", import.meta.url), "utf8");
  const text = md.slice(md.indexOf("### Full text, revision 3.3"), md.indexOf("# Revision 2, kept")).replace(/\*\*|\[[\d ]+\]|〔未核对〕|\s/g, "");
  for (const id of ["omega", "magnesium"]) {
    const e = explanationOf(id)!;
    const lines = [e.today, e.lead, e.title, e.ask.sheet, ...e.ask.article.map(lineText), ...e.parts.flatMap((p) => [p.title, ...p.open.map(lineText), ...p.more.filter(isText).map(lineText)])].filter((l) => !LATER.some((x) => l.startsWith(x)));
    for (const l of lines) assert.ok(text.includes(l.replace(/\s/g, "")), `${id}: ${l}`);
  }
});

test("sums and side facts are marked as optional, and nothing else is", () => {
  for (const id of EXPLAIN_IDS) for (const p of arrange(id, null)!.parts) assert.equal(p.title.startsWith("选读："), p.no === 8, `${id} ${p.no}`);
});

test("a direction from a public label is marked and never presented as this bottle's", () => {
  for (const id of ["omega", "multivitamin", "biosil", "theanine"]) {
    const how = explanationOf(id)!.parts[4].open[0];
    assert.ok(how.parts.some((r) => r.unverified), id);
    assert.match(lineText(how), /^用量和服用方式请以瓶身为准。.*尚未与你这一瓶核对/, id);
  }
  assert.match(explanationOf("biosil")!.ask.sheet, /确认是否为 BioSil/);
});

test("no explanation says how much to take: the bottle does", () => {
  for (const id of EXPLAIN_IDS) for (const t of allText(id)) assert.doesNotMatch(t, HOW_MUCH, `${id}: ${t}`);
  for (const t of allLiteracyText()) assert.doesNotMatch(t, HOW_MUCH, t);
  for (const s of SUPPLEMENTS) for (const t of [s.basis, s.claim, s.preferReason]) assert.doesNotMatch(t, HOW_MUCH, `${s.id}: ${t}`);
  // The rule catches the old wording and leaves the strength of a product alone.
  for (const bad of ["公开标签资料：每日两粒，随餐", "商品页面写每天 1 粒、空腹", "瓶身正面写一天一片", "每天 2 次，每次 1 粒", "一日三次，一次两片", "每次一粒"]) assert.match(bad, HOW_MUCH);
  for (const good of ["每 2 粒含 1280 毫克", "每三粒 250 毫克", "每粒含硅 5 毫克", "如医生另有交代，请遵医嘱"]) assert.doesNotMatch(good, HOW_MUCH);
});

test("no sentence names its source: the sources stand at the end, and the data keeps the trail", () => {
  for (const id of EXPLAIN_IDS) {
    const e = explanationOf(id)!;
    for (const p of e.parts.filter((x) => x.no !== 9)) for (const l of [...p.open, ...p.more].filter(isText)) assert.doesNotMatch(lineText(l), CITES, id);
    for (const t of [e.today, e.lead, e.ask.sheet, ...e.ask.article.map(lineText), ...e.rows.flatMap((r) => r.lines.map((l) => l.t))]) assert.doesNotMatch(t, CITES, id);
    assert.ok(e.sources.length > 0 && e.parts.some((p) => p.open.some((l) => l.parts.some((r) => r.s))), id);
  }
  const names = new Set(EXPLAIN_IDS.flatMap((id) => [glanceFor(id)!.source, ...sheetFor(id)!.items.map((i) => i.source), ...articleFor(id)!.sections.flatMap((x) => x.items.map((i) => i.source)), ...TIPS.map((t) => t.source)]).map((x) => x.name));
  for (const t of allLiteracyText().filter((x) => !names.has(x))) assert.doesNotMatch(t, CITES);
  for (const s of SAFETY_IDS) for (const a of safetyFor(s)!.answers) assert.doesNotMatch(a.text, CITES);
  for (const s of SUPPLEMENTS) for (const q of s.questions) assert.doesNotMatch(q.text, CITES);
});

test("without the source in the sentence, a claim is still the maker's and a possibility still a possibility", () => {
  const all = (id: string) => allText(id).join("");
  for (const id of ["omega", "multivitamin", "biosil", "theanine"]) assert.match(all(id), /厂家(称|也是这样宣称)/, id);
  assert.match(all("theanine"), /可能更容易保持专注，但尚未证实/);
  assert.match(all("theanine"), /用于焦虑或减压，没有可靠的科学依据/);
  assert.match(all("multivitamin"), /现有证据不足以判断利弊。这一结论针对没有怀孕、也没有已知缺乏的成年人/);
});
