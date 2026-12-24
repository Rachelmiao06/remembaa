"use client";
import { useEffect, useRef, useState } from "react";
import { ProductSlot } from "@/components/ProductSlot";
import { subject, TRI } from "@/features/onboarding/content";
import { WEEK_ORDER, weekName } from "@/features/planning/words";
import { InkLine } from "@/features/today2/InkLine";
import { toneOf } from "@/features/today2/slot";
import { answers, customIds, included, isKnown, itemOf, routineItems } from "@/lib/day";
import { acceptDay, daysAnswer, daysOpen, daysPatch, proposeDay, type DaysAnswer } from "@/lib/first-day";
import { dateKey } from "@/lib/intake";
import { itemsAsking, kindQuestions, sharedNamed } from "@/lib/kind-guide";
import { allowedMoments, applicableQuestions, ingredientTotals, worthShowing, type AppliedQuestion, type Tri } from "@/lib/schedule";
import { moveItem, setMedAnswers, update, updateProfile, type State } from "@/lib/store";
import { byId, type Ask, type MomentId } from "@/lib/supplements";
import { COPY, TYPE } from "./content";
import { momentMeta, MOMENTS } from "./model";
import { CHIP, CHIP_OFF, CHIP_ON, Frame, Icon, Primary, Quiet, Segments, Tick, TimeField } from "./parts";

const c = COPY.routine;
const y = COPY.you;
const LINE = "border-b-(length:--hairline) border-line-soft";
const WHO = [{ value: "self", label: y.self }, { value: "other", label: y.other }] as const;
const today = () => dateKey(new Date());

/** Who it is for and two meals, in one line. Most people change nothing here. */
function About({ s }: { s: State }) {
  const [open, setOpen] = useState(false);
  const who = s.who ?? "self";
  return (
    <section>
      <div className={`flex min-h-(--tap) items-center justify-between gap-3 ${LINE}`}>
        <p className={`${TYPE.secondary} text-ink! lining-nums`}>{y.line(who === "other" ? s.callName.trim() || y.other : y.self, s.skipsBreakfast ? null : s.breakfast, s.dinner)}</p>
        <Quiet underline className="shrink-0 justify-center text-ink!" onPress={() => setOpen(!open)}>{open ? y.close : y.edit}</Quiet>
      </div>
      {open ? (
        <div className="pt-3">
          <Segments label={y.who} value={who} options={WHO} onPick={(v) => update({ who: v })} />
          {who === "other" ? (
            <label className={`mt-3 flex min-h-(--tap) items-center justify-between gap-4 ${LINE}`}>
              <span className={TYPE.secondary}>{y.call}</span>
              <input value={s.callName} onChange={(e) => update({ callName: e.target.value })} placeholder={y.callHint} maxLength={8}
                className={`min-h-(--tap) w-[8em] min-w-0 rounded-flat border-0 bg-transparent p-0 text-right text-ink placeholder:text-ink-soft focus:outline-0 ${TYPE.body} font-medium`} />
            </label>
          ) : null}
          <label className={`mt-1 flex min-h-[3rem] items-center gap-3 ${LINE}`}>
            <Icon name="sunrise" className={`size-6 ${s.skipsBreakfast ? "text-ink-soft" : ""}`} />
            <span className={`flex-1 ${TYPE.body} ${s.skipsBreakfast ? "text-ink-soft" : ""}`}>{y.breakfast}</span>
            <TimeField label={y.breakfast} value={s.breakfast} disabled={s.skipsBreakfast} onChange={(v) => update({ breakfast: v })} />
          </label>
          <label className={`flex min-h-[3rem] items-center gap-3 ${LINE}`}>
            <Icon name="moon" />
            <span className={`flex-1 ${TYPE.body}`}>{y.dinner}</span>
            <TimeField label={y.dinner} value={s.dinner} onChange={(v) => update({ dinner: v })} />
          </label>
          <div className={`flex items-center justify-between ${LINE}`}>
            <label htmlFor="ob2-skips" className={TYPE.secondary}>{y.skips}</label>
            <Tick id="ob2-skips" on={s.skipsBreakfast} label={y.skips} onLabel={y.on} offLabel={y.off} onPress={() => update({ skipsBreakfast: !s.skipsBreakfast })} className="-mr-[6px]" />
          </div>
        </div>
      ) : null}
    </section>
  );
}

