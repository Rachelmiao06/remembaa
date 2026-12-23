"use client";
// 整体看一看: the whole routine side by side. What is not known comes before what was found, and there is no verdict.
import { StatusMark, TextAction } from "@/components/ui";
import { Block, Source } from "@/features/journal/parts";
import { CONTEXT_LABEL } from "@/lib/plan";
import { isSample } from "@/lib/day";
import { contextOf, routineView } from "@/lib/planning-view";
import { REVIEW_BASIS_LABEL } from "@/lib/review";
import { SOURCE_NOT_READ } from "@/lib/supplements";
import type { State } from "@/lib/store";
import { REVIEW } from "./content";
import { FOLD, Page } from "./parts";

const ASK = "mt-[18px] border-l-(length:--bar) border-ink pl-4";
const TEXT = "mt-1 leading-[1.75]";

export function RoutineReviewPage({ s, today, onBack, openItem, openAbout }: {
  s: State; today: string | null; onBack: () => void; openItem: (id: string) => void; openAbout: () => void;
}) {
  const v = today ? routineView(s, today) : null;
  const limitOf = (key: string) => v?.review.limits.find((l) => l.key === key);
  const unchecked = v?.otherTotals.filter((r) => r.confirmedTotal === null) ?? [];
  const dates = v ? [...v.review.reviews.reviews, ...v.review.reviews.ends] : [];
  const typed = v?.typed.length ? REVIEW.typed(v.typed.map((x) => `「${x.name}」`).join("、")) : null;
  return (
    <Page title={REVIEW.title} kicker="我的手记" onBack={onBack}>
      <p className="px-5 pt-[22px] text-center leading-[1.6]">{REVIEW.lead}</p>
      {today && !v ? <p className="px-5 pt-5 text-ink-soft">{REVIEW.empty}</p> : null}
      {v ? (
        <>
          <p className="px-5 pt-5 leading-[1.75]">{REVIEW.day(v.day)}{v.review.facts.rest} {!isSample(s) ? null : <StatusMark status="sample" />}</p>

          <Block title={REVIEW.checksHead}>
            <ul>
              {v.checks.map((c) => (
                <li key={c.id} className="border-b-(length:--hairline) border-line-soft py-2.5">
                  <span className="block">{REVIEW.check[c.id]}</span>
                  <span className="block text-small text-ink-soft">{REVIEW.state[c.state]}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-(length:--rule) border-ink px-4 py-3">{v.review.closing}</p>
            <TextAction onPress={openAbout} className="text-left">{REVIEW.editMeds}</TextAction>
          </Block>

          <Block title={REVIEW.missingHead}>
            <p className="mt-[14px]">{REVIEW.missingLead}</p>
            <ul className="mt-2 text-ink-soft">
              {v.missingAll.map((t) => <li key={t} className="mt-1">· {t}</li>)}
              {Object.keys(contextOf(s)).length ? <li className="mt-1">· {REVIEW.someContext}</li> : null}
            </ul>
            <div className="mt-3 border-t-(length:--hairline) border-line-soft">
              {v.missingBy.map((x) => (
                <details key={x.id} className="border-b-(length:--hairline) border-line-soft">
                  <summary className={FOLD}><span className="min-w-0 break-words">{x.name}</span><span className="shrink-0 text-small text-ink-soft lining-nums">{REVIEW.missingCount(x.rows.length)}</span></summary>
                  <ul className="text-ink-soft">{x.rows.map((t) => <li key={t} className="mt-1">· {t}</li>)}</ul>
                  <TextAction onPress={() => openItem(x.id)}>{REVIEW.openItem}<span className="sr-only">：{x.name}</span></TextAction>
                </details>
              ))}
            </div>
          </Block>

          <Block title={REVIEW.asksHead}>
            {v.asks === 0 ? <p className="mt-[14px] leading-[1.75]">{REVIEW.asksNone}</p> : null}
            {v.circumstances.map((c) => (
              <div key={c.id} className={ASK}>
                <p className="type-kicker text-ink-soft">{REVIEW.fromContext(CONTEXT_LABEL[c.about])}</p>
                <p className={TEXT}>{c.text}</p>
                <Source source={c.source} unverified={c.status === "unverified"} />
              </div>
            ))}
            {v.askTotals.map((r) => (
              <div key={r.key} className={ASK}>
                <h3 className="font-display text-lede font-black">{r.nameZh}</h3>
                <p className={TEXT}>{r.text}</p>
                {limitOf(r.key)?.source ? <Source source={limitOf(r.key)!.source!} unverified={!limitOf(r.key)!.verified} /> : null}
              </div>
            ))}
            {v.review.interactions.note ? <p className="mt-[18px] leading-[1.75]">{v.review.interactions.note}</p> : null}
            {v.questions.map((q) => (
              <div key={q.id} className={ASK}>
                <p className="type-kicker text-ink-soft">{s.items[q.supplementId].name}，如果{q.condition}</p>
                <p className={TEXT}>{q.text}</p>
                <Source source={{ name: q.source, url: q.url }} />
                {q.sourceRead ? null : <StatusMark status="unverified">{SOURCE_NOT_READ}</StatusMark>}
              </div>
            ))}
            {typed ? <p className="mt-[18px] leading-[1.75]">{typed}</p> : null}
          </Block>

          <Block title={REVIEW.duplicatesHead}>
            {v.review.duplicates.length === 0 ? <p className="mt-[14px]">{REVIEW.duplicatesNone}</p> : null}
            {v.review.duplicates.map((d) => <p key={d.key} className="mt-[14px] leading-[1.75]">{d.text} <StatusMark status={d.basis === "confirmed-by-you" ? "confirmed" : "unverified"}>{REVIEW_BASIS_LABEL[d.basis]}</StatusMark></p>)}
          </Block>

          <Block title={REVIEW.totalsHead}>
            {v.review.intake.length === 0 ? <p className="mt-[14px]">{REVIEW.totalsNone}</p> : null}
            {v.otherTotals.filter((r) => r.confirmedTotal !== null).map((r) => (
              <div key={r.key} className="mt-[18px]">
                <h3 className="font-display text-lede font-black">{r.nameZh}</h3>
                <p className={TEXT}>{r.text}</p>
                {r.notCounted.map((n) => <p key={n.supplementId} className="text-ink-soft">· {n.text}</p>)}
              </div>
            ))}
            {unchecked.length ? (
              <>
                <p className="mt-[14px] leading-[1.75]">{REVIEW.totalsUnchecked}</p>
                <ul className="mt-1 text-ink-soft">{unchecked.flatMap((r) => r.notCounted.map((n) => <li key={`${r.key}:${n.supplementId}`} className="mt-1">· {r.nameZh}：{n.text}</li>))}</ul>
              </>
            ) : null}
            {v.review.limits.length ? (
              <details className="mt-[18px] border-y-(length:--hairline) border-line-soft">
                <summary className={`${FOLD} underline decoration-1 underline-offset-[5px]`}>{REVIEW.limits}</summary>
                {v.review.limits.map((l) => (
                  <div key={l.key} className="pb-3">
                    <p className="leading-[1.75]">{l.text}</p>
                    {l.source ? <Source source={l.source} unverified={!l.verified} /> : null}
                  </div>
                ))}
              </details>
            ) : null}
          </Block>

          {dates.length || v.review.reviews.prompts.length ? (
            <Block title={REVIEW.datesHead}>
              {dates.map((d) => <p key={d.text} className="mt-[14px] leading-[1.75]">「{s.items[d.supplementId].name}」{d.text}</p>)}
              {v.review.reviews.prompts.length ? (
                <details className="border-b-(length:--hairline) border-line-soft">
                  <summary className={`${FOLD} underline decoration-1 underline-offset-[5px]`}>{REVIEW.prompts(v.review.reviews.prompts.length)}</summary>
                  {v.review.reviews.prompts.map((p) => <p key={p.supplementId} className="mb-3 leading-[1.75]">{p.text}</p>)}
                  <p className="mt-2 text-small text-ink-soft">{v.review.reviews.prompts[0].basisNote}</p>
                  <Source source={v.review.reviews.prompts[0].source} />
                </details>
              ) : null}
            </Block>
          ) : null}
        </>
      ) : null}
    </Page>
  );
}
