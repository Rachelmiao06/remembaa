import assert from "node:assert/strict";
import test from "node:test";
import {
  SAFETY_CHECKED_ON, SAFETY_IDS, SAFETY_NOT_WRITTEN, SAFETY_QUESTION, SAFETY_QUESTION_IDS, allSafetyText,
  immediatePrecautions, safetyFor, type MedicineAnswers,
} from "./safety.ts";
import { contextEntry, type PersonalContext } from "./plan.ts";
import { SUPPLEMENTS } from "./supplements.ts";
import { ASSESSED_INTAKES, UPPER_LIMITS } from "./schedule.ts";
import { allLiteracyText } from "./literacy.ts";

const TODAY = "2026-12-22";
const IDS = SUPPLEMENTS.map((s) => s.id);
const NO_MEDS: MedicineAnswers = { meds: "no", thinner: null, bp: null };

const FORBIDDEN = [
  "建议停", "应该停", "该停了", "可以放心", "是安全的", "安全评分", "继续吃没问题", "补吃", "减量", "加量", "停用",
  "停掉", "别吃了", "不要再吃", "应该继续", "建议继续", "一起吃没问题", "很安全", "危险", "致命", "千万", "你应该", "必须",
];

test("every sample supplement answers the eight questions, in order", () => {
  assert.deepEqual([...SAFETY_IDS].sort(), [...IDS].sort());
  assert.deepEqual(SAFETY_QUESTION_IDS.map((q) => SAFETY_QUESTION[q]), [
    "会不会有害", "吃多了会怎样", "可能的副作用", "长期吃，现在知道些什么", "谁要特别留意",
    "和别的补剂或药会不会互相影响", "和月经、备孕、怀孕、哺乳有没有关系", "什么时候该问医生或药师",
  ]);
  for (const id of IDS) {
    const sheet = safetyFor(id);
    assert.ok(sheet);
    assert.deepEqual(sheet.answers.map((a) => a.id), SAFETY_QUESTION_IDS);
    assert.ok(sheet.sources.length > 0);
  }
  assert.equal(safetyFor("not-a-supplement"), null);
  assert.match(SAFETY_NOT_WRITTEN, /不是没有/);
});

test("every answer has a kind, a real source, a status, the check date, and one to three sentences", () => {
  for (const id of IDS) {
    for (const a of safetyFor(id)!.answers) {
      const where = `${id}/${a.id}`;
      assert.ok(["evidence", "label", "uncertain"].includes(a.kind), where);
      assert.match(a.source.url, /^(https:\/\/|docs\/)/, where);
      assert.equal(a.checkedOn, SAFETY_CHECKED_ON, where);
      assert.equal(a.checkedOn, "2026-12-22");
      const sentences = a.text.split("。").filter((s) => s.trim().length > 0).length;
      assert.ok(sentences >= 1 && sentences <= 3, `${where}: ${sentences} sentences`);
      // A page that would not open, or a label nobody read, can never count as read.
      const notRead = a.source.url.startsWith("docs/") || a.source.name.includes("没能打开") || a.source.name.includes("还没读") || a.source.name.includes("只读了摘要") || a.source.url.includes("ods.od.nih.gov");
      if (notRead) {
        assert.equal(a.status, "unverified", where);
        assert.equal(a.kind, "uncertain", where);
        assert.match(a.text, /不知道|没有读到|没能打开|没读|没有人查过|不完整|没有具体|没有专门|只读了摘要/, `${where}: must say what is not known`);
      } else {
        assert.equal(a.status, "source-read", where);
      }
    }
  }
});

test("interactions point to pharmacist questions and totals by id, and do not restate them", () => {
  const literacy = new Set(allLiteracyText());
  for (const s of SUPPLEMENTS) {
    const sheet = safetyFor(s.id)!;
    const ids = s.questions.map((q) => q.id);
    const interactions = sheet.answers.find((a) => a.id === "interactions")!;
    assert.deepEqual([...(interactions.questionIds ?? [])].sort(), [...ids].sort(), s.id);
    for (const a of sheet.answers) {
      for (const qid of a.questionIds ?? []) assert.ok(ids.includes(qid), `${s.id}: ${qid}`);
      for (const key of a.overlapKeys ?? []) {
        assert.ok(s.ingredients.some((i) => i.key === key), `${s.id}: ${key}`);
        assert.ok(UPPER_LIMITS.some((l) => l.key === key) || ASSESSED_INTAKES.some((x) => x.keys.includes(key)), `${s.id}: ${key} has an entry`);
      }
      for (const q of s.questions) assert.ok(!a.text.includes(q.text), `${s.id}/${a.id} restates ${q.id}`);
      assert.ok(!literacy.has(a.text), `${s.id}/${a.id} copies literacy.ts`);
    }
  }
});

