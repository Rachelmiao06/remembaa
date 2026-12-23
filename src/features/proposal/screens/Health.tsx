"use client";
import { useMemo } from "react";
import { CONTEXT_KEYS, type ContextKey } from "@/lib/plan";
import { contextOf, contextPatch } from "@/lib/planning-view";
import type { Tri } from "@/lib/schedule";
import { medPatch, type State } from "@/lib/store";
import { assess } from "../assess";
import { CONTEXT_NAME } from "../copy";
import { TODAY } from "../fixtures";
import { FieldRow, Group, Page, Picks, Segments, SwitchRow, TextLink, TYPE, useNav } from "../kit";

const TRI: { id: Tri; label: string }[] = [{ id: "no", label: "否" }, { id: "yes", label: "是" }, { id: "unsure", label: "不确定" }];
const QUESTIONS = [
  { key: "meds", ask: "目前是否服用处方药？", why: "部分补剂可能与药物相互影响。" },
  { key: "thinner", ask: "是否服用抗凝药（如华法林）？", why: "与鱼油、复合维生素有关。" },
  { key: "bp", ask: "是否服用降压药？", why: "与茶氨酸有关。" },
] as const;

export function Health({ s, set }: { s: State; set: (p: Partial<State>) => void }) {
  const { go } = useNav();
  const follow = s.meds === "yes" || s.meds === "unsure";
  const context = contextOf(s);
  const patch = <K extends ContextKey>(key: K, data: Parameters<typeof contextPatch<K>>[2]) => set({ profile: { ...s.profile, ...contextPatch(s, key, data, TODAY) } });
  const toggle = (key: ContextKey) => {
    if (context[key]) return patch(key, null);
    if (key === "newMedication" || key === "newConcern") return patch(key, { text: "" });
    return patch(key, {});
  };
  const a = useMemo(() => assess(s, TODAY), [s]);
  const n = a ? a.findings.filter((f) => f.because).length + a.conditionals.length : 0;
  return (
    <Page title="用药与健康状况" lead="选填。用于列出需要咨询医生或药师的问题，不会更改服用安排。内容仅保存在本机，不会共享给家人。">
      <Group title="当前用药">
        {QUESTIONS.filter((q) => q.key === "meds" || follow).map((q) => (
          <div key={q.key} className="mt-5 first-of-type:mt-3">
            <div className="flex items-end justify-between gap-3 pb-2">
              <p className={TYPE.body}>{q.ask}<span className={`block ${TYPE.meta}`}>{q.why}</span></p>
              {s[q.key] ? <button type="button" onClick={() => set(medPatch(s, { [q.key]: null }))} className={`-my-2 min-h-(--tap) shrink-0 border-0 bg-transparent p-0 ${TYPE.meta} underline underline-offset-4`}>清除<span className="sr-only">：{q.ask}</span></button> : <span className={`shrink-0 ${TYPE.meta}`}>未填写</span>}
            </div>
            <Segments label={q.ask} options={TRI} value={s[q.key]} onChange={(v) => set(medPatch(s, { [q.key]: v }))} />
          </div>
        ))}
      </Group>
      <Group title="健康状况" note="选择目前符合的情况。">
        <Picks label="健康状况" options={CONTEXT_KEYS.map((k) => ({ id: k, label: CONTEXT_NAME[k] }))} value={CONTEXT_KEYS.filter((k) => context[k])} onToggle={toggle} />
        <div className="mt-3">
          {context.menstruation ? <SwitchRow label="经量明显变化" note="开启后，会列出需要咨询医生的问题" on={Boolean(context.menstruation.significantChange)} onChange={(significantChange) => patch("menstruation", { note: context.menstruation?.note, significantChange })} /> : null}
          {context.menstruation ? <FieldRow wide label="月经变化说明（选填）" value={context.menstruation.note ?? ""} onChange={(note) => patch("menstruation", { note, significantChange: context.menstruation?.significantChange })} /> : null}
          {context.newMedication ? <FieldRow wide label="药品名称（选填）" placeholder="按药盒上的名称填写" value={context.newMedication.text} onChange={(text) => patch("newMedication", { text })} /> : null}
          {context.upcomingSurgery ? <FieldRow type="date" label="手术日期（选填）" value={context.upcomingSurgery.date ?? ""} onChange={(date) => patch("upcomingSurgery", date ? { date } : {})} /> : null}
          {context.newConcern ? <FieldRow wide label="不适或担心的情况（选填）" note="应用无法判断原因。如症状严重，请立即就医。" value={context.newConcern.text} onChange={(text) => patch("newConcern", { text })} /> : null}
        </div>
      </Group>
      {a ? (
        <div className="mt-8 flex items-center justify-between gap-4" aria-live="polite">
          <p className={TYPE.secondary}>{n ? `根据以上信息，列出了 ${n} 项需要咨询或核对的内容。` : "根据以上信息，暂未列出需要咨询的内容。这不代表没有风险。"}</p>
          {n ? <TextLink onPress={() => go("p=assess")} className="shrink-0">查看</TextLink> : null}
        </div>
      ) : null}
    </Page>
  );
}
