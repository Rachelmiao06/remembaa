"use client";
import { useState } from "react";
import { Amount, PenCheckbox, Sheet, TextAction, TimelineEnd, TimelinePeriod } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { answers, dayOf, included, itemOf } from "@/lib/day";
import { allowedMoments, applicableQuestions, constraintsFor, ingredientTotals } from "@/lib/schedule";
import { byId, FOOD_LABEL, type MomentId } from "@/lib/supplements";
import { update, updateItem, type State } from "@/lib/store";
import { COPY, MOMENT_LABEL, subject } from "../content";
import { ChoiceRow, Frame, Headline, Kicker, Primary, Stepper } from "../parts";

const c = COPY.review;

/** Step 6. The proposed day, why each thing sits where it does, and what the rules cannot settle. */
export function Review({ s, progress, back, start }: { s: State; progress: number; back: () => void; start: () => void }) {
  const [editId, setEditId] = useState<string | null>(null);
  const a = answers(s);
  const list = included(s);
  const day = dayOf(s);
  const items = list.map((x) => itemOf(s, x));
  const overlaps = ingredientTotals(items, list).filter((t) => t.shared);
  const check = applicableQuestions(list, a);
  const movable = (id: string) => {
    const item = items.find((i) => i.id === id);
    return item && item.perDay === 1 ? allowedMoments(item, a) : [];
  };
  const edit = editId ? byId(editId) : null;
  const editMoments = edit ? movable(edit.id) : [];
  const current = edit ? day.find((m) => m.entries.some((e) => e.id === edit.id))?.id : undefined;

  return (
    <Frame progress={progress} onBack={back} footer={<Primary onPress={start}>{c.start}</Primary>}>
      <Headline sub="每一样后面都写了为什么放在这儿。不合适就调，调完再开始。">{subject(s)}的一天，<br />先这样排</Headline>
      <div className="-mx-5">
        {day.map((m) => (
          <TimelinePeriod key={m.id} time={m.time} label={m.label} count={String(m.entries.length)}>
            {m.entries.map((e) => {
              const x = byId(e.id);
              const it = s.items[e.id];
              const item = items.find((i) => i.id === e.id);
              const soft = item ? constraintsFor(item, a, x).some((k) => k.level === "soft") : false;
              return (
                <div key={e.id} className="relative grid grid-cols-[56px_1fr] gap-x-[14px] pt-[14px] pr-5 pb-4 pl-4">
                  <div className="flex h-[80px] w-[56px] items-center justify-center bg-surface"><ProductSlot id={e.id} /></div>
                  <div className="min-w-0">
                    <h3 className="font-display text-name font-black">{it.name}</h3>
                    <Amount className="mt-1" value={e.amount} unit={x.unit} how={FOOD_LABEL[it.food]} status={it.verified ? "confirmed" : "unverified"} />
                    <p className="mt-2 text-ink-soft"><span className="type-kicker mr-2 text-ink">{soft ? c.flex : c.must}</span>{e.reason}</p>
                    <TextAction onPress={() => setEditId(e.id)}>{c.adjust}<span className="sr-only">{it.name}</span></TextAction>
                  </div>
                </div>
              );
            })}
          </TimelinePeriod>
        ))}
        <TimelineEnd>
          <span className="block font-medium text-ink">{list.length} 样，{day.length} 个时间。</span>
          {s.extras.length > 0 ? `${s.extras.join("、")}还在等人核对，先不排进来。` : "时间是按说明和两顿饭排的，不是给你定的量。"}
        </TimelineEnd>
      </div>

      {overlaps.length > 0 ? (
        <section className="mt-2 border-t-(length:--rule) border-ink pt-5">
          <h2 className="font-display text-head font-black">{c.overlapTitle}</h2>
          {overlaps.map((t) => (
            <div key={t.key} className="mt-3">
              <Kicker>{t.nameZh} · {t.parts.map((p) => s.items[p.id].name).join(" + ")}</Kicker>
              <p className="mt-1">{t.text}</p>
            </div>
          ))}
        </section>
      ) : null}

      <section className="-mx-5 mt-8 bg-pink px-5 pt-5 pb-6">
        <h2 className="font-display text-head font-black">{c.askTitle}</h2>
        <p className="mt-1">{check.note}</p>
        <ul className="mt-2">
          {check.questions.map((q) => (
            <li key={q.id} className="border-t-(length:--hairline) border-ink py-3">
              <Kicker>{s.items[q.supplementId].name}</Kicker>
              <p className="mt-1">{q.text}</p>
            </li>
          ))}
        </ul>
        <p className="border-t-(length:--rule) border-ink pt-3 font-medium">{c.noProof}</p>
      </section>

      <Sheet open={!!edit} onClose={() => setEditId(null)} title={edit ? s.items[edit.id].name : ""} closeLabel="好了">
        {edit ? (
          <>
            <Kicker className="mt-3">{c.moveTitle}</Kicker>
            {editMoments.length > 1 ? (
              <div className="mt-2">
                {editMoments.map((id: MomentId) => (
                  <ChoiceRow key={id} title={MOMENT_LABEL[id]} selected={current === id}
                    onPress={() => update((st) => ({ overrides: { ...st.overrides, [edit.id]: id } }))} />
                ))}
              </div>
            ) : <p className="mt-1 text-ink-soft">{c.fixed}</p>}
            <Kicker className="mt-6 mb-2">{c.amountTitle}</Kicker>
            <Stepper label={c.amountTitle} value={s.items[edit.id].amount} unit={edit.unit} onChange={(n) => updateItem(edit.id, { amount: n })} />
            <div className="mt-2 flex items-center gap-2">
              <PenCheckbox id="rv-checked" state={s.items[edit.id].verified ? "taken" : "empty"} label={COPY.confirm.checked}
                onPress={() => updateItem(edit.id, { verified: !s.items[edit.id].verified })} />
              <label htmlFor="rv-checked">{COPY.confirm.checked}</label>
            </div>
            <p className="mt-2 text-ink-soft">这是记下{subject(s)}实际吃的量，不是建议。拿不准就按瓶身，或者问药师。</p>
          </>
        ) : null}
      </Sheet>
    </Frame>
  );
}
