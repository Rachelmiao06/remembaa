"use client";
// Today, at /. The data, the rules and the sheets for "not sure", "later" and the photo are shared with
// the earlier Today (src/features/today); the layout and the type are its own.
import { useEffect, useMemo, useState } from "react";
import { greeting2, C } from "./content";
import { Shell2 } from "./calm";
import { Header2 } from "./Header2";
import { ItemSheet2, ReminderNote, VerifySheet } from "./Sheets2";
import { Timeline2 } from "./Timeline2";
import type { Row2Actions } from "./Row2";
import { SavedNotice2 } from "./SavedNotice2";
import { Unplaced2 } from "./Unplaced2";
import { nextLabel, T, type DayPart } from "@/features/today/content";
import { PhotoOverlay, UnsureSheet, type SheetRecord } from "@/features/today/ItemSheet";
import { buildDay, type RowVM } from "@/features/today/model";
import { SnoozeSheet } from "@/features/today/Reminders";
import type { Ack } from "@/features/today/Timeline";
import { useNow } from "@/features/today/useNow";
import { openReminders, reminderStateOf } from "@/lib/day";
import { shiftDate } from "@/lib/intake";
import { tipsFor } from "@/lib/literacy";
import { snoozeChoices, tooLateToSnooze } from "@/lib/reminders";
import { resumeOnboardingHref, resumeStep } from "@/lib/resume";
import { deliverReminders, dismissReminder, mark, moveItem, snoozeReminder, unmark, updateProfile, useStore } from "@/lib/store";
import type { MomentId } from "@/lib/supplements";

export function Today2() {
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
  const [verifyId, setVerifyId] = useState<string | null>(null);
  const [openIds, setOpenIds] = useState<string[]>([]);
  /** The group last ticked in while it was on top. It stays on top until something else falls due. */
  const [stayId, setStayId] = useState<string | null>(null);

  const day = useMemo(() => buildDay(state, date, today, hhmm), [state, date, today, hhmm]);

  /* Simulated delivery, exactly as on the current Today: noted as shown so the caps hold, drawn in the page. */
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
  const allDone = mode === "today" && total > 0 && day.recorded === total;

  /* Which group is on top: the one with something due now, else the one just ticked in, else the first with anything open. */
  const periodOf = (key: string | null) => (key ? day.periods.find((p) => p.rows.some((r) => r.key === key))?.id ?? null : null);
  const dueId = periodOf(day.focusKey);
  const topId = !live ? null
    : dueId ?? (stayId && day.periods.some((p) => p.id === stayId) ? stayId : day.periods.find((p) => p.rows.some((r) => !r.record))?.id ?? null);

  function shift(days: number) {
    setOffset((o) => o + days);
    setConfirmKey(null);
    setAck(null);
    setExplainKey(null);
    setOpenIds([]);
    setStayId(null);
  }

  /** Record one item. When that finishes a period today: one line, then at most one extra. */
  function record(r: RowVM, value: "taken" | "skipped" | "unsure") {
    if (!today || mode === "future") return;
    mark(date, r.key, value, today);
    setConfirmKey(null);
    if (mode !== "today") return;
    if (r.slot.momentId === topId) setStayId(topId);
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

  const actions: Row2Actions = {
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
    onVerify: (r) => setVerifyId(r.id),
  };

  /* The sheet of one row: the explanation, and what else can be recorded for this occurrence. */
  const explain = explainKey ? day.rows.find((r) => r.key === explainKey) ?? null : null;
  const then = (run: (r: RowVM) => void) => () => { if (explain) run(explain); setExplainKey(null); };
  const explainRecord: SheetRecord | null = explain && !explain.record && mode !== "future" ? {
    skipLabel: mode === "past" ? T.skipPast : T.skip,
    onSkip: then((r) => record(r, "skipped")),
    onUnsure: explain.status !== "upcoming" ? then((r) => setUnsure(r)) : undefined,
    /* Also with reminders off: the sheet then says so and offers to turn them on. */
    onLater: mode === "today" && !explain.snoozedUntil && !explain.silentTonight && (explain.status === "due" || explain.status === "overdue")
      ? then((r) => setSnoozeFor(r.slot.momentId)) : undefined,
  } : null;

  const hour = Number(hhmm.slice(0, 2));
  const part: DayPart = mode !== "today" ? mode : allDone ? "done" : hour < 11 ? "morning" : hour < 17 ? "afternoon" : "evening";
  const callName = state.who === "other" && state.callName.trim() ? state.callName.trim() : null;

  const first = day.firstTime ?? "";
  const upcoming = day.rows.find((r) => !r.record && r.status === "upcoming");
  const summary = !now || total === 0 ? "" : mode === "past" ? C.past : mode === "future" ? C.future
    : allDone ? `${C.progress(total, total)} · ${C.doneNext(first)}`
    : day.recorded > 0 ? `${C.progress(day.recorded, total)}${upcoming ? ` · ${C.nextAt(nextLabel(upcoming.slot.time, remindersOn, state.profile.quietAfter), upcoming.slot.time)}` : ""}`
    : C.planned(total, day.periods.length);
  const end = mode === "past" ? T.endPast : mode === "future" ? T.endFuture : allDone ? T.endDone(first) : T.endToday;

  const snooze = (r: { momentId: MomentId | null }, c: Parameters<typeof snoozeReminder>[1]) => { if (r.momentId) snoozeReminder(r.momentId, c, { date: today, time: hhmm }); };
  const inTop = reminders.filter((r) => r.momentId !== null && r.momentId === topId);
  const others = reminders.filter((r) => !inTop.includes(r));

  return (
    <Shell2 tab="today">
      <SavedNotice2 s={state} />
      <Header2
        date={date}
        isToday={mode === "today"}
        setup={state.onboarded ? null : { href: resumeOnboardingHref(state), label: resumeStep(state) === "add" ? T.setup : C.setupMore }}
        sample={!state.onboarded || state.photo === "sample"}
        greeting={now ? greeting2(part, callName) : ""}
        summary={summary}
        pose={mode === "today" && ack ? "note" : allDone || mode === "past" ? "sleep" : "wait"}
        word={now && mode === "today" && hour < 11 ? C.sheepMorning : ""}
        onShift={shift}
        onToday={() => shift(-offset)}
      />
      <ReminderNote reminders={others} onSnooze={snooze} onClose={(r) => dismissReminder(r, today)} className="mx-5 mt-3" />
      {mode === "past" ? null : <Unplaced2 items={day.unplaced} moments={day.moments} onPlace={(id, to) => { if (today) moveItem(id, to, today); }} />}
      {/* With nothing placed yet, the list above is the whole day: "nothing being taken" would be untrue. */}
      {day.periods.length > 0 || day.unplaced.length === 0 ? <Timeline2
        day={day}
        mode={mode}
        topId={topId}
        topDue={dueId !== null && dueId === topId}
        openIds={openIds}
        onToggle={(id) => setOpenIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]))}
        confirmKey={confirmKey}
        ack={mode === "today" ? ack : null}
        topNote={<ReminderNote reminders={inTop} onSnooze={snooze} onClose={(r) => dismissReminder(r, today)} className="my-2" />}
        end={end}
        actions={actions}
      /> : null}
      <ItemSheet2 row={explain} state={state} record={explainRecord} onVerify={(r) => { setExplainKey(null); setVerifyId(r.id); }} onClose={() => setExplainKey(null)} />
      <VerifySheet id={verifyId} state={state} onClose={() => setVerifyId(null)} />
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
    </Shell2>
  );
}
