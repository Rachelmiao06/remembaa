"use client";
// Today, at /. The data, the rules and the sheets for "not sure", "later" and the photo are shared with
// the earlier Today (src/features/today); the layout and the type are its own.
import { useEffect, useMemo, useState } from "react";
import { greeting2, helloAt, C } from "./content";
import { sheetOptions } from "./options";
import { NotToday, PlanNotes } from "@/features/planning/PlanNotes";
import { Quiet, Shell2 } from "./calm";
import { Header2 } from "./Header2";
import { Detail } from "@/features/detail/Detail";
import type { DetailAt } from "@/features/detail/marks";
import { Reader } from "@/features/reading/Reader";
import { useDirections } from "@/features/dose/load";
import { ReminderNote, VerifySheet } from "./Sheets2";
import { asksYesterday, linkedPeriod, momentIn } from "./link";
import { Timeline2, TOP_GROUP } from "./Timeline2";
import type { Row2Actions } from "./Row2";
import { SavedNotice2 } from "./SavedNotice2";
import { Unplaced2 } from "./Unplaced2";
import { forgetUntick, mayUntick, tickTime } from "./taps";
import { nextLabel, T } from "@/features/today/content";
import { UnsureSheet, type SheetRecord } from "@/features/today/ItemSheet";
import { buildDay, type RowVM } from "@/features/today/model";
import { SnoozeSheet } from "@/features/today/Reminders";
import type { Ack } from "@/features/today/Timeline";
import { useDayInForce } from "@/features/today/useNow";
import { motionOf, poseOf } from "@/features/sheep/cues";
import { useCue } from "@/features/sheep/useCue";
import { onPhone } from "@/native/bridge";
import { PHONE } from "@/native/content";
import { lockOf } from "@/native/plan";
import { ReminderOffer } from "@/native/ReminderOffer";
import { ReminderSetup } from "@/native/ReminderSetup";
import { closeReminderSetup, openReminderSetup, useReminderSetup } from "@/native/setup";
import { hourPart } from "@/lib/daypart";
import { answers, isSample, notPlannedOn, openReminders, reminderStateOf, scheduleState } from "@/lib/day";
import { ruleOf } from "@/lib/first-day";
import { shiftDate } from "@/lib/intake";
import { quietFor, wall } from "@/lib/night";
import { tipsFor } from "@/lib/literacy";
import { marksOf } from "@/lib/marks";
import { snoozeChoices, tooLateToSnooze } from "@/lib/reminders";
import { deliverReminders, dismissReminder, mark, moveItem, setPerDay, snoozeReminder, unmark, updateProfile, useStore } from "@/lib/store";
import type { MomentId } from "@/lib/supplements";
import { NO_RULE } from "@/lib/timing";

