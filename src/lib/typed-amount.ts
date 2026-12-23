// The amount of a supplement the person added themselves, copied from their bottle. Pure.
// Stored as their words ("2 粒") in `amountText`; `verified` says that they compared it with the bottle. Never proposed by the app.
export const UNITS = ["粒", "片", "袋", "勺", "滴", "毫升"] as const;
export type Unit = (typeof UNITS)[number];

/** "2", "0.5" or "１/2" as typed → 2, 0.5. null: not an amount one can take at once. */
export function readCount(text: string): number | null {
  const t = text.normalize("NFKC").trim().replace(/[，,。]/g, ".");
  const n = t === "半" || t === "1/2" ? 0.5 : /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
  return n > 0 && n <= 100 ? n : null;
}

/** Back into the two fields, for a text this form wrote or one just as plain. Anything else stays the person's own words. */
export function splitAmount(text: string | undefined): { count: string; unit: Unit } | null {
  const m = /^(?:每次)?\s*(\d+(?:\.\d+)?|半)\s*(粒|片|袋|勺|滴|毫升)$/.exec((text ?? "").trim());
  return m ? { count: m[1] === "半" ? "0.5" : m[1], unit: m[2] as Unit } : null;
}

export const joinAmount = (count: number, unit: Unit): string => `${count} ${unit}`;
