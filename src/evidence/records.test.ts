// Traceability only: green means the records point at real sources, not that the science is right.
import assert from "node:assert/strict";
import { test } from "node:test";
import { INGREDIENTS, NOT_ON_FILE, REFERENCE_VALUES, SOURCES, SUM_GROUPS } from "./data.ts";
import type { EvidenceClaim, Interaction, ManufacturerInstruction, PersonalContext, PlanRecord, Source } from "./types.ts";
import { awaitingReview, displayOf, dueForCheck, releaseReady, supportsUserFacing, validateIngredients, validateRecords, validateSources } from "./validate.ts";

const claim: EvidenceClaim = {
  record: "evidence", id: "c1", ingredientId: "magnesium", status: "verified", direction: "benefit", findingZh: "示例", population: "成年人", formulation: "甘氨酸镁",
  dose: "250 mg", duration: "4 周", outcome: "入睡时间", limitations: "", sourceIds: ["schuster-2025"], supportsUserFacing: true, userFacing: true, safetyCritical: false, professionalReview: null,
};
const source = (id: string) => SOURCES.find((s) => s.id === id)!;
const fails = (records: Parameters<typeof validateRecords>[0], why: RegExp, sources = SOURCES) => assert.match(validateRecords(records, sources).join("\n"), why);

test("the data on file passes every traceability check", () => {
  assert.deepEqual(validateSources(SOURCES), []);
  assert.deepEqual(validateIngredients(INGREDIENTS, SUM_GROUPS, SOURCES), []);
  assert.deepEqual(validateRecords(REFERENCE_VALUES, SOURCES, SUM_GROUPS), []);
  for (const n of NOT_ON_FILE) for (const id of n.sourceIds) assert.ok(source(id), id);
});

test("a verified claim needs a source read beyond its abstract, and all five descriptions", () => {
  assert.deepEqual(validateRecords([claim], SOURCES), []);
  fails([{ ...claim, sourceIds: ["cochrane-magnesium-cramps-2020"], supportsUserFacing: false, userFacing: false }], /verified, but no source was read/);
  for (const field of ["population", "formulation", "dose", "duration", "outcome"] as const) fails([{ ...claim, [field]: "" }], /is empty/);
  fails([{ ...claim, sourceIds: ["nobody-wrote-this"] }], /does not exist/);
});

test("abstract-only support is flagged and can never be shown", () => {
  const weak: EvidenceClaim = { ...claim, status: "draft", sourceIds: ["barel-2005", "wickett-2007"], supportsUserFacing: false, userFacing: false };
  assert.equal(supportsUserFacing(weak, SOURCES), false);
  assert.deepEqual(validateRecords([weak], SOURCES), [], "it may be stored");
  fails([{ ...weak, userFacing: true }], /shown to people, but no source/);
  fails([{ ...weak, supportsUserFacing: true }], /supportsUserFacing should be false/);
  for (const s of SOURCES) assert.equal(supportsUserFacing({ sourceIds: [s.id] }, SOURCES), s.read === "full" || s.read === "part", s.id);
});

test("a possible harm with weak support becomes a question; a possible benefit is not shown", () => {
  const weak = { ...claim, status: "draft" as const, sourceIds: ["vital-rhythm-2021"] };
  assert.equal(displayOf({ ...weak, direction: "harm-signal" }, SOURCES), "ask-pharmacist");
  assert.equal(displayOf({ ...weak, direction: "benefit" }, SOURCES), "do-not-show");
  assert.equal(displayOf(claim, SOURCES), "show");
});

test("a retraction takes the support away", () => {
  const s = source("schuster-2025");
  const retracted: Source = { ...s, integrity: { checkedOn: "2027-01-01", via: ["Crossref"], result: "retracted" }, changes: [{ on: "2027-01-01", type: "retraction", note: "" }] };
  const all = SOURCES.map((x) => (x === s ? retracted : x));
  assert.deepEqual(validateSources(all), []);
  fails([claim], /cites a retracted source/, all);
  assert.equal(displayOf(claim, all), "do-not-show");
  assert.match(validateSources([{ ...s, changes: retracted.changes }]).join(), /integrity does not say so/);
  assert.match(validateSources([{ ...s, changes: [{ on: "2027-01-01", type: "correction", note: "" }] }]).join(), /says none found/);
});

