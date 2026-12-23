"use client";
// What is known about a KIND of supplement (鱼油, 镁…), for one the person typed in or picked from a public label.
// It never speaks about their bottle: no amount, no direction. The questions for a pharmacist stand first and never fold.
import { References, TYPE } from "@/features/secondary/controls";
import { answers } from "@/lib/day";
import { EXPLAIN } from "@/lib/explain";
import { guideFor, kindOfItem, kindQuestions, type KindGuide as Guide } from "@/lib/kind-guide";
import type { State } from "@/lib/store";
import { SafetyBox } from "./parts";

export const KIND = {
  about: (kind: string) => `以下是${kind}的一般资料，不针对你手上这一瓶。用量和服用方式请以瓶身为准。`,
  ask: "先问药师",
  none: "按你目前的回答，没有对上已收录的提醒。这不代表没有需要注意的事项。",
  mixed: "这是名称中部分成分的一般情况，其余成分尚未核对。",
  unread: "尚未查阅它与药物的关系，请携带瓶身咨询药师。",
} as const;

/** The guide of a typed supplement, or null when its kind is not certain or nothing was read about it. */
export function guideOf(s: State, id: string): Guide | null {
  const item = s.items[id];
  const kind = item?.custom ? kindOfItem(item) : null;
  return kind ? guideFor(kind) : null;
}

/** What to ask about a typed supplement: by its kind, or by each ingredient named in a mixture. */
export const questionsOf = (s: State, id: string) => kindQuestions([{ ...s.items[id], id }], answers(s));

/** For a mixture: no guide, but what is known about its ingredients and medicines. Null when nothing is. */
export function MixedQuestions({ s, id }: { s: State; id: string }) {
  const { questions } = questionsOf(s, id);
  if (questions.length === 0) return null;
  return (
    <div className="mt-3">
      <SafetyBox title={KIND.ask}>
        <ul>{questions.map((q) => <li key={q.id} className="mt-1.5">{q.text}</li>)}</ul>
        <p className="mt-1.5">{KIND.mixed}</p>
      </SafetyBox>
    </div>
  );
}

/** `short`: the sheet on Today, with the first rows only. */
export function KindGuide({ s, id, guide, short = false }: { s: State; id: string; guide: Guide; short?: boolean }) {
  const { questions } = questionsOf(s, id);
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
            </dd>
          </div>
        ))}
      </dl>
      {short ? null : (
        <>
          <References list={guide.sources.map((x) => ({ name: x.name, url: x.url ?? "", about: x.usedFor }))} />
          <p className={`mt-1 ${TYPE.secondary}`}>{EXPLAIN.notReviewed}</p>
        </>
      )}
    </>
  );
}
