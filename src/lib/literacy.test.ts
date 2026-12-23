import assert from "node:assert/strict";
import test from "node:test";
import {
  GLANCE_MAX, LITERACY_IDS, TIPS, allLiteracyText, articleFor, glanceFor, sheetFor, tipsFor,
  type LiteracyItem, type LiteracyKind,
} from "./literacy.ts";
import { SUPPLEMENTS, byId } from "./supplements.ts";
import { ASSESSED_INTAKES, UPPER_LIMITS } from "./schedule.ts";

const KINDS: LiteracyKind[] = ["body", "evidence", "label", "schedule", "uncertain"];
const IDS = SUPPLEMENTS.map((s) => s.id);

function checkItem(item: LiteracyItem, where: string) {
  assert.ok(item.text.trim().length > 0, `${where}: empty text`);
  assert.ok(KINDS.includes(item.kind), `${where}: kind`);
  assert.ok(item.source.name.length > 0, `${where}: source name`);
  assert.match(item.source.url, /^(https:\/\/|docs\/)/, `${where}: source url`);
  assert.ok(item.status === "source-read" || item.status === "unverified", `${where}: status`);
  // A label photo, a store listing or a page that would not open can never count as read.
  if (item.source.url.startsWith("docs/") || item.source.name.includes("没能打开")) {
    assert.equal(item.status, "unverified", `${where}: must stay unverified`);
  }
  // The NIH ODS site refused automated reading, so nothing here may claim it as a source that was read.
  assert.ok(!item.source.url.includes("ods.od.nih.gov"), `${where}: ODS was not readable`);
}

test("every sample supplement has a glance, a sheet and an article", () => {
  assert.deepEqual([...LITERACY_IDS].sort(), [...IDS].sort());
  for (const id of IDS) {
    assert.ok(glanceFor(id), `${id}: glance`);
    assert.equal(sheetFor(id)!.items.length, 3, `${id}: sheet`);
    assert.deepEqual(articleFor(id)!.sections.map((s) => s.id), ["know", "expect", "how", "watch", "food"], `${id}: article`);
    assert.deepEqual(articleFor(id)!.sections.map((s) => s.title), ["认识它", "能期待什么", "怎么吃、为什么", "要留意的", "食物里也有"]);
  }
  assert.equal(glanceFor("not-a-supplement"), null);
  assert.equal(sheetFor("not-a-supplement"), null);
  assert.equal(articleFor("not-a-supplement"), null);
});

test("every item carries a kind, a source url and a status", () => {
  for (const id of IDS) {
    checkItem(glanceFor(id)!, `${id} glance`);
    for (const q of sheetFor(id)!.items) {
      assert.ok(q.question.endsWith("？"), `${id} ${q.id}: question`);
      checkItem(q, `${id} sheet ${q.id}`);
    }
    const article = articleFor(id)!;
    for (const s of article.sections) {
      assert.ok(s.items.length > 0, `${id} ${s.id}: empty section`);
      s.items.forEach((item, i) => checkItem(item, `${id} ${s.id} ${i}`));
    }
    // sources lists exactly the sources the items use, once each.
    const used = new Set(article.sections.flatMap((s) => s.items.map((i) => i.source.url + i.source.name)));
    assert.equal(article.sources.length, used.size, `${id}: sources`);
    assert.ok(article.sources.every((src) => used.has(src.url + src.name)));
  }
  TIPS.forEach((t) => checkItem({ text: t.answer, kind: t.kind, source: t.source, status: t.status }, `tip ${t.id}`));
});

test("a glance is one line of at most 22 characters", () => {
  assert.equal(GLANCE_MAX, 22);
  for (const id of IDS) {
    const text = glanceFor(id)!.text;
    assert.ok([...text].length <= GLANCE_MAX, `${id}: ${[...text].length} characters`);
    assert.ok(!text.includes("\n") && !text.includes("。"), `${id}: one line`);
  }
});

