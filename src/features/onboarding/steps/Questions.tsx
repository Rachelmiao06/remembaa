"use client";
import { TextAction } from "@/components/ui";
import { answers, included } from "@/lib/day";
import { unchecked, WHY_LABEL, type WhyStarted } from "@/lib/profile";
import type { Ask } from "@/lib/supplements";
import { setMedAnswers, updateProfile, type State } from "@/lib/store";
import { COPY, subject, TRI } from "../content";
import { Frame, Headline, Options, Primary } from "../parts";

/** Step 4a. Prescription medicines, then only the follow-ups the list itself triggers. */
export function Meds({ s, progress, back, next }: { s: State; progress: number; back: () => void; next: () => void }) {
  const c = COPY.meds;
  const who = subject(s);
  const list = included(s);
  const namesFor = (ask: Ask) => list.filter((x) => x.questions.some((q) => q.ask === ask)).map((x) => s.items[x.id].name);
  const thinner = namesFor("thinner");
  const bp = namesFor("bp");
  const more = s.meds === "yes" || s.meds === "unsure";
  const left = unchecked(answers(s)).filter((t) => (thinner.length > 0 || !t.includes("抗凝")) && (bp.length > 0 || !t.includes("降压")));
  return (
    <Frame progress={progress} onBack={back} footer={<Primary onPress={next}>下一步</Primary>}>
      <Headline sub={c.why}>{c.title}</Headline>
      <section>
        <h2 className="font-display text-name font-black">{who}在吃医生开的药吗？</h2>
        <Options label="在吃医生开的药吗" value={s.meds} options={TRI}
          onPick={(v) => setMedAnswers({ meds: v, ...(v === "no" ? { thinner: null, bp: null } : {}) })} />
      </section>
      {more && thinner.length > 0 ? (
        <section className="mt-8">
          <p className="text-ink-soft">因为单子里有{thinner.join("和")}：</p>
          <h2 className="font-display text-name font-black">{c.thinner}</h2>
          <Options label={c.thinner} value={s.thinner} options={TRI} onPick={(v) => setMedAnswers({ thinner: v })} />
        </section>
      ) : null}
      {more && bp.length > 0 ? (
        <section className="mt-8">
          <p className="text-ink-soft">因为单子里有{bp.join("和")}：</p>
          <h2 className="font-display text-name font-black">{c.bp}</h2>
          <Options label={c.bp} value={s.bp} options={TRI} onPick={(v) => setMedAnswers({ bp: v })} />
        </section>
      ) : null}
      <div className="mt-8 border-t-(length:--hairline) border-ink pt-3 text-ink-soft">
        {left.length > 0 ? (
          <>
            <p>{c.left}</p>
            <ul>{left.map((t) => <li key={t}>· {t}</li>)}</ul>
          </>
        ) : null}
        {s.meds === null ? <p>{c.skipNote}</p> : null}
        <TextAction className="text-ink" onPress={() => { setMedAnswers({ meds: null, thinner: null, bp: null }); next(); }}>{c.skip}</TextAction>
      </div>
    </Frame>
  );
}

/** Step 4b. Why each one was started. Optional, and skippable for all in one tap. */
export function Why({ s, progress, back, next }: { s: State; progress: number; back: () => void; next: () => void }) {
  const c = COPY.why;
  const set = (id: string, v: string) => {
    const why = { ...s.profile.why };
    if (v) why[id] = v as WhyStarted; else delete why[id];
    updateProfile({ why });
  };
  return (
    <Frame progress={progress} onBack={back} footer={<Primary onPress={next}>下一步</Primary>}>
      <Headline sub={c.why}>{c.title}</Headline>
      <TextAction onPress={() => { updateProfile({ why: {} }); next(); }}>{c.skipAll}</TextAction>
      <ul className="mt-2 border-b-(length:--hairline) border-ink">
        {included(s).map((x) => (
          <li key={x.id} className="border-t-(length:--hairline) border-ink py-2">
            <label className="flex min-h-(--tap) items-center justify-between gap-4">
              <span className="font-display text-name font-black">{s.items[x.id].name}</span>
              <span className="relative shrink-0">
                <select value={s.profile.why[x.id] ?? ""} onChange={(e) => set(x.id, e.target.value)}
                  className="min-h-(--tap) appearance-none rounded-flat border-0 border-b-(length:--rule) border-dotted border-ink bg-transparent py-1 pr-6 pl-0 text-right text-body text-ink">
                  <option value="">{c.none}</option>
                  {(Object.keys(WHY_LABEL) as WhyStarted[]).map((k) => <option key={k} value={k}>{WHY_LABEL[k]}</option>)}
                </select>
                <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-0 -translate-y-1/2 text-meta">▾</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </Frame>
  );
}
