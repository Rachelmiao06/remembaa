// The colour of a time of day: butter before noon, pink in the afternoon, blue in the evening and at night, sage before bed.
import type { HighlightTone } from "@/components/ui";

const BY_MOMENT: Record<string, HighlightTone> = { morning: "butter", afternoon: "pink", evening: "blue", bedtime: "sage" };

export function toneOf(p: { id: string; time: string }): HighlightTone {
  const hour = Number(p.time.slice(0, 2));
  return BY_MOMENT[p.id] ?? (hour < 5 || hour >= 18 ? "blue" : hour < 12 ? "butter" : "pink");
}