test("a reference value needs authority, year, scope, population, and a number that fits its kind", () => {
  const row = REFERENCE_VALUES.find((v) => v.id === "efsa-zinc")!;
  for (const broken of [{ authority: "" }, { year: NaN }, { scope: "" }, { population: undefined }, { value: null }, { sourceIds: [] }, { valueSourceId: "ods-zinc" }]) {
    assert.notDeepEqual(validateRecords([{ ...row, ...broken } as typeof row], SOURCES), [], JSON.stringify(broken));
  }
  fails([{ ...row, kind: "no-UL" }], /does not fit the kind/);
});

test("a conversion needs a source", () => {
  const d = INGREDIENTS.find((i) => i.id === "vitamin-d")!;
  assert.match(validateIngredients([{ ...d, conversions: [{ ...d.conversions[0], sourceId: "" }] }], SUM_GROUPS, SOURCES).join(), /has no source/);
});

test("none found has to say where somebody looked; documented needs a source that was read", () => {
  const i: Interaction = { record: "interaction", id: "i1", subject: "a", with: "b", evidence: "none-found", sourceIds: ["medlineplus-warfarin"], userFacing: true, safetyCritical: true, professionalReview: null };
  fails([i], /nothing says where/);
  assert.deepEqual(validateRecords([{ ...i, searched: { on: "2026-12-23", where: ["MedlinePlus"] } }], SOURCES), []);
  fails([{ ...i, evidence: "documented", sourceIds: ["ods-vitamin-k"], userFacing: false }], /documented, but/);
  assert.deepEqual(validateRecords([{ ...i, evidence: "not-checked", sourceIds: [] }], SOURCES), []);
});

test("maker's instructions, evidence, personal context and plans cannot be mixed", () => {
  const maker: ManufacturerInstruction = { record: "manufacturer-instruction", id: "m1", productId: "magnesium", textZh: "每天 3 粒", sourceIds: ["bottle-front-photo"], confirmedOnBottle: null, safetyCritical: true, professionalReview: null };
  const person: PersonalContext = { record: "personal-context", id: "p1", question: "blood thinner", answer: "unsure" };
  const plan: PlanRecord = { record: "plan", id: "q1", productId: "magnesium", chosenZh: "晚上吃", chosenBy: "user" };
  assert.deepEqual(validateRecords([maker, person, plan], SOURCES), []);
  fails([{ ...claim, sourceIds: ["schuster-2025", "bottle-front-photo"] }], /a label is not evidence/);
  fails([{ ...maker, sourceIds: ["schuster-2025"] }], /can only cite a label/);
  fails([{ ...plan, ...{ sourceIds: ["schuster-2025"] } }], /fields of another kind/);
  fails([{ ...person, ...{ findingZh: "x" } }], /fields of another kind/);
  // @ts-expect-error a maker's instruction is not evidence
  const a: EvidenceClaim = maker;
  // @ts-expect-error a plan is not a maker's instruction
  const b: ManufacturerInstruction = plan;
  // @ts-expect-error what she said about herself is not a plan
  const c: PlanRecord = person;
  assert.ok(a && b && c);
});

test("release waits for a named professional on every safety-critical record", () => {
  assert.equal(releaseReady(REFERENCE_VALUES), false);
  assert.equal(awaitingReview(REFERENCE_VALUES).length, REFERENCE_VALUES.length);
  const reviewed = REFERENCE_VALUES.map((v) => ({ ...v, professionalReview: { by: "Test Pharmacist", on: "2027-01-01" } }));
  assert.equal(releaseReady(reviewed), true);
  assert.equal(releaseReady([...reviewed.slice(1), { ...reviewed[0], professionalReview: null }]), false);
  assert.equal(releaseReady([...reviewed.slice(1), { ...reviewed[0], professionalReview: { by: " ", on: "2027-01-01" } }]), false);
  assert.equal(releaseReady([]), false);
});

test("the next check of a source comes due", () => {
  assert.deepEqual(dueForCheck(SOURCES, "2026-12-23"), []);
  assert.equal(dueForCheck(SOURCES, "2030-01-01").length, SOURCES.length);
});
