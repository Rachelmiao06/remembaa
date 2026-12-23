"use client";
import { useEffect, useRef } from "react";
import { subject, TRI } from "@/features/onboarding/content";
import { customIds, included } from "@/lib/day";
import { itemsAsking } from "@/lib/kind-guide";
import type { Tri } from "@/lib/schedule";
import type { Ask } from "@/lib/supplements";
import { setMedAnswers, update, type State } from "@/lib/store";
import { COPY, TYPE } from "./content";
import { Frame, Icon, Primary, Segments, Tick, TimeField } from "./parts";

const c = COPY.you;
const WHO = [{ value: "self", label: c.self }, { value: "other", label: c.other }] as const;
const GAP = "mt-7 [@media(max-height:620px)]:mt-4";

/** Stage 3. Who it is for, two meals, and the medicine question. Follow-ups show only when the list calls for them. */
export function You({ s, back, next }: { s: State; back: () => void; next: () => void }) {
  const who = s.who ?? "self";
  const list = included(s);
  const typed = customIds(s).map((id) => s.items[id]);
  const namesFor = (ask: Ask) => [...list.filter((x) => x.questions.some((q) => q.ask === ask)).map((x) => s.items[x.id].name), ...itemsAsking(typed, ask).map((x) => x.name)];
  const more = s.meds === "yes" || s.meds === "unsure";
  const follow: { ask: "thinner" | "bp"; label: string; names: string[] }[] = [
    { ask: "thinner" as const, label: c.thinner, names: namesFor("thinner") },
    { ask: "bp" as const, label: c.bp, names: namesFor("bp") },
  ].filter((f) => more && f.names.length > 0);
  const medsLabel = c.meds(subject({ ...s, who }));
  /* A follow-up that has just appeared is brought into view, clear of the footer. */
  const followRef = useRef<HTMLDivElement>(null);
  const seen = useRef(follow.length);
  useEffect(() => {
    if (follow.length > seen.current) followRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    seen.current = follow.length;
  }, [follow.length]);
  return (
    <Frame stage={3} onBack={back} footer={<Primary onPress={() => { update({ who }); next(); }}>{c.next}</Primary>}>
      <h1 className={TYPE.h1}>{c.title}</h1>

      <section className={GAP}>
        <h2 className={TYPE.question}>{c.who}</h2>
        <div className="mt-3"><Segments label={c.who} value={who} options={WHO} onPick={(v) => update({ who: v })} /></div>
        {who === "other" ? (
          <label className="mt-3 flex min-h-(--tap) items-center justify-between gap-4 border-b-(length:--hairline) border-line-soft">
            <span className={TYPE.secondary}>{c.call}</span>
            <input value={s.callName} onChange={(e) => update({ callName: e.target.value })} placeholder={c.callHint} maxLength={8}
              className={`min-h-(--tap) w-[8em] min-w-0 rounded-flat border-0 bg-transparent p-0 text-right text-ink placeholder:text-ink-soft focus:outline-0 ${TYPE.body} font-medium`} />
          </label>
        ) : null}
      </section>

      <section className={GAP}>
        <h2 className={TYPE.question}>{c.meals}</h2>
        <div className="mt-1">
          <label className="flex min-h-[3rem] items-center gap-3 border-b-(length:--hairline) border-line-soft">
            <Icon name="sunrise" className={`size-6 ${s.skipsBreakfast ? "text-ink-soft" : ""}`} />
            <span className={`flex-1 ${TYPE.body} ${s.skipsBreakfast ? "text-ink-soft" : ""}`}>{c.breakfast}</span>
            <TimeField label={c.breakfast} value={s.breakfast} disabled={s.skipsBreakfast} onChange={(v) => update({ breakfast: v })} />
          </label>
          <label className="flex min-h-[3rem] items-center gap-3 border-b-(length:--hairline) border-line-soft">
            <Icon name="moon" />
            <span className={`flex-1 ${TYPE.body}`}>{c.dinner}</span>
            <TimeField label={c.dinner} value={s.dinner} onChange={(v) => update({ dinner: v })} />
          </label>
          <div className="flex items-center justify-between">
            <label htmlFor="ob2-skips" className={TYPE.secondary}>{c.skips}</label>
            <Tick id="ob2-skips" on={s.skipsBreakfast} label={c.skips} onLabel={c.on} offLabel={c.off} onPress={() => update({ skipsBreakfast: !s.skipsBreakfast })} className="-mr-[6px]" />
          </div>
        </div>
      </section>

      <section className={GAP}>
        <h2 className={TYPE.question}>{medsLabel}</h2>
        <div className="mt-3">
          <Segments<Tri> label={medsLabel} value={s.meds} options={TRI}
            onPick={(v) => setMedAnswers({ meds: v, ...(v === "no" ? { thinner: null, bp: null } : {}) })}
            onClear={() => setMedAnswers({ meds: null, thinner: null, bp: null })} />
        </div>
        {s.meds === null ? <p className={`mt-2 ${TYPE.secondary}`}>{c.medsOpen}</p> : null}
        <div ref={followRef}>
        {follow.map((f) => (
          <div key={f.ask} className="mt-5">
            <h3 className={TYPE.body}>{f.label}</h3>
            <p className={TYPE.meta}>{c.because[f.ask](f.names)}</p>
            <div className="mt-2">
              <Segments<Tri> label={f.label} value={s[f.ask]} options={TRI}
                onPick={(v) => setMedAnswers({ [f.ask]: v })} onClear={() => setMedAnswers({ [f.ask]: null })} />
            </div>
          </div>
        ))}
        </div>
      </section>
    </Frame>
  );
}
