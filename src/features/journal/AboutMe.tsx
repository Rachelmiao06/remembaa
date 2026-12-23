"use client";
import { useState } from "react";
import Link from "next/link";
import { Sheet, TextAction } from "@/components/ui";
import { answers, previewReminder } from "@/lib/day";
import { unchecked } from "@/lib/profile";
import type { Tri } from "@/lib/schedule";
import { setMedAnswers, update, updateProfile, type State } from "@/lib/store";
import { GOALS, MED_QUESTIONS, REMIND, TRIS, TRI_LABEL, T } from "./content";
import { Block, Choice, Choices, Field, INPUT, SubView, ViewTitle, useClock } from "./parts";

function Goals({ s }: { s: State }) {
  const [draft, setDraft] = useState("");
  const goals = s.profile.goals;
  const toggle = (g: string) => updateProfile({ goals: goals.includes(g) ? goals.filter((x) => x !== g) : [...goals, g] });
  const add = () => { const g = draft.trim(); if (g && !goals.includes(g)) updateProfile({ goals: [...goals, g] }); setDraft(""); };
  return (
    <Block title="想照顾好的事">
      <p className="mt-[14px] text-ink-soft">选不选都行。它只帮手记知道你在意什么，不会变成任务。</p>
      <Choices label="想照顾好的事">
        {[...GOALS, ...goals.filter((g) => !GOALS.includes(g))].map((g) => <Choice key={g} on={goals.includes(g)} onPress={() => toggle(g)}>{g}</Choice>)}
      </Choices>
      <Field label="别的，用自己的话写">
        <input type="text" value={draft} maxLength={20} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") add(); }} className={INPUT} />
      </Field>
      <TextAction onPress={add}>加上这一条</TextAction>
    </Block>
  );
}

/** One reminder as it would read: when, then its own title and body from the reminder rules. */
function PreviewCard({ s, privacy, now }: { s: State; privacy: boolean; now: { date: string; time: string } }) {
  const found = previewReminder(s, now, privacy);
  const chosen = s.profile.reminderPrivacy === privacy;
  return (
    <div className="mt-4 border-(length:--rule) border-ink px-4 pt-2 pb-3">
      <p className="flex items-baseline justify-between gap-3">
        <span className="type-kicker">{privacy ? REMIND.previewPrivate : REMIND.previewNormal}</span>
        <span className="type-status text-ink-soft">{chosen ? REMIND.previewNow : ""}</span>
      </p>
      {found ? (
        <>
          <p className="type-latin mt-1 text-ink-soft">{REMIND.when(found.day, found.reminder.at)}</p>
          <p className="font-display text-lede font-black">{found.reminder.title}</p>
          <p>{found.reminder.body}</p>
        </>
      ) : <p className="mt-1 text-ink-soft">{REMIND.previewNone}</p>}
    </div>
  );
}

/** Reminder settings. Delivery is simulated, and every line here says so. */
function Reminders({ s }: { s: State }) {
  const p = s.profile;
  const now = useClock();
  const [preview, setPreview] = useState(false);
  return (
    <Block title="提醒">
      <Choices label="提醒">
        <Choice on={p.remindersOn} onPress={() => updateProfile({ remindersOn: true })}>想要提醒</Choice>
        <Choice on={!p.remindersOn} onPress={() => updateProfile({ remindersOn: false })}>先不用</Choice>
      </Choices>
      <p className="mt-2 text-ink-soft">{REMIND.honest}{p.remindersOn ? null : REMIND.off}</p>
      <p className="mt-3"><Link href="/alarm-poc" className="inline-flex min-h-(--tap) items-center font-medium text-ink underline decoration-1 underline-offset-[4px]">{REMIND.phone}</Link></p>
      <p className="text-ink-soft">{REMIND.phoneNote}</p>
      {p.remindersOn ? (
        <>
          <p className="mt-5 font-medium">{REMIND.privacyHead}</p>
          <Choices label={REMIND.privacyHead}>
            <Choice on={!p.reminderPrivacy} onPress={() => updateProfile({ reminderPrivacy: false })}>{REMIND.privacyOff}</Choice>
            <Choice on={p.reminderPrivacy} onPress={() => updateProfile({ reminderPrivacy: true })}>{REMIND.privacyOn}</Choice>
          </Choices>
          <p className="mt-2 text-ink-soft">{REMIND.privacyNote}</p>
          <Field label={REMIND.quietLabel} hint={REMIND.quietHint}>
            <input type="time" value={p.quietAfter} onChange={(e) => { if (e.target.value) updateProfile({ quietAfter: e.target.value }); }} className={`${INPUT} w-[160px]!`} />
          </Field>
          <p className="mt-3"><TextAction onPress={() => setPreview(true)}>{REMIND.preview}</TextAction></p>
          <Sheet open={preview} onClose={() => setPreview(false)} title={REMIND.previewTitle}>
            <p className="text-ink-soft">{REMIND.previewLead}</p>
            {preview && now ? (
              <>
                <PreviewCard s={s} privacy={false} now={now} />
                <PreviewCard s={s} privacy={true} now={now} />
              </>
            ) : null}
          </Sheet>
        </>
      ) : null}
    </Block>
  );
}

