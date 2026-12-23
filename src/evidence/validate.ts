/**
 * Traceability checks. They prove that a record names real sources and keeps to the rules in
 * docs/EVIDENCE.md. They do not prove that a value or a finding is scientifically correct.
 */
import type { EvidenceClaim, EvidenceRecord, Ingredient, Source, SumGroup } from "./types.ts";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const blank = (v: unknown) => typeof v !== "string" || v.trim() === "";

/** Read at least in part, and not retracted. An abstract, a search result or a page nobody opened cannot carry a conclusion. */
export const canCarry = (s: Source | undefined): boolean => !!s && (s.read === "full" || s.read === "part") && !isRetracted(s);
export const isRetracted = (s: Source): boolean => s.integrity?.result === "retracted" || s.changes.some((c) => c.type === "retraction");

export function supportsUserFacing(record: { sourceIds: string[] }, sources: Source[]): boolean {
  return record.sourceIds.some((id) => canCarry(sources.find((s) => s.id === id)));
}

/**
 * A claim that cannot be shown may still be a warning. A possible harm then turns into a question
 * for the pharmacist, without the finding; a possible benefit is simply not shown.
 */
export function displayOf(claim: EvidenceClaim, sources: Source[]): "show" | "ask-pharmacist" | "do-not-show" {
  if (claim.status === "verified" && supportsUserFacing(claim, sources) && !claim.sourceIds.some((id) => sources.some((s) => s.id === id && isRetracted(s)))) return "show";
  return claim.direction === "harm-signal" || claim.direction === "mixed" ? "ask-pharmacist" : "do-not-show";
}

export function validateSources(sources: Source[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const s of sources) {
    const bad = (why: string) => out.push(`source ${s.id}: ${why}`);
    if (seen.has(s.id)) bad("id used twice");
    seen.add(s.id);
    if ([s.id, s.title, s.publisher, s.url, s.kind].some(blank)) bad("id, title, publisher, url or kind is empty");
    if (!DATE.test(s.accessedOn) || !DATE.test(s.nextCheckOn) || s.nextCheckOn <= s.accessedOn) bad("accessedOn or nextCheckOn is not usable");
    if (s.recordedIn.length === 0) bad("nothing says where the read status was recorded");
    if (s.read === "part" && blank(s.readPart)) bad("read in part, but which part is not said");
    const opened = s.read === "full" || s.read === "part" || s.read === "abstract";
    if (opened !== (s.readBy !== null)) bad("readBy does not fit the read status");
    if (opened !== s.verifications.some((v) => v.what === "read")) bad("the read status has no matching entry in verifications");
    if (s.changes.some((c) => c.type === "correction") && s.integrity?.result === "none-found") bad("a correction is listed, but integrity says none found");
    if (s.changes.some((c) => c.type === "retraction") && s.integrity?.result !== "retracted") bad("a retraction is listed, but integrity does not say so");
  }
  return out;
}

/** Sources whose next check has passed. A reminder to look, not a failure. */
export const dueForCheck = (sources: Source[], today: string): string[] => sources.filter((s) => s.nextCheckOn <= today).map((s) => s.id);

export function validateIngredients(ingredients: Ingredient[], groups: SumGroup[], sources: Source[]): string[] {
  const out: string[] = [];
  const ids = [...ingredients.map((i) => i.id)];
  if (new Set(ids).size !== ids.length) out.push("ingredient id used twice");
  for (const i of ingredients) {
    for (const g of i.sumGroups) if (!groups.some((x) => x.id === g)) out.push(`ingredient ${i.id}: sum group ${g} does not exist`);
    for (const c of i.conversions) {
      if (!sources.some((s) => s.id === c.sourceId)) out.push(`ingredient ${i.id}: conversion ${c.from} to ${c.to} has no source`);
      if (!(c.factor > 0)) out.push(`ingredient ${i.id}: conversion factor is not a positive number`);
    }
  }
  return out;
}

const FIELDS: Record<EvidenceRecord["record"], string[]> = {
  "reference-value": ["record", "id", "sumGroup", "authority", "setBy", "year", "kind", "value", "unit", "scope", "countsZh", "notCountedZh", "forms", "population", "appliesWhen", "substanceZh", "cautionZh", "notAssessedZh", "sourceIds", "valueSourceId", "userFacing", "note", "safetyCritical", "professionalReview"],
  "manufacturer-instruction": ["record", "id", "productId", "textZh", "sourceIds", "confirmedOnBottle", "safetyCritical", "professionalReview"],
  evidence: ["record", "id", "ingredientId", "status", "direction", "findingZh", "population", "formulation", "dose", "duration", "outcome", "limitations", "sourceIds", "supportsUserFacing", "userFacing", "safetyCritical", "professionalReview"],
  "personal-context": ["record", "id", "question", "answer"],
  plan: ["record", "id", "productId", "chosenZh", "chosenBy"],
  interaction: ["record", "id", "subject", "with", "evidence", "searched", "sourceIds", "userFacing", "safetyCritical", "professionalReview"],
};
const LABEL_KINDS = ["manufacturer-label", "label-database"];