test("multivitamin: iron, vitamin A, vitamin K and folate are never stated as contents, because the back label is unread", () => {
  assert.equal(SUPPLEMENTS.find((s) => s.id === "multivitamin")!.backLabelRead, false);
  const answers = safetyFor("multivitamin")!.answers;
  for (const a of answers) {
    if (/铁|维生素 A/.test(a.text)) assert.match(a.text, /背面标签|读了|才能确认/, `${a.id} must say the label is unread`);
    assert.ok(!/这一瓶(含|里有)(铁|维生素 A|叶酸)/.test(a.text), a.id);
  }
});

test("reproductive answers always send pregnancy and breastfeeding to a clinician", () => {
  for (const id of IDS) {
    const a = safetyFor(id)!.answers.find((x) => x.id === "reproductive")!;
    assert.match(a.text, /怀孕/, id);
    assert.match(a.text, /哺乳/, id);
    assert.match(a.text, /问医生/, id);
  }
});

test("immediate precautions: none without a reason, never truncated, each with a source", () => {
  // "No prescription medicines" leaves only the questions that can concern self-bought medicines.
  for (const id of IDS) {
    const otc = SUPPLEMENTS.find((s) => s.id === id)!.questions.filter((q) => q.otc).map((q) => q.id);
    assert.deepEqual(immediatePrecautions(id, {}, NO_MEDS, TODAY).map((p) => p.questionId), otc, id);
  }
  assert.deepEqual(immediatePrecautions("omega", {}, NO_MEDS, TODAY), []);
  assert.deepEqual(immediatePrecautions("not-a-supplement", { pregnancy: contextEntry({}, TODAY) }, NO_MEDS, TODAY), []);

  const surgery: PersonalContext = { upcomingSurgery: contextEntry({ date: "2027-01-15" }, TODAY) };
  const fish = immediatePrecautions("omega", surgery, NO_MEDS, TODAY);
  assert.deepEqual(fish.map((p) => p.text), ["有手术安排的话，记得告诉医生你在吃鱼油。"]);
  assert.match(fish[0].source.url, /nccih\.nih\.gov/);
  // A surgery date that has gone by drops out; one without a date stays.
  assert.deepEqual(immediatePrecautions("omega", surgery, NO_MEDS, "2027-02-01"), []);
  assert.equal(immediatePrecautions("omega", { upcomingSurgery: contextEntry({}, TODAY) }, NO_MEDS, "2027-02-01").length, 1);

  const everything: PersonalContext = {
    upcomingSurgery: contextEntry({}, TODAY), pregnancy: contextEntry({}, TODAY), breastfeeding: contextEntry({}, TODAY),
    newMedication: contextEntry({ text: "某种药" }, TODAY), newConcern: contextEntry({ text: "头晕" }, TODAY),
    menstruation: contextEntry({ significantChange: true }, TODAY),
  };
  const yes: MedicineAnswers = { meds: "yes", thinner: "yes", bp: "yes" };
  for (const id of IDS) {
    const lines = immediatePrecautions(id, everything, yes, TODAY);
    // surgery + pregnancy + new medication + every pharmacist question of the product: nothing is cut.
    assert.equal(lines.length, 3 + SUPPLEMENTS.find((s) => s.id === id)!.questions.length, id);
    for (const p of lines) {
      assert.equal(p.supplementId, id);
      assert.ok(p.source.name.length > 0 && p.source.url.length > 0);
      assert.match(p.text, /医生|药师/);
      assert.ok(!p.text.includes("某种药") && !p.text.includes("头晕"), "free text is never echoed");
    }
  }
  // A "yes" to blood thinners reuses the existing question as it is.
  const thinner = immediatePrecautions("omega", {}, { meds: "yes", thinner: "yes", bp: "no" }, TODAY);
  assert.equal(thinner[0].questionId, "omega-thinner");
  assert.equal(thinner[0].status, "unverified");
  // F7: "unsure" and a blank follow-up are shown too; a clear "no" is not.
  assert.deepEqual(immediatePrecautions("omega", {}, { meds: "yes", thinner: "unsure", bp: "no" }, TODAY).map((p) => p.questionId), ["omega-thinner"]);
  assert.deepEqual(immediatePrecautions("omega", {}, { meds: "yes", thinner: null, bp: "no" }, TODAY).map((p) => p.questionId), ["omega-thinner"]);
  assert.deepEqual(immediatePrecautions("omega", {}, { meds: null, thinner: null, bp: null }, TODAY).map((p) => p.questionId), ["omega-thinner"]);
  assert.deepEqual(immediatePrecautions("omega", {}, { meds: "yes", thinner: "no", bp: "no" }, TODAY), []);
  // F7: surgery and pregnancy together no longer hide a "yes" on anticoagulants.
  const three = immediatePrecautions("omega", { upcomingSurgery: contextEntry({}, TODAY), pregnancy: contextEntry({}, TODAY) }, yes, TODAY);
  assert.deepEqual(three.map((p) => p.because), ["surgery", "pregnancy", "medicine-answer"]);
  assert.equal(three[2].questionId, "omega-thinner");
});

