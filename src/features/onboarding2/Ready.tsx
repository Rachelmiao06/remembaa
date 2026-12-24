"use client";
import { wall } from "@/lib/night";
import { useEffect, useMemo, useState } from "react";
import { useNow } from "@/features/today/useNow";
import { inIosApp, phone, useOnPhone } from "@/native/bridge";
import { NotificationCard } from "@/native/LockChoice";
import { notificationText, offersReminders, previewGroup, withLock, type Lock } from "@/native/plan";
import { QuietHour } from "@/native/QuietHour";
import { routineItems, scheduleState, unplacedOf } from "@/lib/day";
import { updateProfile, type State } from "@/lib/store";
import { WEB } from "@/push/content";
import { mustMove } from "@/push/place";
import { usePlace } from "@/push/usePlace";
import { COPY, TYPE } from "./content";
import { Frame, Head, Primary, Quiet, Segments } from "./parts";
import { BellSheep } from "./Sheeps";

const c = COPY.ready;
const LOCKS = [{ value: "names", label: c.show }, { value: "nothing", label: c.hide }] as const;

/**
 * Step 3. The notification as it will come. The phone asks for permission only inside the tap on 开启提醒;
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
  /* Without a time nothing reminds of it either. */
  const untimed = unplacedOf(s).filter((x) => !x.placed).map((x) => x.id), partly = unplacedOf(s).length - untimed.length;
  const none = !!now && routineItems(s).every((x) => untimed.includes(x.id) || scheduleState(s, x.id, now.today) === "unconfirmed");
  const possible = on && !mustMove(place);
  const offer = !!as && !!now && possible && offersReminders({ ...as, phoneOfferOff: false }, now.today);
  const group = as && now ? previewGroup(as, now.today, now.hhmm) : null;
  const at = group && "time" in group ? wall(String(group.time)) : undefined;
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
      footer={!now ? <div className="min-h-[6.25rem]" /> : offer ? <>
        <p role="status" className={`text-center ${TYPE.secondary} text-ink! ${asked && !lock ? "mb-2" : ""}`}>{asked && !lock ? c.first : ""}</p>
        <Primary dim={!lock} onPress={turnOn}>{c.on}</Primary>
        <div className="mt-1 flex justify-center"><Quiet onPress={enter}>{c.later}</Quiet></div>
      </> : <Primary onPress={enter}>{c.enter}</Primary>}>
      {now ? <Head title={offer ? c.ask : c.title} sub={none ? (open === all ? c.noDays : c.noTimes) : group ? c.notice : null} /> : null}
      <BellSheep className="mx-auto mt-2 mb-6 h-[13.5rem] w-[14.25rem] [@media(max-height:700px)]:h-[9.5rem]" />
      {none || !as || !now ? null : (
        <section>
          {group ? <div data-notice className="rounded-card bg-paper"><NotificationCard at={at} text={notificationText(lock ?? "names", group)} /></div> : null}
          {offer ? (
            <div id="ob2-lock" className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <p className={TYPE.body}>{c.lock}</p>
              <Segments<Lock> compact label={c.lock} value={lock} options={LOCKS} onPick={setLock} />
            </div>
          ) : null}
          {!possible ? <p className={`mt-3 ${TYPE.secondary}`}>{mustMove(place) ? c.home : c.here}</p> : <QuietHour s={as} today={now.today} />}
          {open > 0 ? <p className={`mt-3 ${TYPE.secondary}`}>{c.some(open)}</p> : null}
          {untimed.length > 0 ? <p className={`mt-3 ${TYPE.secondary}`}>{c.someTimes(untimed.length)}</p> : null}
          {partly > 0 ? <p className={`mt-3 ${TYPE.secondary}`}>{c.lessTimes(partly)}</p> : null}
          {offer && !inIosApp() ? <p className={`mt-3 ${TYPE.meta}`}>{WEB.what}</p> : null}
        </section>
      )}
    </Frame>
  );
}
