"use client";
import { IndexNumeral, SectionHead, SevenDayStrip, Sheep, StatusMark, TextAction, type StripDay } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { dayOf, included } from "@/lib/day";
import { dayStatus, lastDays } from "@/lib/intake";
import { glanceFor } from "@/lib/literacy";
import { isActive } from "@/lib/profile";
import { updateProfile, type State } from "@/lib/store";
import { T, dotDate, partsOf, zhClock, type View } from "./content";
import { slotsFor } from "./History";

type Props = { s: State; today: string | null; open: (v: View) => void };

const lifecycleOf = (s: State, id: string) => s.profile.lifecycle[id] ?? "active";

function About({ s }: { s: State }) {
  const active = included(s).filter((x) => isActive(s.profile, x.id));
  const times = dayOf(s).filter((m) => m.entries.some((e) => isActive(s.profile, e.id))).length;
  const who = s.who === "other" && s.callName.trim() ? s.callName.trim() : "我";
  const big = "font-black text-head leading-none lining-nums";
  return (
    <p className="mx-auto mt-[22px] max-w-[310px] font-display text-tab leading-[1.6]">
      {who}，每天吃 <b className={big}>{active.length}</b> 样，分 <b className={big}>{times}</b> 次。
      {s.skipsBreakfast ? "不怎么吃早饭" : `早饭${zhClock(s.breakfast)}`}，晚饭{zhClock(s.dinner)}。
    </p>
  );
}

