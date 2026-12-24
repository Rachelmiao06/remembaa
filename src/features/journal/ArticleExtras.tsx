"use client";
import { wall } from "@/lib/night";
// The parts of a supplement's page that come from this person's routine rather than from the literature.
import { StatusMark } from "@/components/ui";
import { Fold, Group, InfoRow, TYPE, Unverified, type Reference } from "@/features/secondary/controls";
import { FOOD_NAME } from "@/features/secondary/labels";
import { answers, dayOf, included, itemOf, routineItems } from "@/lib/day";
import { explanationOf } from "@/lib/explain";
import { withKept } from "@/lib/label";
import { planView } from "@/lib/planning-view";
import { isActive } from "@/lib/profile";
import { applicableQuestions, ingredientTotals, worthShowing } from "@/lib/schedule";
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
export function refsOf(s: State, id: string, today: string | null): Reference[] {
  const plan = today && routineItems(s).some((x) => x.id === id) ? planView(s, id, today) : null;
  return (
    [
      ...applicableQuestions([byId(id)], answers(s)).questions.map((q) => ({ name: q.source, url: q.url, about: ITEM.ask, unverified: !q.sourceRead })),
      ...totalsOf(s, id).flatMap((t) => (t.limit ? [{ name: t.limit.source, url: t.limit.url, about: t.nameZh, unverified: !t.limit.verified }] : [])),
      ...(plan?.prompt ? [{ ...plan.prompt.source, about: PLAN.head }] : []),
      ...(plan?.longTerm ? [{ ...plan.longTerm.source, about: PLAN.sourcesHead, unverified: plan.longTerm.status === "unverified" }] : []),
    ]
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
