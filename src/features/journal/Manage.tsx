"use client";
import { useState } from "react";
import { StatusMark, TextAction } from "@/components/ui";
import { WHY_LABEL, monthsSince, type WhyStarted } from "@/lib/profile";
import { FOOD_LABEL, byId, type Food } from "@/lib/supplements";
import { toLookUp } from "@/lib/combo";
import { isKnown, placementOf, UNKNOWN } from "@/lib/day";
import { moveItem, removeCustom, renameItem, updateItem, updateProfile, type State } from "@/lib/store";
import { LIFECYCLES, LIFECYCLE_LABEL, MOMENT_LABEL, T, durationText } from "./content";
import { Choice, Choices, Field, INPUT } from "./parts";

const FOODS: Food[] = ["with", "empty", "any"];
const WHYS = Object.keys(WHY_LABEL) as WhyStarted[];
const SUB = "mt-6 font-display text-lede font-black";

/** Check the bottle: the person copies what the label says. The app never proposes a number. */
function CheckBottle({ s, id, today }: { s: State; id: string; today: string | null }) {
  const item = s.items[id];
  const unit = byId(id).unit;
  const [amount, setAmount] = useState(String(item.amount));
  const [food, setFood] = useState<Food>(item.food);
  const [saved, setSaved] = useState(false);
  const look = today ? toLookUp(s, today, id) : [];
  const n = Number(amount);
  const ok = Number.isInteger(n) && n >= 1 && n <= 20;
  return (
    <div>
      <h3 className={SUB}>核对瓶身</h3>
      <p className="mt-1 text-ink-soft">请对照瓶身背面的“服用方法”填写。这里只记录标签内容，不提供用量建议。</p>
      {look.length > 0 ? <p className="mt-3 bg-butter px-3 py-2.5">同时查看成分表（Supplement Facts）中的{look.join("、")}含量，咨询药师时一并告知。这里暂时不能填写含量。</p> : null}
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
        {item.verified ? <StatusMark status="confirmed" /> : <StatusMark status="unverified">{T.unverifiedAmount}</StatusMark>}
      </p>
    </div>
  );
}

/**
 * A typed supplement: its name, and the amount in the person's own words. Nothing is checked or
 * suggested here; an empty amount reads "照瓶身". Renaming keeps every record: the id does not change.
 */
function NameAmount({ s, id }: { s: State; id: string }) {
  const item = s.items[id];
  const [name, setName] = useState(item.name);
  const [note, setNote] = useState<string | null>(null);
  const save = () => {
    const clean = name.trim();
    if (!clean) { setName(item.name); setNote("名字不能空着，先留着原来的。"); return; }
    if (clean === item.name) { setNote(null); return; }
    if (s.extras.includes(clean)) { setNote("这个名字已经有一样在用了，换一个吧。"); return; }
    renameItem(id, clean);
    setNote("改好了。以前记过的都还在。");
  };
  return (
    <div>
      <h3 className={SUB}>名字</h3>
      <Field label="它叫什么" hint="照瓶子上的名字写就行。改名字不会动以前的记录。">
        <input type="text" value={name} maxLength={24} onChange={(e) => { setName(e.target.value); setNote(null); }} onKeyDown={(e) => { if (e.key === "Enter") save(); }} className={INPUT} />
      </Field>
      <p className="mt-1"><TextAction onPress={save}>改成这个名字</TextAction></p>
      <p aria-live="polite" className="text-ink-soft">{note}</p>

      <h3 className={SUB}>吃多少</h3>
      <p className="mt-1 text-ink-soft">这一样我们还没查过，不知道该吃多少，也不会猜。想记的话，把瓶身上那句话抄下来；空着就写“{UNKNOWN.amount}”。</p>
      <Field label="瓶身上写的吃法" hint="比如“每次 1 粒，一天 1 次”。只是替你记着，不是建议。">
        <input type="text" value={item.amountText ?? ""} maxLength={24} placeholder={UNKNOWN.amount} onChange={(e) => updateItem(id, { amountText: e.target.value })} className={INPUT} />
      </Field>
      <p className="mt-2 text-ink-soft">现在显示的是：{(item.amountText ?? "").trim() || UNKNOWN.amount} <StatusMark status="unverified" className="ml-1" /></p>
    </div>
  );
}

/**
 * Which moment of the day it sits in. The choices are the moments the label allows; when there is
 * only one, the reason is given instead. This moves a reminder, it does not change what is taken.
 */