test("F11: theanine in pregnancy and breastfeeding reports what MedlinePlus says, and sends the decision to a doctor", () => {
  const sheet = safetyFor("theanine")!;
  assert.match(sheet.answers.find((a) => a.id === "reproductive")!.text, /稳妥起见先不用/);
  for (const ctx of [{ pregnancy: contextEntry({}, TODAY) }, { planningPregnancy: contextEntry({}, TODAY) }, { breastfeeding: contextEntry({}, TODAY) }] as PersonalContext[]) {
    const line = immediatePrecautions("theanine", ctx, { meds: "yes", thinner: "no", bp: "no" }, TODAY)[0];
    assert.match(line.text, /^MedlinePlus 写的是/);
    assert.match(line.text, /先不用/);
    assert.match(line.text, /请先问医生/);
  }
});

test("F9: the fish-oil sheet and article carry the atrial-fibrillation note with its dose and population, as a question for a doctor", () => {
  const af = safetyFor("omega")!.answers.find((a) => a.text.includes("房颤"))!;
  assert.equal(af.status, "unverified", "only abstracts were read");
  for (const text of [af.text, allLiteracyText().find((t) => t.includes("房颤"))!]) {
    assert.match(text, /每天 2 到 4 克/);
    assert.match(text, /本来就有心脏病或风险高/);
    assert.match(text, /每天 1 克左右、没有心脏病的人里，一项大型试验没有看到明显差别/);
    assert.match(text, /只读了摘要/);
    assert.match(text, /问医生。$/);
  }
  // No omega sentence calls anything a limit.
  for (const a of safetyFor("omega")!.answers) assert.ok(!a.text.includes("上限"), a.text);
});

test("menstrual status alone never produces a precaution", () => {
  const ctx: PersonalContext = { menstruation: contextEntry({ note: "来了", significantChange: true }, TODAY) };
  for (const id of IDS) assert.deepEqual(immediatePrecautions(id, ctx, NO_MEDS, TODAY).filter((p) => p.because !== "medicine-answer"), []);
});

test("safety wording: no forbidden phrase, and nothing reads as safe", () => {
  const texts = allSafetyText();
  const contexts: PersonalContext[] = [
    { upcomingSurgery: contextEntry({}, TODAY) }, { pregnancy: contextEntry({}, TODAY) }, { planningPregnancy: contextEntry({}, TODAY) },
    { breastfeeding: contextEntry({}, TODAY) }, { newMedication: contextEntry({ text: "x" }, TODAY) },
  ];
  for (const id of IDS) for (const c of contexts) for (const a of [NO_MEDS, { meds: "yes", thinner: "yes", bp: "yes" } as MedicineAnswers]) {
    texts.push(...immediatePrecautions(id, c, a, TODAY).map((p) => p.text));
  }
  assert.ok(texts.length > 100);
  for (const text of texts) {
    for (const phrase of FORBIDDEN) assert.ok(!text.includes(phrase), `"${phrase}" in: ${text}`);
    assert.ok(!text.replaceAll("安全须知", "").includes("安全"), `"安全" used as a claim in: ${text}`);
    assert.ok(!text.includes("咩"), text);
  }
});
