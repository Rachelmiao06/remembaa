"use client";
// 服用提醒 where real notifications come: in the iPhone app, and in the web app on the home screen.
import { useState } from "react";
import { Group, NavRow, Page, SwitchRow, TextButton, TYPE } from "@/features/secondary/controls";
import { BACK } from "@/features/secondary/labels";
import { REMIND } from "@/features/journal/content";
import { useClock } from "@/features/journal/parts";
import { needsSchedule, routineItems } from "@/lib/day";
import { update, updateProfile, type State } from "@/lib/store";
import { WEB } from "@/push/content";
import { usePushHealth } from "@/push/web";
import { inIosApp, phone } from "./bridge";
import { PHONE } from "./content";
import { LockChoice } from "./LockChoice";
import { lockOf, nextRing, phoneRemindersOn, planForPhone, withLock } from "./plan";
import { QuietHour } from "./QuietHour";
import { deniedHow, usePermission } from "./ReminderOffer";
import { ReminderSetup } from "./ReminderSetup";

export function PhoneReminderSettings({ s, onBack }: { s: State; onBack: () => void }) {
  const p = s.profile;
  const now = useClock();
  const on = phoneRemindersOn(p);
  const [permission, allow] = usePermission(on);
  const denied = permission === "denied";
  /* Drawn only after the first frame, so asking the page directly is fine. */
  const web = !inIosApp();
  const unasked = web && permission === "unasked";
  const health = usePushHealth();
  const [asking, setAsking] = useState(false);
  const [tested, setTested] = useState<"" | "yes" | "no">("");
  const next = on && now ? nextRing(planForPhone(s, now.date), now) : null;
  const lock = lockOf(p);
  const waiting = routineItems(s).filter((x) => x.lifecycle === "active" && needsSchedule(s, x.id)).length;
  if (asking) return <ReminderSetup s={s} back={BACK} onClose={() => setAsking(false)} />;
  return (
    <Page title={REMIND.title} back={BACK} onBack={onBack}>
      <Group className="pt-4!">
        <SwitchRow label={PHONE.on} note={PHONE.onNote} on={on} onChange={(turnOn) => { if (turnOn && lock === null) return setAsking(true); if (turnOn) allow(); updateProfile({ remindersOn: turnOn }); if (!turnOn) update({ phoneOfferOff: true }); }} />
        {denied && web ? <p role="status" className={TYPE.secondary}>{PHONE.denied}。{deniedHow()}</p> : null}
        {unasked ? <NavRow label={WEB.unasked} value={WEB.allow} onPress={allow} /> : null}
        {on && web && permission === "granted" && health === "waiting" ? <p role="status" className={TYPE.secondary}>{WEB.waiting}</p> : null}
        {denied && !web ? <NavRow label={PHONE.denied} note={PHONE.deniedNote} onPress={() => { void phone.openSettings(); }} /> : null}
        {on && waiting > 0 ? <NavRow label={PHONE.waiting(waiting)} note={PHONE.waitingNote} href="/journal?v=plans" /> : null}
      </Group>
      {on ? (
        <>
          <Group title={REMIND.how} note={web ? WEB.note : PHONE.note}>
            <QuietHour s={s} today={now?.date ?? null} always />
          </Group>
          <Group title={PHONE.lockTitle}>
            {now ? <LockChoice s={s} now={now} value={lock} onChange={(v) => updateProfile(withLock(v))} /> : null}
          </Group>
          <Group title={REMIND.previewTitle}>
            {next && now ? (
              <p className={`mt-2 ${TYPE.body} lining-nums`}>{next.day === now.date ? REMIND.when("today", next.time) : `${Number(next.day.slice(5, 7))}月${Number(next.day.slice(8))}日 ${next.time}`}</p>
            ) : now ? <p className={`mt-3 ${TYPE.secondary}`}>{REMIND.previewNone}</p> : null}
            {denied || unasked ? null : <TextButton className="mt-2" onPress={() => { phone.test(20).then(() => setTested("yes")).catch(() => setTested("no")); }}>{PHONE.test}</TextButton>}
            {tested ? <p role="status" className={TYPE.secondary}>{tested === "yes" ? PHONE.tested : WEB.testFailed}</p> : null}
            <p className={`mt-3 ${TYPE.secondary}`}>{web ? WEB.ahead : PHONE.ahead}</p>
            {web ? <p className={`mt-3 ${TYPE.secondary}`}>{WEB.what}</p> : null}
          </Group>
        </>
      ) : null}
    </Page>
  );
}
