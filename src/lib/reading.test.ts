import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { guideFor, questionsNamed } from "./kind-guide.ts";
import { READINGS, readingFor, type Figure, type Question, type Reading } from "./reading.ts";
import { byId } from "./supplements.ts";

const plain = (b: Question["body"][number]) => ("p" in b ? b.p.map((r) => (typeof r === "string" ? r : r.mark)).join("") : "care" in b ? b.care : [b.figure.title, b.figure.note, b.figure.worked].join("\n"));
const studyText = (q: Question) => (q.study ? [q.study.who, q.study.how, q.study.size, ...q.study.open, q.study.single?.text, q.study.result?.note, q.study.result?.worked] : []).filter(Boolean).join("\n");
const textOf = (r: Reading) => [r.does, ...r.care.map((c) => c.when + c.then), ...r.questions.map((q) => [q.ask, ...q.body.map(plain), studyText(q)].join("\n"))].join("\n");
const figures = (r: Reading): Figure[] => r.questions.flatMap((q) => [...q.body.flatMap((b) => ("figure" in b ? [b.figure] : [])), ...(q.study?.result ? [q.study.result] : [])]);
const custom = (name: string) => ({ name, included: true, custom: true, sure: true, backPhoto: false, verified: false, amount: 0, food: "any", since: "" }) as never;

test("two to four questions, each with its own drawing, and a body short enough to read", () => {
  for (const r of READINGS) {
    assert.ok(r.questions.length >= 2 && r.questions.length <= 4, r.kind);
    assert.ok(r.does.length <= 45, r.does);
    assert.equal(new Set(r.questions.map((q) => q.id)).size, r.questions.length);
    for (const q of r.questions) {
      assert.ok(q.ask.endsWith("？") && q.ask.length <= 28, q.ask);
      for (const b of q.body) assert.ok(plain(b).length <= 130, plain(b));
    }
  }
  const art = READINGS.flatMap((r) => r.questions.map((q) => q.art));
  assert.equal(new Set(art).size, art.length);
});

test("no generic hedge, no order, no promise, no source named in a sentence", () => {
  for (const r of READINGS) {
    const t = textOf(r);
    assert.doesNotMatch(t, /没有足够的证据|研究有限|尚无定论|因人而异|不能保证|以下是一般|这些药/, r.kind);
    assert.doesNotMatch(t, /你应该|你需要|建议你|放心|一起吃没问题|！|；/, r.kind);
    assert.doesNotMatch(t, /NCCIH|MedlinePlus|Cochrane|\bNIH\b/, r.kind);
    assert.doesNotMatch(t, /(停|歇|休息)(一|两|几)?(周|个月|段时间)再/, r.kind);
  }
});

test("a body never says how many to take, a study may say what its people were given", () => {
  for (const r of READINGS) for (const q of r.questions) assert.doesNotMatch(q.body.filter((b) => !("figure" in b)).map(plain).join("\n"), /(每天|每日|每次|一天|一次)[^。，]{0,6}[0-9一二两三四五六]+ ?(粒|片|毫克|微克)/, q.id);
});

