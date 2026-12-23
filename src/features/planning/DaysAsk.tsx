"use client";
// Which days a new supplement is taken, asked where it is added. Optional: whatever is left open stays unconfirmed and gives no reminder.
import { Segments } from "@/features/onboarding2/parts";
import { TYPE } from "@/features/onboarding2/content";
import { versionsOf } from "@/lib/day";
import { dateKey } from "@/lib/intake";
import { confirmPatch, planPatch } from "@/lib/planning-view";
import { updateProfile, type State } from "@/lib/store";
import { DAYS } from "./words";

const KINDS = ["daily", "as-needed", "unknown"] as const;
type Kind = (typeof KINDS)[number];

export function DaysAsk({ s, ids }: { s: State; ids: string[] }) {
  if (ids.length === 0) return null;
  const valueOf = (id: string): Kind | null => { const k = versionsOf(s, id).at(-1)?.rule.kind; return KINDS.find((x) => x === k) ?? null; };
  const open = ids.filter((id) => versionsOf(s, id).length === 0);
  const say = (list: string[], kind: Kind) => updateProfile(confirmPatch(s, list, kind, dateKey(new Date())));
  return (
    <section className="mt-7">
      <h2 className={TYPE.question}>{DAYS.title}</h2>
      <p className={`mt-1 ${TYPE.secondary}`}>{DAYS.sub}</p>
      {open.length > 1 ? <button type="button" onClick={() => say(open, "daily")} className={`min-h-(--tap) rounded-flat border-0 bg-transparent p-0 text-left underline decoration-1 underline-offset-4 ${TYPE.secondary} text-ink!`}>{open.length === ids.length ? DAYS.all : DAYS.rest}</button> : null}
      <ul>
        {ids.map((id) => (
          <li key={id} className="border-b-(length:--hairline) border-line-soft py-3">
            <p className={`mb-2 break-words ${TYPE.name}`}>{s.items[id].name}</p>
            <Segments<Kind> label={DAYS.of(s.items[id].name)} value={valueOf(id)} options={KINDS.map((k) => ({ value: k, label: DAYS.kinds[k] }))}
              onPick={(k) => say([id], k)} onClear={() => updateProfile(planPatch(s, id, { schedule: undefined }))} />
          </li>
        ))}
      </ul>
    </section>
  );
}
