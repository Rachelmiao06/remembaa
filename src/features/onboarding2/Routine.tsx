"use client";
import { useState, type ReactNode } from "react";
import { StatusMark } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { DaysAsk } from "@/features/planning/DaysAsk";
import { subject } from "@/features/onboarding/content";
import { answers, dayOf, included, isKnown, itemOf, routineItems } from "@/lib/day";
import { BottleCheck } from "@/features/today2/BottleCheck";
import { kindQuestions } from "@/lib/kind-guide";
import { allowedMoments, applicableQuestions, ingredientTotals, worthShowing, type Answers, type AppliedQuestion, type QuestionCheck } from "@/lib/schedule";
import { byId, type Ask, type MomentId } from "@/lib/supplements";
import { update, updateItem, type State } from "@/lib/store";
import { COPY, TYPE } from "./content";
import { extraMoment, momentMeta, MOMENTS, placeExtra, removeExtra, typedId } from "./model";
import { Frame, Icon, Primary, Quiet, Segments, Stepper, Tick } from "./parts";

const c = COPY.routine;
const LINE = "border-b-(length:--hairline) border-line-soft";
const FOLLOW: Exclude<Ask, "meds">[] = ["thinner", "bp"];

/** What the answers changed on this screen, as one line. */
function changedLine(s: State, a: Answers, check: QuestionCheck, all: { ask: Ask }[], who: string): string {
  const parts: string[] = [];
  const count = (ask: Ask) => all.filter((q) => q.ask === ask).length;
  if (a.meds === null) parts.push(c.changed.skipped(check.questions.length).replace(/。$/, ""));
  else if (a.meds === "no") parts.push(c.changed.noMeds);
  else {
    const yes = FOLLOW.filter((k) => a[k] === "yes" && count(k) > 0);
    const no = FOLLOW.filter((k) => a[k] === "no" && count(k) > 0);
    if (yes.length > 0) parts.push(c.changed.first(yes.map((k) => c.med[k]), yes.reduce((n, k) => n + count(k), 0)));
    else if (a.meds === "yes" && count("meds") > 0) parts.push(c.changed.first([c.med.meds], count("meds")));
    if (no.length > 0) parts.push(c.changed.dropped(no.map((k) => c.med[k]), no.reduce((n, k) => n + count(k), 0)));
    const unsure = check.questions.filter((q) => q.why === "unsure").length;
    if (unsure > 0) parts.push(c.changed.unsure(unsure));
  }
  if (s.skipsBreakfast) parts.push(c.changed.noBreakfast);
  if (parts.length === 0) return "";
  const lead = a.meds === null && !s.skipsBreakfast ? "" : c.changed.lead(who);
  return `${lead}${parts.join("；")}。`;
}

/** Questions that match a "yes" come first: the follow-up she answered, then medicines in general. */
function sortQuestions(qs: AppliedQuestion[]): { related: AppliedQuestion[]; others: AppliedQuestion[] } {
  const related = qs.filter((q) => q.why === "answered-yes").sort((x, y) => Number(x.ask === "meds") - Number(y.ask === "meds"));
  return { related, others: qs.filter((q) => q.why !== "answered-yes") };
}

