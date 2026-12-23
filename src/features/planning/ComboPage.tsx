"use client";
// 我的补剂搭配: what was found, why it matters, what to do. Three levels: the findings, one explanation under each,
// and the sums, references and limits at the end. What this app could not do is never written as the person's task.
import { useEffect, useRef, type ReactNode } from "react";
import { ProductSlot } from "@/components/ProductSlot";
import { Sheep, StatusMark } from "@/components/ui";
import { NoPicture, Source } from "@/features/journal/parts";
import { Icon, Quiet, TYPE } from "@/features/today2/calm";
import { comboView, named, type Combo, type Finding } from "@/lib/combo";
import { isKnown, isSample } from "@/lib/day";
import { REVIEW_CLOSING } from "@/lib/review";
import type { State } from "@/lib/store";
import { BACK, COMBO as C } from "./content";

const LINE = "border-line-soft";
const FOLD = `flex min-h-(--tap) cursor-pointer list-none items-center justify-between gap-3 py-2 [&::-webkit-details-marker]:hidden`;

function Fold({ title, open, children, className = "" }: { title: ReactNode; open?: boolean; children: ReactNode; className?: string }) {
  return (
    <details open={open || undefined} className={`group/fold ${className}`}>
      <summary className={`${FOLD} ${TYPE.body}`}>{title}<Icon name="down" className="size-[1.125rem] text-ink-soft [details[open]>summary>&]:rotate-180" /></summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}

/** The bottles a finding is about, standing on one line. */
function Bottles({ s, ids }: { s: State; ids: string[] }) {
  /* Up to five share one row and shrink together on a narrow phone. */
  const box = (ids.length > 5 ? "" : "min-w-0 shrink! ") + (ids.length > 3 ? "h-[5.5rem]! w-[3.75rem]!" : "h-[6.5rem]! w-[4.75rem]!");
  return (
    <div className={`flex min-w-0 items-end gap-x-3 gap-y-2 ${ids.length > 5 ? "flex-wrap" : ""}`}>
      {ids.map((id) => (isKnown(id) ? <ProductSlot key={id} id={id} alt={s.items[id].name} className={box} /> : <NoPicture key={id} className={box} />))}
    </div>
  );
}

/** Level 2: which bottles, and what each one has to do with it. */
function Why({ s, f }: { s: State; f: Finding }) {
  const conditions = [...new Set(f.questions.map((q) => q.condition))];
  return (
    <>
      {f.circumstances.map((c) => (
        <div key={c.id} className="pt-2 pb-1">
          <p className={TYPE.body}>{c.text}</p>
          <Source source={c.source} unverified={c.status === "unverified"} />
        </div>
      ))}
      {conditions.map((condition) => {
        const rows = f.questions.filter((q) => q.condition === condition);
        return (
          <div key={condition} className="pt-2 pb-2">
            <h3 className={`${TYPE.body} font-medium!`}>{C.ifSo(condition)}</h3>
            {named(rows[0]) ? <p className={TYPE.meta}>{C.told}</p> : null}
            {rows.map((q) => (
              <div key={q.id} className="mt-2 flex gap-3">
                <ProductSlot id={q.supplementId} className="h-[2.75rem]! w-[2rem]!" />
                <p className={`min-w-0 flex-1 ${TYPE.secondary} text-ink!`}><span className="font-medium">{s.items[q.supplementId].name}：</span>{q.text}</p>
              </div>
            ))}
          </div>
        );
      })}
      {f.amounts.length > 0 ? (
        <ul>
          {f.amounts.map((a) => (
            <li key={a.id} className="flex items-center gap-3 py-1.5">
              <ProductSlot id={a.id} className="h-[2.75rem]! w-[2rem]!" />
              <p className="min-w-0 flex-1">
                <span className={`block ${TYPE.body}`}>{a.name}</span>
                <span className={`block ${TYPE.secondary} lining-nums`}>{a.text}</span>
                {a.read && !a.confirmed ? <StatusMark status="unverified">{C.unverified}</StatusMark> : null}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
      {f.compared ? <p className={`mt-2 ${TYPE.secondary} text-ink! lining-nums`}>{f.compared}</p> : null}
      {f.caution ? <p className={`mt-2 ${TYPE.secondary} text-ink!`}>{f.caution}</p> : null}
      {f.source ? <Source source={f.source} /> : null}
    </>
  );
}

function FindingBlock({ s, f, no, openAbout, openCheck }: { s: State; f: Finding; no: number; openAbout: (part: "medicines" | "context") => void; openCheck: (id: string) => void }) {
  const a = f.action;
  const go = a?.kind === "medicines" ? { label: C.addMeds, press: () => openAbout("medicines") } : a?.kind === "check" ? { label: C.check(s.items[a.id].name), press: () => openCheck(a.id) } : null;
  return (
    <li className={`border-t-(length:--hairline) ${LINE} pt-6 pb-3`}>
      <div className="flex items-end justify-between gap-4">
        <span aria-hidden="true" className="font-numeral text-[2.75rem] leading-none font-medium lining-nums">{no}</span>
        <Bottles s={s} ids={f.supplementIds} />
      </div>
      <h2 className={`mt-4 ${TYPE.section}`}>{f.title}</h2>
      <p className={`mt-1.5 ${TYPE.body}`}>{f.found}</p>
      {f.unverified ? <p className="mt-1"><StatusMark status="unverified">{C.unverified}</StatusMark></p> : null}
      <p className={`mt-2 ${TYPE.body}`}>{f.matters}</p>
      <div className={`mt-3 bg-butter px-3 pt-2.5 ${f.action ? "pb-1" : "pb-2.5"} ${TYPE.body}`}>
        <p><span className="font-medium">{C.next}：</span>{f.next}</p>
        {go ? (
          <button type="button" onClick={go.press} className={`flex min-h-(--tap) items-center gap-1 rounded-flat border-0 bg-transparent p-0 font-medium! text-ink underline decoration-1 underline-offset-4 ${TYPE.body}`}>
            {go.label}<Icon name="right" className="size-[1.125rem]" />
          </button>
        ) : null}
      </div>
      <Fold title={C.why} open={f.certain}><Why s={s} f={f} /></Fold>
    </li>
  );
}

/** Level 3. Everything the page rests on, closed until asked for. */
function Details({ s, v }: { s: State; v: Combo }) {
  const { review, askTotals, otherTotals, questions } = v.view;
  const sources = [...new Map(questions.map((q) => [q.url, q])).values()];
  const row = `border-t-(length:--hairline) ${LINE}`;
  return (
    <Fold title={C.moreHead} className={`mx-5 border-y-(length:--hairline) ${LINE}`}>
      {review.intake.length > 0 ? (
        <Fold title={C.sums} className={row}>
          <p className={TYPE.secondary}>{C.sumsNote}</p>
          {askTotals.map((r) => (
            <div key={r.key} className="mt-4">
              <h3 className={TYPE.name}>{r.nameZh}</h3>
              <p className={`mt-1 ${TYPE.secondary} text-ink! lining-nums`}>{r.text}</p>
            </div>
          ))}
          {otherTotals.length > 0 ? (
            <>
              <h3 className={`mt-5 ${TYPE.name}`}>{C.others}</h3>
              <ul className={`${TYPE.secondary} lining-nums`}>
                {otherTotals.map((r) => (
                  <li key={r.key} className="mt-2">
                    <span className="text-ink">{r.nameZh}</span>
                    {r.confirmedTotal !== null ? <span className="block">{r.text}</span> : null}
                    {r.notCounted.map((n) => <span key={n.supplementId} className="block">{n.text}</span>)}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </Fold>
      ) : null}
      {review.limits.length > 0 ? (
        <Fold title={C.refs} className={row}>
          {review.limits.map((l) => (
            <div key={l.key} className="pb-3">
              <p className={`${TYPE.secondary} text-ink! lining-nums`}>{l.text}</p>
              {l.source ? <Source source={l.source} unverified={!l.verified} /> : null}
            </div>
          ))}
        </Fold>
      ) : null}
      {sources.length > 0 ? (
        <Fold title={C.sources} className={row}>
          {sources.map((q) => (
            <div key={q.url} className="pb-2">
              <p className={`${TYPE.secondary} text-ink!`}>{[...new Set(questions.filter((x) => x.url === q.url).map((x) => s.items[x.supplementId].name))].join("、")}</p>
              <Source source={{ name: q.source, url: q.url }} />
              {q.sourceRead ? null : <StatusMark status="unverified">{C.sourceUnread}</StatusMark>}
            </div>
          ))}
        </Fold>
      ) : null}
      <Fold title={C.limits} className={row}>
        <ul className={TYPE.secondary}>{v.limits.map((t) => <li key={t} className="mb-2">{t}</li>)}</ul>
        <p className={`${TYPE.secondary} text-ink!`}>{REVIEW_CLOSING}</p>
      </Fold>
    </Fold>
  );
}

export function ComboPage({ s, today, onBack, openCheck, openAbout }: {
  s: State; today: string | null; onBack: () => void; openCheck: (id: string) => void; openAbout: (part: "medicines" | "context") => void;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus({ preventScroll: true }); }, []);
  const v = today ? comboView(s, today) : null;
  const dates = v ? [...v.view.review.reviews.reviews, ...v.view.review.reviews.ends] : [];
  const prompts = v?.view.review.reviews.prompts ?? [];
  return (
    <div className="pt-[env(safe-area-inset-top)] pb-12">
      <div className="flex min-h-(--tap) items-center px-5"><Quiet plain onPress={onBack}>{BACK}</Quiet></div>
      <header className="px-5 pt-2">
        <div className="flex items-end justify-between">
          <h1 ref={title} tabIndex={-1} className={`${TYPE.title} outline-none!`}>{C.title}</h1>
          <Sheep pose="note" className="pointer-events-none h-[4.25rem] w-auto" />
        </div>
      </header>
      {today && !v ? <p className={`px-5 pt-5 ${TYPE.secondary}`}>{C.empty}</p> : null}
      {v ? (
        <>
          <div className={`mx-5 border-t-(length:--rule) border-ink pt-4 pb-6`}>
            <p className={TYPE.section}>{v.findings.length > 0 ? C.head(v.findings.length) : C.headNone}{isSample(s) ? <StatusMark status="sample" className="ml-2" /> : null}</p>
            <p className={`mt-1 ${TYPE.secondary} text-ink!`}>{v.findings.length > 0 ? C.hint : null}{C.partial}</p>
          </div>
          <ol className="mx-5">
            {v.findings.map((f, i) => <FindingBlock key={f.id} s={s} f={f} no={i + 1} openAbout={openAbout} openCheck={openCheck} />)}
          </ol>
          {v.unseen.length > 0 ? <p className={`mx-5 border-t-(length:--hairline) ${LINE} pt-4 ${TYPE.secondary} text-ink!`}>{C.unseen(v.unseen.join("、"))}</p> : null}

          {v.request ? (
            <Fold title={<span className="flex flex-1 items-baseline justify-between gap-3"><span>{C.requestHead}</span><span className={TYPE.meta}>{C.requestMeta(v.request.ids.length)}</span></span>} className={`mx-5 mt-6 border-t-(length:--hairline) ${LINE}`}>
              <p className={TYPE.secondary}>{C.request}</p>
              <ul className="mt-1">
                {v.request.ids.map((id) => (
                  <li key={id}>
                    <button type="button" onClick={() => openCheck(id)} aria-label={C.check(s.items[id].name)} className={`flex min-h-[3.5rem] w-full items-center gap-3 rounded-flat border-0 bg-transparent p-0 text-left text-ink ${TYPE.body}`}>
                      <ProductSlot id={id} className="h-[2.75rem]! w-[2rem]!" />
                      <span className="min-w-0 flex-1">{s.items[id].name}</span>
                      <Icon name="right" className="size-[1.125rem] text-ink-soft" />
                    </button>
                  </li>
                ))}
              </ul>
            </Fold>
          ) : null}
          <Details s={s} v={v} />
          {v.offerContext ? (
            <div className="px-5 pt-5">
              <p className={TYPE.secondary}>{C.context}</p>
              <Quiet onPress={() => openAbout("context")}>{C.contextGo}</Quiet>
            </div>
          ) : null}

          {dates.length > 0 || prompts.length > 0 ? (
            <section className="px-5 pt-8">
              <h2 className={TYPE.section}>{C.datesHead}</h2>
              {dates.map((d) => <p key={d.text} className={`mt-2 ${TYPE.body}`}>{s.items[d.supplementId].name}：{d.text}</p>)}
              {prompts.length > 0 ? (
                <Fold title={C.prompts(prompts.length)}>
                  {prompts.map((p) => <p key={p.supplementId} className={`mb-3 ${TYPE.secondary} text-ink!`}>{p.text}</p>)}
                  <p className={TYPE.meta}>{prompts[0].basisNote}</p>
                  <Source source={prompts[0].source} />
                </Fold>
              ) : null}
            </section>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
