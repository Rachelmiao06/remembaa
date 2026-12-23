"use client";
import { PenCheckbox, TextAction } from "@/components/ui";
import { updateProfile, type State } from "@/lib/store";
import { COPY, subject } from "../content";
import { FIELD, Frame, Headline, Primary } from "../parts";

/** Step 7. Three optional things after the routine is confirmed. None of them blocks. */
export function Extras({ s, done }: { s: State; done: () => void }) {
  const c = COPY.extras;
  const p = s.profile;
  const other = s.who === "other";
  return (
    <Frame progress={1} aside={<TextAction onPress={done}>{c.later}</TextAction>}
      footer={<Primary onPress={done}>{c.done}</Primary>}>
      <Headline sub={c.sub}>{c.title}</Headline>

      <section className="grid grid-cols-[48px_1fr] gap-x-3 border-t-(length:--hairline) border-ink py-4">
        <PenCheckbox id="ex-remind" state={p.remindersOn ? "taken" : "empty"} label={c.remind} onPress={() => updateProfile({ remindersOn: !p.remindersOn })} />
        <div>
          <label htmlFor="ex-remind" className="block pt-2 font-display text-name font-black">{c.remind}</label>
          <p className="mt-1 text-ink-soft">{c.remindNote}</p>
        </div>
      </section>

      <section className="grid grid-cols-[48px_1fr] gap-x-3 border-t-(length:--hairline) border-ink py-4">
        <PenCheckbox id="ex-share" state={p.sharing.on ? "taken" : "empty"} label={c.share} onPress={() => updateProfile({ sharing: { ...p.sharing, on: !p.sharing.on } })} />
        <div>
          <label htmlFor="ex-share" className="block pt-2 font-display text-name font-black">{c.share}</label>
          <p className="mt-1 text-ink-soft">{c.shareNote}</p>
          {p.sharing.on ? (
            <label className="mt-3 block">
              <span>{c.shareLabel}</span>
              <input value={p.sharing.withName} onChange={(e) => updateProfile({ sharing: { ...p.sharing, withName: e.target.value } })} placeholder={c.sharePlaceholder} className={FIELD} />
            </label>
          ) : null}
        </div>
      </section>

      <section className="-mx-5 bg-blue px-5 pt-5 pb-6">
        <label htmlFor="ex-note" className="block font-display text-name font-black">{other ? `给${subject(s)}${c.noteOther}` : c.noteSelf}</label>
        <p className="mt-1">会出现在今天那一页的最上面。只存在这部手机上。</p>
        <textarea id="ex-note" rows={2} value={p.familyNote} onChange={(e) => updateProfile({ familyNote: e.target.value })} placeholder={c.notePlaceholder}
          className="mt-3 block w-full resize-none rounded-flat border-(length:--rule) border-ink bg-surface px-3 py-2 text-body placeholder:text-ink-soft" />
      </section>
    </Frame>
  );
}
