"use client";
// The page of one supplement, in two parts: 服用管理 (this person's use of it) and 补剂说明 (what is known about it).
import { useState, type ReactNode } from "react";
import { ProductSlot } from "@/components/ProductSlot";
import { ExplainArticle } from "@/features/explain/ExplainArticle";
import { PlanBlock } from "@/features/planning/PlanBlock";
import { Fold, Group, Page, References, Segments, TYPE, HEADING } from "@/features/secondary/controls";
import { isKnown, routineItems } from "@/lib/day";
import { DRAWN } from "@/lib/drawn";
import { PICTURE } from "@/features/recognize/content";
import { OwnPicture } from "@/features/recognize/OwnPicture";
import { ReadingPage } from "@/features/reading/ReadingPage";
import { readingOf } from "@/features/reading/ReadingSheet";
import { explanationOf } from "@/lib/explain";
import { ASPECT_LABEL, articleFor, glanceFor, type ArticleItem } from "@/lib/literacy";
import type { State } from "@/lib/store";
import { Overlaps, Questions, Schedule, UseReferences } from "./ArticleExtras";
import { ITEM, T } from "./content";
import { CustomArticle } from "./Custom";
import { SupplementHistory } from "./History";
import { PersonalFields, Status } from "./Manage";
import { ReviewOne } from "./ReviewNotice";

export type ItemTab = "use" | "learn";

function Para({ item }: { item: ArticleItem }) {
  return (
    <div className="mt-4 first:mt-0">
      {item.aspect ? <h3 className={TYPE.name}>{ASPECT_LABEL[item.aspect]}</h3> : null}
      <p className={item.aspect ? "mt-1" : ""}>{item.text}</p>
    </div>
  );
}

/** The three supplements whose text is in src/lib/literacy.ts. */
function Learn({ id }: { id: string }) {
  const article = articleFor(id);
  return (
    <Group className="pt-6!">
      <p className={TYPE.secondary}>{article ? ITEM.notReviewed : ITEM.noArticle}</p>
      {article?.note ? <p className="mt-3">{article.note}</p> : null}
      <div className="mt-2">
        {article?.sections.map((x, i) => (
          <Fold key={x.id} title={<span className={HEADING}>{x.title}</span>} open={i < 2}>{x.items.map((item, n) => <Para key={n} item={item} />)}</Fold>
        ))}
        {article ? <References list={article.sections.flatMap((x) => x.items.map((i) => ({ ...i.source, about: i.aspect ? ASPECT_LABEL[i.aspect] : x.title, unverified: i.status === "unverified" })))} /> : null}
      </div>
    </Group>
  );
}

type ArticleProps = {
  s: State; id: string; today: string | null; onBack: () => void; openCalendar: () => void;
  /** The part shown, when the address decides it. Without `onTab` the page keeps it itself. */
  tab?: ItemTab; onTab?: (t: ItemTab) => void;
  /** Opens the medicine questions. */
  openHealth?: () => void;
  /** Shown first while nobody said it is this very bottle. The amount cannot be checked before that. */
  identity?: ReactNode;
};

/** A typed supplement gets its own page, with everything unknown said plainly. */
export function Article(props: ArticleProps) {
  return isKnown(props.id) ? <KnownArticle {...props} /> : <CustomArticle {...props} />;
}

function KnownArticle({ s, id, today, onBack, openCalendar, tab = "use", onTab, openHealth, identity }: ArticleProps) {
  const [own, setOwn] = useState<ItemTab>(tab);
  const shown = onTab ? tab : own;
  const item = s.items[id];
  const reading = readingOf(s, id);
  const glance = reading?.today ?? glanceFor(id)?.text;
  const planned = routineItems(s).some((x) => x.id === id);
  return (
    <Page title={item.name} back={T.title} onBack={onBack} lead={glance ? `${glance}。` : undefined}
      aside={<ProductSlot id={id} alt={`${item.name}的瓶子`} className="-mt-6 h-[7rem]! w-[5rem]! shrink-0" />}>
      {identity}
      <ReviewOne s={s} id={id} />
      <div className="mt-5"><Segments label={ITEM.tabs} options={[{ id: "use", label: ITEM.use }, { id: "learn", label: ITEM.learn }]} value={shown} onChange={onTab ?? setOwn} /></div>
      {shown === "use" ? (
        <>
          <Schedule s={s} id={id} today={today} locked={!!identity} />
          <Questions s={s} id={id} openHealth={openHealth} />
          <Overlaps s={s} id={id} />
          {planned ? (today ? <PlanBlock s={s} id={id} today={today} /> : null) : <Group title={ITEM.records}><PersonalFields s={s} id={id} today={today} /></Group>}
          {DRAWN && planned ? <Group title={PICTURE.title}><OwnPicture s={s} id={id} /></Group> : null}
          <SupplementHistory s={s} id={id} openCalendar={openCalendar} />
          <Status s={s} id={id} />
          <UseReferences s={s} id={id} today={today} />
        </>
      ) : reading ? <ReadingPage s={s} id={id} reading={reading} /> : explanationOf(id) ? <ExplainArticle s={s} id={id} /> : <Learn id={id} />}
    </Page>
  );
}
