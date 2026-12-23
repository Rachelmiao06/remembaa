"use client";
import { IndexNumeral, SectionHead, SevenDayStrip, Sheep, StatusMark, TextAction, type StripDay } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { routineItems, slotsOf, UNKNOWN, type RoutineItem } from "@/lib/day";
import { dayStatus, lastDays } from "@/lib/intake";
import { glanceFor } from "@/lib/literacy";
import { useState } from "react";
import { addCustom, updateProfile, type State } from "@/lib/store";
import { T, dotDate, partsOf, zhClock, type View } from "./content";
import { slotsFor } from "./History";
import { INPUT, NoPicture } from "./parts";

type Props = { s: State; today: string | null; open: (v: View) => void };


function About({ s }: { s: State }) {
  /* Samples and typed supplements alike. One with no time yet is still being taken; it just has no slot. */
  const active = routineItems(s).filter((x) => x.lifecycle === "active");
  const times = new Set(slotsOf(s).map((x) => x.momentId)).size;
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

/** The one line under a name. For a typed supplement it says plainly that nothing was looked up. */
function Line({ x }: { x: RoutineItem }) {
  return (
    <>
      {x.known ? glanceFor(x.id)?.text ?? "还没有写它的故事。" : UNKNOWN.purpose}
      {x.verified ? null : <> <StatusMark status="unverified">{T.unverifiedAmount}</StatusMark></>}
      {x.placed ? null : <> <span className="type-status text-ink-soft">{T.unplaced}</span></>}
      {x.lifecycle === "paused" ? <> <span className="type-status text-ink-soft">{T.paused}</span></> : null}
    </>
  );
}

/**
 * Add one by name, here in the Journal. It joins the list at once with nothing known about it,
 * and its page opens so a time can be picked. The app does not look anything up or guess.
 */
function AddOne({ s, open }: Pick<Props, "s" | "open">) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState<string | null>(null);
  if (!adding) return <TextAction onPress={() => setAdding(true)}>{T.add}</TextAction>;
  return (
    <form className="py-2" onSubmit={(e) => {
      e.preventDefault();
      const name = draft.trim();
      if (!name) { setNote(T.addEmpty); return; }
      if (s.extras.includes(name)) { setNote(T.addTaken); return; }
      const id = addCustom(name);
      setDraft(""); setAdding(false); setNote(null);
      if (id) open({ name: "article", id });
    }}>
      <label className="block">
        <span className="block font-medium">{T.addLabel}</span>
        <span className="block text-small text-ink-soft">{T.addHint}</span>
        <input autoFocus type="text" value={draft} maxLength={24} placeholder={T.addPlaceholder} onChange={(e) => { setDraft(e.target.value); setNote(null); }} className={`${INPUT} mt-2`} />
      </label>
      <p className="mt-1">
        <button type="submit" className="mr-[18px] min-h-(--tap) rounded-flat border-0 bg-transparent p-0 font-ui text-body text-ink underline decoration-1 underline-offset-[5px]">{T.addSubmit}</button>
        <TextAction onPress={() => { setAdding(false); setDraft(""); setNote(null); }} className="text-ink-soft">{T.addCancel}</TextAction>
      </p>
      <p aria-live="polite" className="text-ink-soft">{note}</p>
    </form>
  );
}

function List({ s, open }: Pick<Props, "s" | "open">) {
  const all = routineItems(s);
  const shown = all.filter((x) => x.lifecycle !== "archived");
  const archived = all.filter((x) => x.lifecycle === "archived");
  const [first, ...rest] = shown;
  const row = "grid min-h-[92px] w-full grid-cols-[72px_1fr_52px] items-center rounded-flat border-0 bg-transparent py-[14px] pr-3 pl-5 text-left font-ui text-body text-ink";
  return (
    <section className="pt-[22px]">
      <SectionHead title={T.list} meta={`${shown.length} 样`} className="px-5" />
      {first ? (
        <div className="mt-3 grid grid-cols-[1fr_158px] gap-x-3 border-t-(length:--hairline) border-ink pl-5">
          <div className="pb-3">
            <IndexNumeral value={1} size="feature" className="mt-[22px]" />
            <h3 className="mt-3 font-display text-amount leading-[1.15] font-black break-words">{first.name}</h3>
            <p className="mt-1 leading-[1.45]"><Line x={first} /></p>
            <TextAction onPress={() => open({ name: "article", id: first.id })}>{first.known ? T.read : T.openItem}<span className="sr-only">：{first.name}</span></TextAction>
          </div>
          {first.known
            ? <ProductSlot id={first.id} size="hero" alt={`${first.name}的瓶子`} className="h-[268px]! w-[158px]! self-end" />
            : <NoPicture size="feature" className="mt-[22px] mr-5 justify-self-end" />}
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
                <span className="block font-display text-name font-black break-words">{x.name}</span>
                <span className="block leading-[1.4]"><Line x={x} /></span>
              </span>
              {x.known ? <ProductSlot id={x.id} /> : <NoPicture />}
            </button>
          </li>
        ))}
      </ul>
      <div className="border-t-(length:--hairline) border-line-soft pt-1 pr-5 pb-3 pl-[92px]"><AddOne s={s} open={open} /></div>
      {archived.length ? (
        <div className="border-t-(length:--hairline) border-line-soft px-5 pt-4 pb-3">
          <p className="type-kicker">{T.archivedHead}</p>
          <p className="mt-1 text-ink-soft">{T.archivedNote}</p>
          {archived.map((x) => (
            <TextAction key={x.id} onPress={() => open({ name: "article", id: x.id })} className="mr-5">{x.name}</TextAction>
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
