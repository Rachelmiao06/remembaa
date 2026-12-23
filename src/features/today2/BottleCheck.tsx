"use client";
// 核对用量: the person copies what their own bottle says. One form for every supplement, on Today, in setup and in the Journal.
// The app fills in no number for a supplement it was not given one for, and it never judges the number.
import { useState } from "react";
import { Button, css, Picks, Segments, TYPE } from "@/features/secondary/controls";
import { isKnown } from "@/lib/day";
import { updateItem, type State } from "@/lib/store";
import { FOOD_LABEL, byId, type Food } from "@/lib/supplements";
import { UNITS, joinAmount, readCount, splitAmount, type Unit } from "@/lib/typed-amount";
import { C } from "./content";

const FOODS: Food[] = ["with", "empty", "any"];

export function BottleCheck({ id, state, onDone }: { id: string; state: State; onDone?: () => void }) {
  const item = state.items[id];
  const known = isKnown(id);
  const before = splitAmount(item.amountText);
  const [count, setCount] = useState(known ? String(item.amount) : before?.count ?? "");
  const [unit, setUnit] = useState<Unit | null>(before?.unit ?? null);
  const [food, setFood] = useState<Food | null>(known || item.verified ? item.food : null);
  const [tried, setTried] = useState(false);
  const [saved, setSaved] = useState(false);
  const n = readCount(count);
  const ok = n !== null && (known ? Number.isInteger(n) && n <= 20 : unit !== null);
  const edit = <T,>(set: (v: T) => void) => (v: T) => { set(v); setSaved(false); setTried(false); };
  const save = () => {
    if (!ok || n === null) { setTried(true); return; }
    updateItem(id, known ? { amount: n, food: food ?? item.food, verified: true } : { amountText: joinAmount(n, unit!), food: food ?? "any", verified: true });
    setSaved(true);
    onDone?.();
  };
  const words = !known && !before ? item.amountText?.trim() : "";
  return (
    <div className={`${css.root} ${TYPE.body}`}>
      <p className={TYPE.secondary}>{C.verifyLead}</p>
      {words ? <p className={`mt-2 break-words ${TYPE.secondary}`}>{C.verifyBefore(words)}</p> : null}
      <label className="mt-4 flex min-h-(--tap) items-center justify-between gap-4">
        <span>{known ? C.verifyAmount(byId(id).unit) : C.verifyCount}</span>
        <input type="text" inputMode={known ? "numeric" : "decimal"} maxLength={5} autoComplete="off" value={count} onChange={(e) => edit(setCount)(e.target.value)} className={`${css.field} w-[6rem] shrink-0 text-center lining-nums`} />
      </label>
      {known ? null : <Picks single label={C.verifyUnit} options={UNITS.map((u) => ({ id: u, label: u }))} value={unit ? [unit] : []} onToggle={edit(setUnit)} className="mt-2" />}
      <p className="mt-5 mb-2">{C.verifyFood}</p>
      <Segments<Food> label={C.verifyFood} options={FOODS.map((f) => ({ id: f, label: known ? FOOD_LABEL[f] : C.verifyFoods[f] }))} value={food} onChange={edit(setFood)} />
      <p aria-live="polite" className={`mt-3 ${TYPE.secondary} text-ink!`}>{tried && !ok ? (known ? C.verifyBad : C.verifyBadTyped) : saved ? C.verifySaved : ""}</p>
      <Button onPress={save} className="mt-1 w-full">{C.verifyConfirm}</Button>
    </div>
  );
}
