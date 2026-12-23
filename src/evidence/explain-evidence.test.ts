// The owner's rule: a study read only as an abstract never supports, by itself, a health conclusion shown to people.
// Every line of explain.ts is mapped to source ids here, and a new or changed line without a mapping fails.
// Traceability only: green does not mean that the science is right.
import assert from "node:assert/strict";
import { test } from "node:test";
import { EXPLAIN_IDS, explanationOf, type Run } from "../lib/explain.ts";
import { LITERACY_IDS, TIPS, articleFor, glanceFor, sheetFor, type LiteracySource } from "../lib/literacy.ts";
import { SAFETY_IDS, safetyFor } from "../lib/safety.ts";
import { SOURCES } from "./data.ts";
import type { Source } from "./types.ts";
import { canCarry } from "./validate.ts";

/** The numbered sources of each explanation, in order. An empty list is our own search note: no finding may rest on it. */
const NUMBERED: Record<string, string[][]> = {
  omega: [["nccih-omega3"], ["medlineplus-omega3"], ["dsld-321716"], ["bottle-front-photo"], ["gencer-2021"], ["cochrane-omega3-2020"], ["nccih-wisely"], ["dsld-fish-oil-1000"], ["abuknesha-2026"], ["lpi-fatty-acids"]],
  magnesium: [["medlineplus-magnesium"], ["schuster-2025"], ["cochrane-magnesium-cramps-2020"], ["nccih-sleep-cha"], ["medlineplus-ciprofloxacin", "medlineplus-alendronate"], ["bottle-front-photo", "dsld-295321"], [], ["pubchem-magnesium-salts"], ["schuchardt-hahn-2017"], ["mah-pitre-2021"], ["schuette-1994"], ["pajuelo-2024"], ["dailymed-levothyroxine"]],
};

/** Lines that print no source number, by how they begin. null: no finding (advice to ask, a pointer, what we did not find). */
const UNNUMBERED: Record<string, [string, string[] | null][]> = {
  omega: [
    ["Omega-3 脂", ["lpi-fatty-acids"]], ["鱼油含 Ome", ["lpi-fatty-acids", "dsld-321716"]], ["服用抗血栓药（", ["dsld-321716", "bottle-front-photo", "gencer-2021"]],
    ["甘油三酯（一种", ["nccih-omega3"]], ["预防冠心病：作", ["nccih-omega3"]], ["预防中风：未见", ["nccih-omega3"]], ["凭感觉无法判断", ["nccih-omega3"]],
    ["公开标签资料：", ["dsld-321716"]], ["用新药或手术前", null], ["用量和服用时长", null], ["家人推荐的补剂", null], ["与心脏有关的内", null], ["关于血脂，请先", null],
    ["是否有助于记忆力，尚无定论。", ["nccih-omega3"]], ["你关注的问题，", null], ["部分问题上，吃", ["nccih-omega3"]], ["可以先了解鱼油", null],
    ["大脑中含有 O", null], ["原文为“为了心", ["bottle-front-photo"]], ["也有人因医生建", null], ["验血数值下降，", ["nccih-omega3"]], ["如有化验单，可", null],
    ["可以自行留意的", ["nccih-omega3"]], ["这是公开标签资", null], ["标注“未核对”", null], ["记录未说明随早", null], ["曾有心律问题的", ["gencer-2021", "abuknesha-2026"]],
    ["如感到心慌或心", null], ["应服用多久，未", null], ["更长时间的影响", null], ["平时就诊时也可", null], ["标注 1000", ["dsld-321716", "bottle-front-photo", "dsld-fish-oil-1000"]], ["EPA 和 D", null], ["10 份资料，", null],
  ],
  magnesium: [
    ["肌肉活动和心跳", ["medlineplus-magnesium"]], ["神经传导、肌肉", ["medlineplus-magnesium"]], ["肾功能不佳，请", ["medlineplus-magnesium", "medlineplus-ciprofloxacin", "medlineplus-alendronate", "dailymed-levothyroxine"]],
    ["甘氨酸镁只读到", ["schuster-2025"]], ["中老年人的试验", ["cochrane-magnesium-cramps-2020"]], ["未必因为镁，未", ["schuster-2025"]], ["尚未核实，请看", null], ["问题解决或用新", null],
    ["先看如何服用，", null], ["先看两种常见的", null], ["关于睡眠，请先", null], ["关于抽筋，研究", ["cochrane-magnesium-cramps-2020", "nccih-sleep-cha"]], ["仅细查睡眠和抽", null], ["绿叶菜、豆类和", ["medlineplus-magnesium"]], ["可以先了解镁的", null],
    ["因这些原因服用", null], ["睡眠本来就时好", null], ["即使记录详细，", null], ["没有变化也是一", null], ["厂商页面无法打", null], ["必须在睡前服用", ["schuster-2025"]],
    ["如肠胃持续不适", ["medlineplus-magnesium", "nccih-sleep-cha"]], ["上述助眠试验只", ["schuster-2025"]], ["如问题仍在且没", null], ["如豆类和绿叶菜", null], ["这一瓶是否全部", null], ["购买时，请确认", null], ["12 份资料，", null],
  ],
};

const HARM = /出血|血栓|手术|心跳|心律|房颤|停跳|肾|错开|过敏|怀孕|孕期|哺乳|伤/;
/** An open question says that the full text was not read. A possible harm also sends the person to somebody. */
function isOpen(text: string): boolean {
  if (!/还?没(能)?读到全文/.test(text)) return false;
  return HARM.test(text) ? /问(医生|药师)/.test(text) : /先不下结论/.test(text);
}
const source = (id: string): Source => {
  const s = SOURCES.find((x) => x.id === id);
  assert.ok(s, `no such source: ${id}`);
  return s;
};
/** Why a line may not stand, or null. */
function problem(text: string, ids: string[], sources: Source[] = SOURCES): string | null {
  const carried = ids.some((id) => canCarry(sources.find((s) => s.id === id)));
  return carried || isOpen(text) ? null : `rests only on ${ids.join(", ") || "nothing"}: ${text}`;
}

