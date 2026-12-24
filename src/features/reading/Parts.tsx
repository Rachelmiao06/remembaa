"use client";
// The parts of a reading: the answers, what to watch for, and the study behind an answer.
import { penFilter } from "@/components/ui/PenFilterDefs";
import { css, TYPE } from "@/features/secondary/controls";
import { Icon } from "@/features/today2/calm";
import { careFor, type Benefit, type Care, type Figure, type Plain, type Reading, type Study, type Tone } from "@/lib/reading";
import type { Answers } from "@/lib/schedule";
import { LensSheep } from "./Art";
import { R } from "./content";

const LINE = "border-line-soft border-t-(length:--hairline)";
const HEAD = "font-brand text-[1.3125rem] leading-[1.35] font-black"; // 21px
const FILL: Record<Tone, string> = { butter: "bg-butter", blue: "bg-blue" };

/** Bars from zero, all on one scale. The number stands beside each, so nothing hangs on colour or length alone. */
function Bars({ figure }: { figure: Figure }) {
  const most = Math.max(...figure.bars.map((b) => b.value));
  return (
    <figure className="m-0">
      <figcaption className={TYPE.heading}>{figure.title}</figcaption>
      <dl className="mt-3">
        {figure.bars.map((b) => (
          <div key={b.name} className="mt-3">
            <dt>{b.name}</dt>
            <dd className="m-0 mt-1 flex items-center gap-3">
              {/* 68% is the longest: the number of that bar needs the rest of the line. */}
              <span data-bar={b.value} aria-hidden="true" className={`h-[1.75rem] shrink-0 rounded-[6px] ${FILL[b.tone]}`} style={{ filter: penFilter("grain"), width: `${(b.value / most) * 68}%` }} />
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

const Info = () => (
  <svg viewBox="0 0 24 24" className="mt-0.5 size-[1.375rem] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="9.2" /><path d="M12 11v5.6 M12 7.4v.3" />
  </svg>
);

const Lines = ({ care, extra }: { care: Care[]; extra: string[] }) => (
  <ul className="space-y-2">
    {care.map((c) => <li key={c.when}><span className="font-medium">{c.when}</span>{c.then}</li>)}
    {extra.map((t) => <li key={t}>{t}</li>)}
  </ul>
);

/** The lines about a medicine this person said they take. They stand above the answers. */
export function MyCare({ reading, a, extra }: { reading: Reading; a: Answers; extra: string[] }) {
  const { mine } = careFor(reading, a);
  if (mine.length + extra.length === 0) return null;
  return (
    <section data-mine aria-label={R.mine} className={`mt-3 flex gap-3 px-4 py-3.5 ${css.notice}`}>
      <Info /><div className="min-w-0 flex-1"><Lines care={mine} extra={extra} /></div>
    </section>
  );
}

/** Everything else to watch for, never folded. `data-ask`: where 问药师 on Today leads. */
export function CareNotice({ reading, a, extra }: { reading: Reading; a: Answers; extra: string[] }) {
  const { others } = careFor(reading, a);
  return (
    <section data-ask tabIndex={-1} className="mt-8 outline-none!">
      {others.length + extra.length > 0 ? <><h3 className={HEAD}>{R.care}</h3><div className="mt-2"><Lines care={others} extra={extra} /></div></> : null}
    </section>
  );
}

function Answer({ b, onOpen }: { b: Benefit; onOpen: (id: string) => void }) {
  return (
    <section className="mt-6">
      <h3 className={HEAD}>{b.ask}</h3>
      <p className="mt-1.5 lining-nums">{b.answer}</p>
      <button type="button" data-q={b.id} aria-label={R.studyOf(b.ask)} onClick={() => onOpen(b.id)} className={`-mb-2 inline-flex min-h-(--tap) items-center gap-1 rounded-flat border-0 bg-transparent p-0 text-ink-soft ${TYPE.secondary}`}>
        {R.study}<Icon name="right" className="size-[1rem]" />
      </button>
    </section>
  );
}

/** What it is, what it does and how. */
function PlainText({ plain, className }: { plain: Plain; className: string }) {
  return (
    <div className={className}>
      <h3 className={HEAD}>{R.is}</h3>
      <p className="mt-1.5">{plain.is}</p>
      <h3 className={`mt-7 ${HEAD}`}>{R.uses}</h3>
      {plain.uses.map((u) => (
        <div key={u.name} className="mt-3">
          <h4 className="font-medium">{u.name}</h4>
          <p className="mt-1">{u.text}</p>
        </div>
      ))}
      {plain.tip ? <><h3 className={`mt-7 ${HEAD}`}>{plain.tip.name}</h3><p className="mt-1.5">{plain.tip.text}</p></> : null}
    </div>
  );
}

/** What it does in the body, then what taking it did in people. All of it is there without a press. */
export function AnswerList({ reading, onOpen, className = "" }: { reading: Reading; onOpen: (id: string) => void; className?: string }) {
  if (reading.plain) return <PlainText plain={reading.plain} className={className} />;
  return (
    <div className={className}>
      <section>
        <h3 className={HEAD}>{R.does}</h3>
        <p className="mt-1.5">{reading.does}</p>
      </section>
      {reading.benefits.map((b) => <Answer key={b.id} b={b} onOpen={onOpen} />)}
    </div>
  );
}

const Out = () => <svg viewBox="0 0 24 24" className="size-[1.125rem]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M6 18L18 6 M8.5 6H18v9.5" /></svg>;

function StudyText({ study }: { study: Study }) {
  return (
    <>
      <div className="mt-6 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h3 className={TYPE.heading}>{R.how}</h3>
          <p className="mt-1 lining-nums">{study.who}</p>
        </div>
        <LensSheep className="w-[6rem] shrink-0" />
      </div>
      <p className="mt-3 lining-nums">{study.how}</p>
      {study.result ? <div className="mt-8"><Bars figure={study.result} /></div> : null}
      {study.single ? (
        <div className="mt-8">
          <h3 className={TYPE.heading}>{study.single.title}</h3>
          <p className="mt-2 font-brand text-[2.125rem] leading-[1.2] font-bold lining-nums">{study.single.value}</p>
          <p className="mt-2 lining-nums">{study.single.text}</p>
        </div>
      ) : null}
      <h3 className={`mt-8 ${TYPE.heading}`}>{R.size}</h3>
      <p className="mt-2 lining-nums">{study.size}</p>
      <h3 className={`mt-8 ${TYPE.heading}`}>{R.limits}</h3>
      {study.limits.map((t) => <p key={t} className="mt-2.5 lining-nums">{t}</p>)}
      <div className={`mt-6 pt-4 ${LINE}`}>
        <p className={TYPE.secondary}>{study.kind}</p>
        {study.abstract ? <p className={TYPE.secondary}>{R.abstract}</p> : null}
        <a href={study.url} target="_blank" rel="noreferrer" className={`inline-flex min-h-(--tap) items-center gap-1.5 text-ink no-underline ${TYPE.body}`}>{R.original}<Out /><span className="sr-only">{R.newTab}</span></a>
      </div>
    </>
  );
}

/** The study behind one answer, with the answer on top. */
export function StudyPage({ b }: { b: Benefit }) {
  return (
    <article className="mt-3">
      <h2 className={HEAD}>{b.ask}</h2>
      <p className="mt-1.5 lining-nums">{b.answer}</p>
      <StudyText study={b.study} />
    </article>
  );
}