test("the sheet answers body, schedule and timing, and the schedule answer follows the item's food rule", () => {
  const word = { with: "随餐", empty: "空腹", any: "都可以" } as const;
  for (const id of IDS) {
    const sheet = sheetFor(id)!;
    assert.deepEqual(sheet.items.map((q) => q.id), ["why-body", "why-schedule", "timing-matters"]);
    const why = sheet.items[1];
    assert.equal(why.kind, "schedule");
    assert.ok(why.text.includes(word[byId(id).food]), `${id}: schedule answer must name the food rule`);
    // Directions in the sample data are unverified, so the explanation built on them is too.
    assert.equal(why.status, "unverified");
  }
});

test("能期待什么 keeps the four things apart and says whether a person would feel anything", () => {
  for (const id of IDS) {
    const expect = articleFor(id)!.sections.find((s) => s.id === "expect")!;
    assert.deepEqual(expect.items.map((i) => i.aspect), ["does", "if-enough", "supported", "uncertain", "feel"], id);
    assert.equal(expect.items[3].kind, "uncertain", id);
    for (const s of articleFor(id)!.sections) {
      if (s.id !== "expect") assert.ok(s.items.every((i) => i.aspect === undefined));
    }
  }
});

test("要留意的 points to the existing questions and overlaps instead of repeating them", () => {
  const limitKeys = new Set([...UPPER_LIMITS.map((l) => l.key), ...ASSESSED_INTAKES.flatMap((x) => x.keys)]);
  for (const s of SUPPLEMENTS) {
    const watch = articleFor(s.id)!.sections.find((x) => x.id === "watch")!;
    const referenced = watch.items.flatMap((i) => i.questionIds ?? []);
    // Every pharmacist question of the product is referenced, and nothing else.
    assert.deepEqual([...referenced].sort(), s.questions.map((q) => q.id).sort(), s.id);
    for (const q of s.questions) {
      assert.ok(watch.items.every((i) => !i.text.includes(q.text)), `${s.id}: warning text repeated`);
    }
    for (const key of watch.items.flatMap((i) => i.overlapKeys ?? [])) {
      assert.ok(limitKeys.has(key), `${s.id}: unknown overlap ${key}`);
      assert.ok(s.ingredients.some((ing) => ing.key === key), `${s.id}: ${key} is not one of its ingredients`);
    }
    // The question about continuing is always put to a doctor, never answered.
    assert.ok(watch.items.some((i) => i.text.includes("这里回答不了") && i.text.includes("问医生")), `${s.id}: ask-a-doctor item`);
  }
});

test("BioSil content is conditional on the product being confirmed, and its unread evidence stays unverified", () => {
  const article = articleFor("biosil")!;
  assert.ok(article.note && article.note.includes("确认"));
  assert.equal(glanceFor("biosil")!.status, "unverified");
  const expect = article.sections.find((s) => s.id === "expect")!;
  assert.equal(expect.items.find((i) => i.aspect === "supported")!.status, "unverified");
  for (const id of IDS.filter((x) => x !== "biosil")) assert.equal(articleFor(id)!.note, undefined);
});

test("there are 6 to 10 tips: a question, a two-sentence answer, a known supplement and a source", () => {
  assert.ok(TIPS.length >= 6 && TIPS.length <= 10);
  assert.equal(new Set(TIPS.map((t) => t.id)).size, TIPS.length);
  for (const t of TIPS) {
    assert.ok(IDS.includes(t.supplementId), t.id);
    assert.ok(t.question.endsWith("？"), t.id);
    assert.equal(t.answer.split("。").filter((x) => x.trim().length > 0).length, 2, `${t.id}: two sentences`);
    assert.ok(t.link === undefined || t.link === "article" || t.link === "overlap", t.id);
  }
  for (const id of IDS) assert.ok(TIPS.some((t) => t.supplementId === id), `${id}: no tip`);
});

