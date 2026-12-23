"use client";
import { PenCheckbox } from "@/components/ui";
import { subject, TRI } from "@/features/onboarding/content";
import { included } from "@/lib/day";
import type { Tri } from "@/lib/schedule";
import type { Ask } from "@/lib/supplements";
import { setMedAnswers, update, type State } from "@/lib/store";
import { COPY, TYPE } from "./content";
import { Frame, Icon, Primary, Segments } from "./parts";

const c = COPY.you;
const WHO = [{ value: "self", label: c.self }, { value: "other", label: c.other }] as const;
const TIME = `min-h-(--tap) rounded-flat border-0 bg-transparent p-0 text-right text-ink lining-nums disabled:text-ink-soft ${TYPE.body}`;

/** Stage 3. Who it is for, two meals, and the medicine question. Follow-ups show only when the list calls for them. */
export function You({ s, back, next }: { s: State; back: () => void; next: () => void }) {
  const who = s.who ?? "self";
  const list = included(s);
  const namesFor = (ask: Ask) => list.filter((x) => x.questions.some((q) => q.ask === ask)).map((x) => s.items[x.id].name);
  const more = s.meds === "yes" || s.meds === "unsure";
  const follow: { ask: "thinner" | "bp"; label: string; names: string[] }[] = [
    { ask: "thinner" as const, label: c.thinner, names: namesFor("thinner") },
    { ask: "bp" as const, label: c.bp, names: namesFor("bp") },
  ].filter((f) => more && f.names.length > 0);
  const medsLabel = c.meds(subject({ ...s, who }));
  return (
    <Frame stage={3} onBack={back} footer={<Primary onPress={() => { update({ who }); next(); }}>{c.next}</Primary>}>
      <h1 className={TYPE.h1}>{c.title}</h1>

      <section className="mt-7">
        <h2 className={TYPE.question}>{c.who}</h2>
        <div className="mt-3"><Segments label={c.who} value={who} options={WHO} onPick={(v) => update({ who: v })} /></div>
        {who === "other" ? (
          <label className="mt-3 flex min-h-(--tap) items-center justify-between gap-4 border-b-(length:--hairline) border-line-soft">
            <span className={TYPE.secondary}>{c.call}</span>
            <input value={s.callName} onChange={(e) => update({ callName: e.target.value })} placeholder="妈" maxLength={8}
              className={`min-h-(--tap) w-[8em] min-w-0 rounded-flat border-0 bg-transparent p-0 text-right text-ink placeholder:text-ink-soft focus:outline-0 ${TYPE.body} font-medium`} />
          </label>
        ) : null}
      </section>

      <section className="mt-8">
        <h2 className={TYPE.question}>{c.meals}</h2>
        <div className="mt-1">
          <label className="flex min-h-[3.25rem] items-center gap-3 border-b-(length:--hairline) border-line-soft">
            <Icon name="sunrise" className={`size-6 ${s.skipsBreakfast ? "text-ink-soft" : ""}`} />
            <span className={`flex-1 ${TYPE.body} ${s.skipsBreakfast ? "text-ink-soft" : ""}`}>{c.breakfast}</span>
            <input type="time" value={s.breakfast} disabled={s.skipsBreakfast} onChange={(e) => e.target.value && update({ breakfast: e.target.value })} className={TIME} />
          </label>
          <label className="flex min-h-[3.25rem] items-center gap-3 border-b-(length:--hairline) border-line-soft">
            <Icon name="moon" />
            <span className={`flex-1 ${TYPE.body}`}>{c.dinner}</span>
            <input type="time" value={s.dinner} onChange={(e) => e.target.value && update({ dinner: e.target.value })} className={TIME} />
          </label>
          <div className="flex items-center justify-between">
            <label htmlFor="ob2-skips" className={TYPE.secondary}>{c.skips}</label>
            <PenCheckbox id="ob2-skips" state={s.skipsBreakfast ? "taken" : "empty"} label={c.skips} onPress={() => update({ skipsBreakfast: !s.skipsBreakfast })} className="-mr-[6px]" />
          </div>
        </div>
      </section>

      <section className="mt-6">
        <h2 className={TYPE.question}>{medsLabel}</h2>
        <div className="mt-3">
          <Segments<Tri> label={medsLabel} value={s.meds} options={TRI}
            onPick={(v) => setMedAnswers({ meds: v, ...(v === "no" ? { thinner: null, bp: null } : {}) })}
            onClear={() => setMedAnswers({ meds: null, thinner: null, bp: null })} />
        </div>
        {s.meds === null ? <p className={`mt-2 ${TYPE.secondary}`}>{c.medsOpen}</p> : null}
        {follow.map((f) => (
          <div key={f.ask} className="mt-5">
            <h3 className={TYPE.body}>{f.label}</h3>
            <p className={TYPE.meta}>{c.because(f.names)}</p>
            <div className="mt-2">
              <Segments<Tri> label={f.label} value={s[f.ask]} options={TRI}
                onPick={(v) => setMedAnswers({ [f.ask]: v })} onClear={() => setMedAnswers({ [f.ask]: null })} />
            </div>
          </div>
        ))}
      </section>
    </Frame>
  );
}
