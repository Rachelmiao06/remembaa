"use client";
// What is known about a KIND of supplement (鱼油, 镁…), for one the person typed in or picked from a public label.
// It never speaks about their bottle: no amount, no direction. The questions for a pharmacist stand first and never fold.
import { useState } from "react";
import { TYPE } from "@/features/secondary/controls";
import { answers } from "@/lib/day";
import { EXPLAIN } from "@/lib/explain";
import { guideFor, kindOfItem, kindQuestions, type KindGuide as Guide } from "@/lib/kind-guide";
import type { State } from "@/lib/store";
import { SafetyBox } from "./parts";

export const KIND = {
  about: (kind: string) => `以下是${kind}的一般资料，不针对你手上这一瓶。用量和服用方式请以瓶身为准。`,
  ask: "先问药师",
  none: "按你目前的回答，没有对上已收录的提醒。这不代表没有需要注意的事项。",
  unread: "尚未查阅它与药物的关系，请携带瓶身咨询药师。",
  sources: "参考资料",
  hide: "收起参考资料",
} as const;

/** The guide of a typed supplement, or null when its kind is not certain or nothing was read about it. */
export function guideOf(s: State, id: string): Guide | null {
  const item = s.items[id];
  const kind = item?.custom ? kindOfItem(item) : null;
  return kind ? guideFor(kind) : null;
}

/** `short`: the sheet on Today, with the first rows only. */
export function KindGuide({ s, id, guide, short = false }: { s: State; id: string; guide: Guide; short?: boolean }) {
  const [open, setOpen] = useState(false);
  const { questions } = kindQuestions([s.items[id]], answers(s));
  const rows = short ? guide.rows.slice(0, 3) : guide.rows;
  return (
    <>
      <div data-ask tabIndex={-1} className="outline-none!">
        <SafetyBox title={KIND.ask}>
          {questions.length > 0
            ? <ul>{questions.map((q) => <li key={q.id} className="mt-1.5">{q.text}</li>)}</ul>
            : <p className="mt-1">{guide.questions.length === 0 ? KIND.unread : KIND.none}</p>}
        </SafetyBox>
      </div>
      <p className="mt-3">{guide.lead}</p>
      <p className={`mt-1 ${TYPE.secondary}`}>{KIND.about(guide.kind)}</p>
      <dl className="mt-2">
        {rows.map((r) => (
          <div key={r.title} className="border-b-(length:--hairline) border-b-line-soft py-3">
            <dt className={TYPE.name}>{r.title}</dt>
            <dd className="mt-0.5">
              {r.text}
              {!short && r.s ? <sup className="ml-0.5 text-[0.75rem] leading-none text-ink-soft"><span className="sr-only">来源</span>{r.s.join(" ")}</sup> : null}
            </dd>
          </div>
        ))}
      </dl>
      {short ? null : (
        <>
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={`mt-2 min-h-11 cursor-pointer border-0 bg-transparent p-0 ${TYPE.secondary} underline decoration-1 underline-offset-4`}>
            {open ? KIND.hide : KIND.sources}
          </button>
          {open ? (
            <ol className={`list-decimal pl-5 ${TYPE.secondary}`}>
              {guide.sources.map((x) => (
                <li key={x.name} className="mt-1.5 break-words">
                  {x.url ? <a href={x.url} target="_blank" rel="noreferrer" className="underline decoration-1 underline-offset-4">{x.name}</a> : x.name}
                </li>
              ))}
            </ol>
          ) : null}
          <p className={`mt-1 ${TYPE.secondary}`}>{EXPLAIN.notReviewed}</p>
        </>
      )}
    </>
  );
}
