"use client";
import { useState } from "react";
import { StatusMark, TextAction } from "@/components/ui";
import { T } from "@/features/today/content";
import type { SheetRecord } from "@/features/today/ItemSheet";
import type { RowVM } from "@/features/today/model";
import { Choice, Choices, Field, INPUT } from "@/features/journal/parts";
import { answers } from "@/lib/day";
import { KIND_LABEL, LITERACY_STATUS_LABEL, sheetFor } from "@/lib/literacy";
import { STRINGS, type Reminder, type SnoozeChoice } from "@/lib/reminders";
import { applicableQuestions } from "@/lib/schedule";
import { updateItem, type State } from "@/lib/store";
import { FOOD_LABEL, byId, type Food } from "@/lib/supplements";
import { C } from "./content";
import { CalmSheet, Icon, Quiet, TYPE } from "./calm";

function SourceName({ name, url }: { name: string; url: string }) {
  return url.startsWith("https://")
    ? <a href={url} target="_blank" rel="noreferrer" className="underline decoration-1 underline-offset-4">{name}</a>
    : <span>{name}</span>;
}

const PART = "border-t-(length:--hairline) border-line-soft py-3";

/**
 * The item's sheet, in the calm type. Same order as the current one: the quieter ways to record this
 * occurrence, what the label says and whether it was checked, the pharmacist questions in full,
 * then the 30-second explanation.
 */