test("every source a piece names exists, is used, and every study links to its original", () => {
  for (const r of READINGS) {
    const used = new Set([...r.careSources, ...r.questions.flatMap((q) => q.sources)]);
    for (const s of used) assert.ok(r.sources[s], `${r.kind} ${s}`);
    for (const s of Object.keys(r.sources)) assert.ok(used.has(s), `${r.kind} ${s} is not used`);
    for (const q of r.questions) {
      assert.ok(q.sources.length > 0, q.id);
      if (!q.study) continue;
      assert.match(q.study.url, /^https:\/\//);
      assert.ok(q.study.open.length > 0, q.id);
      assert.ok(!!q.study.result !== !!q.study.single, q.id);
      assert.ok(q.sources.some((s) => r.sources[s].url === q.study!.url), q.id);
    }
  }
});

test("a bar is as long as the number printed beside it says", () => {
  for (const f of READINGS.flatMap(figures)) for (const b of f.bars) {
    const said = (b.shown.match(/\d+(\.\d+)?/g) ?? []).map(Number);
    assert.equal(said.length, b.to ? 2 : 1, b.shown);
    assert.ok(Math.abs(said[0] - b.value) <= Math.max(0.51, b.value * 0.025), `${b.name}: ${b.shown}`);
    if (b.to) assert.equal(said[1], b.to);
  }
});

test("the differences and shares worked out from a source are right", () => {
  const q = (kind: string, id: string) => READINGS.find((r) => r.kind === kind)!.questions.find((x) => x.id === id)!;
  const [mg, placebo] = q("镁", "sleep").study!.result!.bars;
  assert.equal((mg.value - placebo.value).toFixed(1), "1.6");
  for (const x of [q("鱼油", "eat"), q("维生素D", "fracture")]) {
    const f = x.study!.result!;
    const n = f.worked!.replaceAll(",", "").match(/\d+/g)!.map(Number);
    f.bars.forEach((b, i) => assert.ok(Math.abs((n[i * 2 + 1] / n[i * 2]) * 1000 - b.value) < 0.06, x.id));
  }
  const oxide = 24.305 / 40.304, glycinate = 24.305 / 172.42;
  const [o, g] = (q("镁", "pills").body.find((b) => "figure" in b) as { figure: Figure }).figure.bars;
  assert.equal(Math.round(100 / oxide), o.value);
  assert.equal(Math.round(100 / glycinate), g.value);
});

test("which supplement gets a reading, and only the questions that fit its name", () => {
  assert.equal(readingFor("extra-1", custom("维生素D3"))?.kind, "维生素D");
  assert.equal(readingFor("extra-1", custom("维生素K2"))?.kind, "维生素K");
  assert.equal(readingFor("extra-1", custom("Vitamin K2 MK-7"))?.kind, "维生素K");
  assert.equal(readingFor("extra-1", custom("维生素D3+K2")), null, "a mixture keeps its own notice");
  assert.equal(readingFor("extra-1", custom("护肝片")), null);
  assert.ok(!readingFor("extra-1", custom("氧化镁"))!.questions.some((q) => q.id === "glycine"));
  assert.ok(readingFor("extra-1", custom("甘氨酸镁"))!.questions.some((q) => q.id === "glycine"));
});

test("the notice covers every pharmacist question it replaces, by name", () => {
  const known = [...byId("magnesium").questions, ...byId("omega").questions].map((q) => q.id);
  for (const r of READINGS) for (const c of r.covers) {
    if (!c.startsWith("kind:")) { assert.ok(known.includes(c), c); continue; }
    const asked = questionsNamed(custom(r.kind)).map((q) => q.id);
    if (guideFor(r.kind)) assert.ok(asked.includes(c), `${c} is not asked: ${asked}`);
  }
  const notice = (kind: string) => READINGS.find((r) => r.kind === kind)!.care.map((c) => c.when + c.then).join("");
  assert.match(notice("镁"), /肾/); assert.match(notice("镁"), /环丙沙星/); assert.match(notice("镁"), /左甲状腺素/); assert.match(notice("镁"), /胃药或泻药/);
  assert.match(notice("鱼油"), /华法林/); assert.match(notice("鱼油"), /房颤/);
  assert.match(notice("维生素D"), /钙片/); assert.match(notice("维生素D"), /地高辛/);
  assert.match(notice("维生素K"), /华法林/);
});

test("every drawing named by a question exists", () => {
  const art = readFileSync(new URL("../features/reading/Art.tsx", import.meta.url), "utf8");
  for (const q of READINGS.flatMap((r) => r.questions)) assert.match(art, new RegExp(`\\n  ${q.art}: \\{ box`), q.art);
});
