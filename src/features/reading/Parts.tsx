"use client";
// The pieces a reading is built from: text, the pencil ring, bars to scale, the notice, and the study behind a piece.
import { useId, useState } from "react";
import { penFilter } from "@/components/ui/PenFilterDefs";
import { css, References, TYPE } from "@/features/secondary/controls";
import { Icon, Quiet } from "@/features/today2/calm";
import type { Block, Care, Figure, Question, Reading, Run, Study, Tone } from "@/lib/reading";
import { Art, Ring } from "./Art";
import { R } from "./content";

const LINE = "border-line-soft border-t-(length:--hairline)";
export const HEAD = "font-brand text-[1.625rem] leading-[1.3] font-black"; // 26px

export function Words({ runs }: { runs: Run[] }) {
  return <>{runs.map((r, i) => (typeof r === "string" ? <span key={i}>{r}</span> : <Ring key={i}>{r.mark}</Ring>))}</>;
}

const FILL: Record<Tone, string> = { butter: "bg-butter", blue: "bg-blue" };

/** Bars from zero, all on one scale. The number stands beside each, so nothing hangs on colour or length alone. */
export function Bars({ figure }: { figure: Figure }) {
  const most = Math.max(...figure.bars.map((b) => b.to ?? b.value));
  /* 70% is the longest: the number of that bar needs the rest of the line. */
  const wide = (v: number) => `${(v / most) * 68}%`;
  return (
    <figure className="m-0">
      <figcaption className={TYPE.heading}>{figure.title}</figcaption>
      <dl className="mt-3">
        {figure.bars.map((b) => (
          <div key={b.name} className="mt-3">
            <dt>{b.name}</dt>
            <dd className="m-0 mt-1 flex items-center gap-3">
              <span data-bar={b.value} aria-hidden="true" className="relative h-[1.75rem] shrink-0" style={{ width: wide(b.to ?? b.value) }}>
                {b.to ? <span className={`absolute inset-0 rounded-[6px] opacity-35 ${FILL[b.tone]}`} style={{ filter: penFilter("grain") }} /> : null}
                <span className={`absolute inset-y-0 left-0 rounded-[6px] ${FILL[b.tone]}`} style={{ filter: penFilter("grain"), width: b.to ? `${(b.value / b.to) * 100}%` : "100%" }} />
              </span>
              <span className="min-w-0 font-medium lining-nums">{b.shown}</span>
            </dd>
          </div>
        ))}
      </dl>
      {figure.note ? <p className="mt-4">{figure.note}</p> : null}
      {figure.worked ? <p className={`mt-2 ${TYPE.meta}`}>{figure.worked}</p> : null}
    </figure>
  );
}

/** What to be careful about, always open. `extra`: questions about this very bottle that the lines do not cover. */
export function CareNotice({ care, extra = [] }: { care: Care[]; extra?: string[] }) {
  return (
    <section data-ask tabIndex={-1} aria-label={R.care} className={`flex gap-3 px-4 py-3.5 outline-none! ${css.notice}`}>
      <Info />
      <ul className="min-w-0 flex-1 space-y-2.5">
        {care.map((c) => <li key={c.when}><span className="font-medium">{c.when}</span>{c.then}</li>)}
        {extra.map((t) => <li key={t}>{t}</li>)}
      </ul>
    </section>
  );
}

const Info = () => (
  <svg viewBox="0 0 24 24" className="mt-0.5 size-[1.375rem] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="9.2" /><path d="M12 11v5.6 M12 7.4v.3" />
  </svg>
);

const Out = () => <svg viewBox="0 0 24 24" className="size-[1.125rem]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M6 18L18 6 M8.5 6H18v9.5" /></svg>;

export function QuestionRow({ q, onOpen, className = "" }: { q: Question; onOpen: (id: string) => void; className?: string }) {
  return (
    <button type="button" data-q={q.id} onClick={() => onOpen(q.id)} className={`flex min-h-[3.75rem] w-full items-center justify-between gap-3 rounded-flat border-0 bg-transparent px-0 py-3 text-left text-ink ${LINE} ${TYPE.body} ${className}`}>
      <span className="min-w-0">{q.ask}</span><Icon name="right" className="size-[1.125rem]" />
    </button>
  );
}

