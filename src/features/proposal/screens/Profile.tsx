"use client";
import { dayOf } from "@/lib/day";
import type { State } from "@/lib/store";
import { listNames, MOMENT_NAME } from "../copy";
import { FieldRow, Group, Page, Segments, SwitchRow, TYPE } from "../kit";

/** Only what depends on a meal: which of them go with food, or on an empty stomach. */
function foodLine(s: State, ids: string[]): string {
  const of = (food: "with" | "empty") => ids.filter((id) => s.items[id].food === food);
  const part = (list: string[], how: string) => (list.length === 0 ? "" : list.length === ids.length ? how : `${listNames(list.map((id) => s.items[id].name))}${how}`);
  return [part(of("with"), "随餐服用"), part(of("empty"), "空腹服用")].filter(Boolean).join("；");
}

export function Profile({ s, set }: { s: State; set: (p: Partial<State>) => void }) {
  const day = dayOf(s);
  return (
    <Page title="个人资料与作息" lead="更改将自动保存。">
      <Group title="你在为谁管理补剂？" className="pt-7!">
        <div className="mt-3">
          <Segments label="你在为谁管理补剂？" options={[{ id: "self", label: "自己" }, { id: "other", label: "家人" }]} value={s.who} onChange={(who) => set({ who })} />
        </div>
        {s.who === "other" ? <div className="mt-3"><FieldRow label="昵称" note="用于问候和提醒。" value={s.callName} max={12} placeholder="例如：妈妈" onChange={(callName) => set({ callName })} /></div> : null}
      </Group>
      <Group title="用餐时间" note="随餐服用的补剂将根据用餐时间安排。">
        <div className="mt-2">
          <SwitchRow label="通常不吃早餐" on={s.skipsBreakfast} onChange={(skipsBreakfast) => set({ skipsBreakfast })} />
          {s.skipsBreakfast ? null : <FieldRow type="time" label="早餐" value={s.breakfast} onChange={(breakfast) => set({ breakfast })} />}
          <FieldRow type="time" label="晚餐" value={s.dinner} onChange={(dinner) => set({ dinner })} />
        </div>
      </Group>
      {day.length ? (
        <Group title="当前安排">
          <dl className="mt-3 flex flex-col gap-4" aria-live="polite">
            {day.map((m) => (
              <div key={m.id} className="flex gap-4">
                <dt className={`w-[4.25rem] shrink-0 font-numeral text-[1.125rem] leading-[1.3] font-medium lining-nums tabular-nums`}>{m.time}<span className={`block ${TYPE.meta}`}>{s.skipsBreakfast && m.id === "morning" ? "上午" : MOMENT_NAME[m.id]}</span></dt>
                <dd className={TYPE.body}>
                  {listNames(m.entries.map((e) => s.items[e.id].name))}
                  <span className={`block ${TYPE.meta}`}>{foodLine(s, m.entries.map((e) => e.id))}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Group>
      ) : null}
    </Page>
  );
}
