"use client";
// 家人会看到什么: the family summary exactly as src/lib/reminders.ts writes it, and what stays out of it. Nothing is sent.
import { StatusMark, TextAction } from "@/components/ui";
import { T } from "@/features/journal/content";
import { Block } from "@/features/journal/parts";
import { CONTEXT_KEYS, CONTEXT_LABEL } from "@/lib/plan";
import { isSample } from "@/lib/day";
import { contextOf, familyView } from "@/lib/planning-view";
import type { State } from "@/lib/store";
import { FAMILY } from "./content";
import { Page } from "./parts";

/** Under the consent page: what would be shared, and the way to see it. */
export function FamilyPreviewLink({ s, open }: { s: State; open: () => void }) {
  const { on } = s.profile.sharing;
  return (
    <Block title={FAMILY.title} className="pb-10">
      <p className="mt-[14px]">{on ? FAMILY.explainOn : FAMILY.explainOff}</p>
      <TextAction onPress={open}>{on ? FAMILY.title : FAMILY.rowOff}</TextAction>
    </Block>
  );
}

export function FamilyPreview({ s, today, onBack }: { s: State; today: string | null; onBack: () => void }) {
  const v = today ? familyView(s, today) : null;
  const { sharing } = s.profile;
  const mine = CONTEXT_KEYS.filter((k) => contextOf(s)[k] && !v?.context.some((x) => x.key === k)).map((k) => CONTEXT_LABEL[k]);
  return (
    <Page title={FAMILY.title} kicker={T.family} onBack={onBack}>
      <p className="px-5 pt-[22px] text-center">{FAMILY.demo}</p>
      {v ? (
        <>
          <section className="px-5 pt-[30px]">
            <p>{!v.summary ? FAMILY.nothing : v.on ? FAMILY.on(sharing.withName.trim() || "家人") : FAMILY.off} {!isSample(s) ? null : <StatusMark status="sample" />}</p>
            {v.summary ? (
              <div className="mt-3 border-(length:--rule) border-ink px-4 py-4">
                <h2 className="font-display text-lede font-black lining-nums">{v.summary.title}</h2>
                {v.summary.lines.map((l) => <p key={l} className="mt-1 lining-nums">{l}</p>)}
                {v.context.map((c) => <p key={c.key} className="mt-1 lining-nums">{c.label} · {c.updatedOn}</p>)}
              </div>
            ) : null}
            {sharing.on && sharing.routineChanges ? <p className="mt-3 text-ink-soft">{FAMILY.changes}</p> : null}
          </section>
          <Block title={FAMILY.hiddenHead}>
            <ul className="mt-[14px]">{FAMILY.hidden.map((x) => <li key={x} className="mt-1">· {x}</li>)}</ul>
            {mine.length ? <p className="mt-3 text-ink-soft">{FAMILY.hiddenMine(mine.join("、"))}</p> : null}
          </Block>
          {v.notice ? (
            <Block title={FAMILY.noticeHead}>
              <div className="mt-[14px] border-(length:--rule) border-ink px-4 py-3">
                <p className="font-display text-lede font-black">{v.notice.title}</p>
                <p>{v.notice.body}</p>
              </div>
              {s.profile.remindersOn ? null : <p className="mt-2 text-ink-soft">{FAMILY.noticeOff}</p>}
            </Block>
          ) : null}
        </>
      ) : null}
    </Page>
  );
}