/** What it does in the body, then the questions. */
export function Questions({ reading, onOpen, className = "" }: { reading: Reading; onOpen: (id: string) => void; className?: string }) {
  return (
    <section className={className}>
      <h2 className={HEAD}>{reading.what}</h2>
      <p className="mt-2">{reading.does}</p>
      <div className="mt-5 border-b-(length:--hairline) border-line-soft">{reading.questions.map((q) => <QuestionRow key={q.id} q={q} onOpen={onOpen} />)}</div>
    </section>
  );
}

const Text = ({ block }: { block: Block }) => (
  "p" in block ? <p className="mt-4"><Words runs={block.p} /></p>
    : "figure" in block ? <div className="mt-7 mb-7"><Bars figure={block.figure} /></div>
      : <p className={`mt-6 px-4 py-3.5 ${css.notice}`}>{block.care}</p>
);

function StudyPart({ study }: { study: Study }) {
  return (
    <>
      <div className="mt-6 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h3 className={TYPE.heading}>{R.how}</h3>
          <p className="mt-1 lining-nums">{study.who}</p>
        </div>
        <Art id="lens" className="w-[6rem]! shrink-0" />
      </div>
      <p className="mt-3">{study.how}</p>
      <div className="mt-8">
        {study.result ? <Bars figure={study.result} /> : null}
        {study.single ? (
          <>
            <h3 className={TYPE.heading}>{study.single.title}</h3>
            <p className="mt-2 font-brand text-[2.125rem] leading-[1.2] font-bold lining-nums">{study.single.value}</p>
            <p className="mt-2">{study.single.text}</p>
          </>
        ) : null}
      </div>
      <h3 className={`mt-8 ${TYPE.heading}`}>{R.size}</h3>
      <p className="mt-2">{study.size}</p>
      <h3 className={`mt-8 ${TYPE.heading}`}>{R.open}</h3>
      {study.open.map((t) => <p key={t} className="mt-2.5">{t}</p>)}
      <div className={`mt-6 pt-4 ${LINE}`}>
        <p className={TYPE.secondary}>{study.kind}</p>
        <a href={study.url} target="_blank" rel="noreferrer" className={`inline-flex min-h-(--tap) items-center gap-1.5 text-ink no-underline ${TYPE.body}`}>{R.original}<Out /><span className="sr-only">{R.newTab}</span></a>
      </div>
    </>
  );
}

/** One question: a picture, a few short paragraphs, the study if there is one, and the next question. */
export function Piece({ reading, q, onOpen }: { reading: Reading; q: Question; onOpen: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const next = reading.questions[(reading.questions.indexOf(q) + 1) % reading.questions.length];
  return (
    <article>
      <Art id={q.art} title={q.artTitle} className="mx-auto mt-2 mb-7 max-w-[17.5rem]" />
      <h2 className={HEAD}>{q.ask}</h2>
      {q.body.map((b, i) => <Text key={i} block={b} />)}
      {q.study ? (
        <section className="mt-3">
          <Quiet plain onPress={() => setOpen(!open)} expanded={open} controls={id} className={`gap-1.5! font-medium! text-ink! ${TYPE.body}`}>{R.study}<Icon name={open ? "up" : "down"} className="size-[1.125rem]" /></Quiet>
          <div id={id} hidden={!open}>{open ? <StudyPart study={q.study} /> : null}</div>
        </section>
      ) : null}
      {next !== q ? <QuestionRow q={next} onOpen={onOpen} className="mt-5 border-b-(length:--hairline)!" /> : null}
      <References className="mt-2" list={q.sources.map((s) => reading.sources[s])} />
    </article>
  );
}

/** Every source of the first screen: the notice, and all pieces. */
export const allSources = (r: Reading) => [...new Set([...r.careSources, ...r.questions.flatMap((q) => q.sources)])].map((s) => r.sources[s]);