function linesOf(id: string): { text: string; ids: string[] | null }[] {
  const e = explanationOf(id)!;
  const runs: Run[] = [...e.ask.article, ...e.parts.flatMap((p) => [...p.open, ...p.more.filter((l) => !("figure" in l))])].flatMap((l) => ("parts" in l ? l.parts : []));
  const short = [e.today, e.lead, e.ask.sheet, ...e.rows.flatMap((r) => r.lines.map((l) => l.t)), ...Object.values(e.answers).map((a) => a.line)];
  return [...short.map((t): Run => ({ t })), ...runs].map((r) => {
    if (r.s) return { text: r.t, ids: r.s.flatMap((n) => NUMBERED[id][n - 1]) };
    const row = UNNUMBERED[id].find(([start]) => r.t.startsWith(start));
    assert.ok(row, `${id}: map this line to its sources: ${r.t}`);
    return { text: r.t, ids: row[1] };
  });
}

test("explain.ts: every line is mapped, and none rests only on something less than a full or partial read", () => {
  for (const id of EXPLAIN_IDS) {
    assert.equal(NUMBERED[id].length, explanationOf(id)!.sources.length, id);
    const lines = linesOf(id);
    for (const [start] of UNNUMBERED[id]) assert.ok(lines.some((l) => l.text.startsWith(start)), `${id}: this line is gone: ${start}`);
    for (const l of lines) {
      l.ids?.forEach(source);
      // Our own note about what we searched for carries only "nothing found".
      if (l.ids === null || (l.ids.length === 0 && /没找到依据/.test(l.text))) continue;
      assert.equal(problem(l.text, l.ids), null);
    }
  }
});

test("explain.ts: the read status printed under an article is the one on file", () => {
  for (const id of EXPLAIN_IDS) explanationOf(id)!.sources.forEach((s, i) => {
    const abstractOnly = NUMBERED[id][i].length > 0 && NUMBERED[id][i].every((x) => source(x).read === "abstract");
    assert.equal(s.read.startsWith("只读了摘要"), abstractOnly, s.name);
  });
});

test("the rule fails on the old wording, and lets a harm through only as a question for a doctor or pharmacist", () => {
  const weak = ["cochrane-omega3-2020"];
  assert.ok(problem("大约 167 个人都多补上一到七年，才少一个人冠心病发作。", weak));
  assert.ok(problem("还有一份汇总没看到差别。", weak));
  assert.ok(problem("房颤略多一点。", weak));
  assert.ok(problem("房颤的事，有研究在看，我们还没读到全文，先不下结论。", weak), "a harm needs somebody to ask");
  assert.equal(problem("有资料提到房颤会多一些，我们还没读到全文。在意的话问医生或药师。", weak), null);
  assert.equal(problem("有研究在看这件事，我们还没读到全文，先不下结论。", weak), null);
  // The cramps finding stands on the full text; read as an abstract again, it would fall.
  const back = SOURCES.map((s) => (s.id === "cochrane-magnesium-cramps-2020" ? { ...s, read: "abstract" as const } : s));
  assert.ok(problem("五项试验合起来看，镁多半帮不上忙。", ["cochrane-magnesium-cramps-2020"], back));
});

/** Addresses in the app that differ from the one on file. */
const ALIAS: Record<string, string> = {
  "https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/vitamin-supplementation-to-prevent-cvd-and-cancer-preventive-medication": "uspstf-multivitamin-2022",
};
const onFile = (s: LiteracySource) => SOURCES.find((x) => x.id === ALIAS[s.url] || x.url === s.url);

test("literacy.ts and safety.ts: what counts as read was read, and the rest says that it was not", () => {
  const items = [
    ...LITERACY_IDS.flatMap((id) => [glanceFor(id)!, ...sheetFor(id)!.items, ...articleFor(id)!.sections.flatMap((s) => s.items)]),
    ...TIPS.map((t) => ({ text: t.answer, source: t.source, status: t.status })),
    ...SAFETY_IDS.flatMap((id) => safetyFor(id)!.answers),
  ];
  for (const { text, source: s, status } of items) {
    const known = onFile(s);
    if (status === "source-read") assert.ok(canCarry(known), `not on file as read: ${s.name}: ${text}`);
    else if (known && !canCarry(known)) assert.match(text, /先不下结论|不下结论|还?没有?读到|没能打开|不知道|不完整|还没有定论/, text);
  }
});

test("the softer reassurances are quotations that name who said it and what it covers", () => {
  const all = [...LITERACY_IDS.flatMap((id) => articleFor(id)!.sections.flatMap((s) => s.items)), ...SAFETY_IDS.flatMap((id) => safetyFor(id)!.answers)];
  const soft = all.filter((x) => /比较轻|并不常见|不太可能带来|没有被证明对人有不良影响|没有发现/.test(x.text));
  assert.equal(soft.length, 6);
  for (const x of soft) {
    assert.equal(x.status, "source-read");
    assert.match(x.text, /^(NCCIH|MedlinePlus|美国国家科学院的参考表)写的是|^(NCCIH|MedlinePlus) 写的是/);
    assert.match(x.text, /它没写是多大的量|这句话(只)?说/);
  }
});
