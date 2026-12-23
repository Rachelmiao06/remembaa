"use client";
// The dates the person typed, and what the sources already in the app say for the supplements in use.
// Nothing is predicted, and nothing here changes a day, a reminder or an amount.
import { useState } from "react";
import { Button, FieldRow, References, TextButton, TYPE } from "@/features/secondary/controls";
import { longDate } from "@/features/secondary/labels";
import { PERIOD } from "@/features/planning/words";
import { periodProblem, type Period } from "@/lib/plan";
import type { RoutineView } from "@/lib/planning-view";

export function Periods({ list, today, onChange, clinicianNote, onNote, found }: {
  list: Period[]; today: string; onChange: (v: Period[]) => void; clinicianNote: string; onNote: (v: string) => void; found: RoutineView["circumstances"];
}) {
  /** The one being typed; `at` is its place in the list, null for a new one. */
  const [draft, setDraft] = useState<{ at: number | null; start: string; end: string } | null>(null);
  const [all, setAll] = useState(false);
  const value: Period | null = draft ? { start: draft.start, ...(draft.end ? { end: draft.end } : {}) } : null;
  const others = list.filter((_, i) => i !== draft?.at);
  const problem = value ? periodProblem(value, others, today) : null;
  const save = () => { if (value && !problem) { onChange([...others, value].sort((a, b) => a.start.localeCompare(b.start))); setDraft(null); } };
  const newest = list.map((p, at) => ({ ...p, at })).reverse();
  return (
    <div className="mt-3">
      <h3 className={TYPE.name}>{PERIOD.head}</h3>
      <p className={`mt-1 ${TYPE.secondary}`}>{PERIOD.note}</p>
      <ul className="mt-1">
        {(all ? newest : newest.slice(0, 3)).map((p) => (
          <li key={p.start} className="flex min-h-[3.25rem] flex-wrap items-center justify-between gap-x-4">
            <span className={`${TYPE.body} lining-nums`}>{longDate(p.start)}{p.end ? ` 至 ${longDate(p.end)}` : ""}{p.end ? null : <span className={`block ${TYPE.meta}`}>{PERIOD.ongoing}</span>}</span>
            <span className="flex gap-5">
              <TextButton onPress={() => setDraft({ at: p.at, start: p.start, end: p.end ?? "" })}>{p.end ? "修改" : PERIOD.setEnd}<span className="sr-only">：{longDate(p.start)}</span></TextButton>
              <TextButton onPress={() => { onChange(list.filter((_, i) => i !== p.at)); setDraft(null); }}>{PERIOD.remove}<span className="sr-only">：{longDate(p.start)}</span></TextButton>
            </span>
          </li>
        ))}
      </ul>
      {newest.length > 3 && !all ? <TextButton onPress={() => setAll(true)}>查看全部 {newest.length} 条</TextButton> : null}
      {draft ? (
        <div className="mt-1">
          <FieldRow type="date" label={PERIOD.start} latest={today} value={draft.start} onChange={(start) => setDraft({ ...draft, start })} />
          <FieldRow type="date" label={PERIOD.end} latest={today} value={draft.end} onChange={(end) => setDraft({ ...draft, end })} />
          <p aria-live="polite" className={TYPE.secondary}>{problem && (draft.start || draft.end) ? PERIOD.problems[problem] : null}</p>
          <div className="mt-2 flex items-center gap-5"><Button disabled={problem !== null} onPress={save}>{PERIOD.save}</Button><TextButton onPress={() => setDraft(null)}>{PERIOD.cancel}</TextButton></div>
        </div>
      ) : <Button quiet onPress={() => setDraft({ at: null, start: "", end: "" })} className="mt-1">{PERIOD.add}</Button>}
      <div className="mt-4"><FieldRow wide rows={2} max={200} label={PERIOD.clinician} note={PERIOD.clinicianNote} value={clinicianNote} onChange={onNote} /></div>
      <h3 className={`mt-4 ${TYPE.name}`}>{PERIOD.about}</h3>
      {found.length ? found.map((f) => <p key={f.id} className={`mt-1 ${TYPE.body}`}>{f.text}</p>)
        : <p className={`mt-1 ${TYPE.secondary}`}>{PERIOD.noneFound}</p>}
      <References list={found.map((f) => ({ ...f.source, about: PERIOD.about, unverified: f.status === "unverified" }))} />
    </div>
  );
}
