"use client";
// The page of a supplement the person typed in. In every place where the app would explain something it says
// that nothing was looked up, unless its kind is certain (鱼油): then the general facts of that kind are shown, marked as such. Tracking is never held back.
import { ProductSlot } from "@/components/ProductSlot";
import { KindGuide, MixedQuestions, guideOf } from "@/features/explain/KindGuide";
import { ReadingPage } from "@/features/reading/ReadingPage";
import { readingOf } from "@/features/reading/ReadingSheet";
import { PlanBlock } from "@/features/planning/PlanBlock";
import { PICTURE, RELABEL } from "@/features/recognize/content";
import { OwnPicture } from "@/features/recognize/OwnPicture";
import { Relabel } from "@/features/recognize/Relabel";
import { Group, InfoRow, Notice, Page, TextButton, TYPE, Unverified } from "@/features/secondary/controls";
import { wall } from "@/lib/night";
import { answers, momentMeta, routineItem, routineItems } from "@/lib/day";
import { addCustom, type State } from "@/lib/store";
import { ITEM, T } from "./content";
import { SupplementHistory } from "./History";
import { Moment, NameAmount, Status } from "./Manage";

export function CustomArticle({ s, id, today, onBack, openCalendar }: { s: State; id: string; today: string | null; onBack: () => void; openCalendar: () => void }) {
  const item = routineItem(s, id);
  if (!item) return <Page title={ITEM.missing} back={T.title} onBack={onBack} lead={ITEM.missingLead}>{null}</Page>;
  /* Deleted from the list: its page stays for the records, with nothing left to arrange. */
  const gone = !routineItems(s).some((x) => x.id === id);
  const reading = readingOf(s, id);
  /* Either of them says what to ask a pharmacist. */
  const guide = guideOf(s, id);
  const read = reading !== null || guide !== null;
  const at = item.moment ? momentMeta(answers(s), item.moment) : null;
  return (
    <Page title={item.name} back={T.title} onBack={onBack} lead={ITEM.typed} aside={<ProductSlot id={id} />}>
      {gone ? (
        <Notice className="mt-5 pb-1!">
          <p>{T.removed}</p>
          <TextButton onPress={() => { addCustom(item.name); }}>{T.putBack}</TextButton>
        </Notice>
      ) : null}
      {reading ? <ReadingPage s={s} id={id} reading={reading} /> : guide ? <KindGuide s={s} id={id} guide={guide} /> : <p className={`mt-5 ${TYPE.secondary} text-ink!`}>{ITEM.typedLead}</p>}
      {read ? null : <MixedQuestions s={s} id={id} />}
      <Group title={ITEM.schedule}>
        <dl className="mt-1">
          {gone ? null : <InfoRow label={ITEM.time}>{at ? `${wall(at.time)} ${at.label}` : ITEM.none}</InfoRow>}
          <InfoRow label={ITEM.amount}>{item.verified ? item.amountText : <Unverified>{T.unverifiedAmount}</Unverified>}</InfoRow>
        </dl>
        {gone ? null : (
          <>
            {item.lifecycle === "active" ? <Moment s={s} id={id} today={today} /> : <p className={`mt-1 ${TYPE.secondary}`}>{item.lifecycle === "paused" ? ITEM.paused : ITEM.archived}</p>}
            <NameAmount key={item.name} s={s} id={id} />
          </>
        )}
      </Group>
      {gone ? null : <Group title={RELABEL.title}><Relabel s={s} id={id} /></Group>}
      {gone ? null : <Group title={PICTURE.title}><OwnPicture s={s} id={id} /></Group>}
      {read ? null : <Group title={ITEM.ask}><p className="mt-2">{ITEM.typedAsk}</p></Group>}
      <Group title={ITEM.overlap}><p className={`mt-2 ${TYPE.secondary}`}>{ITEM.typedOverlap}</p></Group>
      {gone ? null : (
        <>
          {today ? <PlanBlock s={s} id={id} today={today} /> : null}
        </>
      )}
      <SupplementHistory s={s} id={id} openCalendar={openCalendar} />
      {gone ? null : <Status s={s} id={id} onRemoved={onBack} />}
    </Page>
  );
}
