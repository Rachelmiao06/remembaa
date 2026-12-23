// What the sheet of one row offers for that occurrence. The same rule for a sample and a typed supplement: it never looks at which.
import type { RowVM } from "@/features/today/model";

export type SheetOption = "skip" | "unsure" | "later" | "undo" | "taken";

export function sheetOptions(r: Pick<RowVM, "record" | "status" | "snoozedUntil" | "silentTonight">, mode: "today" | "past" | "future"): SheetOption[] {
  if (mode === "future") return [];
  if (r.record) return r.record.mark === "taken" ? ["undo"] : ["undo", "taken"];
  const out: SheetOption[] = ["skip"];
  /* Before its time there is nothing to be unsure about yet. */
  if (r.status !== "upcoming") out.push("unsure");
  /* Also with reminders off: the sheet then says so and offers to turn them on. */
  if (mode === "today" && !r.snoozedUntil && !r.silentTonight && (r.status === "due" || r.status === "overdue")) out.push("later");
  return out;
}