export function Moment({ s, id, today, bare }: { s: State; id: string; today: string | null; bare?: boolean }) {
  const { current, options, reason } = placementOf(s, id);
  /* A typed supplement with no time yet still gets the choices: that is how it gets one. */
  if (current.length === 0 && options.length < 2) return null;
  const now = current.map((m) => MOMENT_LABEL[m]).join("和");
  return (
    <div>
      {bare ? null : <h3 className={SUB}>放在什么时候</h3>}
      {options.length > 1 ? (
        <>
          {current.length === 0 ? <p className="mt-1 text-ink-soft">还没排。选一个时间，它才会出现在“今天”和提醒里。</p> : bare ? null : <p className="mt-1 text-ink-soft">{reason}</p>}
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

/** Delete a typed supplement, after a second look. Its records are not touched. */
function Remove({ name, id, onRemoved }: { name: string; id: string; onRemoved?: () => void }) {
  const [asking, setAsking] = useState(false);
  return (
    <div>
      <h3 className={SUB}>{T.removeHead}</h3>
      {asking ? (
        <div role="group" aria-label={T.remove} className="mt-1">
          <p role="status">{T.removeAsk(name)}</p>
          <TextAction onPress={() => { removeCustom(id); onRemoved?.(); }} className="mr-[18px] font-medium">{T.removeYes}</TextAction>
          <TextAction onPress={() => setAsking(false)}>{T.removeNo}</TextAction>
        </div>
      ) : <TextAction onPress={() => setAsking(true)}>{T.remove}</TextAction>}
    </div>
  );
}

export function Manage({ s, id, today, onRemoved, locked }: {
  s: State; id: string; today: string | null; onRemoved?: () => void;
  /** True while it is not settled which bottle this is: the amount waits for that. */
  locked?: boolean;
}) {
  const [newBottle, setNewBottle] = useState(false);
  const p = s.profile;
  const life = p.lifecycle[id] ?? "active";
  const started = p.startedOn[id] ?? "";
  const months = today ? monthsSince(started, today) : null;
  const why = p.why[id];
  const known = isKnown(id);
  return (
    <section className="px-5 pt-[30px]">
      <details id="check-bottle" open={!known || undefined} className="border-t-(length:--hairline) border-ink">
        <summary className="flex min-h-(--tap) cursor-pointer items-center text-ink-soft underline decoration-1 underline-offset-[5px]">管理这一样</summary>
        <div className="pb-4">
          {locked ? (
            <>
              <h3 className={SUB}>核对瓶身</h3>
              <p className="mt-1 text-ink-soft">先认准是不是这一瓶，再核对用量。</p>
            </>
          ) : known ? <CheckBottle key={`${s.items[id].amount}-${s.items[id].food}`} s={s} id={id} today={today} /> : <NameAmount s={s} id={id} />}

          {/* A typed supplement has its time picker in the open, on its page, not folded in here. */}
          {known && life === "active" ? <Moment s={s} id={id} today={today} /> : null}

          {known ? (
            <>
              <h3 className={SUB}>换了一瓶</h3>
              <p className="mt-1 text-ink-soft">新瓶子的写法可能不一样，所以会回到“{T.unverifiedAmount}”，等你再对一次。</p>
              <TextAction onPress={() => { updateItem(id, { verified: false, backPhoto: false }); setNewBottle(true); }}>换了新的一瓶</TextAction>
              <p aria-live="polite" className="text-ink-soft">{newBottle ? "好，标成待核对了。换瓶的日子，原型里还记不下来。" : null}</p>
            </>
          ) : null}

          <h3 className={SUB}>现在怎么安排</h3>
          <Choices label="现在怎么安排">
            {LIFECYCLES.map((l) => <Choice key={l} on={life === l} onPress={() => updateProfile({ lifecycle: { ...p.lifecycle, [id]: l } })}>{LIFECYCLE_LABEL[l]}</Choice>)}
          </Choices>
          <p className="mt-2 text-ink-soft">
            {life === "active" ? "它在每天的安排里。" : life === "paused" ? "先不出现在“今天”里，今天记过的还看得到。随时可以回来。停不停药这类事，还是问医生。" : "收起来了。以前记过的都还在，想回来点“照常”。"}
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

          {known ? null : <Remove name={s.items[id].name} id={id} onRemoved={onRemoved} />}
        </div>
      </details>
    </section>
  );
}
