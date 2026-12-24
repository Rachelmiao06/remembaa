"use client";
// 服用提醒: the reminders inside the app, and the door to the phone's calendar. When and what is decided in src/lib/reminders.ts.
import { css, FieldRow, Group, NavRow, Page, SwitchRow, TYPE } from "@/features/secondary/controls";
import { BACK } from "@/features/secondary/labels";
import { wall } from "@/lib/night";
import { previewReminder } from "@/lib/day";
import { updateProfile, type State } from "@/lib/store";
import { REMIND } from "./content";
import { useClock } from "./parts";
import { useOnPhone } from "@/native/bridge";
import { PhoneReminderSettings } from "@/native/PhoneReminderSettings";

/** In the iPhone app the phone itself reminds; in a browser only the open page can. */
export function ReminderSettings(props: { s: State; onBack: () => void }) {
  return useOnPhone() ? <PhoneReminderSettings {...props} /> : <WebReminderSettings {...props} />;
}

function WebReminderSettings({ s, onBack }: { s: State; onBack: () => void }) {
  const p = s.profile;
  const now = useClock();
  const next = p.remindersOn && now ? previewReminder(s, now, p.reminderPrivacy) : null;
  return (
    <Page title={REMIND.title} back={BACK} onBack={onBack}>
      <Group className="pt-4!">
        <SwitchRow label={REMIND.inApp} note={REMIND.honest} on={p.remindersOn} onChange={(remindersOn) => updateProfile({ remindersOn })} />
        <NavRow label={REMIND.phone} note={REMIND.phoneNote} href="/alarm-poc" />
      </Group>
      {p.remindersOn ? (
        <>
          <Group title={REMIND.how}>
            <div className="mt-1">
              <FieldRow type="time" label={REMIND.quietLabel} value={p.quietAfter} onChange={(quietAfter) => updateProfile({ quietAfter })} />
              <SwitchRow label={REMIND.privacy} note={REMIND.privacyNote} on={p.reminderPrivacy} onChange={(reminderPrivacy) => updateProfile({ reminderPrivacy })} />
            </div>
          </Group>
          <Group title={REMIND.previewTitle} note={REMIND.previewLead}>
            {next ? (
              <div className={`mt-3 px-4 py-3.5 ${css.panel}`} aria-live="polite">
                <p className={`${TYPE.meta} lining-nums`}>{REMIND.when(next.day, wall(next.reminder.at))}</p>
                <p className={`mt-0.5 ${TYPE.name} lining-nums`}>{next.reminder.title}</p>
                <p className={TYPE.body}>{next.reminder.body}</p>
              </div>
            ) : now ? <p className={`mt-3 ${TYPE.secondary}`}>{REMIND.previewNone}</p> : null}
          </Group>
        </>
      ) : null}
    </Page>
  );
}
