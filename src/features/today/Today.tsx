"use client";
import { useMemo, useState } from "react";
import { AppShell } from "@/features/shell/AppShell";
import { mark, unmark, updateProfile, useStore } from "@/lib/store";
import { shiftDate } from "@/lib/intake";
import { tipsFor } from "@/lib/literacy";
import { greeting, T, type DayPart } from "./content";
import { Header } from "./Header";
import { ExplainSheet, PhotoOverlay, UnsureSheet } from "./ItemSheet";
import { buildDay, type RowVM } from "./model";
import type { RowActions } from "./Row";
import { Timeline, type Ack } from "./Timeline";
import { useNow } from "./useNow";

const NONE: ReadonlySet<string> = new Set();

export function Today() {
  const state = useStore();
  const now = useNow();
  const today = now?.today ?? "";
  const hhmm = now?.hhmm ?? "00:00";
  const [offset, setOffset] = useState(0);
  const date = today ? shiftDate(today, offset) : "";
  const mode = offset === 0 ? "today" : offset < 0 ? "past" : "future";

  /* "Later" is a visible note for this visit only; there is no timer behind it. */
  const [snoozed, setSnoozed] = useState<ReadonlySet<string>>(NONE);
  const [confirmKey, setConfirmKey] = useState<string | null>(null);
  const [ack, setAck] = useState<Ack | null>(null);
  const [familyShown, setFamilyShown] = useState(false);
  const [explainId, setExplainId] = useState<string | null>(null);
  const [unsure, setUnsure] = useState<RowVM | null>(null);
  const [photoId, setPhotoId] = useState<string | null>(null);

  const day = useMemo(() => buildDay(state, date, today, hhmm, mode === "today" ? snoozed : NONE), [state, date, today, hhmm, mode, snoozed]);
  const total = day.rows.length;
  const kinds = new Set(day.rows.map((r) => r.id)).size;
  const allDone = mode === "today" && total > 0 && day.recorded === total;

  function shift(days: number) {
    setOffset((o) => o + days);
    setConfirmKey(null);
    setAck(null);
  }

  /** Record one item. When that finishes a period today: one line, then at most one extra. */
  function record(r: RowVM, value: "taken" | "skipped" | "unsure") {
    if (!today || mode === "future") return;
    mark(date, r.key, value, today);
    setConfirmKey(null);
    if (mode !== "today") return;
    const period = day.periods.find((p) => p.id === r.slot.momentId);
    const finishes = !!period && !r.record && period.rows.every((x) => x.key === r.key || x.record);
    if (!finishes) return;
    let extra: Ack["extra"] = null;
    const note = state.profile.familyNote.trim();
    if (note && !familyShown) {
      extra = { kind: "family", text: note };
      setFamilyShown(true);
    } else if (state.profile.tipsOn) {
      const tip = tipsFor(day.rows.map((x) => x.id), state.profile.seenTips)[0];
      if (tip) {
        extra = { kind: "tip", question: tip.question, answer: tip.answer, source: tip.source.name };
        updateProfile({ seenTips: [...state.profile.seenTips, tip.id] });
      }
    }
    setAck({ periodId: period.id, extra });
  }

  const actions: RowActions = {
    onCheck: (r) => (r.record ? setConfirmKey(r.key) : record(r, "taken")),
    onSkip: (r) => record(r, "skipped"),
    onUnsure: (r) => setUnsure(r),
    onLater: (r) => setSnoozed((s) => new Set(s).add(r.key)),
    onExplain: setExplainId,
    onPhoto: setPhotoId,
    onUndo: (r) => {
      unmark(date, r.key);
      setConfirmKey(null);
      if (ack?.periodId === r.slot.momentId) setAck(null);
    },
    onToTaken: (r) => record(r, "taken"),
    onKeep: () => setConfirmKey(null),
  };

  const hour = Number(hhmm.slice(0, 2));
  const part: DayPart = mode !== "today" ? mode : allDone ? "done" : hour < 11 ? "morning" : hour < 17 ? "afternoon" : "evening";
  const callName = state.who === "other" && state.callName.trim() ? state.callName.trim() : null;

  const open = day.rows.filter((r) => !r.record);
  const dueNow = open.find((r) => r.status === "due");
  const upcoming = open.find((r) => r.status === "upcoming");
  const next = !now || total === 0 ? null
    : dueNow ? { label: T.now, time: dueNow.slot.time }
    : upcoming ? { label: T.nextReminder, time: upcoming.slot.time }
    : { label: T.tomorrow, time: day.firstTime ?? "" };

  const first = day.firstTime ?? "";
  const sub = total === 0 ? "" : mode === "past" ? T.subPast : mode === "future" ? T.subFuture
    : allDone ? T.subDone(first) : day.recorded > 0 ? T.subSome(day.recorded, total - day.recorded) : T.subNone(kinds, day.periods.length);
  const end = mode === "past" ? T.endPast : mode === "future" ? T.endFuture : allDone ? T.endDone(first) : T.endToday;

  return (
    <AppShell tab="today">
      <Header
        date={date}
        isToday={mode === "today"}
        onboarded={state.onboarded}
        greeting={greeting(part, callName)}
        sub={sub}
        next={next}
        pose={mode === "today" && ack ? "note" : allDone || mode === "past" ? "sleep" : "wait"}
        onShift={shift}
        onToday={() => shift(-offset)}
      />
      <Timeline day={day} kinds={kinds} mode={mode} confirmKey={confirmKey} ack={mode === "today" ? ack : null} end={end} actions={actions} />
      <ExplainSheet id={explainId} state={state} onClose={() => setExplainId(null)} />
      <UnsureSheet
        id={unsure?.id ?? null}
        state={state}
        onMark={() => { if (unsure) record(unsure, "unsure"); setUnsure(null); }}
        onTaken={() => { if (unsure) record(unsure, "taken"); setUnsure(null); }}
        onClose={() => setUnsure(null)}
      />
      <PhotoOverlay id={photoId} name={photoId ? state.items[photoId].name : ""} onClose={() => setPhotoId(null)} />
    </AppShell>
  );
}
