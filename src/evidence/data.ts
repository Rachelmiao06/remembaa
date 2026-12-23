import sourcesJson from "../../data/evidence/sources.json" with { type: "json" };
import ingredientsJson from "../../data/evidence/ingredients.json" with { type: "json" };
import valuesJson from "../../data/evidence/reference-values.json" with { type: "json" };
import type { Ingredient, ReferenceValue, Source, SumGroup } from "./types.ts";

// JSON widens literal types, so the shape is asserted here and checked by validate.ts in the tests.
export const SOURCES = sourcesJson as unknown as Source[];
export const INGREDIENTS = ingredientsJson.ingredients as unknown as Ingredient[];
export const SUM_GROUPS = ingredientsJson.sumGroups as unknown as SumGroup[];
export const REFERENCE_VALUES = valuesJson.values as unknown as ReferenceValue[];
/** Numbers known to exist that are deliberately not entered, and why. */
export const NOT_ON_FILE = valuesJson.notOnFile;
