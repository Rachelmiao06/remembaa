"use client";
import { useState } from "react";
import { StatusMark, TextAction } from "@/components/ui";
import { WHY_LABEL, monthsSince, type WhyStarted } from "@/lib/profile";
import { FOOD_LABEL, byId, type Food } from "@/lib/supplements";
import { placementOf } from "@/lib/day";
import { moveItem, updateItem, updateProfile, type State } from "@/lib/store";
import { LIFECYCLES, LIFECYCLE_LABEL, MOMENT_LABEL, durationText } from "./content";
import { Choice, Choices, Field, INPUT } from "./parts";

const FOODS: Food[] = ["with", "empty", "any"];
const WHYS = Object.keys(WHY_LABEL) as WhyStarted[];
const SUB = "mt-6 font-display text-lede font-black";

/** Check the bottle: the person copies what the label says. The app never proposes a number. */
function CheckBottle({ s, id }: { s: State; id: string }) {
  const item = s.items[id];
  const unit = byId(id).unit;
  const [amount, setAmount] = useState(String(item.amount));
  const [food, setFood] = useState<Food>(item.food);
  const [saved, setSaved] = useState(false);
  const n = Number(amount);
  const ok = Number.isInteger(n) && n >= 1 && n <= 20;
  return (
    <div>
      <h3 className={SUB}>核对瓶身</h3>
      <p className="mt-1 text-ink-soft">拿着瓶子，照背面“服用方法”上写的填。这里只是抄下瓶身的话，不是给你定量。</p>
      <Field label={`瓶身写每次几${unit}`}>
        <input type="number" inputMode="numeric" min={1} max={20} value={amount} onChange={(e) => { setAmount(e.target.value); setSaved(false); }} className={`${INPUT} w-[120px]!`} />
      </Field>
      <p className="mt-5 font-medium">瓶身写怎么吃</p>
      <Choices label="瓶身写怎么吃">
        {FOODS.map((f) => <Choice key={f} on={food === f} onPress={() => { setFood(f); setSaved(false); }}>{FOOD_LABEL[f]}</Choice>)}
      </Choices>
      <p className="mt-3">
        <TextAction onPress={() => { if (!ok) return; updateItem(id, { amount: n, food, verified: true }); setSaved(true); }}>我对着瓶身看过了，就是这样</TextAction>
      </p>
      <p aria-live="polite" className="text-ink-soft">
        {!ok ? "数量填一个整数就好。" : saved ? "记下了。" : null}
        {item.verified ? <StatusMark status="confirmed" /> : <StatusMark status="unverified">还没核对</StatusMark>}
      </p>
    </div>
  );
}

/**
 * Which moment of the day it sits in. The choices are the moments the label allows; when there is
 * only one, the reason is given instead. This moves a reminder, it does not change what is taken.
 */
function Moment({ s, id, today }: { s: State; id: string; today: string | null }) {
  const { current, options, reason } = placementOf(s, id);
  if (current.length === 0) return null;
  const now = current.map((m) => MOMENT_LABEL[m]).join("和");
  return (
    <div>
      <h3 className={SUB}>放在什么时候</h3>
      {options.length > 1 ? (
        <>
          <p className="mt-1 text-ink-soft">{reason}</p>
          <Choices label="放在什么时候">
            {options.map((m) => (
              <Choice key={m} on={current.includes(m)} onPress={() => { if (today) moveItem(id, m, today); }}>{MOMENT_LABEL[m]}</Choice>
            ))}
          </Choices>
          <p className="mt-2 text-ink-soft">只是换个时间记，“今天”和提醒会跟着走。吃多少、怎么吃，还是看瓶身。</p>
        </>
      ) : (
        <p className="mt-1 text-ink-soft">现在在{now}，挪不了：{reason}</p>
      )}
    </div>
  );
}

export function Manage({ s, id, today }: { s: State; id: string; today: string | null }) {
  const [newBottle, setNewBottle] = useState(false);
  const p = s.profile;
  const life = p.lifecycle[id] ?? "active";
  const started = p.startedOn[id] ?? "";
  const months = today ? monthsSince(started, today) : null;
  const why = p.why[id];
  return (
    <section className="px-5 pt-[30px]">
      <details className="border-t-(length:--hairline) border-ink">
        <summary className="flex min-h-(--tap) cursor-pointer items-center text-ink-soft underline decoration-1 underline-offset-[5px]">管理这一样</summary>
        <div className="pb-4">
          <CheckBottle key={`${s.items[id].amount}-${s.items[id].food}`} s={s} id={id} />

          {life === "active" ? <Moment s={s} id={id} today={today} /> : null}

          <h3 className={SUB}>换了一瓶</h3>
          <p className="mt-1 text-ink-soft">新瓶子的写法可能不一样，所以用量会回到“未核对”，等你再对一次。</p>
          <TextAction onPress={() => { updateItem(id, { verified: false, backPhoto: false }); setNewBottle(true); }}>换了新的一瓶</TextAction>
          <p aria-live="polite" className="text-ink-soft">{newBottle ? "好，标成未核对了。换瓶的日子，原型里还记不下来。" : null}</p>

          <h3 className={SUB}>现在怎么安排</h3>
          <Choices label="现在怎么安排">
            {LIFECYCLES.map((l) => <Choice key={l} on={life === l} onPress={() => updateProfile({ lifecycle: { ...p.lifecycle, [id]: l } })}>{LIFECYCLE_LABEL[l]}</Choice>)}
          </Choices>
          <p className="mt-2 text-ink-soft">
            {life === "active" ? "它在每天的安排里。" : life === "paused" ? "先不出现在“今天”里，随时可以回来。停不停药这类事，还是问医生。" : "收起来了。以前记过的都还在，想回来点“照常”。"}
          </p>

          <h3 className={SUB}>从什么时候开始吃的</h3>
          <Field label="开始的月份" hint="记个大概就行，可以空着。">
            <input type="month" value={started} max={today ? today.slice(0, 7) : undefined} onChange={(e) => updateProfile({ startedOn: { ...p.startedOn, [id]: e.target.value } })} className={`${INPUT} w-[200px]!`} />
          </Field>
          {months !== null ? <p className="mt-2 font-display text-lede">{durationText(months)}</p> : null}

          <h3 className={SUB}>当初为什么开始吃</h3>
          <p className="mt-1 text-ink-soft">可以不选。选“其实我也不知道”也很正常。</p>
          <Choices label="当初为什么开始吃">
            {WHYS.map((w) => (
              <Choice key={w} on={why === w} onPress={() => {
                const next = { ...p.why };
                if (why === w) delete next[id]; else next[id] = w;
                updateProfile({ why: next });
              }}>{WHY_LABEL[w]}</Choice>
            ))}
          </Choices>
        </div>
      </details>
    </section>
  );
}