export function validateRecords(records: EvidenceRecord[], sources: Source[], groups: SumGroup[] = []): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const r of records) {
    const bad = (why: string) => out.push(`${r.record} ${r.id}: ${why}`);
    if (seen.has(r.id)) bad("id used twice");
    seen.add(r.id);
    const allowed = FIELDS[r.record];
    if (!allowed) { bad("unknown kind of record"); continue; }
    const extra = Object.keys(r).filter((k) => !allowed.includes(k));
    if (extra.length > 0) bad(`carries fields of another kind of record: ${extra.join(", ")}`);
    if (r.record === "personal-context" || r.record === "plan") continue;

    const cited = r.sourceIds.map((id) => sources.find((s) => s.id === id));
    r.sourceIds.forEach((id, i) => { if (!cited[i]) bad(`source ${id} does not exist`); });
    if (r.sourceIds.length === 0 && !(r.record === "interaction" && r.evidence === "not-checked")) bad("names no source");
    if (typeof r.safetyCritical !== "boolean" || r.professionalReview === undefined) bad("safetyCritical and professionalReview must be written down");
    if (r.professionalReview && (blank(r.professionalReview.by) || !DATE.test(r.professionalReview.on))) bad("the professional review names no person or date");
    const isLabel = (s: Source | undefined) => !!s && LABEL_KINDS.includes(s.kind);

    if (r.record === "manufacturer-instruction") {
      if (cited.some((s) => s && !isLabel(s))) bad("a maker's instruction can only cite a label");
      continue;
    }
    if (cited.some(isLabel)) bad("a label is not evidence");
    const carried = supportsUserFacing(r, sources);
    if (r.userFacing && !carried && !(r.record === "interaction" && r.evidence === "not-checked")) bad("is shown to people, but no source was read beyond its abstract");
    if (r.userFacing && cited.some((s) => s && isRetracted(s))) bad("is shown to people, but cites a retracted source");

    if (r.record === "reference-value") {
      if (blank(r.authority) || blank(r.setBy) || !Number.isInteger(r.year) || blank(r.scope)) bad("authority, year or scope is missing");
      if (!r.population || blank(r.population.labelZh) || typeof r.population.ageMin !== "number") bad("population is missing");
      if (groups.length > 0 && !groups.some((g) => g.id === r.sumGroup)) bad(`sum group ${r.sumGroup} does not exist`);
      if (r.kind === "no-UL" ? r.value !== null || r.scope !== "not-applicable" : !(typeof r.value === "number" && r.value > 0) || r.scope === "not-applicable") bad("the value does not fit the kind");
      if (r.kind !== "no-UL" && blank(r.countsZh)) bad("does not say what the number counts");
      if (!r.sourceIds.includes(r.valueSourceId) || !canCarry(sources.find((s) => s.id === r.valueSourceId))) bad("the number was not copied from a source that was read");
    }
    if (r.record === "evidence") {
      if (r.supportsUserFacing !== carried) bad(`supportsUserFacing should be ${carried}`);
      if (r.userFacing && r.status !== "verified") bad("is shown to people, but is not verified");
      if (r.status === "verified") {
        if (!carried) bad("verified, but no source was read beyond its abstract");
        if (cited.some((s) => s && isRetracted(s))) bad("verified, but cites a retracted source");
        if ([r.population, r.formulation, r.dose, r.duration, r.outcome].some(blank)) bad("verified, but population, formulation, dose, duration or outcome is empty");
      }
    }
    if (r.record === "interaction") {
      if (r.evidence === "none-found" && !(r.searched && DATE.test(r.searched.on) && r.searched.where.length > 0)) bad("none found, but nothing says where and when somebody looked");
      if (r.evidence === "documented" && !carried) bad("documented, but no source was read beyond its abstract");
    }
  }
  return out;
}

type Reviewable = { id: string; safetyCritical: boolean; professionalReview: { by: string; on: string } | null };
/** Safety-critical records no qualified person has reviewed. */
export const awaitingReview = (records: Reviewable[]): string[] =>
  records.filter((r) => r.safetyCritical && !(r.professionalReview && !blank(r.professionalReview.by) && DATE.test(r.professionalReview.on))).map((r) => r.id);
/** A gate for a public release. It does not stop the local prototype. Nothing on file is not ready either. */
export const releaseReady = (records: Reviewable[]): boolean => records.length > 0 && awaitingReview(records).length === 0;
