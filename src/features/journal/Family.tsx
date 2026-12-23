"use client";
import { updateProfile, type State } from "@/lib/store";
import type { Sharing } from "@/lib/profile";
import { T } from "./content";
import { Block, Choice, Choices, Field, INPUT, SubView, ViewTitle } from "./parts";

export function Family({ s, onBack }: { s: State; onBack: () => void }) {
  const sh = s.profile.sharing;
  const set = (patch: Partial<Sharing>) => updateProfile({ sharing: { ...sh, ...patch } });
  const who = sh.withName.trim() || "家人";
  return (
    <SubView onBack={onBack}>
      <ViewTitle kicker={T.title}>{T.family}</ViewTitle>
      <p className="px-[26px] pt-[22px] text-center font-voice text-tab leading-[1.6]">{T.tagline}</p>

      <Block title="要不要分享">
        <p className="mt-[14px] leading-[1.75]">这一页可有可无。分享是你自己的决定：只有你在这里点了“分享”，才算你同意；想停，点一下“不分享”就停。</p>
        <Choices label="要不要分享">
          <Choice on={sh.on} onPress={() => set({ on: true })}>分享</Choice>
          <Choice on={!sh.on} onPress={() => set({ on: false })}>不分享</Choice>
        </Choices>
        <p aria-live="polite" className="mt-2 font-medium">{sh.on ? `我同意把下面选的内容给${who}看。` : "现在没有在分享。"}</p>
        <p className="mt-3 border-(length:--rule) border-ink px-4 py-3">说清楚一点：原型里的分享是手动的，要你自己拿给家人看，或者念给他们听。没有任何东西会离开这台手机。</p>
      </Block>

      {sh.on ? (
        <Block title="和谁、分享什么">
          <Field label="和谁分享" hint="写个称呼就行，比如“女儿”。">
            <input type="text" value={sh.withName} maxLength={12} onChange={(e) => set({ withName: e.target.value })} className={INPUT} />
          </Field>
          <p className="mt-5 font-medium">分享什么</p>
          <Choices label="分享什么">
            <Choice on={sh.dailySummary} onPress={() => set({ dailySummary: !sh.dailySummary })}>{T.shareDaily}</Choice>
            <Choice on={sh.routineChanges} onPress={() => set({ routineChanges: !sh.routineChanges })}>安排有了变化</Choice>
          </Choices>
          <p className="mt-2 text-ink-soft">在吃的药、你写的原因，这些不在可选的范围里，不会分享。</p>
        </Block>
      ) : null}

      <Block title="家人的话">
        <Field label="家人想留一句什么" hint="会放在手记最下面，蓝线旁边。">
          <textarea rows={3} value={s.profile.familyNote} maxLength={80} onChange={(e) => updateProfile({ familyNote: e.target.value })} className={`${INPUT} py-2`} />
        </Field>
        <p className="mt-3 text-ink-soft">照片和语音：以后会有。现在只有文字。</p>
      </Block>
    </SubView>
  );
}
