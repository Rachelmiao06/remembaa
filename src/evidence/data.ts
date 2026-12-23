import sourcesJson from "../../data/evidence/sources.json" with { type: "json" };
import type { Source } from "./types.ts";

export * from "./values.ts";
export const SOURCES = sourcesJson as unknown as Source[];
