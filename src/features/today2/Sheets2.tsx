"use client";
import { T } from "@/features/today/content";
import { DoseCheck } from "@/features/dose/DoseCheck";
import type { Reminder } from "@/lib/reminders";
import { updateItem, type State } from "@/lib/store";
import { PHONE } from "@/native/content";
import { C } from "./content";
import { CalmSheet, Quiet, TYPE } from "./calm";

/**
 * "Is it this bottle?", left open when the supplement was added. The answer is the person's. Taking it
 * off the list keeps every record. Used by the 核对 sheet here and by the supplement's page in the Journal.
 */
export function IdentityAsk({ id, onGone }: { id: string; onGone: () => void }) {
  return (
    <>
      <p>{C.unsureAsk}</p>
      <p>
        <Quiet onPress={() => updateItem(id, { sure: true })} className="mr-5 font-medium!">{C.unsureYes}</Quiet>
        <Quiet onPress={() => { updateItem(id, { included: false, verified: false }); onGone(); }}>{C.unsureNo}</Quiet>
      </p>
      <p className={TYPE.secondary}>{C.unsureNote}</p>
    </>
  );
}

/** How much each time: what the label says to compare with the bottle, or the person's own way. The same as in setup and in the Journal. */
export function VerifySheet({ id, state, onClose }: { id: string | null; state: State; onClose: () => void }) {
  return (
    <CalmSheet open={id !== null} onClose={onClose} title={id ? (state.items[id].sure ? state.items[id].name : `${C.unsureHead} · ${state.items[id].name}`) : ""} closeLabel={C.verifyClose}>
      {id && !state.items[id].sure ? <IdentityAsk id={id} onGone={onClose} /> : null}
      {id && state.items[id].sure ? (
        <DoseCheck key={id} id={id} state={state} onDone={onClose} />
      ) : null}
    </CalmSheet>
  );
}

/** A reminder for a group further down the page: one line, and what can be done about it. The group itself lists what is in it. */
export function ReminderNote({ reminders, onLater, onClose, className = "" }: {
  reminders: Reminder[]; onLater: (r: Reminder) => void; onClose: (r: Reminder) => void; className?: string;
}) {
  if (reminders.length === 0) return null;
  return (
    <section aria-label={PHONE.on} className={className}>
      {reminders.map((r) => (
        <div key={r.momentId ?? r.id} role="status" className="flex flex-wrap items-center gap-x-5 border-l-(length:--bar) border-butter pl-3">
          <p className={TYPE.body}>{r.momentId ? r.title : `${r.title} ${r.body}`}</p>
          {r.momentId && r.snoozes.length > 0 ? <Quiet onPress={() => onLater(r)}>{C.later}</Quiet> : null}
          <Quiet onPress={() => onClose(r)}>{T.simClose}</Quiet>
        </div>
      ))}
    </section>
  );
}
