"use client";
// 服用提醒 inside the iPhone app: the same page and controls, for notifications the phone itself delivers.
import { useEffect, useState } from "react";
import { FieldRow, Group, NavRow, Page, SwitchRow, TextButton, TYPE } from "@/features/secondary/controls";
import { BACK } from "@/features/secondary/labels";
import { REMIND } from "@/features/journal/content";
import { useClock } from "@/features/journal/parts";
import { needsSchedule, routineItems } from "@/lib/day";
import { update, updateProfile, type State } from "@/lib/store";
import { onWake } from "@/lib/wake";
import { phone, type Permission } from "./bridge";
import { PHONE } from "./content";
import { LockChoice } from "./LockChoice";
import { lockOf, phoneRemindersOn, planForPhone, withLock } from "./plan";
import { ReminderSetup } from "./ReminderSetup";

function useDenied(on: boolean) {
  const [permission, setPermission] = useState<Permission | null>(null);
  useEffect(() => {
    if (!on) return;
    const read = () => { phone.ask().then((r) => setPermission(r.permission)).catch(() => {}); };
    read();
    return onWake(read);
  }, [on]);
  return on && permission === "denied";
}

export function PhoneReminderSettings({ s, onBack }: { s: State; onBack: () => void }) {
  const p = s.profile;
  const now = useClock();
  const on = phoneRemindersOn(p);
  const denied = useDenied(on);
  const [asking, setAsking] = useState(false);
  const [tested, setTested] = useState(false);
  const next = on && now ? planForPhone(s, now.date).groups.find((g) => (g.day > now.date || (g.day === now.date && g.time > now.time)) && g.items.some((x) => !x.recorded)) : undefined;
  const lock = lockOf(p);
  const waiting = routineItems(s).filter((x) => x.lifecycle === "active" && needsSchedule(s, x.id)).length;
  if (asking) return <ReminderSetup s={s} back={BACK} onClose={() => setAsking(false)} />;
  return (
    <Page title={REMIND.title} back={BACK} onBack={onBack}>
      <Group className="pt-4!">
        <SwitchRow label={PHONE.on} note={PHONE.onNote} on={on} onChange={(turnOn) => { if (turnOn && lock === null) return setAsking(true); updateProfile({ remindersOn: turnOn }); if (!turnOn) update({ phoneOfferOff: true }); }} />
        {denied ? <NavRow label={PHONE.denied} note={PHONE.deniedNote} onPress={() => { void phone.openSettings(); }} /> : null}
        {on && waiting > 0 ? <NavRow label={PHONE.waiting(waiting)} note={PHONE.waitingNote} href="/journal?v=plans" /> : null}
      </Group>
      {on ? (
        <>
          <Group title={REMIND.how} note={PHONE.note}>
            <div className="mt-1">
              <FieldRow type="time" label={REMIND.quietLabel} value={p.quietAfter} onChange={(quietAfter) => updateProfile({ quietAfter })} />
            </div>
          </Group>
          <Group title={PHONE.lockTitle}>
            {now ? <LockChoice s={s} now={now} value={lock} onChange={(v) => updateProfile(withLock(v))} /> : null}
          </Group>
          <Group title={REMIND.previewTitle}>
            {next && now ? (
              <p className={`mt-2 ${TYPE.body} lining-nums`}>{next.day === now.date ? REMIND.when("today", next.time) : `${Number(next.day.slice(5, 7))}月${Number(next.day.slice(8))}日 ${next.time}`}</p>
            ) : now ? <p className={`mt-3 ${TYPE.secondary}`}>{REMIND.previewNone}</p> : null}
            {denied ? null : <TextButton className="mt-2" onPress={() => { phone.test(20).then(() => setTested(true)).catch(() => {}); }}>{PHONE.test}</TextButton>}
            {tested ? <p role="status" className={TYPE.secondary}>{PHONE.tested}</p> : null}
            <p className={`mt-3 ${TYPE.secondary}`}>{PHONE.ahead}</p>
          </Group>
        </>
      ) : null}
    </Page>
  );
}
