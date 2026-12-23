"use client";
// 家人会看到什么: the family summary exactly as src/lib/reminders.ts writes it, and what stays out of it. Nothing is sent.
import { StatusMark } from "@/components/ui";
import { css, Group, Page, TYPE } from "@/features/secondary/controls";
import { BACK, CONTEXT_NAME } from "@/features/secondary/labels";
import { isSample } from "@/lib/day";
import { CONTEXT_KEYS } from "@/lib/plan";
import { contextOf, familyView } from "@/lib/planning-view";
import type { State } from "@/lib/store";
import { FAMILY } from "./content";

export function FamilyPreview({ s, today, onBack }: { s: State; today: string | null; onBack: () => void }) {
  const v = today ? familyView(s, today) : null;
  const { sharing } = s.profile;
  const mine = CONTEXT_KEYS.filter((k) => contextOf(s)[k] && !v?.context.some((x) => x.key === k)).map((k) => CONTEXT_NAME[k]);
  return (
    <Page title={FAMILY.title} back={BACK} onBack={onBack} lead={FAMILY.demo}>
      {v ? (
        <>
          <Group className="pt-6!">
            <p>{!v.summary ? FAMILY.nothing : v.on ? FAMILY.on(sharing.withName.trim() || "家人") : FAMILY.off} {isSample(s) ? <StatusMark status="sample" /> : null}</p>
            {v.summary ? (
              <div className={`mt-3 px-4 py-4 ${css.panel}`}>
                <h2 className={`${TYPE.name} lining-nums`}>{v.summary.title}</h2>
                {v.summary.lines.map((l) => <p key={l} className="mt-1 lining-nums">{l}</p>)}
                {v.context.map((c) => <p key={c.key} className="mt-1 lining-nums">{c.label} · {c.updatedOn}</p>)}
              </div>
            ) : null}
          </Group>
          <Group title={FAMILY.hiddenHead}>
            <ul className="mt-2 list-disc pl-5">{FAMILY.hidden.map((x) => <li key={x} className="mt-1">{x}</li>)}</ul>
            {mine.length ? <p className={`mt-3 ${TYPE.secondary}`}>{FAMILY.hiddenMine(mine.join("、"))}</p> : null}
          </Group>
          {v.notice ? (
            <Group title={FAMILY.noticeHead}>
              <div className={`mt-3 px-4 py-3.5 ${css.panel}`}>
                <p className={TYPE.name}>{v.notice.title}</p>
                <p>{v.notice.body}</p>
              </div>
              {s.profile.remindersOn ? null : <p className={`mt-2 ${TYPE.secondary}`}>{FAMILY.noticeOff}</p>}
            </Group>
          ) : null}
        </>
      ) : null}
    </Page>
  );
}