/** One question about medicines. Which one is asked only when something in the list concerns it. */
function Medicines({ s }: { s: State }) {
  const typed = customIds(s).map((id) => s.items[id]);
  const namesFor = (ask: Ask) => [...included(s).filter((x) => x.questions.some((q) => q.ask === ask)).map((x) => s.items[x.id].name), ...itemsAsking(typed, ask).map((x) => x.name)];
  const follow = s.meds === "yes" || s.meds === "unsure"
    ? (["thinner", "bp"] as const).map((ask) => ({ ask, names: namesFor(ask) })).filter((f) => f.names.length > 0) : [];
  const label = y.meds(subject(s));
  return (
    <section className="mt-4">
      <h2 className={TYPE.question}>{label}</h2>
      <div className="mt-2">
        <Segments<Tri> label={label} value={s.meds} options={TRI}
          onPick={(v) => setMedAnswers({ meds: v, ...(v === "no" ? { thinner: null, bp: null } : {}) })}
          onClear={() => setMedAnswers({ meds: null, thinner: null, bp: null })} />
      </div>
      {follow.map((f) => (
        <div key={f.ask} className="mt-4">
          <h3 className={TYPE.body}>{y[f.ask]}</h3>
          <p className={TYPE.meta}>{y.because[f.ask](f.names)}</p>
          <div className="mt-2">
            <Segments<Tri> label={y[f.ask]} value={s[f.ask]} options={TRI} onPick={(v) => setMedAnswers({ [f.ask]: v })} onClear={() => setMedAnswers({ [f.ask]: null })} />
          </div>
        </div>
      ))}
    </section>
  );
}

