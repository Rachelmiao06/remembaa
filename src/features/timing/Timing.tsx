"use client";
// What a supplement is taken for, asked on Today only where the answer can change its time, and the time that answer speaks for.
// Nothing in a day that was confirmed moves before 挪过去 is pressed.
import { Notice, Picks, TextButton, TYPE } from "@/features/secondary/controls";
import { answers, momentMeta } from "@/lib/day";
import { choicesFor, offerFor, purposePatch, timedBy, toAsk } from "@/lib/first-day";
import { wall } from "@/lib/night";
import { moveItem, update, updateItem, type State } from "@/lib/store";
import { TIMING_TEXT as c } from "./content";

function Offer({ s, id, today }: { s: State; id: string; today: string }) {
  const aim = offerFor(s, id);
  if (!aim) return null;
  const m = momentMeta(answers(s), aim.moment), { name } = s.items[id];
  return (
    <>
      <h2 className={`${TYPE.name} lining-nums`}>{c.offer(name, m.label.split("，")[0], wall(m.time))}</h2>
      <p className={`mt-0.5 ${TYPE.secondary} text-ink!`}>{aim.reason}</p>
      <TextButton onPress={() => { moveItem(id, aim.moment, today); updateItem(id, { timeOffer: false }); }} className="mr-6 font-medium!">{c.move}<span className="sr-only">：{name}</span></TextButton>
      <TextButton onPress={() => updateItem(id, { timeOffer: false })}>{c.keep}<span className="sr-only">：{name}</span></TextButton>
    </>
  );
}

const Choices = ({ s, id, className }: { s: State; id: string; className?: string }) => (
  <Picks single label={c.ask(s.items[id].name)} options={choicesFor(s, id)} value={s.items[id].purpose ? [s.items[id].purpose] : []} onToggle={(v) => update((st) => purposePatch(st, id, v))} className={className} />
);

/** On Today: one supplement at a time, first the question, then its time. */
export function TimingNote({ s, today }: { s: State; today: string }) {
  const id = toAsk(s);
  if (!id) return null;
  const offer = offerFor(s, id);
  return (
    <section aria-label={c.ask(s.items[id].name)} aria-live="polite">
      <Notice>
        {offer ? <Offer s={s} id={id} today={today} /> : (
          <>
            <h2 className={TYPE.name}>{c.ask(s.items[id].name)}</h2>
            <p className={`mt-0.5 ${TYPE.secondary} text-ink!`}>{c.why}</p>
            <Choices s={s} id={id} />
          </>
        )}
      </Notice>
    </section>
  );
}

/** In what the person can change about one supplement. */
export function PurposeField({ s, id, today }: { s: State; id: string; today: string | null }) {
  return (
    <div className="mt-4">
      <p className={TYPE.secondary}>{c.title}</p>
      <Choices s={s} id={id} className="mt-2" />
      {s.items[id].purpose && !timedBy(s, id) ? <p className={`mt-2 ${TYPE.meta}`}>{c.own}</p> : null}
      {today && offerFor(s, id) ? <Notice className="mt-3"><Offer s={s} id={id} today={today} /></Notice> : null}
    </div>
  );
}
