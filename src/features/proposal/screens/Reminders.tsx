"use client";
import { previewReminder } from "@/lib/day";
import type { State } from "@/lib/store";
import { MOMENT_NAME } from "../copy";
import { NOW, TODAY } from "../fixtures";
import { FieldRow, Group, NavRow, Page, SwitchRow, TYPE, useNav } from "../kit";

/** Which reminder comes next, and when, is the app's own rule. Only its wording is proposed here. */
function Preview({ s }: { s: State }) {
  const next = previewReminder(s, { date: TODAY, time: NOW }, s.profile.reminderPrivacy);
  if (!next) return <p className={`mt-2 ${TYPE.secondary}`}>目前没有需要提醒的安排。</p>;
  const { reminder: r, day } = next;
  const call = s.who === "other" && s.callName.trim() ? `${s.callName.trim()}，` : "";
  const when = r.momentId ? MOMENT_NAME[r.momentId] : "";
  const title = r.privacy ? "记得咩？" : `${call}${when}的补剂时间到了`;
  const body = r.privacy ? "有一项安排待查看" : r.items.map((id) => s.items[id].name).join("、");
  return (
    <div className="mt-3 px-4 py-3.5" style={{ background: "var(--p-fill)", borderRadius: 18 }} aria-live="polite">
      <p className={`${TYPE.meta} lining-nums`}>{day === "today" ? "今天" : "明天"} {r.at}</p>
      <p className={`mt-0.5 ${TYPE.name}`}>{title}</p>
      <p className={TYPE.body}>{body}</p>
    </div>
  );
}

export function Reminders({ s, set }: { s: State; set: (p: Partial<State>) => void }) {
  const { later } = useNav();
  const p = s.profile;
  const setP = (patch: Partial<State["profile"]>) => set({ profile: { ...p, ...patch } });
  return (
    <Page title="服用提醒">
      <Group className="pt-5!">
        <SwitchRow label="应用内提醒" note="打开应用时显示。暂不支持系统通知。" on={p.remindersOn} onChange={(remindersOn) => setP({ remindersOn })} />
        <NavRow label="手机日历提醒" note="试用功能，由手机日历发出提醒" onPress={() => later("手机日历提醒")} />
      </Group>
      {p.remindersOn ? (
        <>
          <Group title="提醒方式">
            <div className="mt-1">
              <FieldRow type="time" label="此时间后不再提醒" value={p.quietAfter} onChange={(quietAfter) => setP({ quietAfter })} />
              <SwitchRow label="隐藏补剂名称" note="避免他人从屏幕上看到服用内容" on={p.reminderPrivacy} onChange={(reminderPrivacy) => setP({ reminderPrivacy })} />
            </div>
          </Group>
          <Group title="下一条提醒"><Preview s={s} /></Group>
        </>
      ) : null}
    </Page>
  );
}
