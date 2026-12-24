"use client";
import { wall } from "@/lib/night";
import { useState } from "react";
import { DayMark, DAY_MARK_LABELS, TextAction } from "@/components/ui";
import { Group, TextButton, TYPE } from "@/features/secondary/controls";
import { slotsOn } from "@/lib/day";
import { dateKey, dayStatus, historyOf, slotKey, type Slot } from "@/lib/intake";
import { mark, unmark, type State } from "@/lib/store";
import { ITEM, MARKS, MARK_LABEL, MOMENT_LABEL, WEEKDAY_ROW, recordTime, zhDate } from "./content";
import { Block, Choice, Choices, INPUT, SubView, ViewTitle } from "./parts";

/** What a day is measured against. The same answer Today gives for that day: see `slotsOn` in src/lib/day.ts. */
export const slotsFor: (s: State, date: string) => Slot[] = slotsOn;

const nameOf = (s: State, id: string) => s.items[id]?.name ?? id;

function recordLine(date: string, rec: { mark: keyof typeof MARK_LABEL; at: string; edited?: boolean } | undefined): string {
  if (!rec) return "没记";
  const time = recordTime(date, rec.at);
  return `${MARK_LABEL[rec.mark]}${time ? ` ${time}` : ""}${rec.edited ? "，后来补记的" : ""}`;
}

function DayRecords({ s, date, today }: { s: State; date: string; today: string }) {
  const slots = slotsFor(s, date);
  if (slots.length === 0) return <p className="mt-[14px] text-ink-soft">这一天没有安排。</p>;
  return (
    <ul>
      {slots.map((slot) => {
        const key = slotKey(slot.momentId, slot.id);
        const rec = s.intake[date]?.[key];
        const name = nameOf(s, slot.id);
        const time = rec ? recordTime(date, rec.at) : null;
        return (
          <li key={key} className="border-b-(length:--hairline) border-line-soft py-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-display text-name font-black">{name}</h3>
              <span className="type-latin shrink-0 text-ink-soft">{wall(slot.time)}</span>
            </div>
            <p className="text-ink-soft">{MOMENT_LABEL[slot.momentId] ?? ""} · {recordLine(date, rec)}</p>
            <Choices label={`${name}，${MOMENT_LABEL[slot.momentId] ?? ""}`}>
              {MARKS.map((m) => (
                <Choice key={m} on={rec?.mark === m} onPress={() => (rec?.mark === m ? unmark(date, key) : mark(date, key, m, today))}>{MARK_LABEL[m]}</Choice>
              ))}
            </Choices>
            {rec?.mark === "taken" ? (
              <label className="mt-3 flex items-center gap-3">
                <span className="shrink-0">实际是几点吃的</span>
                <input
                  type="time"
                  value={time ?? ""}
                  onChange={(e) => { if (e.target.value) mark(date, key, "taken", today, new Date(`${date}T${e.target.value}:00`).toISOString()); }}
                  className={`${INPUT} w-auto`}
                />
              </label>
            ) : null}
            {rec ? <TextAction onPress={() => unmark(date, key)} className="text-ink-soft">记错了，清掉这条<span className="sr-only">：{name}</span></TextAction> : null}
          </li>
        );
      })}
    </ul>
  );
}

