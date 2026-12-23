"use client";
// One quiet line on Today inside the iPhone app, while reminders are off. The phone's own question comes only after a tap.
import { useEffect, useState } from "react";
import { Quiet, TYPE } from "@/features/today2/calm";
import { update, type State } from "@/lib/store";
import { onWake } from "@/lib/wake";
import { phone, useOnPhone } from "./bridge";
import { PHONE } from "./content";
import { offersReminders, phoneRemindersOn } from "./plan";
import { openReminderSetup } from "./setup";

export function ReminderOffer({ s, today }: { s: State; today: string }) {
  const on = useOnPhone();
  const wanted = on && s.onboarded && !s.demo && phoneRemindersOn(s.profile);
  /* Said for as long as it is true: reminders that are on and cannot arrive must not look fine. Asking twice shows nothing. */
  const [refused, setRefused] = useState(false);
  useEffect(() => {
    if (!wanted) return;
    const read = () => { phone.ask().then((r) => setRefused(r.permission === "denied")).catch(() => {}); };
    read();
    return onWake(read);
  }, [wanted]);
  if (!on) return null;
  if (wanted && refused) {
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
