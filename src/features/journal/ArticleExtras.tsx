"use client";
// The parts of an article that come from this person's routine rather than from the literature.
import { EXPLAIN, explanationOf } from "@/lib/explain";
import { StatusMark } from "@/components/ui";
import { answers, dayOf, included, itemOf, routineItems, UNKNOWN } from "@/lib/day";
import { isActive, unchecked } from "@/lib/profile";
import { applicableQuestions, ingredientTotals, worthShowing, type QuestionWhy } from "@/lib/schedule";
import { byId } from "@/lib/supplements";
import type { State } from "@/lib/store";
import { CONTINUE } from "./content";
import { Block, Source } from "./parts";

export function WhyThen({ s, id }: { s: State; id: string }) {
  const unit = byId(id).unit;
  const moments = dayOf(s).filter((m) => m.entries.some((e) => e.id === id));
  const active = isActive(s.profile, id);
  /* Nobody could read how this one is taken: no number and no meal rule is repeated until the bottle was checked. */
  const unread = !s.items[id].verified && explanationOf(id)?.directionsUnread;
  return (
    <Block title="为什么排在这个时间">
      {moments.length === 0 ? <p className="mt-[14px] text-ink-soft">它现在不在每天的安排里。</p> : null}
      {moments.map((m) => {
        const e = m.entries.find((x) => x.id === id)!;
        return (
          <div key={m.id} className="mt-[18px]">
            <p className="type-kicker text-ink-soft">这份安排选的</p>
            <p className="mt-1 flex items-baseline gap-3">
              <time className="font-numeral text-amount font-[weight:var(--numeral-strong)] lining-nums">{m.time}</time>
              <span>{unread ? m.label : `${m.label} · ${e.amount} ${unit}`}</span>
            </p>
            <p className="mt-1 leading-[1.75]">{unread ? EXPLAIN.directionsUnread : e.reason}</p>
            <p className="mt-1 text-ink-soft">
              {unread ? "时间是这份安排先放的，等对过瓶身再定。" : e.kind === "must" ? "这一条跟着商品页面写的吃法，不是瓶身上核对过的要求。" : "这一条只是图方便，可以挪。"}
              {s.items[id].verified ? null : <> <StatusMark status="unverified">说明还没对过瓶身</StatusMark></>}
            </p>
          </div>
        );
      })}
      {moments.length > 0 && !active ? <p className="mt-3 text-ink-soft">提醒现在停着，所以“今天”里看不到它。</p> : null}
    </Block>
  );
}

export function Overlaps({ s, id }: { s: State; id: string }) {
  const current = included(s).filter((x) => (s.profile.lifecycle[x.id] ?? "active") !== "archived" || x.id === id);
  const totals = ingredientTotals(current.map((x) => itemOf(s, x)), current).filter((t) => worthShowing(t) && t.parts.some((p) => p.id === id));
  /* Typed supplements: nothing is known about what is in them, so the comparison says it left them out. */
  const typed = routineItems(s).filter((x) => !x.known && x.lifecycle !== "archived");
  return (
    <Block title="成分对照">
      {totals.length === 0 ? (
        <p className="mt-[14px] leading-[1.75] text-ink-soft">读到的成分里，没有和别的几样重复的，也没有要对照的数字。没读到的成分不在其中，没读到不等于没有。</p>
      ) : null}
      {totals.map((t) => (
        <div key={t.key} className="mt-[18px]">
          <h3 className="font-display text-lede font-black">{t.nameZh}</h3>
          {t.shared ? <p className="text-ink-soft">也在：{t.parts.filter((p) => p.id !== id).map((p) => s.items[p.id]?.name ?? p.id).join("、")}</p> : null}
          <p className="mt-1 leading-[1.75]">{t.text} <StatusMark status={t.status} /></p>
          {t.limit ? <Source source={{ name: t.limit.source, url: t.limit.url }} unverified={!t.limit.verified} /> : null}
        </div>
      ))}
      {typed.length ? <p className="mt-[18px] leading-[1.75] text-ink-soft">{UNKNOWN.overlap}：{typed.map((x) => x.name).join("、")}。成分还没查过，所以对照不了。</p> : null}
    </Block>
  );
}

const WHY: Record<QuestionWhy, string> = {
  "nothing-checked": "用药的问题还没回答，所以先列出来",
  "answered-yes": "因为你说在吃这类药",
  unsure: "因为你说不确定",
  "not-answered": "这一问还空着，所以先列出来",
};

/** Always open. A question for a pharmacist is never folded away. */
export function Questions({ s, id }: { s: State; id: string }) {
  const a = answers(s);
  const check = applicableQuestions([byId(id)], a);
  const gaps = unchecked(a);
  return (
    <Block title="带去问药师" meta={check.questions.length ? `${check.questions.length}` : undefined}>
      <p className="mt-[14px] leading-[1.75]">{check.note}</p>
      {check.questions.map((q) => (
        <div key={q.id} className="mt-[18px] border-l-(length:--bar) border-ink pl-4">
          <p className="type-kicker text-ink-soft">如果{q.condition}</p>
          <p className="mt-1 font-display text-lede leading-[1.6] font-black">{q.text}</p>
          <p className="mt-1 text-ink-soft">{WHY[q.why]}。{q.status === "confirmed" ? null : <StatusMark status={q.status}>成分还没对过瓶身</StatusMark>}</p>
          <Source source={{ name: q.source, url: q.url }} unverified={!q.sourceRead} />
        </div>
      ))}
      {gaps.length ? (
        <ul className="mt-[18px] text-ink-soft">
          {gaps.map((g) => <li key={g}>· {g}</li>)}
        </ul>
      ) : null}
      {gaps.length ? <p className="mt-1 text-ink-soft">想补上的话，在手记的“个人资料与作息”里。不答也没关系。</p> : null}
    </Block>
  );
}

export function Continue({ name }: { name: string }) {
  return (
    <Block title={CONTINUE.head}>
      <p className="mt-[14px] leading-[1.75]">{CONTINUE.lead}</p>
      <h3 className="mt-[18px] font-display text-lede font-black">{CONTINUE.whenHead}</h3>
      <ul className="mt-1 leading-[1.75]">{CONTINUE.when.map((w) => <li key={w}>· {w}</li>)}</ul>
      <h3 className="mt-[18px] font-display text-lede font-black">{CONTINUE.askHead}</h3>
      <ul className="mt-1 leading-[1.75]">{CONTINUE.ask(name).map((w) => <li key={w}>“{w}”</li>)}</ul>
    </Block>
  );
}
