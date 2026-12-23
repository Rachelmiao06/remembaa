"use client";
// One quiet line on Today inside the iPhone app, while reminders are off. The phone's own question comes only after a tap.
import { useEffect, useState } from "react";
import { Quiet, TYPE } from "@/features/today2/calm";
import { update, updateProfile, type State } from "@/lib/store";
import { onWake } from "@/lib/wake";
import { phone, useOnPhone } from "./bridge";
import { PHONE } from "./content";
import { offersReminders } from "./plan";

export function ReminderOffer({ s, today }: { s: State; today: string }) {
  const on = useOnPhone();
  /* Refused just now. Later the same is said in the reminder settings. */
  const [refused, setRefused] = useState(false);
  const read = () => { phone.ask().then((r) => setRefused(r.permission === "denied")).catch(() => {}); };
  useEffect(() => (refused ? onWake(read) : undefined), [refused]);
  if (!on) return null;
  if (refused && s.profile.remindersOn) {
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
      <Quiet onPress={() => { updateProfile({ remindersOn: true }); read(); }}>{PHONE.offerOn}</Quiet>
      <Quiet onPress={() => update({ phoneOfferOff: true })}>{PHONE.offerOff}</Quiet>
    </div>
  );
}
