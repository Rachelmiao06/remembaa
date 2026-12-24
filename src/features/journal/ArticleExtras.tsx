"use client";
import { wall } from "@/lib/night";
// The parts of a supplement's page that come from this person's routine rather than from the literature.
import { StatusMark } from "@/components/ui";
import { Fold, Group, InfoRow, References, TextLink, TYPE, Unverified } from "@/features/secondary/controls";
import { FOOD_NAME } from "@/features/secondary/labels";
import { answers, dayOf, included, itemOf, routineItems } from "@/lib/day";
import { explanationOf } from "@/lib/explain";
import { withKept } from "@/lib/label";
import { planView } from "@/lib/planning-view";
import { isActive, unchecked } from "@/lib/profile";
import { applicableQuestions, ingredientTotals, worthShowing, type QuestionWhy } from "@/lib/schedule";
import type { State } from "@/lib/store";
import { byId } from "@/lib/supplements";
import { PLAN } from "@/features/planning/content";
import { ITEM, T } from "./content";
import { CheckBottle, Moment } from "./Manage";

export function Schedule({ s, id, today, locked }: { s: State; id: string; today: string | null; locked?: boolean }) {
  const item = s.items[id];
  const label = withKept(byId(id), item.kept);
  const life = s.profile.lifecycle[id] ?? "active";
  const moments = dayOf(s).filter((m) => m.entries.some((e) => e.id === id));
  /* Nobody could read how this one is taken: no number and no meal rule is repeated until the bottle was checked. */
  const unread = !item.verified && explanationOf(id)?.directionsUnread;
  const flat = (t: React.ReactNode) => (item.verified ? t : <Unverified>{t}</Unverified>);
  return (
    <Group title={ITEM.schedule} className="pt-7!">
      <dl className="mt-1">
        <InfoRow label={ITEM.time}>{moments.length ? moments.map((m) => <span key={m.id} className="block">{wall(m.time)} {m.label}</span>) : ITEM.none}</InfoRow>
        {unread ? <InfoRow label={ITEM.amount}><Unverified>{ITEM.unread}</Unverified></InfoRow> : (
          <>
            {/* A number nobody checked stands only in the check itself, just below. */}
            <InfoRow label={ITEM.amount}>{item.verified ? `${item.amount} ${label.unit}` : <Unverified>{T.unverifiedAmount}</Unverified>}</InfoRow>
            {item.verified ? <InfoRow label={ITEM.perDay}>{ITEM.times(label.perDay)}</InfoRow> : null}
            <InfoRow label={ITEM.how}>{flat(FOOD_NAME[item.food])}</InfoRow>
          </>
        )}
      </dl>
      <p className={`mt-1 ${TYPE.secondary}`}>
        {unread ? ITEM.unreadNote : item.verified ? <StatusMark status="confirmed">{ITEM.checked}</StatusMark> : ITEM.unchecked}
      </p>
      <CheckBottle key={id} s={s} id={id} today={today} locked={locked} />
      {!isActive(s.profile, id) ? <p className={`mt-1 ${TYPE.secondary}`}>{life === "paused" ? ITEM.paused : ITEM.archived}</p> : (
        <>
          {/* Taken twice a day, both times have the same reason: it is said once. */}
          {[...new Set(moments.map((m) => {
            const e = m.entries.find((x) => x.id === id)!;
            return unread ? ITEM.tentative : e.reason + (e.kind !== "must" ? ITEM.flexible : item.verified ? "" : ITEM.must);
          }))].map((t) => <p key={t} className={`mt-1 ${TYPE.secondary}`}>{t}</p>)}
          <Moment s={s} id={id} today={today} />
        </>
      )}
    </Group>
  );
}

const totalsOf = (s: State, id: string) => {
  const current = included(s).filter((x) => (s.profile.lifecycle[x.id] ?? "active") !== "archived" || x.id === id);
  return ingredientTotals(current.map((x) => itemOf(s, x)), current).filter((t) => worthShowing(t) && t.parts.some((p) => p.id === id));
};

