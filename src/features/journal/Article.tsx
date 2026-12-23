"use client";
import { useState, type ReactNode } from "react";
import { IndexNumeral, StatusMark, TextAction } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { isKnown, routineItems } from "@/lib/day";
import { ASPECT_LABEL, articleFor, glanceFor, type ArticleItem, type ArticleSection } from "@/lib/literacy";
import { withKept } from "@/lib/label";
import { FOOD_LABEL, byId } from "@/lib/supplements";
import { updateProfile, type State } from "@/lib/store";
import { KIND_SHORT, T, zhNum } from "./content";
import { Source, SubView } from "./parts";
import { Continue, Overlaps, Questions, WhyThen } from "./ArticleExtras";
import { Manage } from "./Manage";
import { CustomArticle } from "./Custom";
import { ExplainArticle } from "@/features/explain/ExplainArticle";
import { EXPLAIN, explanationOf } from "@/lib/explain";
import { SupplementHistory } from "./History";

function Para({ item }: { item: ArticleItem }) {
  return (
    <div className="mt-[18px]">
      <p className="type-kicker text-ink-soft">{KIND_SHORT[item.kind]}</p>
      {item.aspect ? <h3 className="mt-1 font-display text-lede font-black">{ASPECT_LABEL[item.aspect]}</h3> : null}
      <p className="mt-1 leading-[1.75]">{item.text}</p>
      <Source source={item.source} unverified={item.status === "unverified"} />
    </div>
  );
}

function Section({ section, no, startOpen }: { section: ArticleSection; no: number; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const bodyId = `sec-${section.id}`;
  const head = (
    <>
      <IndexNumeral value={no} size="section" className="font-numeral!" />
      <span className="font-display text-head font-black">{section.title}</span>
    </>
  );
  return (
    <section className="px-5 pt-[30px]">
      <h2 className="border-b-(length:--hairline) border-ink pb-[10px]">
        {startOpen ? (
          <span className="grid grid-cols-[62px_1fr] items-end">{head}</span>
        ) : (
          <button type="button" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen(!open)} className="grid min-h-(--tap) w-full grid-cols-[62px_1fr_auto] items-end rounded-flat border-0 bg-transparent p-0 text-left text-ink">
            {head}
            <span className="text-small text-ink-soft" aria-hidden="true">{open ? "收起" : "展开"}</span>
          </button>
        )}
      </h2>
      <div id={bodyId} hidden={!open}>
        {section.items.map((item, i) => <Para key={i} item={item} />)}
      </div>
    </section>
  );
}

function Review({ s, id }: { s: State; id: string }) {
  if (!s.profile.needsReview.includes(id)) return null;
  return (
    <div className="mx-5 mt-5 border-(length:--rule) border-ink px-4 pt-3 pb-1">
      <p>{T.reviewOne}</p>
      <TextAction onPress={() => updateProfile({ needsReview: s.profile.needsReview.filter((x) => x !== id) })}>{T.reviewDone}</TextAction>
    </div>
  );
}

type ArticleProps = { s: State; id: string; today: string | null; onBack: () => void; openCalendar: () => void;
  /** Shown under the bottle while nobody said it is this very one. The amount cannot be checked before that. */
  identity?: ReactNode;
};

/** The page of one supplement. A typed one gets the same page with everything unknown said plainly. */
export function Article(props: ArticleProps) {
  return isKnown(props.id) ? <KnownArticle {...props} /> : <CustomArticle {...props} />;
}

function KnownArticle({ s, id, today, onBack, openCalendar, identity }: ArticleProps) {
  const profile = withKept(byId(id), s.items[id].kept);
  const item = s.items[id];
  const article = articleFor(id);
  const list = routineItems(s);
  const pos = list.findIndex((x) => x.id === id);
  const confirmed = item.verified;
  const explained = explanationOf(id) !== null;
  const unread = !confirmed && explanationOf(id)?.directionsUnread;
  const bottle = (
    <div className="relative mt-[30px] h-[330px] overflow-hidden bg-pink">
      <ProductSlot id={id} size="hero" alt={`${item.name}的瓶子`} className="absolute -top-[6px] -right-[34px] h-[370px]! w-[270px]!" />
      <p className="absolute bottom-5 left-5 w-[min(170px,calc(100%-205px))]">
        {unread ? <span className="block">{EXPLAIN.directionsUnread}</span> : (
          <>
            <span className="flex items-baseline gap-2">
              <span className={`font-numeral text-section-no leading-[.95] tracking-[-.03em] lining-nums ${confirmed ? "font-[weight:var(--numeral-strong)]" : "font-normal"}`}>{item.amount}</span>
              <span>{profile.unit}，每次</span>
            </span>
            一天 {profile.perDay} 次<br />
            {FOOD_LABEL[item.food]}<br />
            <span className="block">{confirmed ? "你对着瓶身核对过" : "资料上写的，还没对过瓶身"}</span>
          </>
        )}
        <StatusMark status={confirmed ? "confirmed" : "unverified"} tone="ink" />
      </p>
    </div>
  );
  return (
    <SubView onBack={onBack} meta={pos >= 0 ? `${String(pos + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")}` : undefined}>
      <article>
        {explained ? (
          <>
            <ExplainArticle s={s} id={id}>{identity}<Review s={s} id={id} /></ExplainArticle>
            {bottle}
          </>
        ) : (
          <>
            <header className="px-5 pt-[22px] text-center">
              <p className="type-kicker">{T.list}{pos >= 0 ? ` · 第${zhNum(pos + 1)}篇` : ""}</p>
              <h1 tabIndex={-1} className="mt-4 font-display text-amount-now leading-[1.1] font-black tracking-[.01em] outline-none!">
                {item.name}，<br />到底在<br />补什么？
              </h1>
              <p className="mt-[18px] text-ink-soft">
                {article ? <>来源 <span className="type-latin">{article.sources.length}</span> 条 · </> : null}待药师看过
              </p>
            </header>
            <p className="px-[26px] pt-[22px] text-center font-display text-tab leading-[1.6]">
              {glanceFor(id)?.text ? `${glanceFor(id)?.text}。` : ""}有没有用、适不适合你，这篇陪你弄明白，再带着问题去问药师。
            </p>

            {bottle}

            {identity}
            <Review s={s} id={id} />
            {article?.note ? <p className="px-5 pt-5 text-ink-soft">{article.note}</p> : null}
            <p className="px-5 pt-5 text-small text-ink-soft">每段前面的小字，说的是这段话的来路：身体里的作用、研究怎么说、瓶身写的、这份安排选的，还是还不确定。</p>

            {article ? article.sections.map((sec, i) => <Section key={sec.id} section={sec} no={i + 1} startOpen={i < 2} />) : (
              <p className="px-5 pt-[30px] text-ink-soft">这一样的文章还没写。下面这些和它有关的事，先都在。</p>
            )}
          </>
        )}

        <WhyThen s={s} id={id} />
        <Overlaps s={s} id={id} />
        <Questions s={s} id={id} />
        <Continue name={item.name} />
        <SupplementHistory s={s} id={id} openCalendar={openCalendar} />
        <Manage s={s} id={id} today={today} locked={!!identity} />
        <div className="mt-[30px] border-t-(length:--rule) border-ink px-5 pt-2">
          <TextAction onPress={onBack} underline={false}>{T.back}</TextAction>
        </div>
      </article>
    </SubView>
  );
}
