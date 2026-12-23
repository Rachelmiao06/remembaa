"use client";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/features/shell/AppShell";
import { deliverReminders, dismissReminder, mark, moveItem, snoozeReminder, unmark, updateProfile, useStore } from "@/lib/store";
import { openReminders, reminderStateOf } from "@/lib/day";
import { shiftDate } from "@/lib/intake";
import { resumeOnboardingHref } from "@/lib/resume";
import { tipsFor } from "@/lib/literacy";
import { snoozeChoices, tooLateToSnooze } from "@/lib/reminders";
import type { MomentId } from "@/lib/supplements";
import { greeting, nextLabel, T, type DayPart } from "./content";
import { Header } from "./Header";
import { ExplainSheet, PhotoOverlay, UnsureSheet, type SheetRecord } from "./ItemSheet";
import { buildDay, type RowVM } from "./model";
import { ReminderBand, SnoozeSheet } from "./Reminders";
import type { RowActions } from "./Row";
import { SavedNotice } from "./SavedNotice";
import { Timeline, type Ack } from "./Timeline";
import { Unplaced } from "./Unplaced";
import { useNow } from "./useNow";

export function Today() {
  const state = useStore();
  const now = useNow();
  const today = now?.today ?? "";
  const hhmm = now?.hhmm ?? "00:00";
  const [offset, setOffset] = useState(0);
  const date = today ? shiftDate(today, offset) : "";
  const mode = offset === 0 ? "today" : offset < 0 ? "past" : "future";

  const [confirmKey, setConfirmKey] = useState<string | null>(null);
  const [ack, setAck] = useState<Ack | null>(null);
  const [familyShown, setFamilyShown] = useState(false);
  const [explainKey, setExplainKey] = useState<string | null>(null);
  const [unsure, setUnsure] = useState<RowVM | null>(null);
  const [photoId, setPhotoId] = useState<string | null>(null);
  const [snoozeFor, setSnoozeFor] = useState<MomentId | null>(null);

  const day = useMemo(() => buildDay(state, date, today, hhmm), [state, date, today, hhmm]);

  /*
   * Simulated delivery. While today is on screen, whatever the reminder rules say is due now is
   * noted as shown (so the caps hold) and drawn in the band below. No notification leaves the page.
   */
  const remindersOn = state.profile.remindersOn;
  const live = mode === "today" && today !== "";
  useEffect(() => {
    if (live && remindersOn) deliverReminders({ date: today, time: hhmm });
  }, [state, live, remindersOn, today, hhmm]);
  const reminders = useMemo(() => (live ? openReminders(state, { date: today, time: hhmm }) : []), [state, live, today, hhmm]);
  const snoozeOptions = useMemo(
    () => (snoozeFor && today ? snoozeChoices(reminderStateOf(state, today), snoozeFor, { date: today, time: hhmm }) : []),
    [state, today, hhmm, snoozeFor],
  );
  const snoozeLate = snoozeFor !== null && today !== "" && tooLateToSnooze(reminderStateOf(state, today), snoozeFor, { date: today, time: hhmm });
  const total = day.rows.length;
  const kinds = new Set(day.rows.map((r) => r.id)).size;
  const allDone = mode === "today" && total > 0 && day.recorded === total;

  function shift(days: number) {
    setOffset((o) => o + days);
    setConfirmKey(null);
    setAck(null);
    setExplainKey(null);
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
    onLater: (r) => setSnoozeFor(r.slot.momentId),
    onExplain: (r) => setExplainKey(r.key),
    onPhoto: setPhotoId,
    onUndo: (r) => {
      unmark(date, r.key);
      setConfirmKey(null);
      if (ack?.periodId === r.slot.momentId) setAck(null);
    },
    onToTaken: (r) => record(r, "taken"),
    onKeep: () => setConfirmKey(null),
  };

  /* The sheet of one row: the explanation, and what else can be recorded for this occurrence. */
  const explain = explainKey ? day.rows.find((r) => r.key === explainKey) ?? null : null;
  const then = (run: (r: RowVM) => void) => () => { if (explain) run(explain); setExplainKey(null); };
  const explainRecord: SheetRecord | null = explain && !explain.record && mode !== "future" ? {
    skipLabel: mode === "past" ? T.skipPast : T.skip,
    onSkip: then((r) => record(r, "skipped")),
    onUnsure: explain.status !== "upcoming" ? then((r) => setUnsure(r)) : undefined,
    onLater: remindersOn && mode === "today" && !explain.snoozedUntil && !explain.silentTonight && (explain.status === "due" || explain.status === "overdue")
      ? then((r) => setSnoozeFor(r.slot.momentId)) : undefined,
  } : null;

  const hour = Number(hhmm.slice(0, 2));
  const part: DayPart = mode !== "today" ? mode : allDone ? "done" : hour < 11 ? "morning" : hour < 17 ? "afternoon" : "evening";
  const callName = state.who === "other" && state.callName.trim() ? state.callName.trim() : null;

  const open = day.rows.filter((r) => !r.record);
  const dueNow = open.find((r) => r.status === "due");
  const upcoming = open.find((r) => r.status === "upcoming");
  const next = !now || total === 0 ? null
    : dueNow ? { label: T.now, time: dueNow.slot.time }
    : upcoming ? { label: nextLabel(upcoming.slot.time, remindersOn, state.profile.quietAfter), time: upcoming.slot.time }
    : { label: T.tomorrow, time: day.firstTime ?? "" };

  const first = day.firstTime ?? "";
  const sub = total === 0 ? "" : mode === "past" ? T.subPast : mode === "future" ? T.subFuture
    : allDone ? T.subDone(first) : day.recorded > 0 ? T.subSome(day.recorded, total - day.recorded) : T.subNone(kinds, day.periods.length);
  const end = mode === "past" ? T.endPast : mode === "future" ? T.endFuture : allDone ? T.endDone(first) : T.endToday;

  return (
    <AppShell tab="today">
      <SavedNotice s={state} />
      <Header
        date={date}
        isToday={mode === "today"}
        setupHref={state.onboarded ? null : resumeOnboardingHref(state)}
        greeting={greeting(part, callName)}
        sub={sub}
        next={next}
        pose={mode === "today" && ack ? "note" : allDone || mode === "past" ? "sleep" : "wait"}
        morning={!!now && mode === "today" && hour < 11}
        onShift={shift}
        onToday={() => shift(-offset)}
      />
      <ReminderBand
        reminders={reminders}
        onSnooze={(r, c) => { if (r.momentId) snoozeReminder(r.momentId, c, { date: today, time: hhmm }); }}
        onClose={(r) => dismissReminder(r, today)}
      />
      <Unplaced items={day.unplaced} moments={day.moments} onPlace={(id, to) => { if (today) moveItem(id, to, today); }} />
      {/* With nothing placed yet, the list above is the whole day: "nothing being taken" would be untrue. */}
      {day.periods.length > 0 || day.unplaced.length === 0
        ? <Timeline day={day} kinds={kinds} mode={mode} confirmKey={confirmKey} ack={mode === "today" ? ack : null} end={end} actions={actions} />
        : null}
      <ExplainSheet row={explain} state={state} record={explainRecord} onClose={() => setExplainKey(null)} />
      <SnoozeSheet
        open={snoozeFor !== null}
        label={day.periods.find((p) => p.id === snoozeFor)?.label ?? ""}
        remindersOn={remindersOn}
        choices={snoozeOptions}
        late={snoozeLate ? state.profile.quietAfter : null}
        onPick={(c) => { if (snoozeFor) snoozeReminder(snoozeFor, c, { date: today, time: hhmm }); setSnoozeFor(null); }}
        onTurnOn={() => { updateProfile({ remindersOn: true }); setSnoozeFor(null); }}
        onClose={() => setSnoozeFor(null)}
      />
      <UnsureSheet
        id={unsure?.id ?? null}
        state={state}
        onMark={() => { if (unsure) record(unsure, "unsure"); setUnsure(null); }}
        onTaken={() => { if (unsure) record(unsure, "taken"); setUnsure(null); }}
        onClose={() => setUnsure(null)}
      />
      <PhotoOverlay id={photoId} name={photoId ? state.items[photoId]?.name ?? "" : ""} onClose={() => setPhotoId(null)} />
    </AppShell>
  );
}
