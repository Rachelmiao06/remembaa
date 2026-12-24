"use client";
// 个人资料与作息: who it is for, when meals are, and the doors to health and reminders. The answer 健康目标 is not
// asked any more, because nothing used it; what was saved stays in `profile.goals`.
import { FieldRow, Group, NavRow, Page, Picks, Segments, SwitchRow, TYPE, TIME } from "@/features/secondary/controls";
import { SheepSetting } from "@/features/sheep/SheepSetting";
import { dayOf } from "@/lib/day";
import { wall } from "@/lib/night";
import { contextOf } from "@/lib/planning-view";
import { isActive } from "@/lib/profile";
import { update, updateProfile, type State } from "@/lib/store";
import { ABOUT, HEALTH, REMIND, T } from "./content";
import { ReviewNotice } from "./ReviewNotice";

export function AboutMe({ s, onBack, open, openItem }: { s: State; onBack: () => void; open?: (v: "health" | "reminders" | "backup") => void; openItem?: (id: string) => void }) {
  const p = s.profile;
  const day = dayOf(s).map((m) => ({ ...m, names: m.entries.filter((e) => isActive(p, e.id)).map((e) => s.items[e.id].name) })).filter((m) => m.names.length > 0);
  const told = s.meds !== null || Object.keys(contextOf(s)).length > 0;
  const door = (v: "health" | "reminders" | "backup") => (open ? { onPress: () => open(v) } : { href: `/journal?v=${v}` });
  return (
    <Page title={T.about} back={T.title} onBack={onBack} lead={ABOUT.lead}>
      <ReviewNotice s={s} openItem={openItem} />
      <Group title={ABOUT.who} className="pt-7!">
        <div className="mt-3">
          <Segments label={ABOUT.who} options={[{ id: "self", label: ABOUT.self }, { id: "other", label: ABOUT.other }]} value={s.who} onChange={(who) => update({ who })} />
        </div>
        {s.who === "other" ? (
          <div className="mt-3">
            <Picks single label={ABOUT.name} className="mb-1" options={ABOUT.names.map((n) => ({ id: n, label: n }))} value={[s.callName]} onToggle={(callName) => update({ callName })} />
            <FieldRow label={ABOUT.name} note={ABOUT.nameNote} value={s.callName} max={8} placeholder={ABOUT.nameHint} onChange={(callName) => update({ callName })} />
          </div>
        ) : null}
      </Group>
      <Group title={ABOUT.meals} note={ABOUT.mealsNote}>
        <div className="mt-2">
          <SwitchRow label={ABOUT.skips} on={s.skipsBreakfast} onChange={(skipsBreakfast) => update({ skipsBreakfast })} />
          {s.skipsBreakfast ? null : <FieldRow type="time" label={ABOUT.breakfast} value={s.breakfast} onChange={(breakfast) => update({ breakfast })} />}
          <FieldRow type="time" label={ABOUT.dinner} value={s.dinner} onChange={(dinner) => update({ dinner })} />
          <FieldRow type="time" label={ABOUT.bed} value={s.bedtime ?? ""} onChange={(bedtime) => update({ bedtime: bedtime || null })} />
          <FieldRow type="time" label={REMIND.quietLabel} value={p.quietAfter} onChange={(quietAfter) => updateProfile({ quietAfter })} />
        </div>
      </Group>
      {day.length ? (
        <Group title={ABOUT.schedule}>
          <dl className="mt-3 flex flex-col gap-3.5" aria-live="polite">
            {day.map((m) => (
              <div key={m.id} className="flex gap-4">
                <dt className={`w-[4.25rem] shrink-0 ${TIME}`}>{wall(m.time)}<span className={`block ${TYPE.meta}`}>{m.label}</span></dt>
                <dd className={`min-w-0 break-words ${TYPE.body}`}>{m.names.join("、")}</dd>
              </div>
            ))}
          </dl>
        </Group>
      ) : null}
      <Group title={ABOUT.size}>
        <div className="mt-3"><Segments label={ABOUT.size} options={ABOUT.sizes} value={p.textSize ?? "standard"} onChange={(textSize) => updateProfile({ textSize })} /></div>
      </Group>
      {/* On the Journal home these stand on the page itself. Only the earlier Journal still needs them here. */}
      {open ? null : <><Group title={ABOUT.more}>
        <div className="mt-1">
          <NavRow label={HEALTH.title} value={told ? ABOUT.filled : ABOUT.empty} {...door("health")} />
          <NavRow label={REMIND.title} value={p.remindersOn ? ABOUT.on : ABOUT.off} {...door("reminders")} />
        </div>
      </Group>
      <Group title={ABOUT.show}>
        <div className="mt-2">
          <SwitchRow label={ABOUT.tips} note={ABOUT.tipsNote} on={p.tipsOn} onChange={(tipsOn) => updateProfile({ tipsOn })} />
          <SheepSetting s={s} />
        </div>
      </Group></>}
    </Page>
  );
}
