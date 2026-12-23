"use client";
// Asked before reminders are first turned on: what the locked phone may show. Nothing is chosen in advance, and the
// phone's own question comes only after 打开提醒.
import { useEffect, useState } from "react";
import { Button, Page, TextButton, TYPE } from "@/features/secondary/controls";
import { useClock } from "@/features/journal/parts";
import { update, updateProfile, type State } from "@/lib/store";
import { WEB } from "@/push/content";
import { inIosApp, phone } from "./bridge";
import { PHONE } from "./content";
import { LockChoice } from "./LockChoice";
import { QuietHour } from "./QuietHour";
import { withLock, type Lock } from "./plan";

export function ReminderSetup({ s, back, onClose }: { s: State; back: string; onClose: () => void }) {
  const now = useClock();
  const [lock, setLock] = useState<Lock | null>(null);
  const drawn = now !== null;
  /* The screen before this one may have been scrolled, and the phone settles its place a moment after the choices are drawn. */
  useEffect(() => {
    const top = () => window.scrollTo(0, 0);
    top();
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(top); });
    return () => cancelAnimationFrame(frame);
  }, [drawn]);
  useEffect(() => () => window.scrollTo(0, 0), []);
  return (
    <Page title={PHONE.setupTitle} back={back} onBack={onClose} lead={PHONE.setupLead}>
      <h2 className={`pt-6 ${TYPE.section}`}>{PHONE.lockTitle}</h2>
      {now ? <LockChoice s={s} now={now} value={lock} onChange={setLock} /> : null}
      <p className={`mt-3 ${TYPE.secondary}`}>{PHONE.lockNote}</p>
      <QuietHour s={s} today={now?.date ?? null} />
      {now && !inIosApp() ? <p className={`mt-3 ${TYPE.secondary}`}>{WEB.what}</p> : null}
      <Button className="mt-6 w-full" disabled={lock === null} onPress={() => { if (lock) { /* Inside the tap, or a browser does not ask. */ void phone.allow(); updateProfile({ remindersOn: true, ...withLock(lock) }); onClose(); } }}>{PHONE.offerOn}</Button>
      <TextButton className="mt-2" onPress={() => { update({ phoneOfferOff: true }); onClose(); }}>{PHONE.offerOff}</TextButton>
    </Page>
  );
}