function Review({ s, open }: Pick<Props, "s" | "open">) {
  const ids = s.profile.needsReview.filter((id) => s.items[id]);
  if (ids.length === 0) return null;
  return (
    <section className="border-b-(length:--hairline) border-ink px-5 pt-[22px] pb-4" aria-label={T.reviewHead}>
      <p className="type-kicker">{T.reviewHead}</p>
      <p className="mt-2 text-ink-soft">{T.reviewNote}</p>
      <ul>
        {ids.map((id) => (
          <li key={id} className="flex items-baseline justify-between gap-4">
            <TextAction onPress={() => open({ name: "article", id })}>{s.items[id].name}</TextAction>
            <TextAction onPress={() => updateProfile({ needsReview: s.profile.needsReview.filter((x) => x !== id) })} className="shrink-0 text-ink-soft">{T.reviewDone}<span className="sr-only">：{s.items[id].name}</span></TextAction>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Week({ s, today, open }: Props) {
  const dates = today ? lastDays(today, 7) : [];
  const days: StripDay[] = dates.map((date) => {
    const p = partsOf(date);
    return { weekday: date === today ? "今天" : p.weekday, day: p.d, mark: dayStatus(s.intake, date, slotsFor(s, date)), today: date === today };
  });
  return (
    <section className="border-b-(length:--hairline) border-ink px-5 pt-[22px] pb-3">
      <SectionHead title={T.week} meta={dates.length ? `${dotDate(dates[0])} — ${dotDate(dates[6])}` : undefined} />
      {/* The strip is a tap target for touch; the text action under it is the same door for keyboard and screen reader. */}
      <div onClick={() => open({ name: "calendar" })} className="mt-[14px] min-h-[128px] cursor-pointer">
        {days.length ? <SevenDayStrip days={days} /> : null}
      </div>
      <TextAction onPress={() => open({ name: "calendar" })} className="mt-1">{T.openMonth}</TextAction>
    </section>
  );
}

function Line({ s, id }: { s: State; id: string }) {
  return (
    <>
      {glanceFor(id)?.text ?? "还没有写它的故事。"}
      {s.items[id].verified ? null : <> <StatusMark status="unverified">{T.unverifiedAmount}</StatusMark></>}
      {lifecycleOf(s, id) === "paused" ? <> <span className="type-status text-ink-soft">{T.paused}</span></> : null}
    </>
  );
}

function List({ s, open }: Pick<Props, "s" | "open">) {
  const all = included(s);
  const shown = all.filter((x) => lifecycleOf(s, x.id) !== "archived");
  const archived = all.filter((x) => lifecycleOf(s, x.id) === "archived");
  const [first, ...rest] = shown;
  const row = "grid min-h-[92px] w-full grid-cols-[72px_1fr_52px] items-center rounded-flat border-0 bg-transparent py-[14px] pr-3 pl-5 text-left font-ui text-body text-ink";
  return (
    <section className="pt-[22px]">
      <SectionHead title={T.list} meta={`${shown.length} 样`} className="px-5" />
      {first ? (
        <div className="mt-3 grid grid-cols-[1fr_158px] gap-x-3 border-t-(length:--hairline) border-ink pl-5">
          <div className="pb-3">
            <IndexNumeral value={1} size="feature" className="mt-[22px]" />
            <h3 className="mt-3 font-display text-amount leading-[1.15] font-black">{s.items[first.id].name}</h3>
            <p className="mt-1 leading-[1.45]"><Line s={s} id={first.id} /></p>
            <TextAction onPress={() => open({ name: "article", id: first.id })}>{T.read}<span className="sr-only">：{s.items[first.id].name}</span></TextAction>
          </div>
          <ProductSlot id={first.id} size="hero" alt={`${s.items[first.id].name}的瓶子`} className="h-[268px]! w-[158px]! self-end" />
        </div>
      ) : (
        <p className="mt-3 border-t-(length:--hairline) border-ink px-5 pt-4 text-ink-soft">这里还空着。添一样，手记就开张了。</p>
      )}
      <ul>
        {rest.map((x, i) => (
          <li key={x.id} className={`border-t-(length:--hairline) ${i === 0 ? "border-ink" : "border-line-soft"}`}>
            <button type="button" onClick={() => open({ name: "article", id: x.id })} className={row}>
              <IndexNumeral value={i + 2} />
              <span className="min-w-0">
                <span className="block font-display text-name font-black">{s.items[x.id].name}</span>
                <span className="block leading-[1.4]"><Line s={s} id={x.id} /></span>
              </span>
              <ProductSlot id={x.id} />
            </button>
          </li>
        ))}
      </ul>
      <p className="border-t-(length:--hairline) border-line-soft pt-1 pr-5 pb-3 pl-[92px]"><TextAction href="/onboarding?add=1">{T.add}</TextAction></p>
      {archived.length ? (
        <div className="border-t-(length:--hairline) border-line-soft px-5 pt-4 pb-3">
          <p className="type-kicker">{T.archivedHead}</p>
          <p className="mt-1 text-ink-soft">{T.archivedNote}</p>
          {archived.map((x) => (
            <TextAction key={x.id} onPress={() => open({ name: "article", id: x.id })} className="mr-5">{s.items[x.id].name}</TextAction>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function FamilyNote({ s, open }: Pick<Props, "s" | "open">) {
  const note = s.profile.familyNote.trim();
  const { on, withName } = s.profile.sharing;
  return (
    <section className="bg-blue px-5 pt-6 pb-[104px]">
      <div className="flex items-baseline justify-between">
        <span className="type-kicker">{T.familyKicker}</span>
        <span className="type-status">{on ? `在和${withName.trim() || "家人"}分享` : "没有在分享"}</span>
      </div>
      {note ? (
        <blockquote className="mt-3 max-w-[330px] font-display text-name leading-[1.5] font-bold">{note}</blockquote>
      ) : (
        <p className="mt-3 max-w-[330px] font-display text-name leading-[1.5] font-bold">{T.tagline}</p>
      )}
      <p className="mt-3">{note ? "家人留的" : T.familyEmpty}</p>
      <TextAction onPress={() => open({ name: "family" })}>{T.familyOpen}</TextAction>
    </section>
  );
}

export function Index({ s, today, open }: Props) {
  const issue = today ? `No. ${partsOf(today).m} — ${partsOf(today).y}` : "";
  return (
    <div className="overflow-x-clip">
      <header className="relative border-b-(length:--rule) border-ink px-5 pt-3 pb-7 text-center">
        <div className="flex justify-between">
          <span className="type-latin">Vol. 1</span>
          <span className="type-latin">{issue}</span>
        </div>
        <h1 tabIndex={-1} className="mt-[46px] font-display text-section-no leading-none font-black tracking-[.02em] outline-none">{T.title}</h1>
        <Sheep pose="read" className="absolute top-8 -right-[34px] h-[129px] w-[118px]" />
        <p className="type-kicker mt-4">{T.kicker}</p>
        <About s={s} />
        <p className="mt-1.5 text-ink-soft"><TextAction onPress={() => open({ name: "about" })}>{T.editAbout}</TextAction></p>
        {s.onboarded ? null : <p className="mt-1"><StatusMark status="sample">{T.sample}</StatusMark></p>}
      </header>
      <Review s={s} open={open} />
      <Week s={s} today={today} open={open} />
      <List s={s} open={open} />
      <FamilyNote s={s} open={open} />
    </div>
  );
}
