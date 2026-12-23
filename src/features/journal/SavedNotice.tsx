"use client";
// What the Journal says when the saved records could not be read, or when changes cannot be written.
// The words are shared with the other tab: NOTICE in src/lib/recovery.ts.
import { TextAction } from "@/components/ui/TextAction";
import { NOTICE } from "@/lib/recovery";
import { dismissRecovery, type State } from "@/lib/store";

export function SavedNotice({ s }: { s: State }) {
  if (!s.recovery && !s.saveFailed) return null;
  return (
    <section aria-live="polite" className="border-b-(length:--hairline) border-ink px-5 pt-3 pb-2">
      {s.recovery ? (
        <>
          <h2 className="font-display text-lede font-black">{NOTICE.title}</h2>
          <p className="mt-1">{s.recovery.key ? NOTICE.body : NOTICE.bodyInPlace}{NOTICE.today}</p>
          <p>
            <TextAction href="/onboarding-2" onPress={dismissRecovery} className="mr-[18px]">{NOTICE.again}</TextAction>
            <TextAction onPress={dismissRecovery}>{NOTICE.keepGoing}</TextAction>
          </p>
        </>
      ) : null}
      {s.saveFailed ? <p className="py-1 text-ink-soft">{NOTICE.saveFailed}</p> : null}
    </section>
  );
}
