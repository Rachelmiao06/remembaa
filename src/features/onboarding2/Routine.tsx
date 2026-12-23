"use client";
import { useState } from "react";
import { Amount, PenCheckbox, Sheet, TimelineEnd, TimelinePeriod } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { MOMENT_LABEL, subject } from "@/features/onboarding/content";
import { answers, dayOf, included, itemOf } from "@/lib/day";
import { allowedMoments, applicableQuestions, constraintsFor, ingredientTotals } from "@/lib/schedule";
import { byId, FOOD_LABEL } from "@/lib/supplements";
import { update, updateItem, type State } from "@/lib/store";
import { COPY, TYPE } from "./content";
import { Frame, PickRow, Primary, Quiet, Stepper } from "./parts";

const c = COPY.routine;

/**
 * The proposed day, drawn with Today's own timeline. Verification lives here: every amount
 * carries its status, a flexible item can move, and what the rules cannot settle stays in view.
 */
export function Routine({ s, back, start }: { s: State; back: () => void; start: () => void }) {
  const [editId, setEditId] = useState<string | null>(null);
  const a = answers(s);
  const list = included(s);
  const day = dayOf(s);
  const items = list.map((x) => itemOf(s, x));
  const overlaps = ingredientTotals(items, list).filter((t) => t.shared);
  const check = applicableQuestions(list, a);
  const edit = editId ? byId(editId) : null;
  const editItem = edit ? items.find((i) => i.id === edit.id) : undefined;
  const editMoments = editItem && editItem.perDay === 1 ? allowedMoments(editItem, a) : [];
  const current = edit ? day.find((m) => m.entries.some((e) => e.id === edit.id))?.id : undefined;

  return (
    <Frame stage={null} onBack={back} footer={<Primary onPress={start}>{c.start}</Primary>}>
      <h1 className={TYPE.h1}>{c.title(subject(s))}</h1>
      <p className={`mt-1 ${TYPE.secondary}`}>{c.sub}</p>

      <div className="-mx-5 mt-5">
        {day.map((m) => (
          <TimelinePeriod key={m.id} time={m.time} label={m.label} count={String(m.entries.length)}>
            {m.entries.map((e) => {
              const x = byId(e.id);
              const it = s.items[e.id];
              const item = items.find((i) => i.id === e.id);
              const soft = item ? constraintsFor(item, a, x).some((k) => k.level === "soft") : false;
              return (
                <div key={e.id} className="relative grid grid-cols-[56px_1fr] items-start gap-x-[14px] pt-[14px] pr-5 pb-3 pl-4">
                  <div className="flex h-[80px] w-[56px] items-center justify-center bg-surface"><ProductSlot id={e.id} /></div>
                  <div className="min-w-0">
                    <h3 className="font-display text-name font-black">{it.name}</h3>
                    <Amount className="mt-1" value={e.amount} unit={x.unit} how={FOOD_LABEL[it.food]} status={it.verified ? "confirmed" : "unverified"} />
                    <p className={`mt-1 ${TYPE.secondary}`}><span className="mr-2 font-medium text-ink">{soft ? c.flex : c.must}</span>{e.reason}</p>
                    <Quiet underline className="text-ink" onPress={() => setEditId(e.id)}>{c.adjust}<span className="sr-only">{it.name}</span></Quiet>
                  </div>
                </div>
              );
            })}
          </TimelinePeriod>
        ))}
        <TimelineEnd summary={c.summary(list.length, day.length)}>
          {s.extras.length > 0 ? c.waiting([...s.extras]) : c.notDose}
        </TimelineEnd>
      </div>

      {overlaps.length > 0 ? (
        <section className="mt-2">
          <h2 className={TYPE.question}>{c.overlap}</h2>
          {overlaps.map((t) => (
            <div key={t.key} className="mt-2">
              <p className={TYPE.secondary}>{t.nameZh} · {t.parts.map((p) => s.items[p.id].name).join(" + ")}</p>
              <p className={TYPE.body}>{t.text}</p>
            </div>
          ))}
        </section>
      ) : null}

      <section className="mt-8">
        <h2 className={TYPE.question}><span className="bg-pink px-1.5 py-0.5">{c.ask}</span></h2>
        {check.checked && check.questions.length === 0 ? null : <p className={`mt-2 ${TYPE.body}`}>{check.note}</p>}
        <ul className="mt-1">
          {check.questions.map((q) => (
            <li key={q.id} className="border-b-(length:--hairline) border-line-soft py-3">
              <p className={TYPE.secondary}>{s.items[q.supplementId].name}</p>
              <p className={TYPE.body}>{q.text}</p>
            </li>
          ))}
        </ul>
        <p className={`mt-3 ${TYPE.body} font-medium`}>{c.noProof}</p>
      </section>

      <Sheet open={!!edit} onClose={() => setEditId(null)} title={edit ? s.items[edit.id].name : ""} closeLabel={c.sheetClose}>
        {edit ? (
          <>
            <h3 className={`mt-3 ${TYPE.secondary}`}>{c.when}</h3>
            {editMoments.length > 1 ? editMoments.map((id) => (
              <PickRow key={id} selected={current === id} onPress={() => update((st) => ({ overrides: { ...st.overrides, [edit.id]: id } }))}>{MOMENT_LABEL[id]}</PickRow>
            )) : <p className={`mt-1 ${TYPE.body}`}>{c.fixed}</p>}
            <h3 className={`mt-6 mb-2 ${TYPE.secondary}`}>{c.amount}</h3>
            <Stepper label={c.amount} value={s.items[edit.id].amount} unit={edit.unit} onChange={(n) => updateItem(edit.id, { amount: n })} />
            <div className="mt-2 flex items-center gap-2">
              <PenCheckbox id="ob2-checked" state={s.items[edit.id].verified ? "taken" : "empty"} label={c.checked}
                onPress={() => updateItem(edit.id, { verified: !s.items[edit.id].verified })} />
              <label htmlFor="ob2-checked" className={TYPE.body}>{c.checked}</label>
            </div>
            <p className={`mt-2 ${TYPE.secondary}`}>{c.record}</p>
          </>
        ) : null}
      </Sheet>
    </Frame>
  );
}
