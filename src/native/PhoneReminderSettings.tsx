"use client";
// 服用提醒 inside the iPhone app: the same page and controls, for notifications the phone itself delivers.
import { useEffect, useState } from "react";
import { css, FieldRow, Group, NavRow, Page, SwitchRow, TextButton, TYPE } from "@/features/secondary/controls";
import { BACK } from "@/features/secondary/labels";
import { REMIND } from "@/features/journal/content";
import { useClock } from "@/features/journal/parts";
import { needsSchedule, routineItems } from "@/lib/day";
import { STRINGS } from "@/lib/reminders";
import { update, updateProfile, type State } from "@/lib/store";
import { onWake } from "@/lib/wake";
import { phone, type Permission } from "./bridge";
import { PHONE } from "./content";
import { lockOf, planForPhone } from "./plan";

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
  const denied = useDenied(p.remindersOn);
  const [tested, setTested] = useState(false);
  const next = p.remindersOn && now ? planForPhone(s, now.date).groups.find((g) => (g.day > now.date || (g.day === now.date && g.time > now.time)) && g.items.some((x) => !x.recorded)) : undefined;
  const lock = lockOf(p);
  const waiting = routineItems(s).filter((x) => x.lifecycle === "active" && needsSchedule(s, x.id)).length;
  const left = next?.items.filter((x) => !x.recorded) ?? [];
  return (
    <Page title={REMIND.title} back={BACK} onBack={onBack}>
      <Group className="pt-4!">
        <SwitchRow label={PHONE.on} note={PHONE.onNote} on={p.remindersOn} onChange={(remindersOn) => { updateProfile({ remindersOn }); if (!remindersOn) update({ phoneOfferOff: true }); }} />
        {denied ? <NavRow label={PHONE.denied} note={PHONE.deniedNote} onPress={() => { void phone.openSettings(); }} /> : null}
        {p.remindersOn && waiting > 0 ? <NavRow label={PHONE.waiting(waiting)} note={PHONE.waitingNote} href="/journal?v=plans" /> : null}
      </Group>
      {p.remindersOn ? (
        <>
          <Group title={REMIND.how} note={PHONE.note}>
            <div className="mt-1">
              <FieldRow type="time" label={REMIND.quietLabel} value={p.quietAfter} onChange={(quietAfter) => updateProfile({ quietAfter })} />
              <SwitchRow label={REMIND.privacy} note={REMIND.privacyNote} on={p.reminderPrivacy} onChange={(reminderPrivacy) => updateProfile({ reminderPrivacy })} />
              {p.reminderPrivacy ? null : <SwitchRow label={PHONE.amounts} note={PHONE.amountsNote} on={p.reminderAmounts !== false} onChange={(reminderAmounts) => updateProfile({ reminderAmounts })} />}
            </div>
          </Group>
          <Group title={REMIND.previewTitle}>
            {next && now ? (
              <div className={`mt-3 px-4 py-3.5 ${css.panel}`} aria-live="polite">
                <p className={`${TYPE.meta} lining-nums`}>{next.day === now.date ? REMIND.when("today", next.time) : `${Number(next.day.slice(5, 7))}月${Number(next.day.slice(8))}日 ${next.time}`}</p>
                <p className={`mt-0.5 ${TYPE.name} lining-nums`}>{lock === "nothing" ? STRINGS.appName : next.title}</p>
                <p className={TYPE.body}>{lock === "nothing" ? STRINGS.privacyBody : left.map((x) => (lock === "amounts" && x.confirmed ? `${x.name} ${x.amount}` : x.name)).join(STRINGS.joiner)}</p>
              </div>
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
