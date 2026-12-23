"use client";
// Whether the sheep moves. In 个人资料与作息, among the other choices about how the app behaves.
import { SwitchRow } from "@/features/secondary/controls";
import { sheepMoves } from "@/lib/profile";
import { updateProfile, type State } from "@/lib/store";

export function SheepSetting({ s }: { s: State }) {
  return <SwitchRow label="小羊动一动" note="记录后，小羊会轻轻动一下。手机开启“减弱动态效果”时不会动。" on={sheepMoves(s.profile)} onChange={(sheepMotion) => updateProfile({ sheepMotion })} />;
}