function Questions({ s, title, list }: { s: State; title: string | null; list: AppliedQuestion[] }) {
  if (list.length === 0) return null;
  return (
    <>
      {title ? <h3 className={`mt-3 ${TYPE.meta} font-medium text-ink!`}>{title}</h3> : null}
      <ul>
        {list.map((q) => (
          <li key={q.id} className={`${LINE} py-2`}>
            <p className={TYPE.meta}>{s.items[q.supplementId].name}</p>
            <p className={TYPE.body}>{q.text}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

/** One line of the draft: picture, name, amount with its status, why it sits here, and the control to change it. */
function Row({ picture, name, mark, amount, soft, tag, reason, open, toggle, children }: {
  picture: ReactNode; name: string; mark?: ReactNode; amount: ReactNode; soft: boolean; tag: string | null; reason: string; open: boolean; toggle: () => void; children?: ReactNode;
}) {
  return (
    <li className={`${LINE} py-3`}>
      <div className="grid grid-cols-[40px_1fr_auto] items-start gap-x-3">
        {picture}
        <div className="min-w-0">
          <h3 className={`break-words ${TYPE.name}`}>{name}{mark}</h3>
          <p className={`${TYPE.body} lining-nums ${soft ? "text-ink-soft" : ""}`}>{amount}</p>
          <p className={TYPE.meta}>{tag ? <span className="mr-2 font-medium text-ink!">{tag}</span> : null}{reason}</p>
        </div>
        <Quiet underline className="-mt-2 text-ink!" onPress={toggle}>{open ? c.close : c.adjust}<span className="sr-only">{name}</span></Quiet>
      </div>
      {children}
    </li>
  );
}

/**
 * The proposed day in this flow's own compact rows. What to ask a pharmacist is counted directly under
 * the title; every amount carries its status; an item the app does not know is placed only by the person.
 */
export function Routine({ s, back, start }: { s: State; back: () => void; start: () => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [folded, setFolded] = useState<boolean | null>(null);
  const a = answers(s);
  const who = subject(s);
  const list = included(s);
  const day = dayOf(s);
  const items = list.map((x) => itemOf(s, x));
  const overlaps = ingredientTotals(items, list).filter(worthShowing);
  const check = applicableQuestions(list, a);
  /* Typed ones: what is known about the ingredients in their names. The rest stays one thing to ask. */
  const typedItems = s.extras.flatMap((name) => { const id = typedId(s, name); return id ? [{ ...s.items[id], id }] : []; });
  const typedCheck = kindQuestions(typedItems, a);
  const { related, others } = sortQuestions(check.questions);
  /* A typed item was checked against nothing, so each one counts as something to ask. */
  /* Something about a medicine they said they take is never behind a fold until they fold it themselves. */
  const asks = folded === null ? [...check.questions, ...typedCheck.questions].some((q) => q.why === "answered-yes") : !folded;
  const n = check.questions.length + typedCheck.questions.length + typedCheck.notResearched.length + typedCheck.partly.filter((id) => !typedCheck.questions.some((q) => q.supplementId === id)).length;
  const unplaced = s.extras.filter((name) => !extraMoment(s, name));
  const picks = MOMENTS.map((id) => ({ value: id, label: momentMeta(a, id).short }));
  const moments = MOMENTS.flatMap((id) => {
    const m = day.find((d) => d.id === id);
    const typed = s.extras.filter((name) => extraMoment(s, name) === id);
    if (!m && typed.length === 0) return [];
    const meta = m ?? momentMeta(a, id);
    /* The shared day already holds the typed ones; here they are drawn from their names, in `typed`. */
    return [{ id, time: meta.time, label: meta.label, entries: (m?.entries ?? []).filter((e) => isKnown(e.id)), typed }];
  });
  const toggle = (key: string) => setOpenId(openId === key ? null : key);
  const expandable = n > 0 || overlaps.length > 0;
  const headline = <><span className="bg-pink box-decoration-clone px-1.5 py-0.5">{n > 0 ? c.askCount(n) : s.meds === "yes" || s.meds === "unsure" ? c.askMeds[s.meds] : c.askNone}</span>{overlaps.length > 0 ? <span className="ml-2 font-normal">· {overlaps.every((t) => t.shared) ? c.overlapCount(overlaps.length) : c.compareCount(overlaps.length)}</span> : null}</>;

  return (
    <Frame stage="last" onBack={back}
      footer={<>
        <p className={`mb-2 text-center ${TYPE.meta} text-ink!`}>{c.noProofShort}</p>
        <Primary onPress={start}>{c.start}</Primary>
      </>}>
      <h1 className={TYPE.h1}>{c.title(who)}</h1>
      <p className={`mt-1 ${TYPE.secondary}`}>{c.sub}</p>

      <section className="mt-3 border-y-(length:--hairline) border-line-soft">
        {expandable ? (
          <button type="button" aria-expanded={asks} onClick={() => setFolded(asks)}
            className={`flex min-h-[3rem] w-full items-center justify-between gap-3 rounded-flat border-0 bg-transparent p-0 text-left ${TYPE.body} font-medium lining-nums`}>
            <span>{headline}</span>
            <Icon name="down" className={`size-5 ${asks ? "rotate-180" : ""}`} />
          </button>
        ) : <p className={`flex min-h-[3rem] items-center ${TYPE.body} font-medium`}><span>{headline}</span></p>}
        {asks && expandable ? (
          <div className="pb-3">
            {related.length > 0 ? <Questions s={s} title={c.related(who)} list={related} /> : null}
            <Questions s={s} title={related.length > 0 && others.length > 0 ? c.others : null} list={others} />
            {s.extras.length > 0 ? (
              <>
                <h3 className={`mt-3 ${TYPE.meta} font-medium text-ink!`}>{c.typedTitle}</h3>
                <Questions s={s} title={null} list={typedCheck.questions} />
                {typedCheck.partly.length > 0 ? <p className={`${LINE} py-2 ${TYPE.body}`}>{c.typedPartly(typedCheck.partly.map((id) => s.items[id].name))}</p> : null}
                {typedCheck.notResearched.length > 0 ? <p className={`${LINE} py-2 ${TYPE.body}`}>{c.typedUnknown(typedCheck.notResearched.map((id) => s.items[id].name))}</p> : null}
              </>
            ) : null}
            {overlaps.length > 0 ? (
              <>
                <h3 className={`mt-3 ${TYPE.meta} font-medium text-ink!`}>{c.overlap}</h3>
                {overlaps.map((t) => (
                  <div key={t.key} className={`${LINE} py-2`}>
                    <p className={TYPE.meta}>{t.nameZh} · {t.parts.map((p) => s.items[p.id].name).join(" + ")}</p>
                    <p className={TYPE.body}>{t.text}</p>
                  </div>
                ))}
              </>
            ) : null}
            <p className={`mt-3 ${TYPE.secondary} font-medium text-ink!`}>{c.noProof}</p>
          </div>
        ) : null}
      </section>
      <p className={`mt-2 ${TYPE.secondary} lining-nums`}>{changedLine(s, a, { ...check, questions: [...check.questions, ...typedCheck.questions] }, [...list.flatMap((x) => x.questions), ...kindQuestions(typedItems, { ...a, meds: null }).questions], who)}</p>

      {unplaced.length > 0 ? (
        <section className="mt-5">
          <h2 className={TYPE.question}>{c.unplaced}</h2>
          <p className={TYPE.secondary}>{c.unplacedSub}</p>
          <ul>
            {unplaced.map((name) => (
              <li key={name} className={`${LINE} py-3`}>
                <p className={`break-words ${TYPE.name}`}>{name}<StatusMark status="unverified" className="ml-2" /></p>
                <div className="mt-2"><Segments<MomentId> label={c.pick(name)} value={null} options={picks} onPick={(v) => update((st) => placeExtra(st, name, v))} /></div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {moments.map((m) => (
        <section key={m.id} className="mt-5">
          <div className={`flex flex-wrap items-baseline gap-x-3 ${LINE} pb-2`}>
            <h2 className="flex items-baseline gap-3"><span className={TYPE.time}>{m.time}</span><span className={`whitespace-nowrap ${TYPE.secondary} text-ink!`}>{m.label}</span></h2>
            <span className={`ml-auto ${TYPE.meta} lining-nums`}>{c.count(m.entries.length + m.typed.length)}</span>
          </div>
          <ul>
            {m.entries.map((e) => {
              const x = byId(e.id);
              const it = s.items[e.id];
              const item = items.find((i) => i.id === e.id);
              const allowed = item && item.perDay === 1 ? allowedMoments(item, a) : [];
              const key = `${m.id}:${e.id}`;
              return (
                <Row key={e.id} open={openId === key} toggle={() => toggle(key)}
                  picture={<ProductSlot id={e.id} className="h-[56px]! w-[40px]!" />}
                  name={it.name} mark={it.sure ? null : <StatusMark status="unverified" className="ml-2">{c.unsure}</StatusMark>}
                  soft={!it.verified}
                  amount={it.verified ? <>{e.amount} {x.unit} · {c.food[it.food]}<StatusMark status="confirmed" className="ml-2" /></> : <>{c.food[it.food]} · {c.pending}</>}
                  tag={allowed.length > 1 ? c.flex : null} reason={e.reason}>
                  {it.sure || m.id !== day.find((d) => d.entries.some((k) => k.id === e.id))?.id ? null : (
                    <div className={`-mx-5 mt-2 flex flex-wrap items-center justify-between gap-x-4 bg-butter px-5 ${TYPE.secondary} text-ink!`}>
                      <span className="py-2">{COPY.products.uncertain}</span>
                      <span className="flex gap-3">
                        <Quiet underline className="justify-center font-medium text-ink!" onPress={() => updateItem(e.id, { sure: true })}>{COPY.products.yes}</Quiet>
                        <Quiet underline className="justify-center text-ink!" onPress={() => updateItem(e.id, { included: false, verified: false })}>{COPY.products.no}</Quiet>
                      </span>
                    </div>
                  )}
                  {openId === key ? (
                    <div className="pt-3">
                      <h4 className={TYPE.secondary}>{c.when}</h4>
                      {allowed.length > 1
                        ? <div className="mt-2"><Segments<MomentId> label={c.when} value={m.id} options={picks.filter((p) => allowed.includes(p.value))} onPick={(v) => { update((st) => ({ overrides: { ...st.overrides, [e.id]: v } })); setOpenId(`${v}:${e.id}`); }} /></div>
                        : <p className={TYPE.body}>{c.fixed}</p>}
                      <h4 className={`mt-4 ${TYPE.secondary}`}>{c.amount}</h4>
                      <div className="mt-2"><Stepper label={c.amount} value={it.amount} unit={x.unit} onChange={(v) => updateItem(e.id, { amount: v, verified: false })} /></div>
                      <div className="-ml-[6px] flex items-center gap-1">
                        <Tick id={`ob2-checked-${key}`} on={it.verified} disabled={!it.sure} label={c.checked} onLabel={c.checkedOn} offLabel={c.checkedOff}
                          onPress={() => updateItem(e.id, { verified: !it.verified })} />
                        <label htmlFor={`ob2-checked-${key}`} className={`${TYPE.body} ${it.sure ? "" : "text-ink-soft"}`}>{c.checked}</label>
                      </div>
                      <p className={TYPE.meta}>{it.sure ? c.record : c.unsureFirst}</p>
                    </div>
                  ) : null}
                </Row>
              );
            })}
            {m.typed.map((name) => {
              const key = `${m.id}:extra:${name}`;
              return (
                <Row key={key} open={openId === key} toggle={() => toggle(key)}
                  picture={<ProductSlot id={typedId(s, name) ?? ""} className="h-[56px]! w-[40px]!" />}
                  name={name} soft={!s.items[typedId(s, name) ?? ""]?.verified} amount={s.items[typedId(s, name) ?? ""]?.verified ? <>{s.items[typedId(s, name)!].amountText}<StatusMark status="confirmed" className="ml-2" /></> : c.pending}
                  tag={c.flex} reason={c.typedReason}>
                  {openId === key ? (
                    <div className="pt-3">
                      <h4 className={TYPE.secondary}>{c.when}</h4>
                      <div className="mt-2"><Segments<MomentId> label={c.pick(name)} value={m.id} options={picks}
                        onPick={(v) => { update((st) => placeExtra(st, name, v)); setOpenId(`${v}:extra:${name}`); }}
                        onClear={() => update((st) => placeExtra(st, name, null))} /></div>
                      <h4 className={`mt-5 mb-1 ${TYPE.question}`}>{c.checkHead}</h4>
                      <BottleCheck id={typedId(s, name)!} state={s} />
                      <Quiet underline className="mt-2" onPress={() => update((st) => removeExtra(st, name))}>{COPY.products.remove}<span className="sr-only">{name}</span></Quiet>
                    </div>
                  ) : null}
                </Row>
              );
            })}
          </ul>
        </section>
      ))}

      <DaysAsk s={s} ids={routineItems(s).map((x) => x.id)} />

      <p className={`mt-4 ${TYPE.secondary} lining-nums`}><span className="font-medium text-ink!">{c.summary(list.length + s.extras.length, moments.length)}</span>{list.length > 0 ? c.notDose : c.notDoseTyped}</p>
    </Frame>
  );
}
