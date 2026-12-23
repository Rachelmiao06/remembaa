"use client";
import { useMemo, useState } from "react";
import { DayMark, Sheep } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { answers, dayOf, routineItems, slotsOn } from "@/lib/day";
import { CONTEXT_KEYS } from "@/lib/plan";
import { dayStatus, lastDays, slotKey, type DayStatus } from "@/lib/intake";
import { SUPPLEMENTS } from "@/lib/supplements";
import type { State } from "@/lib/store";
import { assess } from "../assess";
import { goalName, MOMENT_NAME } from "../copy";
import { TODAY } from "../fixtures";
import { Chevron, css, Group, HEAD, Icon, Marker, NavRow, StateGlyph, SwitchRow, TYPE, useNav } from "../kit";
import { Goals } from "./Goals";

type Props = { s: State; set: (p: Partial<State>) => void };
const DAY: Record<DayStatus, string> = { complete: "全部已记录", partial: "部分已记录", skipped: "已跳过", unrecorded: "未记录", none: "无安排" };
const WEEK = ["日", "一", "二", "三", "四", "五", "六"];
const weekday = (d: string) => WEEK[new Date(`${d}T12:00:00Z`).getUTCDay()];

/** Morning 08:00 · 2 粒. An amount not yet checked keeps its dotted line. */
export function amountOf(s: State, id: string) {
  const x = SUPPLEMENTS.find((p) => p.id === id);
  const it = s.items[id];
  return x && it ? { text: `每次 ${it.amount} ${x.unit}`, checked: it.verified } : null;
}
export const timesOf = (s: State, id: string, short = false) => dayOf(s).filter((m) => m.entries.some((e) => e.id === id)).map((m, _, all) => (short && all.length > 1 ? MOMENT_NAME[m.id] : `${MOMENT_NAME[m.id]} ${m.time}`)).join("、");

/** What the overview says about the private page: how much is filled in, never what. */
export function healthSummary(s: State): string {
  const a = answers(s);
  if (a.meds === null && CONTEXT_KEYS.every((k) => !s.profile.context[k])) return "未填写";
  const follow = a.meds === "yes" || a.meds === "unsure";
  const open = a.meds === null ? 1 : follow ? [a.thinner, a.bp].filter((x) => x === null).length : 0;
  return open ? `${open} 项待补充` : "已填写";
}

function Week({ s }: { s: State }) {
  const { later } = useNav();
  const slots = slotsOn(s, TODAY);
  const done = slots.filter((x) => s.intake[TODAY]?.[slotKey(x.momentId, x.id)]).length;
  return (
    <Group title="服用记录" className="pt-6!" action={<button type="button" onClick={() => later("月历与补记")} className={`flex min-h-(--tap) items-center gap-0.5 border-0 bg-transparent p-0 ${TYPE.secondary}`}>12 月<Chevron /></button>}>
      <ul className="mt-2 grid grid-cols-7 text-center">
        {lastDays(TODAY, 7).map((d) => {
          const kind = dayStatus(s.intake, d, slotsOn(s, d));
          const today = d === TODAY;
          return (
            <li key={d} aria-current={today ? "date" : undefined} aria-label={`${Number(d.slice(5, 7))} 月 ${Number(d.slice(8))} 日，${DAY[kind]}`} className="flex flex-col items-center gap-1">
              <span aria-hidden="true" className={TYPE.meta}>{today ? "今天" : weekday(d)}</span>
              <span aria-hidden="true" className={`flex h-[2rem] w-[2.25rem] items-center justify-center font-numeral text-[1.125rem] lining-nums ${css.pill} ${today ? "bg-blue font-medium" : ""}`}>{Number(d.slice(8))}</span>
              <DayMark kind={kind} className="size-[0.8125rem]" />
            </li>
          );
        })}
      </ul>
      <p className={`mt-3 flex items-center gap-3 ${TYPE.meta} lining-nums`}>
        <span className={`flex-1 ${TYPE.secondary}`}>{slots.length ? `今天已记录 ${done} / ${slots.length} 次` : "今天没有服用安排"}</span>
        <span aria-hidden="true" className="flex items-center gap-1.5"><DayMark kind="complete" className="size-[0.75rem]" />全部</span>
        <span aria-hidden="true" className="flex items-center gap-1.5"><DayMark kind="partial" className="size-[0.75rem]" />部分</span>
      </p>
    </Group>
  );
}

/** The state of the assessment in one line. Never a verdict. */
function AssessmentCard({ s }: { s: State }) {
  const { go } = useNav();
  const a = useMemo(() => assess(s, TODAY), [s]);
  if (!a) return null;
  const incomplete = a.checks.some((c) => c.level !== "confirmed");
  return (
    <section className="pt-7">
      <button type="button" onClick={() => go("p=assess")} className="flex w-full items-center gap-4 border-0 px-5 py-4 text-left text-ink" style={{ background: "var(--p-wash)", borderRadius: 18, margin: "0 -4px", width: "calc(100% + 8px)" }}>
        <span className="min-w-0 flex-1">
          <span className={`block ${HEAD}`}>补剂组合评估</span>
          <span className={`mt-1.5 flex flex-wrap gap-x-4 gap-y-1 ${TYPE.secondary} text-ink!`}>
            <span className="inline-flex items-center gap-1.5"><StateGlyph level="concern" className="size-[1.0625rem]" />{a.findings.length} 项需要咨询</span>
            {a.conditionals.length ? <span className="inline-flex items-center gap-1.5"><StateGlyph level="missing" className="size-[1.0625rem]" />{a.conditionals.length} 种情况待核对</span> : null}
            {incomplete ? <span className="inline-flex items-center gap-1.5"><StateGlyph level="partial" className="size-[1.0625rem]" />评估不完整</span> : null}
          </span>
        </span>
        <Chevron />
      </button>
    </section>
  );
}

