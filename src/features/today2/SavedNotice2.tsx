"use client";
// Said on both tabs and during setup when the saved records could not be read, or when changes cannot be written.
// The words are NOTICE in src/lib/recovery.ts.
import { NOTICE } from "@/lib/recovery";
import { dismissRecovery, type State } from "@/lib/store";
import { Quiet, TYPE } from "./calm";

export function SavedNotice2({ s }: { s: State }) {
  if (!s.recovery && !s.saveFailed) return null;
  return (
    <section aria-live="polite" className="border-b-(length:--hairline) border-ink px-5 pt-[calc(env(safe-area-inset-top)+0.75rem)] pb-2">
      {s.recovery ? (
        <>
          <h2 className={TYPE.name}>{NOTICE.title}</h2>
          <p className={`mt-1 ${TYPE.body}`}>{s.recovery.key ? NOTICE.body : NOTICE.bodyInPlace}{NOTICE.today}</p>
          <p><Quiet onPress={dismissRecovery}>{NOTICE.seen}</Quiet></p>
        </>
      ) : null}
      {s.saveFailed ? <p className={`py-1 ${TYPE.secondary}`}>{NOTICE.saveFailed}</p> : null}
    </section>
  );
}