/** The sources behind the questions and the comparison of this page, once, at its end. */
export function UseReferences({ s, id, today }: { s: State; id: string; today: string | null }) {
  const plan = today && routineItems(s).some((x) => x.id === id) ? planView(s, id, today) : null;
  return (
    <References className="mt-6" list={[
      ...applicableQuestions([byId(id)], answers(s)).questions.map((q) => ({ name: q.source, url: q.url, about: ITEM.ask, unverified: !q.sourceRead })),
      ...totalsOf(s, id).flatMap((t) => (t.limit ? [{ name: t.limit.source, url: t.limit.url, about: t.nameZh, unverified: !t.limit.verified }] : [])),
      ...(plan?.prompt ? [{ ...plan.prompt.source, about: PLAN.head }] : []),
      ...(plan?.longTerm ? [{ ...plan.longTerm.source, about: PLAN.sourcesHead, unverified: plan.longTerm.status === "unverified" }] : []),
    ]} />
  );
}

export function Overlaps({ s, id }: { s: State; id: string }) {
  const totals = totalsOf(s, id);
  /* Typed supplements: nothing is known about what is in them, so the comparison says it left them out. */
  const typed = routineItems(s).filter((x) => !x.known && x.lifecycle !== "archived");
  return (
    <Group title={ITEM.overlap}>
      {totals.length === 0 ? <p className={`mt-2 ${TYPE.secondary}`}>{ITEM.overlapNone}</p> : null}
      <div className="mt-1">
        {totals.map((t) => {
          const also = t.parts.filter((p) => p.id !== id).map((p) => s.items[p.id]?.name ?? p.id).join("、");
          const body = (
            <>
              <p className={`${TYPE.secondary} text-ink! lining-nums`}>{t.text} <StatusMark status={t.status} /></p>
            </>
          );
          /* What asks for attention is never folded. */
          return t.attention ? (
            <div key={t.key} className="py-2.5"><h3 className={TYPE.name}>{t.nameZh}</h3>{t.shared ? <p className={TYPE.meta}>{ITEM.overlapAlso(also)}</p> : null}<div className="mt-1">{body}</div></div>
          ) : <Fold key={t.key} title={t.nameZh} summary={t.shared ? ITEM.overlapAlso(also) : undefined}>{body}</Fold>;
        })}
      </div>
      {typed.length ? <p className={`mt-2 ${TYPE.secondary}`}>{ITEM.overlapTyped(typed.map((x) => x.name).join("、"))}</p> : null}
    </Group>
  );
}

const WHY: Record<QuestionWhy, string> = {
  "nothing-checked": "尚未填写用药情况，因此先行列出",
  "answered-yes": "根据你填写的用药情况列出",
  unsure: "你填写了“不确定”，因此先行列出",
  "not-answered": "相关问题尚未填写，因此先行列出",
};

/** Always open. A question for a pharmacist is never folded away. */
export function Questions({ s, id, openHealth }: { s: State; id: string; openHealth?: () => void }) {
  const a = answers(s);
  const check = applicableQuestions([byId(id)], a);
  return (
    <Group title={ITEM.ask} note={check.note}>
      {check.questions.map((q) => (
        <div key={q.id} className="mt-4">
          <h3 className={`${TYPE.body} font-medium!`}>如果{q.condition}</h3>
          <p className="mt-0.5">{q.text}</p>
          <p className={`mt-1 ${TYPE.meta}`}>{WHY[q.why]}。{q.status === "confirmed" ? null : <Unverified>成分未与瓶身核对</Unverified>}</p>
        </div>
      ))}
      {unchecked(a).length && openHealth ? <TextLink onPress={openHealth} className="mt-2">{ITEM.gapNote}</TextLink> : null}
    </Group>
  );
}
