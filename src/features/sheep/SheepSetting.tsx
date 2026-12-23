"use client";
// Whether the sheep moves. In 个人资料与作息, among the other choices about how the app behaves.
import { Block, Choice, Choices } from "@/features/journal/parts";
import { sheepMoves } from "@/lib/profile";
import { updateProfile, type State } from "@/lib/store";

const TITLE = "小羊动一动";

export function SheepSetting({ s }: { s: State }) {
  const on = sheepMoves(s.profile);
  return (
    <Block title={TITLE}>
      <Choices label={TITLE}>
        <Choice on={on} onPress={() => updateProfile({ sheepMotion: true })}>开</Choice>
        <Choice on={!on} onPress={() => updateProfile({ sheepMotion: false })}>关</Choice>
      </Choices>
      <p className="mt-2 text-ink-soft">记下一样，小羊会轻轻动一下。手机开了“减弱动态效果”的话，它就一直不动。</p>
    </Block>
  );
}