/** The month, one pen mark a day. A record, not a score. */
export function Calendar({ s, today, onBack }: { s: State; today: string | null; onBack: () => void }) {
  const [offset, setOffset] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  if (!today) return <SubView onBack={onBack}><ViewTitle kicker="我的记录">这个月</ViewTitle></SubView>;
  const [ty, tm] = today.split("-").map(Number);
  const first = new Date(ty, tm - 1 + offset, 1);
  const y = first.getFullYear();
  const m = first.getMonth();
  const lead = (first.getDay() + 6) % 7;
  const count = new Date(y, m + 1, 0).getDate();
  const dates = Array.from({ length: count }, (_, i) => dateKey(new Date(y, m, i + 1)));
  const selected = picked && picked.startsWith(dates[0].slice(0, 7)) ? picked : offset === 0 ? today : null;
  return (
    <SubView onBack={onBack} meta={`${y}`}>
      <ViewTitle kicker="我的记录">{m + 1} 月</ViewTitle>
      <p className="px-[26px] pt-[22px] text-center font-display text-tab leading-[1.6]">记了什么就是什么。没记的不算漏，想起来随时补。</p>
      <div className="mt-4 flex justify-between px-5">
        <TextAction onPress={() => setOffset(offset - 1)}>‹ 上个月</TextAction>
        {offset < 0 ? <TextAction onPress={() => setOffset(offset + 1)}>下个月 ›</TextAction> : null}
      </div>
      <div className="px-2">
        <div className="grid grid-cols-7 text-center text-small text-ink-soft" aria-hidden="true">
          {WEEKDAY_ROW.map((w) => <span key={w} className="py-1">{w}</span>)}
        </div>
        <ul className="grid grid-cols-7 border-t-(length:--hairline) border-ink text-center">
          {Array.from({ length: lead }, (_, i) => <li key={`lead-${i}`} aria-hidden="true" />)}
          {dates.map((date, i) => {
            const future = date > today;
            const status = dayStatus(s.intake, date, slotsFor(s, date));
            const on = date === selected;
            const face = (
              <>
                <span className={`block font-numeral text-name lining-nums ${date === today ? "font-[weight:var(--numeral-strong)]" : "font-normal"} ${future ? "text-ink-soft" : ""}`}>{i + 1}</span>
                {future ? <span className="block size-[22px]" /> : <DayMark kind={status} className="mx-auto mt-0.5 size-[22px]" />}
              </>
            );
            return (
              <li key={date} className={date === today ? "-mt-(--bar) border-t-(length:--bar) border-ink" : ""}>
                {future ? (
                  <span className="block min-h-[64px] pt-1.5" aria-label={`${zhDate(date)}，还没到`}>{face}</span>
                ) : (
                  <button
                    type="button"
                    aria-pressed={on}
                    aria-label={`${zhDate(date)}，${DAY_MARK_LABELS[status]}`}
                    onClick={() => setPicked(date)}
                    className={`block min-h-[64px] w-full rounded-flat border-(length:--rule) bg-transparent pt-1.5 pb-1 text-ink focus-visible:-outline-offset-2 ${on ? "border-ink" : "border-transparent"}`}
                  >
                    {face}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1 text-meta text-ink-soft" aria-hidden="true">
          {(["complete", "partial", "skipped", "unrecorded", "none"] as const).map((k) => (
            <span key={k} className="inline-flex items-center gap-[3px] whitespace-nowrap"><DayMark kind={k} className="size-[15px]" />{DAY_MARK_LABELS[k]}</span>
          ))}
        </p>
      </div>
      {selected ? (
        <Block title={selected === today ? "今天" : zhDate(selected)} meta={selected === today ? zhDate(selected) : undefined}>
          <div aria-live="polite"><DayRecords s={s} date={selected} today={today} /></div>
        </Block>
      ) : (
        <p className="px-5 pt-6 text-ink-soft">点一天，看那天记了什么，也可以补一笔或者改一笔。</p>
      )}
    </SubView>
  );
}

/** Every record of one supplement, newest first. Still here after it is archived. */
export function SupplementHistory({ s, id, openCalendar }: { s: State; id: string; openCalendar: () => void }) {
  const [all, setAll] = useState(false);
  const records = historyOf(s.intake, id);
  const shown = all ? records : records.slice(0, 5);
  return (
    <Group title={ITEM.history}>
      {records.length === 0 ? <p className={`mt-2 ${TYPE.secondary}`}>{ITEM.historyNone}</p> : null}
      <ul className="mt-1">
        {shown.map((r) => (
          <li key={`${r.date}-${r.momentId}`} className="flex items-baseline justify-between gap-3 py-2 lining-nums">
            <span className={TYPE.body}>{zhDate(r.date)} {MOMENT_LABEL[r.momentId] ?? ""}</span>
            <span className={`shrink-0 text-right ${TYPE.secondary}`}>{recordLine(r.date, r.record)}</span>
          </li>
        ))}
      </ul>
      <p className="flex flex-wrap gap-x-5">
        {records.length > shown.length ? <TextButton onPress={() => setAll(true)}>{ITEM.historyAll(records.length)}</TextButton> : null}
        <TextButton onPress={openCalendar}>{ITEM.historyCalendar}</TextButton>
      </p>
    </Group>
  );
}
