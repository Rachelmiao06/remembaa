"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { StatusMark, TextAction } from "@/components/ui";
import { ViewTitle } from "@/features/journal/parts";
import { PLAN_PROVENANCE_LABEL, type PlanProvenance } from "@/lib/plan";
import { BACK } from "./content";

/** A page opened from more than one place: its way back says only "back". Focus moves to the heading, as in the other sub-views. */
export function Page({ title, kicker, onBack, children }: { title: string; kicker: string; onBack: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true }); }, []);
  return (
    <div ref={ref} className="pb-10">
      <div className="flex min-h-(--tap) items-center px-5"><TextAction onPress={onBack} underline={false}>{BACK}</TextAction></div>
      <ViewTitle kicker={kicker}>{title}</ViewTitle>
      {children}
    </div>
  );
}

/** 你写的 or 示例, next to every field of a plan. */
export function From({ by }: { by: PlanProvenance | undefined }) {
  if (!by) return null;
  return by === "sample" ? <StatusMark status="sample">{PLAN_PROVENANCE_LABEL.sample}</StatusMark> : <span className="text-small text-ink-soft">{PLAN_PROVENANCE_LABEL[by]}</span>;
}

export const FOLD = "flex min-h-(--tap) cursor-pointer items-center justify-between gap-3 py-2";
