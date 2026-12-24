"use client";
// The page of one supplement. There is one, for every way a supplement can get into the list, from Today and from the Journal.
// Order: name and picture, today's record, how much and when, what matters with the person's own medicines, what it is and does,
// what to watch for, the plan, then everything that is only managed, and the sources. A part with nothing to say says so; it never moves.
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PenCheckbox } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { howOf } from "@/features/dose/content";
import { Overlaps, refsOf, Schedule } from "@/features/journal/ArticleExtras";
import { ITEM, T as JT } from "@/features/journal/content";
import { SupplementHistory } from "@/features/journal/History";
import { Moment, NameAmount, PersonalFields, Status } from "@/features/journal/Manage";
import { ReviewOne } from "@/features/journal/ReviewNotice";
import { PlanBlock } from "@/features/planning/PlanBlock";
import { TitleSheep } from "@/features/reading/Art";
import { CareNotice, HEAD, MyCare, ReadingText } from "@/features/reading/Parts";
import { PICTURE, RELABEL } from "@/features/recognize/content";
import { OwnPicture } from "@/features/recognize/OwnPicture";
import { Relabel } from "@/features/recognize/Relabel";
import { Chevron, css, Fold, Group, Notice, PLAIN, References, TextButton, TextLink, TYPE } from "@/features/secondary/controls";
import { MARK_WORD, T } from "@/features/today/content";
import { PhotoOverlay, type SheetRecord } from "@/features/today/ItemSheet";
import { clock, type RowVM } from "@/features/today/model";
import { C } from "@/features/today2/content";
import { IdentityAsk, VerifySheet } from "@/features/today2/Sheets2";
import { mayUntick, tickTime } from "@/features/today2/taps";
import { ThisTime } from "@/features/today2/ThisTime";
import { answers, dayOf, isKnown, routineItem, routineItems, slotsOn } from "@/lib/day";
import { DRAWN } from "@/lib/drawn";
import { slotKey } from "@/lib/intake";
import { fromLabelOf } from "@/lib/label-directions";
import { wall } from "@/lib/night";
import { careOf } from "@/lib/marks";
import { unchecked } from "@/lib/profile";
import { knowledgeOf, type Knowledge } from "@/lib/reading";
import { addCustom, mark, unmark, type State } from "@/lib/store";
import { byId } from "@/lib/supplements";
import { D } from "./content";
import type { DetailAt } from "./marks";

const LINE = "border-line-soft border-t-(length:--hairline)";
const ROW = `${PLAIN} flex min-h-[2.875rem] w-full items-center justify-between gap-4 py-1`;

export type DetailProps = {
  s: State; id: string; today: string | null;
  /** The day on screen, when it is not today. */
  date?: string;
  /** The occurrence it was opened from on Today, with the other ways to record it. */
  row?: RowVM | null; record?: SheetRecord | null; onToggle?: (key: string) => void;
  at?: DetailAt;
  /** The heading of the whole page: the Journal has no other. */
  as?: "h1" | "h2";
  openCalendar?: () => void; openHealth?: () => void;
  /** It is no longer in the list. */
  onGone: () => void;
};

/** Opens a closed part, and those it stands in, and brings it up. */
function reveal(find: () => HTMLElement | null | undefined) {
  const el = find();
  if (!el) return;
  for (let d = el.closest("details"); d; d = d.parentElement?.closest("details") ?? null) d.open = true;
  el.scrollIntoView({ block: "start" });
  (el.querySelector<HTMLElement>("summary") ?? el).focus({ preventScroll: true });
}

/** One line for each time of this day, short, so that what it is stands on the first screen. `beside`: what else can be said about the occurrence it was opened from. */
function RecordLines({ s, id, today, date, onToggle, beside }: { s: State; id: string; today: string; date: string; onToggle?: (key: string) => void; beside: { key: string; node: ReactNode } | null }) {
  const slots = slotsOn(s, date).filter((x) => x.id === id);
  const name = s.items[id].name;
  const toggle = (key: string) => {
    const rec = s.intake[date]?.[key];
    if (rec && !mayUntick(date, key, rec.at)) return;
    if (onToggle) onToggle(key);
    else if (rec) unmark(date, key);
    else mark(date, key, "taken", today, tickTime(date, key));
  };
  return (
    <section data-part="record" className="mt-2">
      <h2 className="sr-only">{date === today ? D.record : D.recordOn}</h2>
      {slots.length === 0 ? <p className="flex min-h-(--tap) items-center">{date === today ? D.noneToday : D.noneOn}</p> : slots.map((x) => {
        const key = slotKey(x.momentId, x.id);
        const rec = s.intake[date]?.[key];
        const said = !rec ? D.open : rec.mark !== "taken" ? MARK_WORD[rec.mark] : rec.edited ? T.edited : `${clock(rec.at)} ${C.recorded}`;
        return (
          <div key={key} className="flex min-h-[3rem] items-center justify-between gap-4">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4">
              <p className="lining-nums">{date === today ? `${D.today} ` : ""}<time>{wall(x.time)}</time> <span className="text-ink-soft">· {said}</span></p>
              {beside?.key === key ? beside.node : null}
            </div>
            <PenCheckbox state={rec ? rec.mark : "empty"} write label={`${name} ${wall(x.time)}`} disabled={date > today} onPress={() => toggle(key)} />
          </div>
        );
      })}
    </section>
  );
}

