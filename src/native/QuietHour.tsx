"use client";
// The time after which nothing rings, and, when a group of supplements falls after it, a line that says so.
import { REMIND } from "@/features/journal/content";
import { FieldRow, TYPE } from "@/features/secondary/controls";
import { updateProfile, type State } from "@/lib/store";
import { PHONE } from "./content";
import { bedRing, silentTimes } from "./plan";

/** `always`: also when everything rings. Otherwise it is only drawn when something would stay silent. */
export function QuietHour({ s, today, always = false }: { s: State; today: string | null; always?: boolean }) {
  const silent = today ? silentTimes(s, today) : [];
  const bed = always && today ? bedRing(s, today) : null;
  if (!always && silent.length === 0) return null;
  return (
    <div className="mt-1">
      <FieldRow type="time" label={REMIND.quietLabel} value={s.profile.quietAfter} onChange={(quietAfter) => updateProfile({ quietAfter })} />
      {silent.length > 0 ? <p role="status" className={`${TYPE.secondary} text-ink! lining-nums`}>{PHONE.silent(silent)}</p> : null}
      {bed ? <p className={`${TYPE.secondary} lining-nums`}>{PHONE.bedRings(bed)}</p> : null}
    </div>
  );
}
