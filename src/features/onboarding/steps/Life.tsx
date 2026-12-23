"use client";
import { PenCheckbox, Sheep } from "@/components/ui";
import { update, type State } from "@/lib/store";
import { COPY } from "../content";
import { Frame, Headline, Primary } from "../parts";

const TIME = "mt-1 block w-full min-h-(--tap) rounded-flat border-0 border-b-(length:--rule) border-ink bg-transparent p-0 font-display text-amount font-black tracking-time lining-nums disabled:text-ink-soft disabled:border-dotted";

/** Step 5. Two meals and one habit. Nothing more. */
export function Life({ s, progress, back, next }: { s: State; progress: number; back: () => void; next: () => void }) {
  const c = COPY.life;
  return (
    <Frame progress={progress} onBack={back} footer={<Primary onPress={next}>{c.next}</Primary>}>
      <Headline sub={c.why}>{c.title}</Headline>
      <div className="grid grid-cols-2 gap-6">
        <label>
          <span className="type-kicker">{c.breakfast}</span>
          <input type="time" value={s.breakfast} disabled={s.skipsBreakfast} onChange={(e) => e.target.value && update({ breakfast: e.target.value })} className={TIME} />
        </label>
        <label>
          <span className="type-kicker">{c.dinner}</span>
          <input type="time" value={s.dinner} onChange={(e) => e.target.value && update({ dinner: e.target.value })} className={TIME} />
        </label>
      </div>
      <div className="mt-6 flex items-center gap-2">
        <PenCheckbox id="skips" state={s.skipsBreakfast ? "taken" : "empty"} label={c.skips} onPress={() => update({ skipsBreakfast: !s.skipsBreakfast })} />
        <label htmlFor="skips">
          <span className="font-medium">{c.skips}</span>
          {s.skipsBreakfast ? <span className="block text-ink-soft">{c.skipsNote}</span> : null}
        </label>
      </div>
    </Frame>
  );
}

/** The honest hand-off: a person checks in the real product; here it is instant sample data. */
export function Handoff({ progress, back, next }: { progress: number; back: () => void; next: () => void }) {
  const c = COPY.handoff;
  return (
    <Frame progress={progress} onBack={back} footer={<Primary onPress={next}>{c.next}</Primary>}>
      <Sheep pose="note" title="慢慢拿着铅笔，在核对" className="mt-6 mb-8" />
      <Headline sub={c.body}>{c.title}</Headline>
      <ol className="border-b-(length:--hairline) border-ink">
        {c.lines.map((t, i) => (
          <li key={t} className="flex min-h-[52px] items-center gap-4 border-t-(length:--hairline) border-ink">
            <span className="type-latin w-5">{i + 1}</span>
            <span>{t}</span>
          </li>
        ))}
      </ol>
    </Frame>
  );
}