/** Why there is nothing to read. Honest about which of the reasons it is. */
const whyNot = (k: Knowledge) => (k.open ? D[k.open] : k.unwritten.length ? D.unwritten(k.unwritten.join("、")) : D.unclear);

function Learn({ k, identify }: { k: Knowledge; identify: ReactNode }) {
  const many = k.readings.length > 1;
  return (
    <section data-part="learn" data-learn tabIndex={-1} className="mt-4 scroll-mt-14 outline-none!">
      {k.readings.length === 0 ? (
        <>
          <h3 className={HEAD}>{D.what}</h3>
          <p className="mt-1.5">{whyNot(k)}</p>
          {k.unwritten.length ? null : <p className={`mt-1.5 ${TYPE.secondary}`}>{D.unclearWhy}</p>}
        </>
      ) : many ? (
        <>
          <p className={TYPE.secondary}>{D.mixed(k.readings.length)}</p>
          {k.readings.map((r, i) => <Fold key={r.kind} open={i === 0} title={<span className={HEAD}>{r.kind}</span>}><ReadingText reading={r} /></Fold>)}
        </>
      ) : <ReadingText reading={k.readings[0]} />}
      {k.readings.length && k.unwritten.length ? <p className="mt-5">{D.unwritten(k.unwritten.join("、"))}</p> : null}
      {k.readings.length && k.more ? <p className={`mt-5 ${TYPE.secondary}`}>{D.more}</p> : null}
      {identify}
    </section>
  );
}

