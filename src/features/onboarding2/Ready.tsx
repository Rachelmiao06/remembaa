"use client";
import { useEffect, useMemo, useState } from "react";
import { buildDay } from "@/features/today/model";
import { useNow } from "@/features/today/useNow";
import { C, helloAt } from "@/features/today2/content";
import { Header2 } from "@/features/today2/Header2";
import { Timeline2 } from "@/features/today2/Timeline2";
import type { Row2Actions } from "@/features/today2/Row2";
import { inIosApp, phone, useOnPhone } from "@/native/bridge";
import { NotificationCard } from "@/native/LockChoice";
import { notificationText, offersReminders, previewGroup, withLock, type Lock } from "@/native/plan";
import { QuietHour } from "@/native/QuietHour";
import { routineItems, scheduleState } from "@/lib/day";
import { updateProfile, type State } from "@/lib/store";
import { WEB } from "@/push/content";
import { mustMove } from "@/push/place";
import { usePlace } from "@/push/usePlace";
import { COPY, TYPE } from "./content";
import { Frame, Primary, Quiet, Segments } from "./parts";

const c = COPY.ready;
const LOCKS = [{ value: "names", label: c.show }, { value: "nothing", label: c.hide }] as const;
const none = () => {};
const STILL: Row2Actions = { onCheck: none, onSkip: none, onUnsure: none, onLater: none, onExplain: none, onPhoto: none, onUndo: none, onToTaken: none, onKeep: none, onVerify: none };

/** The person's own Today, drawn by Today itself. To look at only. */
function Preview({ s, now }: { s: State; now: { today: string; hhmm: string } }) {
  const day = useMemo(() => buildDay(s, now.today, now.today, now.hhmm), [s, now]);
  const hello = helloAt(now.hhmm, s.who === "other" && s.callName.trim() ? s.callName.trim() : null);
  return (
    <div inert aria-hidden="true" className="pointer-events-none max-h-[19.5rem] overflow-hidden rounded-[1.375rem] shadow-[inset_0_0_0_1px_var(--color-line-soft)]">
      <Header2 date={now.today} isToday sample={false} greeting={hello.greeting} word={hello.word} summary={C.planned(day.rows.length, day.periods.length)} motion={null} motionKey={0} done={false} onShift={none} onToday={none} />
      <Timeline2 day={day} mode="today" topId={null} confirmKey={null} ack={null} end="" actions={STILL} />
    </div>
  );
}

/**
 * Step 3. Today as it will be, and the notification as it will come. The phone asks for permission only inside the tap on 打开提醒;
 * what the locked phone shows is chosen first, and nothing is chosen in advance. Either way the next screen is Today.
 */
export function Ready({ s, back, enter }: { s: State; back: () => void; enter: () => void }) {
  const now = useNow();
  const [lock, setLock] = useState<Lock | null>(null);
  const [asked, setAsked] = useState(false);
  const place = usePlace();
  const on = useOnPhone();
  const as = useMemo((): State | null => (now ? { ...s, onboarded: true, routineSince: now.today } : null), [s, now]);
  const open = now ? routineItems(s).filter((x) => scheduleState(s, x.id, now.today) === "unconfirmed").length : 0;
  const all = routineItems(s).length;
  const possible = on && !mustMove(place);
  const offer = !!as && !!now && possible && offersReminders({ ...as, phoneOfferOff: false }, now.today);
  const group = as && now ? previewGroup(as, now.today, now.hhmm) : null;
  useEffect(() => { if (asked) document.getElementById("ob2-lock")?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [asked]);
  const turnOn = () => {
    if (!lock) { setAsked(false); requestAnimationFrame(() => setAsked(true)); return; }
    /* Inside the tap, or a browser does not ask. */
    void phone.allow();
    updateProfile({ remindersOn: true, ...withLock(lock) });
    enter();
  };
  return (
    <Frame stage={3} onBack={back}
      /* Until the clock is read it is not known whether there is anything to remind of: no button that changes under a finger. */
      footer={!now ? <div className="min-h-[3.25rem]" /> : offer ? <>
        <Primary dim={!lock} onPress={turnOn}>{lock ? c.on : c.first}</Primary>
        <div className="mt-1 flex justify-center"><Quiet onPress={enter}>{c.later}</Quiet></div>
      </> : <Primary onPress={enter}>{c.enter}</Primary>}>
      <h1 className={TYPE.h1}>{c.title}</h1>
      <p className={`mt-1 mb-3 ${TYPE.secondary}`}>{c.today}</p>
      {as && now ? <Preview s={as} now={now} /> : null}
      <section className="mt-6">
        {open === all ? <p className={TYPE.body}>{c.noDays}</p> : (
          <>
            <h2 className={TYPE.question}>{c.notice}</h2>
            {group ? <div className="mt-2" data-notice><NotificationCard text={notificationText(lock ?? "names", group)} /></div> : null}
            {offer ? (
              <div id="ob2-lock" className="mt-4">
                <p className={TYPE.body}>{c.lock}</p>
                <div className="mt-2"><Segments<Lock> label={c.lock} value={lock} options={LOCKS} onPick={setLock} /></div>
              </div>
            ) : null}
            {!possible ? <p className={`mt-3 ${TYPE.secondary}`}>{mustMove(place) ? c.home : c.here}</p> : as && now ? <QuietHour s={as} today={now.today} /> : null}
            {open > 0 ? <p className={`mt-3 ${TYPE.secondary}`}>{c.some(open)}</p> : null}
            {offer && !inIosApp() ? <p className={`mt-3 ${TYPE.meta}`}>{WEB.what}</p> : null}
          </>
        )}
      </section>
    </Frame>
  );
}
