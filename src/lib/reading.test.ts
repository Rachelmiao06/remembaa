import assert from "node:assert/strict";
import test from "node:test";
import { questionsNamed } from "./kind-guide.ts";
import { KINDS } from "./kinds.ts";
import { careFor, coversOf, READINGS, readingFor, sourcesOf, type Benefit, type Reading } from "./reading.ts";
import { SAMPLE_READINGS } from "./readings.ts";
import { SUPPLEMENTS } from "./supplements.ts";

const studyText = ({ study: s }: Benefit) => [s.who, s.how, s.size, ...s.limits, s.single?.title, s.single?.value, s.single?.text, s.result?.title, s.result?.note, s.result?.worked].filter(Boolean).join("\n");
const firstScreen = (r: Reading) => [r.does, ...r.benefits.flatMap((b) => [b.ask, b.answer]), ...r.care.map((c) => c.when + c.then)].join("\n");
const plainText = (r: Reading) => (r.plain ? [r.plain.is, ...[...r.plain.uses, ...(r.plain.tip ? [r.plain.tip] : [])].flatMap((u) => [u.name, u.text])].join("\n") : "");
const textOf = (r: Reading) => [r.today ?? "", plainText(r), firstScreen(r), ...r.benefits.map(studyText)].join("\n");
const custom = (name: string) => ({ name, included: true, custom: true, sure: true, backPhoto: false, verified: false, amount: 0, food: "any", since: "" }) as never;
const of = (kind: string) => READINGS.find((r) => r.kind === kind)!;
const benefit = (kind: string, id: string) => of(kind).benefits.find((b) => b.id === id)!;
const isSentence = (t: string) => t.endsWith("。") && t.indexOf("。") === t.length - 1;

test("every supplement the app can name has a reading: all samples, all kinds", () => {
  for (const s of SUPPLEMENTS) assert.ok(readingFor(s.id, { name: s.id }), s.id);
  for (const { name } of KINDS) assert.ok(readingFor("extra-1", custom(name)), name);
  assert.equal(new Set(READINGS.map((r) => r.kind)).size, READINGS.length);
  for (const r of Object.values(SAMPLE_READINGS)) assert.ok(READINGS.includes(r));
});

test("the answer is there at once: one sentence for what it does, one for each benefit", () => {
  for (const r of READINGS) {
    assert.ok(isSentence(r.does) && r.does.length <= 60, r.does);
    assert.ok(r.plain ? r.benefits.length === 0 : r.benefits.length >= 1 && r.benefits.length <= 3, r.kind);
    assert.equal(new Set(r.benefits.map((b) => b.id)).size, r.benefits.length);
    for (const b of r.benefits) {
      assert.ok(b.ask.endsWith("？") && b.ask.length <= 22, b.ask);
      assert.ok(isSentence(b.answer) && b.answer.length <= 78, `${b.answer.length} ${b.answer}`);
      assert.match(b.answer, /\d|多项试验/, `${b.answer}: says nothing about the people studied`);
    }
  }
});

test("the plain ones say what it is and what it does, without a number or a study", () => {
  assert.deepEqual(READINGS.filter((r) => r.plain).map((r) => r.kind), ["镁", "鱼油"]);
  for (const r of READINGS.filter((x) => x.plain)) {
    const said = [plainText(r), ...r.care.map((c) => c.when + c.then)].join("\n").replaceAll("Omega-3", "");
    assert.doesNotMatch(said, /\d|%|研究|试验|安慰剂|汇总|临床|差别|患者/, r.kind);
    assert.ok(r.plain!.uses.length >= 2 && r.plain!.uses.length <= 3);
    for (const u of r.plain!.uses) assert.ok(u.text.length <= 60, u.text);
    assert.ok(r.sources.length > 0);
  }
});

test("no generic hedge, no order, no promise, no source named in a sentence", () => {
  for (const r of READINGS) {
    const t = textOf(r);
    assert.doesNotMatch(t, /没有足够的证据|研究有限|尚无定论|因人而异|不能保证|以下是一般|这些药[^的]/, r.kind);
    assert.doesNotMatch(t, /你应该|你需要|建议你|放心|一起吃没问题|！|；/, r.kind);
    assert.doesNotMatch(t, /NCCIH|MedlinePlus|Cochrane|\bNIH\b/, r.kind);
    assert.doesNotMatch(t, /(停|歇|休息)(一|两|几)?(周|个月|段时间)再/, r.kind);
  }
});

