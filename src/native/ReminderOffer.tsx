"use client";
// One quiet line on Today where real reminders are possible, while they are off or cannot arrive. The phone's own question comes only after a tap.
import { useEffect, useState } from "react";
import { Quiet, TYPE } from "@/features/today2/calm";
import { update, type State } from "@/lib/store";
import { onWake } from "@/lib/wake";
import { HOME, WEB } from "@/push/content";
import { HomeGuide } from "@/push/HomeGuide";
import { mustMove, type Place } from "@/push/place";
import { usePlace } from "@/push/usePlace";
import { usePushHealth } from "@/push/web";
import { inIosApp, phone, useOnPhone, type Permission } from "./bridge";
import { PHONE } from "./content";
import { offersReminders, phoneRemindersOn } from "./plan";
import { openReminderSetup } from "./setup";

/** In a browser on the iPhone nothing can ring yet: the way to the home screen, also for someone who began here. */
function MoveOffer({ s, place }: { s: State; place: Place }) {
  const [shown, setShown] = useState(false);
  if (shown) return <div className="fixed inset-0 z-50 mx-auto max-w-[430px] overflow-y-auto bg-surface"><HomeGuide place={place} hasRecords={s.onboarded} onBack={() => setShown(false)} /></div>;
  return (
    <div className="mx-5 mt-3 flex flex-wrap items-center gap-x-4">
      <p className={TYPE.secondary}>{HOME.offer}</p>
      <Quiet onPress={() => setShown(true)}>{HOME.how}</Quiet>
    </div>
  );
}

/** A web page cannot open the settings, so it says where to go. */
export const deniedHow = () => WEB.deniedHow[/iPhone|iPad/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent) ? "ios" : "other"];

/** The state of the phone's permission while reminders are on, read again each time the page is looked at. */
export function usePermission(wanted: boolean): [Permission | null, () => void] {
  const [permission, setPermission] = useState<Permission | null>(null);
  useEffect(() => {
    if (!wanted) return;
    const read = () => { phone.ask().then((r) => setPermission(r.permission)).catch(() => {}); };
    read();
    return onWake(read);
  }, [wanted]);
  const allow = () => { phone.allow().then(() => phone.ask()).then((r) => setPermission(r.permission)).catch(() => {}); };
  return [wanted ? permission : null, allow];
}

export function ReminderOffer({ s, today }: { s: State; today: string }) {
  const on = useOnPhone();
  const wanted = on && s.onboarded && !s.demo && phoneRemindersOn(s.profile);
  /* Said for as long as it is true: reminders that are on and cannot arrive must not look fine. Asking twice shows nothing. */
  const [permission, allow] = usePermission(wanted);
  const place = usePlace();
  const health = usePushHealth();
  if (mustMove(place)) return s.demo ? null : <MoveOffer s={s} place={place} />;
  if (!on) return null;
  const web = !inIosApp();
  if (wanted && web && permission === "unasked") {
    return (
      <div role="status" className="mx-5 mt-3 flex flex-wrap items-center gap-x-4">
        <p className={TYPE.body}>{WEB.unasked}</p>
        <Quiet onPress={allow}>{WEB.allow}</Quiet>
      </div>
    );
  }
  if (wanted && web && permission === "denied") return <p role="status" className={`mx-5 mt-3 ${TYPE.secondary}`}>{PHONE.denied}。{deniedHow()}</p>;
  if (wanted && web && health === "waiting") return <p role="status" className={`mx-5 mt-3 ${TYPE.secondary}`}>{WEB.waiting}</p>;
  if (wanted && permission === "denied") {
    return (
      <div role="status" className="mx-5 mt-3 flex flex-wrap items-center gap-x-4">
        <p className={TYPE.secondary}>{PHONE.denied}</p>
        <Quiet onPress={() => { void phone.openSettings(); }}>{PHONE.toSettings}</Quiet>
      </div>
    );
  }
  if (!offersReminders(s, today)) return null;
  return (
    <div className="mx-5 mt-3 flex flex-wrap items-center gap-x-4">
      <p className={TYPE.body}>{PHONE.offer}</p>
      <span className="flex gap-x-4">
        <Quiet onPress={openReminderSetup}>{PHONE.offerOn}</Quiet>
        <Quiet onPress={() => update({ phoneOfferOff: true })}>{PHONE.offerOff}</Quiet>
      </span>
    </div>
  );
}