export function Today2() {
  const state = useStore();
  /** Only inside the iPhone app: the question before reminders are first turned on. */
  const asking = useReminderSetup();
  const now = useDayInForce(state);
  const today = now?.today ?? "";
  const hhmm = now?.hhmm ?? "00:00";
  const [offset, setOffset] = useState(0);
  const date = today ? shiftDate(today, offset) : "";
  const mode = offset === 0 ? "today" : offset < 0 ? "past" : "future";

  const [confirmKey, setConfirmKey] = useState<string | null>(null);
  const [ack, setAck] = useState<Ack | null>(null);
  const [familyShown, setFamilyShown] = useState(false);
  /** The supplement whose page is open: the occurrence it was opened from, when there is one, and where it opens. */
  const [detail, setDetail] = useState<{ id: string; key: string | null; at: DetailAt } | null>(null);
  const [unsure, setUnsure] = useState<RowVM | null>(null);
  const [snoozeFor, setSnoozeFor] = useState<MomentId | null>(null);
  const [verifyId, setVerifyId] = useState<string | null>(null);
  /** The group last ticked in while it was on top. It stays on top until something else falls due. */
  const [stayId, setStayId] = useState<string | null>(null);

  /** The group of yesterday evening a reminder led to after midnight. */
  const [lateGroup, setLateGroup] = useState<string | null>(null);
  /** The moment a calendar reminder linked to, and the day it was opened: tomorrow it means nothing. */
  const [link, setLink] = useState<{ moment: string; date: string } | null>(null);
  useEffect(() => {
    if (!today) return;
    const id = window.setTimeout(() => {
      const moment = momentIn(window.location.search);
      if (asksYesterday(window.location.search, today)) {
        /* Used once: the address is then plain again, so a reload or the next midnight does not lead back here. */
        window.history.replaceState(window.history.state, "", window.location.pathname);
        setOffset(-1);
        setLateGroup(moment);
        return;
      }
      /* Its day is today still, in the night: the address must not lead back here once the morning comes. */
      if (moment && new URLSearchParams(window.location.search).has("day")) window.history.replaceState(window.history.state, "", `${window.location.pathname}?moment=${encodeURIComponent(moment)}`);
      setLink((old) => (old?.moment === moment ? old : moment ? { moment, date: today } : null));
    }, 0);
    return () => window.clearTimeout(id);
  }, [today]);
  const { cue, n: cueKey, play, stop } = useCue();

  const day = useMemo(() => buildDay(state, date, today, hhmm), [state, date, today, hhmm]);
  /* Only while something waits for a time: what its label says helps to choose one. */
  const labels = useDirections(day.unplaced.length > 0);
  const reasonFor = (id: string) => { const why = labels.x || labels.failed ? ruleOf(state, id, labels.x).reason : NO_RULE; return why === NO_RULE ? null : why; };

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

  /* A new day while the page was open: back to today, and nothing half-done from yesterday can be recorded under it. */
  const [seenDay, setSeenDay] = useState(today);
  if (today !== seenDay) {
    setSeenDay(today);
    if (seenDay) {
      setOffset(0);
      setLateGroup(null);
      setConfirmKey(null);
      setAck(null);
      setDetail(null);
      setUnsure(null);
      setSnoozeFor(null);
      setStayId(null);
      setFamilyShown(false);
    }
  }
  const allDone = mode === "today" && total > 0 && day.recorded === total;

  /* Which group is on top: the one a reminder linked to, else the one with something due now, else the one just ticked in, else the first with anything open. */
  const periodOf = (key: string | null) => (key ? day.periods.find((p) => p.rows.some((r) => r.key === key))?.id ?? null : null);
  const dueId = periodOf(day.focusKey);
  const linkedId = live && link?.date === today ? linkedPeriod(link.moment, day.periods) : null;
  const topId = !live ? null
    : linkedId ?? dueId ?? (stayId && day.periods.some((p) => p.id === stayId) ? stayId : day.periods.find((p) => p.rows.some((r) => !r.record))?.id ?? null);

  const finishId = mode === "past" ? lateGroup : linkedId ?? dueId;

  /* A reminder's group is on top by now. If something longer stands above it, bring it into view. */
  useEffect(() => {
    if (linkedId) document.getElementById(TOP_GROUP)?.scrollIntoView({ block: "nearest" });
  }, [linkedId]);

  function shift(days: number) {
    stop();
    setLateGroup(null);
    setLink(null);
    setOffset((o) => o + days);
    setConfirmKey(null);
    setAck(null);
    setDetail(null);
    setStayId(null);
  }

  /** One tap for what is still open in a group. Each gets its own record, exactly as if it had been ticked by itself. */
  function finishGroup(id: string) {
    const period = day.periods.find((p) => p.id === id);
    const open = period?.rows.filter((r) => !r.record) ?? [];
    if (!today || mode === "future" || !period || open.length === 0) return;
    for (const r of open) mark(date, r.key, "taken", today, tickTime(date, r.key));
    setConfirmKey(null);
    setLateGroup(null);
    if (mode !== "today") return;
    if (id === topId) setStayId(topId);
    play({ mark: "taken", finishes: true });
    celebrate(period);
  }

  /** Record one item. When that finishes a period today: one line, then at most one extra. */
  function record(r: RowVM, value: "taken" | "skipped" | "unsure") {
    if (!today || mode === "future") return;
    /* Ticked again soon after taking the tick off: the earlier record comes back with its own time. */
    let at: string | undefined;
    if (value === "taken") at = tickTime(date, r.key);
    else forgetUntick();
    mark(date, r.key, value, today, at);
    setConfirmKey(null);
    if (mode !== "today") return;
    if (r.slot.momentId === topId) setStayId(topId);
    const period = day.periods.find((p) => p.id === r.slot.momentId);
    const finishes = !!period && !r.record && period.rows.every((x) => x.key === r.key || x.record);
    /* The record is kept by now; the sheep only answers it. */
    play({ mark: value, finishes });
    if (finishes) celebrate(period);
  }

  function celebrate(period: { id: string }) {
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
    /* A tick is taken off by tapping it again, without a question. Only "skipped" and "unsure" still ask, because they can also become "taken". */
    onCheck: (r) => {
      if (!r.record) return record(r, "taken");
      if (r.record.mark !== "taken") return setConfirmKey(r.key);
      if (!mayUntick(date, r.key, r.record.at)) return;
      actions.onUndo(r);
    },
    onSkip: (r) => record(r, "skipped"),
    onUnsure: (r) => setUnsure(r),
    onLater: (r) => setSnoozeFor(r.slot.momentId),
    onOpen: (r, at) => setDetail({ id: r.id, key: r.key, at }),
    onUndo: (r) => {
      unmark(date, r.key);
      setConfirmKey(null);
      if (ack?.periodId === r.slot.momentId) setAck(null);
    },
    onToTaken: (r) => record(r, "taken"),
    onKeep: () => setConfirmKey(null),
    onVerify: (r) => setVerifyId(r.id),
  };

  /* What else can be recorded for the occurrence the open page came from. */
  const explain = detail?.key ? day.rows.find((r) => r.key === detail.key) ?? null : null;
  const then = (run: (r: RowVM) => void) => () => { if (explain) run(explain); setDetail(null); };
  const offered = explain ? sheetOptions(explain, mode) : [];
  const explainRecord: SheetRecord | null = offered.length > 0 ? {
    skipLabel: mode === "past" ? T.skipPast : T.skip,
    onSkip: offered.includes("skip") ? then((r) => record(r, "skipped")) : undefined,
    onUnsure: offered.includes("unsure") ? then((r) => setUnsure(r)) : undefined,
    onLater: offered.includes("later") ? then((r) => setSnoozeFor(r.slot.momentId)) : undefined,
    onUndo: offered.includes("undo") ? then((r) => actions.onUndo(r)) : undefined,
    onToTaken: offered.includes("taken") ? then((r) => actions.onToTaken(r)) : undefined,
  } : null;

  const callName = state.who === "other" && state.callName.trim() ? state.callName.trim() : null;
  const hello = helloAt(hhmm, callName);

  const first = day.firstTime ?? "";
  const upcoming = day.rows.find((r) => !r.record && r.status === "upcoming");
  const summary = !now || total === 0 ? "" : mode === "past" ? C.past : mode === "future" ? C.future
    : allDone ? `${C.progress(total, total)} ${first ? ` · ${C.doneNext(first)}` : ""}`
    : day.recorded > 0 ? `${C.progress(day.recorded, total)}${upcoming ? ` · ${C.nextAt(nextLabel(upcoming.slot.time, remindersOn && scheduleState(state, upcoming.id, today) === "due", quietFor({ id: upcoming.slot.momentId, time: upcoming.slot.time }, state.profile.quietAfter)), wall(upcoming.slot.time))}` : ""}`
    : C.planned(total, day.periods.length);
  const end = mode === "past" ? T.endPast : mode === "future" ? T.endFuture : allDone && first ? T.endDone(first) : T.endToday;

  /* The group on top is on the screen with everything in it: its reminder needs no words of its own, only 稍后提醒. */
  const others = reminders.filter((r) => r.momentId === null || r.momentId !== topId);
  /* Only where a later reminder can really come: a day nobody confirmed does not ring, and neither does a group that was put off twice already. */
  const canWait = live && remindersOn && finishId !== null && finishId === topId && snoozeChoices(reminderStateOf(state, today), finishId as MomentId, { date: today, time: hhmm }).length > 0;

  const pose = poseOf({ mode, allDone, noted: ack !== null, night: now !== null && hourPart(hhmm) === "night" });

  if (asking) return <Shell2 tab={null}><ReminderSetup s={state} back={PHONE.today} onClose={closeReminderSetup} /></Shell2>;
  return (
    <Shell2 tab="today">
      <SavedNotice2 s={state} />
      <Header2
        date={date}
        isToday={mode === "today"}
        sample={isSample(state)}
        greeting={!now ? "" : mode !== "today" ? greeting2(mode, callName) : allDone ? greeting2("done", callName) : hello.greeting}
        summary={summary}
        motion={motionOf(pose, cue)}
        motionKey={cueKey}
        done={allDone}
        word={now && mode === "today" ? hello.word : ""}
        onShift={shift}
        onToday={() => shift(-offset)}
      />
      {live ? <ReminderOffer s={state} today={today} /> : null}
      <ReminderNote reminders={others} onLater={(r) => setSnoozeFor(r.momentId)} onClose={(r) => dismissReminder(r, today)} className="mx-5 mt-3" />
      {live ? <PlanNotes s={state} today={today} /> : null}
      {mode === "past" ? null : <Unplaced2 items={day.unplaced} moments={day.moments} onOpen={(id, at) => setDetail({ id, key: null, at })} marks={(id) => marksOf(id, state.items[id], answers(state))} verified={(id) => state.items[id].verified} reason={reasonFor} onEnough={setPerDay} onPlace={(id, to) => { if (today) moveItem(id, to, today); }} />}
      {/* With nothing placed yet, the list above is the whole day: "nothing being taken" would be untrue. */}
      {day.periods.length > 0 || day.unplaced.length === 0 ? <Timeline2
        day={day}
        mode={mode}
        topId={topId}
        confirmKey={confirmKey}
        ack={mode === "today" ? ack : null}
        topNote={canWait ? <Quiet onPress={() => setSnoozeFor(topId as MomentId)}>{C.later}</Quiet> : null}
        end={end}
        finish={finishId ? { id: finishId, press: () => finishGroup(finishId) } : null}
        actions={actions}
        nothing={day.scheduled && notPlannedOn(state, date).length > 0 ? C.nothingPlanned : null}
      /> : null}
      {today ? <NotToday s={state} date={date} today={today} canRecord={mode === "today"} onOpen={(id, at) => setDetail({ id, key: null, at })} /> : null}
      {detail && state.items[detail.id] ? (
        <Reader key={`${detail.id}-${detail.key}`} name={state.items[detail.id].name} onClose={() => setDetail(null)}>
          <Detail s={state} id={detail.id} today={today || null} date={date} row={explain} record={explainRecord} at={detail.at} onGone={() => setDetail(null)}
            onToggle={(key) => { const r = day.rows.find((x) => x.key === key); if (r?.record) actions.onUndo(r); else if (r) record(r, "taken"); }} />
        </Reader>
      ) : null}
      <VerifySheet id={verifyId} state={state} onClose={() => setVerifyId(null)} />
      <SnoozeSheet
        open={snoozeFor !== null}
        label={day.periods.find((p) => p.id === snoozeFor)?.label ?? ""}
        remindersOn={remindersOn}
        choices={snoozeOptions}
        late={snoozeLate ? wall(quietFor({ id: snoozeFor ?? "", time: reminderStateOf(state, today).moments.find((m) => m.id === snoozeFor)?.time ?? "22:00" }, state.profile.quietAfter)) : null}
        onPick={(c) => { if (snoozeFor) snoozeReminder(snoozeFor, c, { date: today, time: hhmm }); setSnoozeFor(null); }}
        onTurnOn={() => { if (onPhone() && lockOf(state.profile) === null) openReminderSetup(); else updateProfile({ remindersOn: true }); setSnoozeFor(null); }}
        onClose={() => setSnoozeFor(null)}
      />
      <UnsureSheet
        id={unsure?.id ?? null}
        state={state}
        onMark={() => { if (unsure) record(unsure, "unsure"); setUnsure(null); }}
        onTaken={() => { if (unsure) record(unsure, "taken"); setUnsure(null); }}
        onClose={() => setUnsure(null)}
      />
    </Shell2>
  );
}
