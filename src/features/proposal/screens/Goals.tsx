"use client";
import { useState } from "react";
import type { State } from "@/lib/store";
import { goalName } from "../copy";
import { css, Picks, Sheet, TYPE } from "../kit";

/** One question, so a sheet over the overview and not a page of its own. */
const GOALS = ["睡得好一点", "骨头和关节", "精神好一点", "心血管", "皮肤和头发", "日常保养"];

export function Goals({ s, set, open, onClose }: { s: State; set: (p: Partial<State>) => void; open: boolean; onClose: () => void }) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const goals = s.profile.goals;
  const save = (next: string[]) => set({ profile: { ...s.profile, goals: next } });
  const add = () => { const g = draft.trim(); if (g && !goals.includes(g)) save([...goals, g]); setDraft(""); setAdding(false); };
  return (
    <Sheet open={open} onClose={() => { if (draft.trim()) add(); onClose(); }} title="健康目标">
      <p className={TYPE.secondary}>选填，可多选。仅作为个人记录，不影响服用安排和评估结果。</p>
      <Picks label="健康目标" options={[...GOALS, ...goals.filter((g) => !GOALS.includes(g))].map((g) => ({ id: g, label: goalName(g) }))} value={goals} onToggle={(g) => save(goals.includes(g) ? goals.filter((x) => x !== g) : [...goals, g])} />
      {adding ? (
        <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <input autoFocus aria-label="其他健康目标" placeholder="其他健康目标" value={draft} maxLength={20} enterKeyHint="done" onChange={(e) => setDraft(e.target.value)} className={`${css.field} flex-1`} />
          <button type="submit" disabled={!draft.trim()} className={`${css.button} min-h-(--tap)! px-5! disabled:opacity-40`}>添加</button>
        </form>
      ) : (
        <button type="button" onClick={() => setAdding(true)} className={`mt-3 min-h-(--tap) border-0 bg-transparent p-0 ${TYPE.secondary} text-ink! underline decoration-1 underline-offset-4`}>添加其他目标</button>
      )}
    </Sheet>
  );
}
