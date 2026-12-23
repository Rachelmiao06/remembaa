"use client";
// 家人共享, a preview: nothing can be sent yet, so there is no switch that would suggest it. What was chosen here
// earlier (`profile.sharing`) stays saved and does nothing; real sharing will ask for consent anew.
import { FieldRow, Group, NavRow, Page } from "@/features/secondary/controls";
import { FAMILY } from "@/features/planning/content";
import { updateProfile, type State } from "@/lib/store";
import { SHARE, T } from "./content";

export function Family({ s, onBack, openPreview }: { s: State; onBack: () => void; openPreview?: () => void }) {
  return (
    <Page title={<>{T.family}</>} back={T.title} onBack={onBack} lead={SHARE.lead}>
      <Group title={SHARE.preview} note={SHARE.previewHint}>
        <NavRow label={FAMILY.title} href={openPreview ? undefined : "/journal?v=family-preview"} onPress={openPreview} />
      </Group>
      <Group title={SHARE.note} note={SHARE.noteHint}>
        <div className="mt-2"><FieldRow wide rows={3} max={80} label={SHARE.noteLabel} value={s.profile.familyNote} onChange={(familyNote) => updateProfile({ familyNote })} /></div>
      </Group>
    </Page>
  );
}