test("tipsFor returns unseen tips for the supplements the person has, in a fixed order", () => {
  const all = tipsFor(IDS);
  assert.deepEqual(all.map((t) => t.id), TIPS.map((t) => t.id));
  const mine = tipsFor(["magnesium", "theanine"]);
  assert.ok(mine.length > 0 && mine.every((t) => t.supplementId === "magnesium" || t.supplementId === "theanine"));
  const seen = [mine[0].id];
  const next = tipsFor(["theanine", "magnesium"], seen);
  assert.deepEqual(next.map((t) => t.id), mine.slice(1).map((t) => t.id));
  assert.ok(!next.some((t) => t.id === seen[0]));
  assert.deepEqual(tipsFor(["magnesium"], TIPS.map((t) => t.id)), []);
  assert.deepEqual(tipsFor([]), []);
  assert.deepEqual(tipsFor(["not-a-supplement"]), []);
  // Same input, same output.
  assert.deepEqual(tipsFor(IDS, seen), tipsFor(IDS, seen));
});

test("no wording tells the person to continue, stop, make up a dose, or that anything is safe", () => {
  const forbidden = [
    "应该继续", "建议继续", "继续吃", "坚持吃", "建议停", "应该停", "停掉", "别吃了", "不要再吃",
    "可以放心", "放心吃", "安全地一起", "一起吃没问题", "一起吃是安全", "是安全的", "很安全",
    "必须吃", "一定要吃", "你需要", "你应该", "对你有好处", "对你有帮助", "你会", "补吃", "补服", "补上漏掉",
    "加量", "减量", "多吃一粒", "少吃一粒", "危险", "致命", "警告", "千万",
  ];
  const texts = allLiteracyText();
  assert.ok(texts.length > 150);
  for (const text of texts) {
    for (const phrase of forbidden) assert.ok(!text.includes(phrase), `"${phrase}" in: ${text}`);
  }
});

test("claims the audit found overstated carry their qualifier (docs/research/06, issue 6)", () => {
  const texts = allLiteracyText();
  const omega = [glanceFor("omega")!.text, ...sheetFor("omega")!.items.map((i) => i.text), ...articleFor("omega")!.sections.flatMap((s) => s.items.map((i) => i.text)), ...TIPS.filter((t) => t.supplementId === "omega").map((t) => t.answer)];
  // F9 / O6, O11: every triglyceride sentence says that this bottle's effect is unknown.
  for (const t of omega.filter((x) => x.includes("15%"))) assert.match(t, /这一瓶能降多少，?说不准/, t);
  // F1: no omega sentence calls a figure a limit; O2: "cannot make it" is qualified.
  for (const t of omega) {
    assert.ok(!t.includes("上限"), t);
    assert.ok(!t.includes("造不出来"), t);
  }
  assert.ok(omega.some((t) => t.includes("房颤")));
  // O3, G3, multivitamin sheet: no unsourced "it does not matter" about meals or time.
  for (const t of texts) assert.ok(!/跟哪一餐并不要紧|所以什么时候吃都行/.test(t), t);
  // M9, M14: the USPSTF statement names its population.
  for (const t of texts.filter((x) => x.includes("美国预防服务工作组") && x.includes("证据不足"))) assert.match(t, /没有怀孕、也没有查出缺乏的成年人/, t);
  // T7, T11: "no good evidence" for relaxation is not the whole picture.
  for (const t of texts.filter((x) => x.includes("没有好的科学证据"))) assert.match(t, /小型、短期的试验/, t);
  // F12 / B4, B5, B7: the two small trials are named for what they are.
  assert.ok(!texts.some((t) => t.includes("说不出它们的规模和质量")));
  assert.match(TIPS.find((t) => t.id === "biosil-evidence")!.answer, /两项小型试验.*只读到摘要.*先不下结论/);
  // An abstract may be stored, but its result is not told.
  assert.ok(!texts.some((t) => /皮肤和头发的一些指标/.test(t)));
  assert.equal(TIPS.find((t) => t.id === "biosil-evidence")!.status, "unverified");
  // G9: magnesium names both published values instead of "the adult limit".
  for (const t of texts.filter((x) => x.includes("镁") && x.includes("350 毫克"))) assert.match(t, /250 毫克/, t);
  assert.ok(!texts.some((t) => t.includes("公开的成人上限")));
});