function List({ s }: { s: State }) {
  const { go, later } = useNav();
  const items = routineItems(s).filter((x) => x.lifecycle !== "archived");
  const anyOpen = items.some((x) => !x.verified);
  const add = <button type="button" onClick={() => later("添加补剂")} className={`flex min-h-(--tap) items-center gap-1 border-0 bg-transparent p-0 ${TYPE.secondary} text-ink!`}><Icon name="plus" className="size-[1.125rem]" />添加</button>;
  if (items.length === 0) {
    return (
      <Group title="我的补剂">
        <div className="flex flex-col items-center pt-6 text-center">
          <Sheep pose="note" className="h-[7rem] w-[6.5rem]" />
          <p className={`mt-4 ${TYPE.body}`}>尚未添加补剂</p>
          <p className={`mt-1 ${TYPE.secondary}`}>添加后，可在此查看服用安排、说明和组合评估。</p>
          <button type="button" className={`${css.button} mt-5`} onClick={() => later("添加补剂")}>添加补剂</button>
        </div>
      </Group>
    );
  }
  return (
    <Group title="我的补剂" action={add}>
      <ul className="mt-2">
        {items.map((x) => {
          const amount = amountOf(s, x.id);
          return (
            <li key={x.id}>
              <button type="button" onClick={() => go(`s=${x.id}`)} className="flex min-h-[4.25rem] w-full items-center gap-3 border-0 bg-transparent p-0 text-left text-ink">
                <ProductSlot id={x.id} className="h-[3.5rem]! w-[2.75rem]!" />
                <span className="min-w-0 flex-1">
                  <span className={`block truncate ${TYPE.name}`}>{x.name}</span>
                  <span className={`block ${TYPE.meta} lining-nums`}>{timesOf(s, x.id, true)}{amount ? <> · <span className={amount.checked ? "" : css.unverified}>{amount.text}<span className="sr-only">{amount.checked ? "，已核对" : "，未核对"}</span></span></> : null}</span>
                </span>
                {!s.items[x.id].sure ? <span className={TYPE.meta}>待确认产品</span> : null}
                <Chevron />
              </button>
            </li>
          );
        })}
      </ul>
      {anyOpen ? <p className={`mt-1 ${TYPE.meta}`}><span className={css.unverified}>虚线</span> 表示用量尚未与瓶身核对</p> : null}
    </Group>
  );
}

export function Overview({ s, set }: Props) {
  const { go, later } = useNav();
  const [goals, setGoals] = useState(false);
  const p = s.profile;
  const setProfile = (patch: Partial<State["profile"]>) => set({ profile: { ...p, ...patch } });
  return (
    <div className="px-5 pb-10 pt-[max(env(safe-area-inset-top),0.5rem)]">
      <header className="flex min-h-[5.5rem] items-end pb-1">
        <h1 tabIndex={-1} className={`relative ${css.title} text-[1.875rem] leading-[1.2] outline-none!`}>
          <Marker>我的手记</Marker>
          <Sheep pose="read" className="pointer-events-none absolute -bottom-[0.1rem] left-[calc(100%+0.1rem)] h-[4.75rem] w-[4.35rem]" />
        </h1>
      </header>
      {routineItems(s).length ? <Week s={s} /> : null}
      <List s={s} />
      <AssessmentCard s={s} />
      <Group title="个人信息">
        <div className="mt-1">
          <NavRow label="个人资料与作息" value={`${s.who === "other" ? s.callName || "家人" : "本人"} · ${s.skipsBreakfast ? "" : `${s.breakfast} / `}${s.dinner}`} onPress={() => go("p=profile")} />
          <NavRow label="健康目标" value={p.goals.length ? p.goals.map(goalName).join("、") : "未选择"} onPress={() => setGoals(true)} />
          <NavRow label="用药与健康状况" value={healthSummary(s)} onPress={() => go("p=health")} />
        </div>
      </Group>
      <Group title="偏好设置">
        <div className="mt-1">
          <NavRow label="服用提醒" value={p.remindersOn ? "应用内提醒" : "已关闭"} onPress={() => go("p=reminders")} />
          <NavRow label="家人共享" value={p.sharing.on ? `已开启 · ${p.sharing.withName.trim() || "家人"}` : "未开启"} onPress={() => later("家人共享")} />
          <SwitchRow label="每日补剂知识" note="在“今天”页面显示一条简短说明" on={p.tipsOn} onChange={(tipsOn) => setProfile({ tipsOn })} />
          <SwitchRow label="小羊动画" on={p.sheepMotion !== false} onChange={(sheepMotion) => setProfile({ sheepMotion })} />
        </div>
      </Group>
      <Goals s={s} set={set} open={goals} onClose={() => setGoals(false)} />
    </div>
  );
}