function Medicines({ s }: { s: State }) {
  const value: Record<"meds" | "thinner" | "bp", Tri | null> = { meds: s.meds, thinner: s.thinner, bp: s.bp };
  const gaps = unchecked(answers(s));
  const follow = s.meds === "yes" || s.meds === "unsure";
  return (
    <section className="px-5 pt-[30px]">
      <details className="border-y-(length:--hairline) border-ink">
        <summary className="flex min-h-(--tap) cursor-pointer items-center font-display text-lede font-black">在吃的药（想说再说）</summary>
        <div className="pb-5">
          <p className="text-ink-soft">这几问只存在这台手机上，哪儿也不去。每一问都可以不答；不答的话，下面会写明哪些没检查。</p>
          {MED_QUESTIONS.filter((q) => q.key === "meds" || follow).map((q) => (
            <div key={q.key} className="mt-5">
              <p className="font-medium">{q.ask}</p>
              <p className="text-small text-ink-soft">为什么问：{q.why}</p>
              <Choices label={q.ask}>
                {TRIS.map((t) => <Choice key={t} on={value[q.key] === t} onPress={() => setMedAnswers({ [q.key]: t })}>{TRI_LABEL[t]}</Choice>)}
                <Choice on={value[q.key] === null} onPress={() => setMedAnswers({ [q.key]: null })}>先不回答</Choice>
              </Choices>
            </div>
          ))}
          <div aria-live="polite" className="mt-5">
            {gaps.length ? (
              <>
                <p className="type-kicker">现在没检查的</p>
                <ul className="mt-1 text-ink-soft">{gaps.map((g) => <li key={g}>· {g}</li>)}</ul>
              </>
            ) : <p className="text-ink-soft">这几问都答了。每样补剂该带去问药师的事，写在它自己的那一篇里。</p>}
          </div>
        </div>
      </details>
    </section>
  );
}

function Review({ s }: { s: State }) {
  const ids = s.profile.needsReview.filter((id) => s.items[id]);
  if (ids.length === 0) return null;
  return (
    <Block title={T.reviewHead}>
      <p className="mt-[14px] text-ink-soft">{T.reviewNote}</p>
      <ul>
        {ids.map((id) => (
          <li key={id} className="flex items-baseline justify-between gap-4 border-b-(length:--hairline) border-line-soft">
            <span className="font-display text-lede font-black">{s.items[id].name}</span>
            <TextAction onPress={() => updateProfile({ needsReview: s.profile.needsReview.filter((x) => x !== id) })}>{T.reviewDone}<span className="sr-only">：{s.items[id].name}</span></TextAction>
          </li>
        ))}
      </ul>
    </Block>
  );
}

export function AboutMe({ s, onBack }: { s: State; onBack: () => void }) {
  const p = s.profile;
  return (
    <SubView onBack={onBack}>
      <ViewTitle kicker="我的手记">{T.about}</ViewTitle>
      <p className="px-[26px] pt-[22px] text-center font-display text-tab leading-[1.6]">改了就算数，不用按保存。都只留在这台手机上。</p>

      <Block title="怎么称呼">
        <p className="mt-5 font-medium">这份手记是给谁的</p>
        <Choices label="这份手记是给谁的">
          <Choice on={s.who === "self"} onPress={() => update({ who: "self" })}>我自己</Choice>
          <Choice on={s.who === "other"} onPress={() => update({ who: "other" })}>帮家人记</Choice>
        </Choices>
        <Field label="喜欢被怎么叫" hint={s.who === "other" ? "“今天”打招呼会用这个称呼。" : "给自己用的时候，先用不上。"}>
          <input type="text" value={s.callName} maxLength={12} onChange={(e) => update({ callName: e.target.value })} className={INPUT} />
        </Field>
      </Block>

      <Block title="吃饭的时间">
        <p className="mt-[14px] text-ink-soft">随餐吃的那几样，跟着这两个时间走。</p>
        <div className="grid grid-cols-2 gap-x-4">
          <Field label="早饭"><input type="time" value={s.breakfast} disabled={s.skipsBreakfast} onChange={(e) => { if (e.target.value) update({ breakfast: e.target.value }); }} className={`${INPUT} disabled:text-ink-soft`} /></Field>
          <Field label="晚饭"><input type="time" value={s.dinner} onChange={(e) => { if (e.target.value) update({ dinner: e.target.value }); }} className={INPUT} /></Field>
        </div>
        <Choices label="早饭">
          <Choice on={s.skipsBreakfast} onPress={() => update({ skipsBreakfast: !s.skipsBreakfast })}>不怎么吃早饭</Choice>
        </Choices>
      </Block>

      <Goals s={s} />

      <Reminders s={s} />

      <Block title="今天懂一点">
        <Choices label="今天懂一点">
          <Choice on={p.tipsOn} onPress={() => updateProfile({ tipsOn: true })}>每天来一条</Choice>
          <Choice on={!p.tipsOn} onPress={() => updateProfile({ tipsOn: false })}>不用了</Choice>
        </Choices>
        <p className="mt-2 text-ink-soft">“今天”里的一小段：关于你在吃的东西，一次只讲一点。</p>
      </Block>

      <Medicines s={s} />
      <Review s={s} />
    </SubView>
  );
}
