"use client";
import { StatusMark } from "@/components/ui";
import type { PlanProvenance } from "@/lib/plan";

/** 示例, next to a field of the demo plan. What the person wrote needs no mark. */
export function From({ by }: { by: PlanProvenance | undefined }) {
  return by === "sample" ? <StatusMark status="sample" /> : null;
}
