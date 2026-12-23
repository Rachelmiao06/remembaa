"use client";
import { Sheep } from "@/components/ui";
import { update, type State } from "@/lib/store";
import { COPY } from "../content";
import { ChoiceRow, FIELD, Frame, Primary } from "../parts";

/** Step 1. Where the name is first met. One tap on "我自己" continues. */
export function Who({ s, progress, next }: { s: State; progress: number; next: () => void }) {
  const c = COPY.who;
  return (
    <Frame progress={progress} footer={s.who === "other" ? <Primary onPress={next}>下一步</Primary> : undefined}>
      <div className="relative mb-9 pt-[76px]">
        {/* The sheep waits on the wordmark, right above the question mark it is asking. */}
        <Sheep pose="wait" className="absolute top-[-22px] left-[158px] h-[118px] w-[110px]" />
        <p className="relative font-display text-[68px] leading-none font-black tracking-index">
          {COPY.brand.name}<span className="ml-1">{COPY.brand.mark}</span>
        </p>
        <p className="mt-4 text-ink-soft">{COPY.brand.tagline}</p>
      </div>
      <h1 className="font-display text-head font-black">{c.title}</h1>
      <p className="mt-1 mb-5 text-ink-soft">{c.sub}</p>
      <div>
        <ChoiceRow title={c.self} sub={c.selfSub} selected={s.who === "self"} onPress={() => { update({ who: "self" }); next(); }} />
        <ChoiceRow title={c.other} sub={c.otherSub} selected={s.who === "other"} onPress={() => update({ who: "other" })} />
      </div>
      {s.who === "other" ? (
        <label className="mt-8 block">
          <span>{c.callLabel}</span>
          <input value={s.callName} onChange={(e) => update({ callName: e.target.value })} placeholder="妈妈" className={`${FIELD} mt-1`} />
          <span className="mt-3 block text-ink-soft">提醒会这样开头：{s.callName.trim() || "妈妈"}，早饭吃过了吗？</span>
        </label>
      ) : null}
    </Frame>
  );
}