function Questions({ s, title, list }: { s: State; title: string | null; list: AppliedQuestion[] }) {
  if (list.length === 0) return null;
  return (
    <>
      {title ? <h3 className={`mt-3 ${TYPE.meta} font-medium text-ink!`}>{title}</h3> : null}
      <ul>
        {list.map((q) => (
          <li key={`${q.supplementId} ${q.id}`} className={`${LINE} py-2`}>
            <p className={TYPE.meta}>{s.items[q.supplementId].name}</p>
            <p className={TYPE.body}>{q.text}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

/** What to ask a pharmacist, counted in one line. What concerns a medicine they said they take stands open until they fold it themselves. */
function Pharmacist({ s }: { s: State }) {
  const [folded, setFolded] = useState<boolean | null>(null);
  const a = answers(s);
  const list = included(s);
  const typed = customIds(s).map((id) => ({ ...s.items[id], id }));
  const [known, own] = [applicableQuestions(list, a), kindQuestions(typed, a)];
  const all = [...known.questions, ...own.questions];
  /* A "yes" comes first: the medicine they named, then medicines in general. */
  const related = all.filter((q) => q.why === "answered-yes").sort((p, q) => Number(p.ask === "meds") - Number(q.ask === "meds"));
  const others = all.filter((q) => q.why !== "answered-yes");
  const totals = ingredientTotals(list.map((x) => itemOf(s, x)), list).filter(worthShowing);
  const shared = sharedNamed(typed);
  const overlaps = totals.length + shared.length;
  /* One that was checked against nothing counts as something to ask. */
  const n = all.length + own.notResearched.length + own.partly.filter((id) => !own.questions.some((q) => q.supplementId === id)).length;
  const open = folded === null ? related.length > 0 : !folded;
  const names = (ids: string[]) => ids.map((id) => s.items[id].name);
  const headline = <span><span className="bg-pink box-decoration-clone px-1.5 py-0.5">{n > 0 ? c.askCount(n) : s.meds === "yes" || s.meds === "unsure" ? c.askMeds[s.meds] : c.askNone}</span>{overlaps > 0 ? <span className="ml-2 font-normal">· {totals.every((t) => t.shared) ? c.overlapCount(overlaps) : c.compareCount(overlaps)}</span> : null}</span>;
  return (
    <section className={`mt-4 border-y-(length:--hairline) border-line-soft`}>
      {n > 0 || overlaps > 0 ? (
        <button type="button" aria-expanded={open} onClick={() => setFolded(open)}
          className={`flex min-h-[3rem] w-full items-center justify-between gap-3 rounded-flat border-0 bg-transparent p-0 text-left ${TYPE.body} font-medium lining-nums`}>
          {headline}<Icon name="down" className={`size-5 ${open ? "rotate-180" : ""}`} />
        </button>
      ) : <p className={`flex min-h-[3rem] items-center ${TYPE.body} font-medium`}>{headline}</p>}
      {open && (n > 0 || overlaps > 0) ? (
        <div className="pb-3">
          <Questions s={s} title={related.length > 0 ? c.related(subject(s)) : null} list={related} />
          <Questions s={s} title={related.length > 0 ? c.others : null} list={others} />
          {own.partly.length > 0 ? <p className={`${LINE} py-2 ${TYPE.body}`}>{c.typedPartly(names(own.partly))}</p> : null}
          {own.notResearched.length > 0 ? <p className={`${LINE} py-2 ${TYPE.body}`}>{c.typedUnknown(names(own.notResearched))}</p> : null}
          {overlaps > 0 ? <h3 className={`mt-3 ${TYPE.meta} font-medium text-ink!`}>{c.overlap}</h3> : null}
          {totals.map((t) => (
            <div key={t.key} className={`${LINE} py-2`}>
              <p className={TYPE.meta}>{t.nameZh} · {names(t.parts.map((p) => p.id)).join(" + ")}</p>
              <p className={TYPE.body}>{t.text}</p>
            </div>
          ))}
          {shared.map((t) => <p key={t.name} className={`${LINE} py-2 ${TYPE.meta}`}>{t.name} · {names(t.ids).join(" + ")}</p>)}
          {shared.length > 0 ? <p className={`pt-2 ${TYPE.body}`}>{c.shared}</p> : null}
        </div>
      ) : null}
      <p className={`pb-2 ${TYPE.meta}`}>{c.noProof}</p>
    </section>
  );
}

/** The proposed day, drawn as Today draws it. A tap on a supplement offers the other times. */
function Day({ s }: { s: State }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const a = answers(s);
  const day = proposeDay(s);
  const picks = MOMENTS.map((id) => ({ value: id, label: momentMeta(a, id).short }));
  const items = included(s).map((x) => itemOf(s, x));
  const choices = (id: string) => {
    const item = items.find((i) => i.id === id);
    return item ? (item.perDay === 1 ? allowedMoments(item, a) : []) : MOMENTS;
  };
  /* The rest stays where it was shown when one is moved. */
  const move = (id: string, to: MomentId) => { update(acceptDay); moveItem(id, to, today()); };
  return (
    <div className="relative isolate -mx-5 mt-2 overflow-clip">
      <InkLine tones={day.map(toneOf)} moves={false} />
      {day.map((m) => (
        <section key={m.id} aria-label={`${m.time} ${m.label}`} className="pb-3">
          <div className="relative flex min-h-[3.25rem] items-center gap-3 pr-5 pl-[58px]">
            <span data-node aria-hidden="true" className={`absolute top-1/2 left-[18px] z-[1] -mt-[9px] size-[18px] rounded-dot border-(length:--pen-box) border-ink ${{ butter: "bg-butter", pink: "bg-pink", blue: "bg-blue", sage: "bg-sage" }[toneOf(m)]}`} />
            <h2 className="flex items-baseline gap-3"><span className={TYPE.time}>{m.time}</span><span className={TYPE.name}>{m.label}</span></h2>
          </div>
          <ul className="pr-5 pl-[58px]">
            {m.entries.map((e) => {
              const key = `${m.id}:${e.id}`;
              const { name, verified } = s.items[e.id];
              const allowed = choices(e.id);
              return (
                <li key={key} className="py-1.5">
                  <button type="button" aria-expanded={openId === key} onClick={() => setOpenId(openId === key ? null : key)}
                    className="grid w-full grid-cols-[2.75rem_1fr_auto] items-center gap-x-3 rounded-flat border-0 bg-transparent p-0 text-left">
                    <ProductSlot id={e.id} className="h-[3.5rem]! w-[2.75rem]!" />
                    <span className="min-w-0">
                      <span className={`block break-words ${TYPE.name}`}>{name}</span>
                      {verified && isKnown(e.id) ? <span className={`block ${TYPE.meta} lining-nums`}>{e.amount} {byId(e.id).unit}</span> : null}
                    </span>
                    <Icon name="down" className={`size-4 text-ink-soft ${openId === key ? "rotate-180" : ""}`} />
                  </button>
                  {openId === key ? (
                    <div className="pt-2 pb-2">
                      <p className={`mb-2 ${TYPE.secondary}`}>{e.reason}</p>
                      {allowed.length > 1
                        ? <Segments<MomentId> label={c.pick(name)} value={m.id} options={picks.filter((p) => allowed.includes(p.value))} onPick={(v) => { move(e.id, v); setOpenId(`${v}:${e.id}`); }} />
                        : <p className={TYPE.body}>{c.fixed}</p>}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <div data-end className="h-2" />
    </div>
  );
}

/** One question for the whole list. Only what is different is asked about by itself; what is not known is never taken as daily. */
function Days({ s, ids, picked, onPick }: { s: State; ids: string[]; picked: DaysAnswer | null; onPick: (v: DaysAnswer) => void }) {
  const one = ids.length === 1;
  const ruleOf = (id: string) => s.profile.plans[id]?.schedule?.at(-1)?.rule;
  const except = picked !== "some" ? {} : Object.fromEntries(ids.flatMap((id) => { const r = ruleOf(id); return !r || r.kind === "daily" ? [] : [[id, r.kind === "weekdays" ? r.days : []]]; }));
  const set = (next: Record<string, number[]>) => updateProfile(Object.keys(next).length > 0 ? daysPatch(s, ids, next, today()) : daysOpen(s, ids));
  const toggle = (id: string) => { const next = { ...except }; if (next[id]) delete next[id]; else next[id] = []; set(next); };
  const answer = (v: DaysAnswer) => {
    onPick(v);
    if (v === "some") set(one ? { [ids[0]]: [] } : {});
    else updateProfile(daysPatch(s, ids, v === "all" ? {} : Object.fromEntries(ids.map((id) => [id, []])), today()));
  };
  const options = (["all", "some", "open"] as const).map((value) => ({ value, label: one && value === "some" ? "不是" : c.answers[value] }));
  return (
    <>
      <h2 className={TYPE.question}>{one ? c.daysOne : c.days}</h2>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={c.days}>
        {options.map((o) => <button key={o.value} type="button" aria-pressed={picked === o.value} onClick={() => answer(o.value)} className={`min-h-[3rem] grow px-3 whitespace-nowrap ${CHIP} ${picked === o.value ? CHIP_ON : CHIP_OFF} ${TYPE.body}`}>{o.label}</button>)}
      </div>
      {picked === "open" ? <p className={`mt-2 ${TYPE.secondary}`}>{c.openNote}</p> : null}
      {picked === "some" ? (
        <div className="mt-3">
          {one ? null : (
            <>
              <p className={TYPE.secondary}>{c.which}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {ids.map((id) => <li key={id} className="max-w-full"><button type="button" aria-pressed={!!except[id]} onClick={() => toggle(id)} className={`min-h-(--tap) max-w-full px-4 break-words ${CHIP} ${except[id] ? CHIP_ON : CHIP_OFF} ${TYPE.body}`}>{s.items[id].name}</button></li>)}
              </ul>
            </>
          )}
          {Object.keys(except).length > 0 ? <p className={`mt-4 ${TYPE.secondary}`}>{c.week}</p> : null}
          {ids.filter((id) => except[id]).map((id) => (
            <div key={id} className="mt-3">
              {one ? null : <p className={`break-words ${TYPE.body}`}>{s.items[id].name}</p>}
              <div role="group" aria-label={c.weekOf(s.items[id].name)} className="mt-1 grid grid-cols-7 gap-1">
                {WEEK_ORDER.map((w) => {
                  const on = except[id].includes(w);
                  return <button key={w} type="button" aria-pressed={on} aria-label={weekName(w)} onClick={() => set({ ...except, [id]: on ? except[id].filter((d: number) => d !== w) : [...except[id], w] })} className={`min-h-(--tap) p-0 ${CHIP} ${on ? CHIP_ON : CHIP_OFF} ${TYPE.body}`}>{weekName(w).slice(1)}</button>;
                })}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
}

/** Step 2. The day is there at once and follows every answer. Nothing has to be set up one supplement at a time. */
export function Routine({ s, back, next }: { s: State; back: () => void; next: () => void }) {
  const ids = routineItems(s).map((x) => x.id);
  const kept = daysAnswer(s, ids);
  const [some, setSome] = useState(false);
  const picked: DaysAnswer | null = some ? "some" : kept;
  const answered = kept !== null;
  const question = useRef<HTMLElement>(null);
  const [asked, setAsked] = useState(false);
  useEffect(() => { if (asked) question.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [asked]);
  const go = () => {
    if (!answered) { setAsked(false); requestAnimationFrame(() => setAsked(true)); return; }
    update((st) => ({ ...acceptDay(st), who: st.who ?? "self" }));
    next();
  };
  return (
    <Frame stage={2} onBack={back} footer={<Primary dim={!answered} onPress={go}>{answered ? c.next : c.nextOpen}</Primary>}>
      <h1 className={TYPE.h1}>{c.title(subject(s))}</h1>
      <p className={`mt-1 mb-2 ${TYPE.secondary}`}>{c.sub}</p>
      <About s={s} />
      <Day s={s} />
      <Medicines s={s} />
      <Pharmacist s={s} />
      {/* Last, and the one answer the button waits for: what to ask a pharmacist is passed on the way. */}
      <section ref={question} className="mt-6"><Days s={s} ids={ids} picked={picked} onPick={(v) => setSome(v === "some")} /></section>
    </Frame>
  );
}
