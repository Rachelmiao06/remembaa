"use client";
// The simulated reminder: what src/lib/reminders.ts says should be showing now, drawn inside the page.
// Nothing here is a real notification, and the band says so.
import { Sheet } from "@/components/ui/Sheet";
import { TextAction } from "@/components/ui/TextAction";
import { STRINGS, type Reminder, type SnoozeChoice } from "@/lib/reminders";
import { T } from "./content";
import { useOnPhone } from "@/native/bridge";
import { PHONE } from "@/native/content";

const choiceLabel = (c: SnoozeChoice) => (c.kind === "meal" ? STRINGS.actionMeal : c.minutes === 10 ? STRINGS.actionLater10 : STRINGS.actionLater30);
const choiceKey = (c: SnoozeChoice) => (c.kind === "meal" ? "meal" : `later-${c.minutes}`);

function SnoozeActions({ choices, onPick }: { choices: SnoozeChoice[]; onPick: (c: SnoozeChoice) => void }) {
  return <>{choices.map((c) => <TextAction key={choiceKey(c)} onPress={() => onPick(c)} className="mr-[18px]">{choiceLabel(c)}</TextAction>)}</>;
}

/** One quiet band above the timeline. Title and body are the reminder's own words; only what is left is listed. */
export function ReminderBand({ reminders, onSnooze, onClose }: {
  reminders: Reminder[];
  onSnooze: (r: Reminder, c: SnoozeChoice) => void;
  onClose: (r: Reminder) => void;
}) {
  if (reminders.length === 0) return null;
  return (
    <section aria-label={T.simAria} className="border-t-(length:--rule) border-ink px-5 pt-3 pb-1">
      <p className="flex items-baseline justify-between gap-3">
        <span className="type-kicker">{T.simKicker}</span>
        <span className="type-status text-ink-soft">{T.simNote}</span>
      </p>
      {reminders.map((r, i) => (
        <div key={r.momentId ?? r.id} role="status" className={`pt-2 ${i > 0 ? "mt-1 border-t-(length:--hairline) border-line-soft" : ""}`}>
          <p className="font-display text-lede font-black">{r.title}</p>
          <p>{r.body}</p>
          <p className="text-ink-soft">
            <SnoozeActions choices={r.snoozes} onPick={(c) => onSnooze(r, c)} />
            <TextAction onPress={() => onClose(r)}>{T.simClose}</TextAction>
          </p>
        </div>
      ))}
    </section>
  );
}

/** "过会儿再提醒" from the item due now: the same snooze choices the reminder itself would offer. */
export function SnoozeSheet({ open, label, remindersOn, choices, late, onPick, onTurnOn, onClose }: {
  open: boolean;
  label: string;
  remindersOn: boolean;
  choices: SnoozeChoice[];
  /** The quiet hour (HH:MM), when it is too late for another reminder today: one honest option instead of times. */
  late?: string | null;
  onPick: (c: SnoozeChoice) => void;
  onTurnOn: () => void;
  onClose: () => void;
}) {
  const onPhone = useOnPhone();
  return (
    <Sheet open={open} onClose={onClose} title={T.snoozeTitle} closeLabel={T.snoozeCancel}>
      {!remindersOn ? (
        <>
          <p>{T.snoozeOff}</p>
          <TextAction onPress={onTurnOn}>{T.snoozeTurnOn}</TextAction>
        </>
      ) : late ? (
        <>
          <p>{T.snoozeLate(late)}</p>
          {/* A snooze this late is kept by the rules as "nothing more tonight". */}
          <TextAction onPress={() => onPick({ kind: "later", minutes: 10 })}>{T.snoozeLateOk}</TextAction>
        </>
      ) : choices.length === 0 ? (
        <p>{T.snoozeNone}</p>
      ) : (
        <>
          <p>{T.snoozeLead(label)}</p>
          <p className="border-t-(length:--hairline) border-ink mt-2 pt-1"><SnoozeActions choices={choices} onPick={onPick} /></p>
          <p className="mt-1 text-ink-soft">{onPhone ? PHONE.snooze : T.snoozeSim}</p>
        </>
      )}
    </Sheet>
  );
}