test("no amount to take anywhere", () => {
  for (const r of READINGS) assert.doesNotMatch(textOf(r), /[0-9一二两三四五六] ?(粒|片(?!是)|毫克|微克|国际单位|mg|IU)/, r.kind);
});

test("every study says who, what was compared, how large the difference was and what it cannot show, and links to its paper", () => {
  for (const r of READINGS) {
    const urls = sourcesOf(r).map((s) => s.url);
    for (const u of urls) assert.match(u, /^https?:\/\//);
    assert.ok(r.sources.length > 0, r.kind);
    for (const { id, study: s } of r.benefits) {
      assert.ok(s.who && s.how && s.size && s.limits.length > 0 && s.paper, `${r.kind} ${id}`);
      assert.ok(!(s.result && s.single), id);
      assert.match(s.url, /^https:\/\/(pmc|pubmed)\.ncbi\.nlm\.nih\.gov\/|^https:\/\/www\.nccih\.nih\.gov\//);
      assert.match(s.kind, /^\d{4} 年 · /);
    }
  }
});

test("a bar is as long as the number printed beside it says", () => {
  for (const b of READINGS.flatMap((r) => r.benefits.flatMap((x) => x.study.result?.bars ?? []))) {
    const said = (b.shown.match(/\d+(\.\d+)?/g) ?? []).map(Number);
    assert.equal(said.length, 1, b.shown);
    assert.ok(Math.abs(said[0] - b.value) <= Math.max(0.51, b.value * 0.025), `${b.name}: ${b.shown}`);
  }
});

test("the differences and shares worked out from a source are right", () => {
  const counts = (b: Benefit) => b.study.result!.worked!.replaceAll(",", "").match(/\d+/g)!.map(Number);
  for (const [kind, id, per] of [["维生素D", "fracture", 1000], ["维生素E", "cancer", 1000], ["益生菌", "constipation", 100]] as const) {
    const b = benefit(kind, id), n = counts(b);
    b.study.result!.bars.forEach((x, i) => assert.ok(Math.abs((n[i * 2 + 1] / n[i * 2]) * per - x.value) < (per === 100 ? 0.6 : 0.06), `${kind} ${id}`));
  }
});

test("which name gets which reading, and a mixture gets none", () => {
  for (const [name, kind] of [["维生素D3", "维生素D"], ["维生素K2", "维生素K"], ["Vitamin K2 MK-7", "维生素K"], ["护肝片", "护肝片"], ["奶蓟草", "奶蓟"], ["milk thistle", "奶蓟"]]) assert.equal(readingFor("extra-1", custom(name))?.kind, kind, name);
  assert.equal(readingFor("extra-1", custom("维生素D3+K2")), null);
  assert.equal(readingFor("extra-1", custom("奇怪的东西")), null);
});

test("the lines about a medicine cover every pharmacist question they replace, and nothing else", () => {
  const known = SUPPLEMENTS.flatMap((s) => s.questions.map((q) => q.id));
  for (const r of READINGS) {
    const asked = questionsNamed(custom(r.kind)).map((q) => q.id);
    for (const c of coversOf(r)) assert.ok((c.startsWith("kind:") ? asked : known).includes(c), `${r.kind}: ${c} is asked nowhere`);
    for (const q of asked) assert.ok(coversOf(r).includes(q), `${r.kind}: ${q} is not said`);
  }
});

test("a line about a medicine moves to the top for a yes and for an unsure, and none is ever lost", () => {
  for (const r of READINGS) {
    for (const thinner of ["yes", "unsure"] as const) {
      const { mine, others } = careFor(r, { thinner, bp: "no", meds: "no" });
      assert.equal(mine.length + others.length, r.care.length);
      assert.ok(mine.every((c) => c.ask === "thinner") && others.every((c) => c.ask !== "thinner"), r.kind);
    }
    assert.equal(careFor(r, { thinner: "no", bp: "no", meds: "no" }).others.length, r.care.length);
  }
  for (const kind of ["鱼油", "维生素K", "复合维生素", "辅酶Q10", "维生素C", "氨糖", "褪黑素", "维生素E", "磷虾油"]) assert.ok(of(kind).care.some((c) => c.ask === "thinner" && /华法林/.test(c.when + c.then)), kind);
});
