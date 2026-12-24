import assert from "node:assert/strict";
import test from "node:test";
import { careOf, marksOf } from "./marks.ts";
import { knowledgeOf } from "./reading.ts";
import type { Answers } from "./schedule.ts";
import { KINDS } from "./kinds.ts";
import { SUPPLEMENTS } from "./supplements.ts";

const NONE: Answers = { meds: null, thinner: null, bp: null, breakfast: "08:00", dinner: "18:30", skipsBreakfast: false };
const YES: Answers = { ...NONE, meds: "yes", thinner: "yes", bp: "yes" };
const typed = (name: string) => ({ name, custom: true });
const linesOf = (id: string, item: { name: string; custom?: boolean }, a: Answers) => {
  const c = careOf(id, item, knowledgeOf(id, item).readings, a);
  return { mine: [...c.mine.groups.flatMap((g) => g.care.map((x) => x.when + x.then)), ...c.mine.extra], others: [...c.others.groups.flatMap((g) => g.care.map((x) => x.when + x.then)), ...c.others.extra] };
};

test("the book stands only where there is something to read", () => {
  for (const s of SUPPLEMENTS) assert.equal(marksOf(s.id, { name: s.id }, NONE).learn, true, s.id);
  for (const name of ["茶氨酸", "Sunergetic L-Theanine", "维生素D3 + K2", "BioAstin 虾青素", "BioSil"]) assert.equal(marksOf("extra-1", typed(name), NONE).learn, true, name);
  for (const name of ["没认出的一瓶", "Omega-3", "护眼"]) assert.equal(marksOf("extra-1", typed(name), NONE).learn, false, name);
});

test("the amber i stands only for something to ask, never for 'not looked up'", () => {
  assert.equal(marksOf("extra-1", typed("没认出的一瓶"), NONE).questions, 0);
  assert.ok(marksOf("extra-1", typed("BioAstin 虾青素"), NONE).questions > 0);
  assert.ok(marksOf("extra-1", typed("维生素D3 + K2"), NONE).questions > 0);
  assert.equal(marksOf("extra-1", typed("虾青素"), YES).told, true);
});

test("no medicine warning stands on a page without its i in the lists", () => {
  for (const { name } of KINDS) {
    const item = typed(name), { readings } = knowledgeOf("extra-1", item);
    assert.equal(marksOf("extra-1", item, NONE).questions > 0, readings.some((r) => r.care.some((c) => c.ask)), name);
  }
  assert.ok(marksOf("extra-1", typed("锌"), NONE).questions > 0);
});

test("D3K2 as one word is both, and other words with these letters are not", () => {
  for (const name of ["维生素D3K2", "Vitamin D3K2"]) assert.deepEqual(knowledgeOf("extra-1", typed(name)).readings.map((r) => r.kind), ["维生素D", "维生素K"], name);
  assert.equal(knowledgeOf("extra-1", typed("DKNY")).readings.length, 0);
});

test("a mixture says what to watch for in each of its ingredients, under its name", () => {
  const item = typed("维生素D3 + K2");
  const c = careOf("extra-1", item, knowledgeOf("extra-1", item).readings, NONE);
  assert.deepEqual(c.others.groups.map((g) => g.kind), ["维生素D", "维生素K"]);
});

test("a line about a medicine the person takes moves up, and none is lost on the way", () => {
  for (const [id, item] of [...SUPPLEMENTS.map((s) => [s.id, { name: s.id }] as const), ...["维生素D3 + K2", "虾青素", "鱼油", "没认出的一瓶"].map((n) => ["extra-1", typed(n)] as const)]) {
    const before = linesOf(id, item, NONE), after = linesOf(id, item, YES);
    assert.equal(before.mine.length, 0);
    assert.deepEqual([...after.mine, ...after.others].sort(), [...before.others].sort(), item.name);
  }
  assert.ok(linesOf("extra-1", typed("虾青素"), YES).mine.some((x) => x.includes("华法林")));
});
