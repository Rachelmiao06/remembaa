"use client";
// Only here to show depths 1 and 2 where they are met. The layout of Today is another session's work and is not proposed.
import { useState } from "react";
import { DayMark, Sheep } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { dayOf } from "@/lib/day";
import { slotKey } from "@/lib/intake";
import { glanceFor } from "@/lib/literacy";
import { lensKey } from "@/lib/explain";
import type { State } from "@/lib/store";
import { FOOD_NAME, MOMENT_NAME } from "../copy";
import { EDUCATION } from "../education";
import { NOW, TODAY } from "../fixtures";
import { css, HEAD, Lines, Marker, Sheet, TextLink, TYPE, useNav } from "../kit";
import { amountOf, timesOf } from "./Overview";
import { StrengthTag } from "./Supplement";

export function TodayScene({ s }: { s: State }) {
  const { go } = useNav();
  const [open, setOpen] = useState<string | null>(null);
  const day = dayOf(s);
  const next = day.find((m) => m.time > NOW)?.id;
  const e = open ? EDUCATION[open] : null;
  const key = open ? lensKey(open, s.profile.why[open], s.items[open].whyDetail) : null;
  const top = e ? [...e.evidence.filter((v) => v.key === key), ...e.evidence.filter((v) => v.key !== key)].slice(0, 3) : [];
  return (
    <div className="px-5 pt-[max(env(safe-area-inset-top),0.75rem)] pb-10">
      <header className="flex items-end gap-3">
        <h1 tabIndex={-1} className={`${TYPE.date} outline-none!`}>{Number(TODAY.slice(8))}</h1>
        <p className={`pb-1.5 ${TYPE.secondary}`}>12 月 · 星期三</p>
        <Sheep pose="wait" className="ml-auto h-[4.5rem] w-[4.25rem]" />
      </header>
      {day.length === 0 ? <p className={`pt-10 ${TYPE.body}`}>今天没有服用安排。</p> : null}
      {day.map((m) => (
        <section key={m.id} className="pt-8">
          <h2 className="flex items-baseline gap-2.5"><span className={TYPE.time}>{m.id === next ? <Marker color="butter">{m.time}</Marker> : m.time}</span><span className={HEAD}>{MOMENT_NAME[m.id]}</span>{m.id === next ? <span className={TYPE.secondary}>下一次</span> : null}</h2>
          <ul className="mt-2">
            {m.entries.map((x) => {
              const amount = amountOf(s, x.id);
              const done = Boolean(s.intake[TODAY]?.[slotKey(m.id, x.id)]);
              return (
                <li key={x.id}>
                  <button type="button" aria-haspopup="dialog" onClick={() => (EDUCATION[x.id] ? setOpen(x.id) : go(`s=${x.id}&tab=learn`))} className="flex min-h-[4.5rem] w-full items-center gap-3 border-0 bg-transparent p-0 text-left text-ink">
                    <ProductSlot id={x.id} className="h-[3.5rem]! w-[2.75rem]!" />
                    <span className="min-w-0 flex-1">
                      <span className={`block ${TYPE.name}`}>{s.items[x.id].name} <span className={`${TYPE.meta} ${amount?.checked ? "" : css.unverified}`}>{amount?.text}</span></span>
                      <span className={`block ${TYPE.meta}`}>{EDUCATION[x.id]?.glance ?? glanceFor(x.id)?.text}</span>
                    </span>
                    {done ? <span className={`flex items-center gap-1.5 ${TYPE.meta}`}><DayMark kind="complete" className="size-[0.8125rem]" />已服用</span> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <Sheet open={Boolean(e)} onClose={() => setOpen(null)} title={open ? s.items[open].name : ""}>
        {e && open ? (
          <>
            <Lines parts={e.what} />
            <p className={`mt-3 ${TYPE.secondary} lining-nums`}>你的安排：{timesOf(s, open)}，{amountOf(s, open)?.text}，{FOOD_NAME[s.items[open].food]}{amountOf(s, open)?.checked ? "" : "（未核对）"}</p>
            <ul className="mt-4 flex flex-col gap-3">{top.map((v) => <li key={v.key} className="flex items-center justify-between gap-3"><span>{v.topic}</span><StrengthTag v={v.strength} /></li>)}</ul>
            <p className="-mx-5 mt-5 px-5 py-4" style={{ background: "color-mix(in srgb, var(--color-butter) 34%, var(--color-surface))" }}>{e.check.short}</p>
            <TextLink className="mt-3" onPress={() => go(`s=${open}&tab=learn`)}>阅读完整说明</TextLink>
          </>
        ) : null}
      </Sheet>
    </div>
  );
}
