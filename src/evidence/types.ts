/**
 * The evidence layer: what a record is, and which kinds must never be mixed.
 * Passing tests prove traceability (every value names a source that exists). They do not prove
 * that the science is right. Only a qualified person's review can speak to that.
 * Reaches the screens through schedule.ts and combo.ts. How to use it: docs/EVIDENCE.md.
 */

export type ReadStatus = "full" | "part" | "abstract" | "search-only" | "inaccessible";
export type SourceKind =
  | "manufacturer-label" | "label-database" | "medicine-label" | "authority-reference" | "authority-opinion" | "regulation" | "guideline"
  | "systematic-review" | "trial" | "observational" | "narrative-review" | "consumer-health-page";

export interface Source {
  id: string;
  title: string;
  publisher: string;
  url: string;
  kind: SourceKind;
  published: string | null;
  read: ReadStatus;
  /** Which part, when read is "part". */
  readPart?: string;
  /** How the words were seen. A summarising fetch is weaker than the raw text. */
  readBy: "raw-text" | "summarising-fetch" | "not-recorded" | null;
  accessedOn: string;
  nextCheckOn: string;
  recordedIn: string[];
  /** null: nobody looked for corrections or retractions. That is not "none found". */
  integrity: { checkedOn: string; via: string[]; result: "none-found" | "corrected" | "concern" | "retracted" } | null;
  changes: { on: string; type: "update" | "correction" | "concern" | "retraction"; note: string }[];
  verifications: { on: string; by: string; what: "read" | "attempt" | "value-copied" | "integrity-check" | "professional-review"; note?: string }[];
  doi?: string;
  pmid?: string;
  /** The publisher calls its own document unfinished. */
  provisional?: boolean;
  note?: string;
}

export type Unit = "g" | "mg" | "mcg" | "IU" | "mcg DFE";

export interface Ingredient {
  id: string;
  nameZh: string;
  nameEn: string;
  unit: Unit;
  labelNames: string[];
  forms: { id: string; nameZh: string; labelNames: string[] }[];
  sumGroups: string[];
  conversions: { from: Unit; to: Unit; factor: number; sourceId: string }[];
  /** The label may print the salt's weight, so the basis has to be known. */
  elementalBasis?: boolean;
  /** The id the app uses today, when it differs. */
  appKey?: string;
}
export interface SumGroup { id: string; nameZh: string; unit: Unit; comparable: boolean; note?: string }

export type ProfessionalReview = { by: string; on: string } | null;
interface Reviewed { safetyCritical: boolean; professionalReview: ProfessionalReview }

export type ReferenceKind = "UL" | "safe-level" | "assessed-intake" | "no-UL";
export type Scope = "total" | "added-forms" | "supplements-and-medicines" | "supplements-and-added" | "supplements-only" | "not-applicable";
type Stated = "included" | "no-data" | "not-stated";

export interface ReferenceValue extends Reviewed {
  record: "reference-value";
  id: string;
  sumGroup: string;
  authority: string;
  setBy: string;
  year: number;
  kind: ReferenceKind;
  value: number | null;
  unit: Unit;
  scope: Scope;
  countsZh: string;
  notCountedZh: string;
  /** A form in neither list is not named by the authority: unclear, never assumed. */
  forms: { covered: "all" | string[]; excluded: string[] };
  population: { labelZh: string; ageMin: number; ageMax: number | null; pregnancy: Stated; lactation: Stated; notFor: string[] };
  appliesWhen?: { id: "epa-alone" | "dha-dominant"; zh: string };
  substanceZh?: string;
  cautionZh?: string;
  notAssessedZh?: string;
  sourceIds: string[];
  /** The source the number itself was copied from. */
  valueSourceId: string;
  userFacing: boolean;
  note?: string;
}

/** What a maker prints. It is an instruction, never evidence that something works. */
export interface ManufacturerInstruction extends Reviewed {
  record: "manufacturer-instruction";
  id: string;
  productId: string;
  textZh: string;
  sourceIds: string[];
  confirmedOnBottle: { by: string; on: string } | null;
}
/** What studies or authorities found. */
export interface EvidenceClaim extends Reviewed {
  record: "evidence";
  id: string;
  ingredientId: string;
  status: "draft" | "verified" | "withdrawn";
  direction: "benefit" | "no-effect" | "harm-signal" | "mixed";
  findingZh: string;
  population: string;
  formulation: string;
  dose: string;
  duration: string;
  outcome: string;
  limitations: string;
  sourceIds: string[];
  /** Stored, and checked against what the sources can carry. */
  supportsUserFacing: boolean;
  userFacing: boolean;
}
/** What she said about herself. Stays on the device; has no source ids. */
export interface PersonalContext { record: "personal-context"; id: string; question: string; answer: "yes" | "no" | "unsure" }
/** What she chose to do. It is a record of a choice, not advice. */
export interface PlanRecord { record: "plan"; id: string; productId: string; chosenZh: string; chosenBy: "user" }

/** "none-found" says where somebody looked. Without that it is "not-checked". */
export interface Interaction extends Reviewed {
  record: "interaction";
  id: string;
  subject: string;
  with: string;
  evidence: "documented" | "theoretical" | "conflicting" | "none-found" | "not-checked";
  searched?: { on: string; where: string[] };
  sourceIds: string[];
  userFacing: boolean;
}

export type EvidenceRecord = ReferenceValue | ManufacturerInstruction | EvidenceClaim | PersonalContext | PlanRecord | Interaction;