export function Detail({ s, id, today, date = today ?? "", row = null, record = null, onToggle, at = null, as: Title = "h2", openCalendar, openHealth, onGone }: DetailProps) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [verify, setVerify] = useState(false);
  const [photo, setPhoto] = useState(false);
  const item = s.items[id];
  const k = knowledgeOf(id, item);
  /* It stays for this visit once it was needed: after a label was found it still has to say so, and to offer the name. */
  const [asksWhat] = useState(k.readings.length === 0 && k.unwritten.length === 0);
  const known = isKnown(id);
  const a = answers(s);
  const care = careOf(id, item, k.readings, a);
  const inUse = routineItems(s).some((x) => x.id === id);
  const life = routineItem(s, id)?.lifecycle ?? "active";
  /* Deleted from the list: its page stays for the records, with nothing left to arrange. */
  const gone = !known && !inUse;
  const unsure = known && item.included && !item.sure;
  const pictured = known || !!item.photoId;
  const times = dayOf(s).filter((m) => m.entries.some((e) => e.id === id));
  const how = item.verified ? howOf(item.food, fromLabelOf(item), known, item.perDay) : "";
  const each = !item.verified ? null : known ? `${item.amount} ${byId(id).unit}` : item.amountText?.trim() || null;
  const relabel = !known && !gone;
  const inside = (sel: string) => root.current?.querySelector<HTMLElement>(sel);
  const manage = (sel?: string) => reveal(() => (sel ? inside(sel) : null) ?? inside("#manage"));

  useEffect(() => {
    if (Title === "h1" && !at) title.current?.focus({ preventScroll: true });
    if (!at) return;
    /* After the page itself has gone to its top. What concerns the person's own medicines comes first, wherever the "i" stood. */
    const t = window.setTimeout(() => reveal(() => (at === "learn" ? inside("[data-learn]") : inside("[data-mine]") ?? inside("[data-ask]"))), Title === "h1" ? 120 : 0);
    return () => window.clearTimeout(t);
  }, [at, Title]);

  const picture = <ProductSlot id={id} className="h-[5.5rem]! w-[4rem]!" />;
  return (
    <div ref={root} data-detail={id} className={`${css.root} ${TYPE.body}`}>
      <header data-part="name" className="mt-2 flex items-end gap-2">
        <Title ref={title} tabIndex={-1} className="min-w-0 flex-1 self-center font-brand text-[2.125rem] leading-[1.2] font-black break-words outline-none!">{item.name}</Title>
        <TitleSheep className="w-[5.5rem] shrink-0" />
        <button type="button" aria-label={pictured || gone ? T.photo(item.name) : D.addPicture(item.name)} onClick={() => (pictured || gone ? setPhoto(true) : manage("#picture"))} className="shrink-0 rounded-flat border-0 bg-transparent p-0">{picture}</button>
      </header>
      {gone ? <Notice className="mt-5 pb-1!"><p>{JT.removed}</p><TextButton onPress={() => { addCustom(item.name); }}>{JT.putBack}</TextButton></Notice> : null}
      {unsure ? <Notice className="mt-5 pb-1!"><h3 className={TYPE.name}>{C.unsure}</h3><IdentityAsk id={id} onGone={onGone} /></Notice> : null}
      <ReviewOne s={s} id={id} />
      {life === "active" || gone ? null : <p className={`mt-4 ${TYPE.secondary}`}>{life === "paused" ? ITEM.paused : ITEM.archived}</p>}

      {today ? <RecordLines s={s} id={id} today={today} date={date} onToggle={onToggle}
        beside={row && row.record?.mark !== "taken" ? { key: row.key, node: <ThisTime row={row} record={record} bare /> } : null} /> : <section data-part="record" />}
      <section data-part="dose" className={`mt-2 pt-1 ${LINE}`}>
        <button type="button" aria-haspopup="dialog" aria-label={each ? `${D.dose} ${each}，${D.checkAria(item.name)}` : D.checkAria(item.name)} onClick={() => setVerify(true)} className={ROW}>
          <span className="shrink-0">{D.dose}</span>
          <span className="flex min-w-0 items-center gap-1 text-right break-words lining-nums">
            {each ? <span className="min-w-0">{each}{how ? ` · ${how}` : ""}<span className={`block ${TYPE.meta}`}>{C.labelConfirmed}</span></span> : unsure ? C.confirmBottle : D.check}
            <Chevron />
          </span>
        </button>
        {gone ? null : (
          <button type="button" aria-label={D.timeAria(item.name)} onClick={() => manage()} className={ROW}>
            <span className="shrink-0">{D.time}</span>
            <span className="flex min-w-0 items-center gap-1 text-right lining-nums"><span>{times.length ? times.map((m) => <span key={m.id} className="block">{wall(m.time)} {m.label}</span>) : ITEM.none}</span><Chevron /></span>
          </button>
        )}
      </section>

      <MyCare view={care.mine} />
      <Learn k={k} identify={asksWhat && relabel ? (
        <div className="mt-5">
          <h4 className="font-medium">{D.identify}</h4>
          <Relabel s={s} id={id} />
          <p className={`mt-1 ${TYPE.secondary}`}>{D.rename}</p>
          <TextButton onPress={() => manage("#rename details:last-of-type")}>{D.renameGo}</TextButton>
        </div>
      ) : null} />
      <CareNotice view={care.others} none={care.mine.groups.length + care.mine.extra.length === 0 ? D.careNone : null}>
        {unchecked(a).length ? <TextLink onPress={openHealth ?? (() => router.push("/journal?v=health&part=medicines"))} className="mt-2">{ITEM.gapNote}</TextLink> : null}
      </CareNotice>

      <div data-part="plan">
        {gone || !today ? null : inUse ? <PlanBlock s={s} id={id} today={today} /> : <Group title={ITEM.records}><PersonalFields s={s} id={id} today={today} /></Group>}
      </div>

      <div data-part="manage" className="mt-8">
        <Fold id="manage" title={<span className="font-medium">{D.manage}</span>} summary={D.manageNote}>
          {known ? <Schedule s={s} id={id} today={today} locked={unsure} /> : gone ? null : (
            <Group title={ITEM.schedule} className="pt-3!">
              {life === "active" ? <Moment s={s} id={id} today={today} /> : null}
              <div id="rename"><NameAmount key={item.name} s={s} id={id} /></div>
            </Group>
          )}
          {relabel && !asksWhat ? <Group title={RELABEL.title}><Relabel s={s} id={id} /></Group> : null}
          {(known ? DRAWN && inUse : !gone) ? <Group id="picture" title={PICTURE.title}><OwnPicture s={s} id={id} /></Group> : null}
          {known ? <Overlaps s={s} id={id} /> : <Group title={ITEM.overlap}><p className={`mt-2 ${TYPE.secondary}`}>{ITEM.typedOverlap}</p></Group>}
          <SupplementHistory s={s} id={id} openCalendar={openCalendar ?? (() => router.push("/journal?v=calendar"))} />
          {gone ? null : <Status s={s} id={id} onRemoved={onGone} />}
        </Fold>
      </div>

      <div data-part="sources"><References list={[...k.readings.flatMap((r) => r.sources), ...(known ? refsOf(s, id, today) : [])]} /></div>

      <VerifySheet id={verify ? id : null} state={s} onClose={() => setVerify(false)} />
      <PhotoOverlay id={photo ? id : null} name={item.name} onClose={() => setPhoto(false)} />
    </div>
  );
}
