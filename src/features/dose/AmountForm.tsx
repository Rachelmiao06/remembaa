"use client";
// By hand: what the person really takes. The label, when one was found, stands above it and stays apart from it.
import { useState } from "react";
import { Button, css, Picks, Segments, TYPE } from "@/features/secondary/controls";
import { isKnown, perDayOf } from "@/lib/day";
import type { Advice } from "@/lib/label-directions";
import { countsOf } from "@/lib/label-directions";
import type { State } from "@/lib/store";
import { FOOD_LABEL, byId, type Food } from "@/lib/supplements";
import { UNITS, readCount, splitAmount, type Unit } from "@/lib/typed-amount";
import { D, foodOf, sayWay } from "./content";
import { confirmAmount } from "./save";

const FOODS: Food[] = ["with", "empty", "any"];

export function AmountForm({ id, state, advice, onDone }: { id: string; state: State; advice: Advice | null; onDone?: () => void }) {
  const item = state.items[id];
  const known = isKnown(id);
  const before = splitAmount(item.amountText);
  const counts = advice ? countsOf(advice) : [];
  const first = advice?.choices[0];
  /* A number is filled in only where the person confirmed one, or where the one the label says stands above it. */
  const [count, setCount] = useState(item.verified && known ? String(item.amount) : item.verified && before ? before.count : counts.length === 1 ? String(counts[0]) : "");
  const [unit, setUnit] = useState<Unit | null>((item.verified ? before?.unit : null) ?? first?.way.unit ?? before?.unit ?? null);
  const [food, setFood] = useState<Food | null>(item.verified ? item.food : advice?.when ? foodOf(advice.when) : null);
  const fixed = first?.way.times, times = fixed ? (fixed[0] === fixed[1] ? fixed[0] : null) : first?.each?.times;
  const says = times ? Math.min(times, 4) : null;
  /* Never chosen in advance: "once" that nobody said would quietly drop a time. */
  const [perDay, setPerDay] = useState<string | null>(item.verified ? String(perDayOf(item)) : says ? String(says) : null);
  const [tried, setTried] = useState(false);
  const [saved, setSaved] = useState(false);
  const n = readCount(count);
  const ok = n !== null && (known ? Number.isInteger(n) && n <= 20 : unit !== null && perDay !== null);
  const same = !!advice && n !== null && counts.includes(n) && (known || unit === first!.way.unit) && (food === null || !advice.when || food === foodOf(advice.when)) && (known || says === null || perDay === String(says));
  const edit = <T,>(set: (v: T) => void) => (v: T) => { set(v); setSaved(false); setTried(false); };
  const save = () => {
    if (!ok || n === null) { setTried(true); return; }
    confirmAmount(id, { n, unit: known ? null : unit!, food: food ?? (known ? item.food : "any"), perDay: known ? undefined : Number(perDay), advice, same });
    setSaved(true);
    onDone?.();
  };
  const words = !item.verified && !before ? item.amountText?.trim() : "";
  return (
    <div>
      <p className={TYPE.secondary}>{D.formLead}</p>
      {advice ? <p className={`mt-2 ${TYPE.secondary} text-ink! lining-nums`}>{D.labelSays(sayWay(first!.way, null, advice.when))}</p> : null}
      {words ? <p className={`mt-2 break-words ${TYPE.secondary}`}>{D.before(words)}</p> : null}
      <label className="mt-4 flex min-h-(--tap) items-center justify-between gap-4">
        <span>{D.form}{known ? `（${byId(id).unit}）` : ""}</span>
        <input type="text" inputMode={known ? "numeric" : "decimal"} maxLength={5} autoComplete="off" value={count} onChange={(e) => edit(setCount)(e.target.value)} className={`${css.field} w-[6rem] shrink-0 text-center lining-nums`} />
      </label>
      {known ? null : <Picks single label={D.unit} options={UNITS.map((u) => ({ id: u, label: u }))} value={unit ? [unit] : []} onToggle={edit(setUnit)} className="mt-2" />}
      {known ? null : (
        <>
          <p className="mt-5 mb-2">{D.perDay}</p>
          <Segments label={D.perDay} options={[1, 2, 3, 4].map((t) => ({ id: String(t), label: D.timesOf(t) }))} value={perDay} onChange={edit(setPerDay)} />
        </>
      )}
      <p className="mt-5 mb-2">{D.food}</p>
      <Segments<Food> label={D.food} options={FOODS.map((f) => ({ id: f, label: known ? FOOD_LABEL[f] : D.foods[f] }))} value={food} onChange={edit(setFood)} />
      <p aria-live="polite" className={`mt-3 ${TYPE.secondary} text-ink!`}>{tried && !ok ? (known ? D.bad : n !== null && unit ? D.badTimes : D.badTyped) : saved ? D.saved : ok && advice && !same ? D.differs : ""}</p>
      <Button onPress={save} className="mt-1 w-full">{D.save}</Button>
    </div>
  );
}
