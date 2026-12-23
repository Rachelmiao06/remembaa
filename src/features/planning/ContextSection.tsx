"use client";
// 近况: the optional personal context of plan.ts, in 个人资料与作息. Private, never asked for, and it changes no schedule.
import { TextAction } from "@/components/ui";
import { Choice, Choices, Field, INPUT } from "@/features/journal/parts";
import { CONTEXT_KEYS, CONTEXT_LABEL, type ContextKey } from "@/lib/plan";
import { contextOf, contextPatch, routineView } from "@/lib/planning-view";
import { updateProfile, type State } from "@/lib/store";
import { CONTEXT, REVIEW, WITH_FIELD } from "./content";
import { FOLD } from "./parts";

export function ContextSection({ s, today, openReview }: { s: State; today: string; openReview: () => void }) {
  const c = contextOf(s);
  const put = (patch: ReturnType<typeof contextPatch>) => updateProfile(patch);
  const toggle = (key: ContextKey) => {
    if (c[key]) put(contextPatch(s, key, null, today));
    else if (key === "newMedication" || key === "newConcern") put(contextPatch(s, key, { text: "" }, today));
    else put(contextPatch(s, key, {}, today));
  };
  const chosen = CONTEXT_KEYS.filter((k) => c[k]);
  const found = chosen.length ? routineView(s, today)?.circumstances.length ?? 0 : 0;
  const field = (key: ContextKey) => {
    if (key === "menstruation" && c.menstruation) {
      const { note, significantChange } = c.menstruation;
      return (
        <>
          <Choices label={CONTEXT_LABEL.menstruation}>
            <Choice on={!!significantChange} onPress={() => put(contextPatch(s, key, { note, significantChange: !significantChange }, today))}>{CONTEXT.significant}</Choice>
          </Choices>
          <p className="mt-1 text-small text-ink-soft">{CONTEXT.significantNote}</p>
          <Field label={CONTEXT.menstruationNote}>
            <input type="text" maxLength={60} value={note ?? ""} onChange={(e) => put(contextPatch(s, key, { note: e.target.value, significantChange }, today))} className={INPUT} />
          </Field>
        </>
      );
    }
    if (key === "newMedication") return (
      <Field label={CONTEXT.medicine} hint={CONTEXT.medicineHint}>
        <input type="text" maxLength={60} value={c.newMedication?.text ?? ""} onChange={(e) => put(contextPatch(s, key, { text: e.target.value }, today))} className={INPUT} />
      </Field>
    );
    if (key === "upcomingSurgery") return (
      <Field label={CONTEXT.surgery} hint={CONTEXT.surgeryHint}>
        <input type="date" value={c.upcomingSurgery?.date ?? ""} onChange={(e) => put(contextPatch(s, key, e.target.value ? { date: e.target.value } : {}, today))} className={`${INPUT} w-[12.5rem]!`} />
      </Field>
    );
    return (
      <Field label={CONTEXT.concern} hint={CONTEXT.concernHint}>
        <input type="text" maxLength={60} value={c.newConcern?.text ?? ""} onChange={(e) => put(contextPatch(s, "newConcern", { text: e.target.value }, today))} className={INPUT} />
      </Field>
    );
  };
  return (
    <section className="px-5 pb-10">
      <details className="border-b-(length:--hairline) border-ink">
        <summary className={`${FOLD} font-display text-lede font-black`}>{CONTEXT.head}</summary>
        <div className="pb-5">
          <p className="font-medium">{CONTEXT.private}</p>
          <p className="mt-1 text-ink-soft">{CONTEXT.lead}{CONTEXT.optional}</p>
          <Choices label={CONTEXT.label}>
            {CONTEXT_KEYS.map((k) => <Choice key={k} on={!!c[k]} onPress={() => toggle(k)}>{CONTEXT_LABEL[k]}</Choice>)}
          </Choices>
          {chosen.map((k) => (
            <div key={k} className="mt-5 border-t-(length:--hairline) border-line-soft pt-3">
              <h3 className="font-display text-lede font-black">{CONTEXT_LABEL[k]}</h3>
              <p className="text-small text-ink-soft lining-nums">{CONTEXT.updated(c[k]?.updatedOn ?? today)}</p>
              {WITH_FIELD.includes(k) ? field(k) : null}
            </div>
          ))}
          <div aria-live="polite" className="mt-5">
            {chosen.length ? <p>{CONTEXT.result(found)}</p> : null}
          </div>
          {chosen.length ? <TextAction onPress={openReview}>{REVIEW.title}</TextAction> : null}
        </div>
      </details>
    </section>
  );
}