export function ItemSheet2({ row, state, record, onVerify, onClose }: {
  row: RowVM | null; state: State; record: SheetRecord | null; onVerify: (r: RowVM) => void; onClose: () => void;
}) {
  const id = row?.id ?? null;
  const sheet = id ? sheetFor(id) : null;
  const check = id ? applicableQuestions([byId(id)], answers(state)) : null;
  const hasQuestions = id ? byId(id).questions.length > 0 : false;
  const confirmed = row?.amountStatus === "confirmed";
  return (
    <CalmSheet open={id !== null} onClose={onClose} title={id ? state.items[id].name : ""}>
      {row ? <p className={TYPE.secondary}>{row.glance}</p> : null}
      {record && (record.onSkip || record.onUnsure || record.onLater) ? (
        <section className={`mt-3 ${PART} pb-1`}>
          <h3 className={TYPE.secondary}>{T.thisTime}</h3>
          {record.onSkip ? <TextAction onPress={record.onSkip} className="mr-5">{record.skipLabel}</TextAction> : null}
          {record.onUnsure ? <TextAction onPress={record.onUnsure} className="mr-5">{T.unsure}</TextAction> : null}
          {record.onLater ? <TextAction onPress={record.onLater}>{T.later}</TextAction> : null}
        </section>
      ) : null}
      {row ? (
        <section className={`${PART} ${confirmed ? "" : "pb-1"}`}>
          <h3 className={TYPE.secondary}>{C.labelHead}</h3>
          <p className={`lining-nums ${confirmed ? "" : "text-ink-soft"}`}>
            {confirmed ? null : <span className="block">{C.labelUnverified}：</span>}
            {C.amount(row.amount, row.unit, row.how)}
            <StatusMark status={confirmed ? "confirmed" : "unverified"} className="ml-3">{confirmed ? C.labelConfirmed : undefined}</StatusMark>
          </p>
          {confirmed ? null : <TextAction onPress={() => onVerify(row)}>{C.verifyBottle}</TextAction>}
        </section>
      ) : null}
      {check && hasQuestions ? (
        <section className={PART}>
          <h3 className={TYPE.name}>{T.pharmacistHead}</h3>
          <p className={`mt-1 ${TYPE.secondary}`}>{check.note}</p>
          <ul>
            {check.questions.map((q) => (
              <li key={q.id} className="mt-3">
                <p>{q.text}</p>
                <p className={`mt-1 ${TYPE.meta}`}>
                  {T.source}：<SourceName name={q.source} url={q.url} />
                  {q.status !== "confirmed" ? <>　{T.uncheckedSource}</> : null}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section className={PART}>
        <h3 className={TYPE.secondary}>{T.sheetLead}</h3>
        {sheet?.items.map((item) => (
          <div key={item.id} className="mt-3">
            <h4 className={TYPE.name}>{item.question}</h4>
            <p className="mt-1">{item.text}</p>
            <p className={`mt-1 flex flex-wrap items-baseline gap-x-3 ${TYPE.meta}`}>
              <span>{KIND_LABEL[item.kind]}</span>
              <span>{T.source}：<SourceName name={item.source.name} url={item.source.url} /></span>
              <StatusMark status={item.status === "source-read" ? "confirmed" : "unverified"}>{LITERACY_STATUS_LABEL[item.status]}</StatusMark>
            </p>
          </div>
        ))}
      </section>
      {id ? <TextAction href={`/journal-2?s=${encodeURIComponent(id)}`}>{T.readAll}</TextAction> : null}
    </CalmSheet>
  );
}

const FOODS: Food[] = ["with", "empty", "any"];

function VerifyForm({ id, state, onDone }: { id: string; state: State; onDone: () => void }) {
  const item = state.items[id];
  const unit = byId(id).unit;
  const [amount, setAmount] = useState(String(item.amount));
  const [food, setFood] = useState<Food>(item.food);
  const n = Number(amount);
  const ok = Number.isInteger(n) && n >= 1 && n <= 20;
  return (
    <>
      <p className={TYPE.secondary}>{C.verifyLead}</p>
      <Field label={C.verifyAmount(unit)}>
        <input type="number" inputMode="numeric" min={1} max={20} value={amount} onChange={(e) => setAmount(e.target.value)} className={`${INPUT} w-[7.5rem]!`} />
      </Field>
      <p className="mt-5 font-medium">{C.verifyFood}</p>
      <Choices label={C.verifyFood}>
        {FOODS.map((f) => <Choice key={f} on={food === f} onPress={() => setFood(f)}>{FOOD_LABEL[f]}</Choice>)}
      </Choices>
      <p className="mt-3">
        <TextAction onPress={() => { if (!ok) return; updateItem(id, { amount: n, food, verified: true }); onDone(); }}>{C.verifyConfirm}</TextAction>
      </p>
      <p aria-live="polite" className={TYPE.secondary}>{ok ? "" : C.verifyBad}</p>
      <TextAction href={`/journal-2?s=${encodeURIComponent(id)}`} className="text-ink-soft">{C.manage}</TextAction>
    </>
  );
}

/**
 * 核对: the person copies what the bottle says, exactly as 核对瓶身 in the Journal does, and with the
 * same store call. The app never proposes a number of its own.
 */
export function VerifySheet({ id, state, onClose }: { id: string | null; state: State; onClose: () => void }) {
  return (
    <CalmSheet open={id !== null} onClose={onClose} title={id ? `${C.verifyBottle} · ${state.items[id].name}` : ""} closeLabel={C.verifyClose}>
      {id ? <VerifyForm key={id} id={id} state={state} onDone={onClose} /> : null}
    </CalmSheet>
  );
}

const choiceLabel = (c: SnoozeChoice) => (c.kind === "meal" ? STRINGS.actionMeal : c.minutes === 10 ? STRINGS.actionLater10 : STRINGS.actionLater30);
const choiceKey = (c: SnoozeChoice) => (c.kind === "meal" ? "meal" : `later-${c.minutes}`);

/** The simulated reminder as a quiet note. Title and body are the reminder's own words; it says it is not a real notification. */
export function ReminderNote({ reminders, onSnooze, onClose, className = "" }: {
  reminders: Reminder[];
  onSnooze: (r: Reminder, c: SnoozeChoice) => void;
  onClose: (r: Reminder) => void;
  className?: string;
}) {
  if (reminders.length === 0) return null;
  return (
    <section aria-label={T.simAria} className={`border-l-(length:--bar) border-butter py-1 pl-3 ${className}`}>
      <p className={`flex items-center gap-1.5 ${TYPE.meta}`}><Icon name="bell" className="size-[1rem]" />{T.simKicker} · {T.simNote}</p>
      {reminders.map((r) => (
        <div key={r.momentId ?? r.id} role="status" className="mt-1">
          <p className={`${TYPE.body} font-medium`}>{r.title}</p>
          <p className={TYPE.secondary}>{r.body}</p>
          <p>
            {r.snoozes.map((c) => <Quiet key={choiceKey(c)} onPress={() => onSnooze(r, c)} className="mr-5">{choiceLabel(c)}</Quiet>)}
            <Quiet onPress={() => onClose(r)}>{T.simClose}</Quiet>
          </p>
        </div>
      ))}
    </section>
  );
}
