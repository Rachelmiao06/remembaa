"use client";
// 用药与健康状况: the medicine questions and 近况, both optional. An unanswered question stays unanswered, never "no".
// 近况 is private. Nothing here changes a time, an amount or a reminder.
import { useEffect, useRef } from "react";
import { FieldRow, Group, NavRow, Page, Picks, Segments, SwitchRow, TextButton, TYPE } from "@/features/secondary/controls";
import { BACK, CONTEXT_NAME } from "@/features/secondary/labels";
import { COMBO, CONTEXT } from "@/features/planning/content";
import { CONTEXT_KEYS, type ContextKey } from "@/lib/plan";
import { contextOf, contextPatch, routineView } from "@/lib/planning-view";
import { setMedAnswers, updateProfile, type State } from "@/lib/store";
import { HEALTH, MED_QUESTIONS, TRIS, TRI_LABEL } from "./content";
import { ReviewNotice } from "./ReviewNotice";

/** What was not compared because a question is open. The same three cases as `unchecked` in src/lib/profile.ts. */
function gaps(s: State): string | null {
  if (s.meds === null) return HEALTH.gapAll;
  if (s.meds === "no") return null;
  const open = [s.thinner === null ? HEALTH.thinner : "", s.bp === null ? HEALTH.bp : ""].filter(Boolean);
  return open.length ? HEALTH.gapSome(open.join("和")) : null;
}

export type HealthPart = "medicines" | "context";

export function Health({ s, today, part, onBack, openReview, openItem }: { s: State; today: string | null; part?: HealthPart; onBack: () => void; openReview: () => void; openItem: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const ready = today !== null;
  /* Sent here for one of the two: that heading is brought up and gets the focus. */
  useEffect(() => {
    if (!part || !ready) return;
    const t = window.setTimeout(() => {
      const el = box.current?.querySelector<HTMLElement>(`#health-${part}`);
      el?.scrollIntoView({ block: "start" });
      el?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    }, 120);
    return () => window.clearTimeout(t);
  }, [part, ready]);

  const follow = s.meds === "yes" || s.meds === "unsure";
  const c = contextOf(s);
  const chosen = CONTEXT_KEYS.filter((k) => c[k]);
  const found = today && chosen.length ? routineView(s, today)?.circumstances.length ?? 0 : 0;
  const gap = gaps(s);
  const put = <K extends ContextKey>(key: K, data: Parameters<typeof contextPatch<K>>[2]) => { if (today) updateProfile(contextPatch(s, key, data, today)); };
  const toggle = (key: ContextKey) => {
    if (c[key]) put(key, null);
    else if (key === "newMedication" || key === "newConcern") put(key, { text: "" });
    else put(key, {});
  };
  const updated = (k: ContextKey) => <p className={`mt-4 ${TYPE.body} font-medium!`}>{CONTEXT_NAME[k]}<span className={`ml-2 ${TYPE.meta} lining-nums`}>{CONTEXT.updated(c[k]?.updatedOn ?? "")}</span></p>;
  return (
    <div ref={box}>
      <Page title={HEALTH.title} back={BACK} onBack={onBack} lead={HEALTH.lead}>
        <ReviewNotice s={s} openItem={openItem} />
        <Group id="health-medicines" title={HEALTH.meds} className="pt-7!">
          {MED_QUESTIONS.filter((q) => q.key === "meds" || follow).map((q) => (
            <div key={q.key} className="mt-5">
              <div className="flex items-start justify-between gap-3 pb-2">
                <p className={TYPE.body}>{q.ask}<span className={`block ${TYPE.meta}`}>{q.why}</span></p>
                {s[q.key] ? <TextButton onPress={() => setMedAnswers({ [q.key]: null })} className="-my-2 shrink-0">{HEALTH.clear}<span className="sr-only">：{q.ask}</span></TextButton> : <span className={`shrink-0 pt-0.5 ${TYPE.meta}`}>{HEALTH.unanswered}</span>}
              </div>
              <Segments label={q.ask} options={TRIS.map((id) => ({ id, label: TRI_LABEL[id] }))} value={s[q.key]} onChange={(v) => setMedAnswers({ [q.key]: v })} />
            </div>
          ))}
          <p aria-live="polite" className={`mt-4 ${TYPE.secondary}`}>{gap ?? HEALTH.answered}</p>
        </Group>
        {today ? (
          <Group id="health-context" title={CONTEXT.head} note={CONTEXT.lead}>
            <Picks label={CONTEXT.head} options={CONTEXT_KEYS.map((k) => ({ id: k, label: CONTEXT_NAME[k] }))} value={chosen} onToggle={toggle} />
            {c.menstruation ? (
              <>
                {updated("menstruation")}
                <SwitchRow label={CONTEXT.significant} note={CONTEXT.significantNote} on={Boolean(c.menstruation.significantChange)} onChange={(significantChange) => put("menstruation", { note: c.menstruation?.note, significantChange })} />
                <FieldRow wide label={CONTEXT.menstruationNote} max={60} value={c.menstruation.note ?? ""} onChange={(note) => put("menstruation", { note, significantChange: c.menstruation?.significantChange })} />
              </>
            ) : null}
            {(["pregnancy", "planningPregnancy", "breastfeeding"] as const).map((k) => (c[k] ? <div key={k}>{updated(k)}</div> : null))}
            {c.newMedication ? <>{updated("newMedication")}<FieldRow wide label={CONTEXT.medicine} max={60} placeholder={CONTEXT.medicineHint} value={c.newMedication.text} onChange={(text) => put("newMedication", { text })} /></> : null}
            {c.upcomingSurgery ? <>{updated("upcomingSurgery")}<FieldRow type="date" label={CONTEXT.surgery} value={c.upcomingSurgery.date ?? ""} onChange={(date) => put("upcomingSurgery", date ? { date } : {})} /></> : null}
            {c.newConcern ? <>{updated("newConcern")}<FieldRow wide label={CONTEXT.concern} note={CONTEXT.concernHint} max={60} value={c.newConcern.text} onChange={(text) => put("newConcern", { text })} /></> : null}
            <p aria-live="polite" className={`mt-4 ${TYPE.secondary}`}>{chosen.length ? CONTEXT.result(found) : null}</p>
          </Group>
        ) : null}
        <Group className="pt-5!"><NavRow label={COMBO.title} note={HEALTH.review} onPress={openReview} /></Group>
      </Page>
    </div>
  );
}
