import assert from "node:assert/strict";
import test from "node:test";
import { questionsNamed } from "./kind-guide.ts";
import { KINDS } from "./kinds.ts";
import { careFor, coversOf, READINGS, readingFor, type Reading } from "./reading.ts";
import { SAMPLE_READINGS } from "./readings.ts";
import { SUPPLEMENTS } from "./supplements.ts";

const textOf = (r: Reading) => [r.today ?? "", r.is, ...[...r.uses, ...(r.tip ? [r.tip] : [])].flatMap((u) => [u.name, u.text]), ...r.care.map((c) => c.when + c.then)].join("\n");
const custom = (name: string) => ({ name, included: true, custom: true, sure: true, backPhoto: false, verified: false, amount: 0, food: "any", since: "" }) as never;
const of = (kind: string) => READINGS.find((r) => r.kind === kind)!;
/** What docs/WRITING.md keeps out of the text and a computer can see. The digits in a name (B12, K2, MK-7, Omega-3) are fine. */
const tooScientific = (t: string) => t.replace(/[A-Z][A-Za-z]*-?\d+/g, "").match(/\d|%|％|百分之|试验|实验|安慰剂|对照组|汇总|临床|受试|参与者|患者|显著|明显差别|差别不|没有足够的?证据|未见|尚不/)?.[0] ?? null;

test("every supplement the app can name has a reading: all samples, all kinds", () => {
  for (const s of SUPPLEMENTS) assert.ok(readingFor(s.id, { name: s.id }), s.id);
  for (const { name } of KINDS) assert.ok(readingFor("extra-1", custom(name)), name);
  assert.equal(new Set(READINGS.map((r) => r.kind)).size, READINGS.length);
  for (const r of Object.values(SAMPLE_READINGS)) assert.ok(READINGS.includes(r));
});

test("no number and no way of studying stands in the text", () => {
  for (const r of READINGS) assert.equal(tooScientific(textOf(r)), null, r.kind);
});

test("that check refuses the sentences the owner turned down", () => {
  for (const old of [
    "33 项试验、51,145 位住在家里的 50 岁以上成年人合起来看，补钙没有让骨折变少。",
    "吃 K2 加维生素 D 的人，钙化加重的程度和安慰剂组没有明显差别。",
    "多项研究的汇总发现，吃的人和没吃的人差别不明显。",
    "目前没有足够的证据。",
  ]) assert.ok(tooScientific(old), old);
});

test("it says what it is and what it does, in short pieces, and each use names an effect", () => {
  for (const r of READINGS) {
    assert.match(r.is.split("。")[0], /是(一种|一类|一组)/, `${r.kind}: the first sentence says what it is`);
    assert.doesNotMatch(r.is, /不含|本身不/, `${r.kind}: what it is, not what it is not`);
    assert.ok(r.is.endsWith("。") && r.is.length <= 135, `${r.is.length} ${r.is}`);
    assert.ok(r.uses.length >= 1 && r.uses.length <= 3, r.kind);
    for (const u of [...r.uses, ...(r.tip ? [r.tip] : [])]) assert.ok(u.text.endsWith("。") && u.text.length >= 35 && u.text.length <= 105, `${u.text.length} ${u.text}`);
    for (const u of r.uses) {
      assert.ok(u.name.length <= 14, u.name);
      assert.doesNotMatch(u.name, /？|不能|没有|没用|无效|不会/, `${u.name}: a use is something it does`);
    }
    if (r.tip) assert.ok(r.tip.name.endsWith("？"), r.tip.name);
    assert.ok(r.care.length > 0 && r.sources.length > 0, r.kind);
    for (const x of r.sources) assert.match(x.url, /^https?:\/\//);
  }
});

test("no closing remark that plays an effect down, and no phrase that repeats from page to page", () => {
  const playedDown = /(帮助|作用|效果|好处)(也|都)?(可能)?(也|都)?(不大|有限|不多|不明显|很小)/;
  for (const old of ["不过帮助可能不大。", "帮助也可能不大。", "但帮助不大。"]) assert.match(old, playedDown);
  const pages = new Map<string, Set<string>>();
  for (const r of READINGS) {
    assert.doesNotMatch(textOf(r), playedDown, r.kind);
    /* What to do about a medicine or an illness may be the same everywhere; what it is and does may not. */
    for (const part of [r.is, ...r.uses.map((u) => u.text), r.tip?.text ?? ""].join("").split(/[，。、：\n]/).filter((x) => x.length >= 6)) pages.set(part, (pages.get(part) ?? new Set()).add(r.kind));
  }
  assert.deepEqual([...pages].filter(([, on]) => on.size > 2).map(([part, on]) => `${part}: ${[...on]}`), []);
});

test("a study is mentioned only for an effect that is not settled, never for what a nutrient is", () => {
  for (const r of READINGS) {
    assert.doesNotMatch(r.is + (r.tip?.text ?? ""), /研究/, r.kind);
    for (const u of r.uses) if (/研究/.test(u.text)) assert.match(u.text, /可能|不一致/, u.text);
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
