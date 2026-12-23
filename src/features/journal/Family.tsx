"use client";
// 家人共享. Only this switch is consent. What is saved about 安排有了变化 stays as it was; it is not offered, because nothing sends it yet.
import { FieldRow, Group, NavRow, Page, SwitchRow, TYPE } from "@/features/secondary/controls";
import { FAMILY } from "@/features/planning/content";
import type { Sharing } from "@/lib/profile";
import { updateProfile, type State } from "@/lib/store";
import { SHARE, T } from "./content";

export function Family({ s, onBack, openPreview }: { s: State; onBack: () => void; openPreview?: () => void }) {
  const sh = s.profile.sharing;
  const set = (patch: Partial<Sharing>) => updateProfile({ sharing: { ...sh, ...patch } });
  return (
    <Page title={<>{T.family}</>} back={T.title} onBack={onBack} lead={SHARE.lead}>
      <Group className="pt-5!">
        <SwitchRow label={SHARE.on} note={SHARE.consent} on={sh.on} onChange={(on) => set({ on })} />
        <p aria-live="polite" className={`mt-1 ${TYPE.secondary} text-ink!`}>{sh.on ? SHARE.agreed(sh.withName.trim() || SHARE.someone) : SHARE.off}</p>
        {sh.on ? (
          <div className="mt-3">
            <FieldRow label={SHARE.who} placeholder={SHARE.whoHint} max={12} value={sh.withName} onChange={(withName) => set({ withName })} />
            <SwitchRow label={T.shareDaily} note={SHARE.never} on={sh.dailySummary} onChange={(dailySummary) => set({ dailySummary })} />
          </div>
        ) : null}
        <NavRow label={FAMILY.title} href={openPreview ? undefined : "/journal?v=family-preview"} onPress={openPreview} />
      </Group>
      <Group title={SHARE.note} note={SHARE.noteHint}>
        <div className="mt-2"><FieldRow wide rows={3} max={80} label={SHARE.noteLabel} value={s.profile.familyNote} onChange={(familyNote) => updateProfile({ familyNote })} /></div>
      </Group>
    </Page>
  );
}
