"use client";
// The article: title, precautions, the optional question, nine parts. Every part shows its short answer;
// the rest opens on tap. An answer moves and marks parts and opens the first one.
import { useEffect, useState, type ReactNode } from "react";
import { TYPE } from "@/features/today2/calm";
import { EXPLAIN, arrange, explanationOf, type Explanation } from "@/lib/explain";
import type { State } from "@/lib/store";
import { Figure } from "./Figures";
import { MARKED, SafetyBox, Words } from "./parts";
import { WhyAsk, useLens } from "./WhyAsk";

function Sources({ e }: { e: Explanation }) {
  return (
    <>
      <ol className="list-decimal pl-6 text-small leading-[1.55]">
        {e.sources.map((x) => (
          <li key={x.name} className="mt-3">
            {x.url ? <a href={x.url} target="_blank" rel="noreferrer" className="font-medium underline decoration-1 underline-offset-4">{x.name}</a> : <span className="font-medium">{x.name}</span>}
            <br />{x.read}<br />
            <span className="text-ink-soft">{EXPLAIN.usedFor}{x.usedFor}</span>
          </li>
        ))}
      </ol>
      <p className={`mt-3 ${TYPE.secondary}`}>{e.unread}</p>
    </>
  );
}

const sectionId = (id: string, no: number) => `explain-${id}-${no}`;

export function ExplainArticle({ s, id, children }: { s: State; id: string; children?: ReactNode }) {
  const key = useLens(s, id);
  const e = explanationOf(id)!;
  const a = arrange(id, key)!;
  /** What the reader opened or closed by hand, under the answer it was done. A new answer starts over. */
  const [hand, setHand] = useState<{ key: string | null; open: Record<number, boolean> }>({ key, open: {} });
  const byHand = hand.key === key ? hand.open : {};
  const isOpen = (no: number) => byHand[no] ?? no === a.lens?.parts[0];

  /* A row of the sheet leads to its part (?p=3): open it and bring it into view. */
  useEffect(() => {
    const no = Number(new URLSearchParams(window.location.search).get("p"));
    if (!e.parts.some((p) => p.no === no)) return;
    const t = window.setTimeout(() => {
      setHand((h) => ({ key, open: { ...(h.key === key ? h.open : {}), [no]: true } }));
      window.requestAnimationFrame(() => {
        const el = document.getElementById(sectionId(id, no));
        el?.scrollIntoView({ block: "start" });
        el?.querySelector("button")?.focus({ preventScroll: true });
      });
    }, 60);
    return () => window.clearTimeout(t);
    // Only on arrival: answering the question later must not jump the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <>
      <div className={`px-5 pt-1 ${TYPE.body}`}>
        <p className={TYPE.secondary}>{s.items[id].name}</p>
        <h1 tabIndex={-1} className={`mt-1 ${TYPE.title} outline-none!`}>{e.title}</h1>
        <p className={`mt-2 ${TYPE.secondary}`}>{EXPLAIN.notReviewed}</p>
        <SafetyBox title={e.ask.title}>
          <ul className="list-disc pl-5">{e.ask.article.map((l, i) => <li key={i} className="mt-1"><Words line={l} /></li>)}</ul>
        </SafetyBox>
      </div>
      {children}
      <div className={`px-5 ${TYPE.body}`}>
        <WhyAsk s={s} id={id} />
        {a.parts.map((p) => {
          const open = isOpen(p.no);
          const body = `${sectionId(id, p.no)}-more`;
          return (
            <section key={p.no} id={sectionId(id, p.no)} className={`border-b-(length:--hairline) border-b-line-soft pt-1.5 pb-3 ${p.marked ? MARKED : ""}`}>
              <h2>
                <button type="button" aria-expanded={open} aria-controls={body} onClick={() => setHand((h) => ({ key, open: { ...(h.key === key ? h.open : {}), [p.no]: !open } }))}
                  className={`flex min-h-(--tap) w-full items-center justify-between gap-3 rounded-flat border-0 bg-transparent p-0 text-left text-ink ${TYPE.section}`}>
                  {p.title}
                  <span aria-hidden="true" className={`shrink-0 underline decoration-1 underline-offset-4 ${TYPE.secondary}`}>{open ? EXPLAIN.less : EXPLAIN.more}</span>
                </button>
              </h2>
              {p.no === 5 && s.items[id].verified ? <p className="leading-[1.7]">{EXPLAIN.howConfirmed}</p> : null}
              {p.open.map((l, i) => <p key={i} className="mt-1.5 leading-[1.7] first:mt-0"><Words line={l} /></p>)}
              <div id={body} hidden={!open} className="mt-3 border-t-(length:--hairline) border-dashed border-ink-soft">
                {p.more.map((l, i) => ("figure" in l ? <Figure key={i} id={id} /> : <p key={i} className="mt-3 leading-[1.7]"><Words line={l} /></p>))}
                {p.no === 9 ? <Sources e={e} /> : null}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
