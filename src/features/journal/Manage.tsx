"use client";
// What the person can change about one supplement. Every write goes through the same store calls as before.
import { NOTES } from "@/features/planning/words";
import { askOnPatch } from "@/lib/plan-notices";
import { useState } from "react";
import { StatusMark } from "@/components/ui";
import { Button, FieldRow, Fold, Group, Notice, Picks, Segments, TextButton, TYPE, Unverified, css } from "@/features/secondary/controls";
import { FOOD_NAME, WHY_NAME } from "@/features/secondary/labels";
import { toLookUp } from "@/lib/combo";
import { isKnown, placementOf } from "@/lib/day";
import { panelOf } from "@/lib/label";
import type { WhyStarted } from "@/lib/profile";
import { moveItem, removeCustom, renameItem, updateItem, updateProfile, type State } from "@/lib/store";
import { byId, type Food } from "@/lib/supplements";
import { ITEM, LIFECYCLES, LIFECYCLE_LABEL, MOMENT_LABEL, T } from "./content";

const FOODS: Food[] = ["with", "empty", "any"];
const WHYS = Object.keys(WHY_NAME) as WhyStarted[];

/** The person copies what the label says. The app never proposes a number. "Checked" covers the count and the directions, never an ingredient. */
function CheckForm({ s, id, today }: { s: State; id: string; today: string | null }) {
  const item = s.items[id];
  const [amount, setAmount] = useState(String(item.amount));
  const [food, setFood] = useState<Food>(item.food);
  const [touched, setTouched] = useState(false);
  const look = today ? toLookUp(s, today, id) : [];
  const n = Number(amount);
  const ok = Number.isInteger(n) && n >= 1 && n <= 20;
  return (
    <>
      <p className={TYPE.secondary}>{ITEM.checkLead}</p>
      {look.length > 0 ? <Notice className="mt-3">{ITEM.look(look.join("、"))}</Notice> : null}
      <label className="mt-4 flex min-h-(--tap) items-center justify-between gap-4">
        <span>{ITEM.labelAmount(byId(id).unit)}</span>
        <input type="number" inputMode="numeric" min={1} max={20} value={amount} onChange={(e) => { setAmount(e.target.value); setTouched(true); }} className={`${css.field} w-[6rem] shrink-0 text-center lining-nums`} />
      </label>
      <p className="mt-4">{ITEM.labelFood}</p>
      <Picks single label={ITEM.labelFood} options={FOODS.map((f) => ({ id: f, label: FOOD_NAME[f] }))} value={[food]} onToggle={(f) => { setFood(f); setTouched(true); }} />
      <p aria-live="polite" className={`mt-4 ${TYPE.secondary}`}>
        {!ok ? ITEM.checkBad : item.verified && !touched ? <StatusMark status="confirmed">{ITEM.checkSaved}</StatusMark> : <Unverified>{T.unverifiedAmount}</Unverified>}
      </p>
      <Button disabled={!ok} onPress={() => { updateItem(id, { amount: n, food, verified: true }); setTouched(false); }} className="mt-3 w-full">{ITEM.checkSave}</Button>
    </>
  );
}

/** The amounts on the facts panel, copied by the person. Optional, and one at a time: what stays empty stays unknown. */
function PanelForm({ s, id, today }: { s: State; id: string; today: string }) {
  const saved = panelOf(s.items[id].panel);
  const [serving, setServing] = useState(saved ? String(saved.serving) : "");
  const [text, setText] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(saved?.amounts ?? {}).map(([k, v]) => [k, String(v)])));
  const [note, setNote] = useState<string | null>(null);
  const list = byId(id).ingredients;
  const save = () => {
    const n = Number(serving);
    if (!Number.isInteger(n) || n < 1 || n > 20) { setNote(ITEM.panelBadServing); return; }
    const filled = list.filter((i) => text[i.key]?.trim());
    const bad = filled.find((i) => !(Number(text[i.key]) > 0 && Number(text[i.key]) <= 100_000));
    if (bad) { setNote(ITEM.panelBad(bad.nameZh)); return; }
    if (!filled.length) { setNote(ITEM.panelNone); return; }
    updateItem(id, { panel: { serving: n, amounts: Object.fromEntries(filled.map((i) => [i.key, Number(text[i.key])])), on: today } });
    setNote(ITEM.panelSaved);
  };
  const row = (label: string, value: string, onChange: (v: string) => void, whole = false) => (
    <label key={label} className="mt-3 flex min-h-(--tap) items-center justify-between gap-4">
      <span className="min-w-0">{label}</span>
      <input type="text" inputMode={whole ? "numeric" : "decimal"} maxLength={8} value={value} onChange={(e) => { onChange(e.target.value.replace(/，|,/g, ".")); setNote(null); }} className={`${css.field} w-[6rem] shrink-0 text-center lining-nums`} />
    </label>
  );
  return (
    <>
      <p className={TYPE.secondary}>{ITEM.panelLead}</p>
      {row(ITEM.panelServing(byId(id).unit), serving, setServing, true)}
      {list.map((i) => row(ITEM.panelAmount(i.nameZh, ITEM.panelUnits[i.unit]), text[i.key] ?? "", (v) => setText({ ...text, [i.key]: v })))}
      <p aria-live="polite" className={`mt-3 ${TYPE.secondary}`}>{note}</p>
      <Button onPress={save} className="mt-2 w-full">{ITEM.panelSave}</Button>
      {saved ? <TextButton onPress={() => { updateItem(id, { panel: undefined }); setServing(""); setText({}); setNote(null); }}>{ITEM.panelClear}</TextButton> : null}
    </>
  );
}

/** Kept as a details element with this id: 我的补剂搭配 opens a page with ?check=1 and lands here. */
export function CheckBottle({ s, id, today, locked }: { s: State; id: string; today: string | null; locked?: boolean }) {
  const facts = !locked && today && byId(id).ingredients.length > 0;
  return (
    <>
    <Fold id="check-bottle" title={ITEM.check} summary={s.items[id].verified ? ITEM.checked : ITEM.checkOpen}>
      {locked ? <p className={TYPE.secondary}>{ITEM.checkLocked}</p> : <CheckForm s={s} id={id} today={today} />}
    </Fold>
    {facts ? <Fold id="facts-panel" title={ITEM.panel} summary={panelOf(s.items[id].panel) ? ITEM.panelDone : ITEM.panelOpen}><PanelForm s={s} id={id} today={today} /></Fold> : null}
    </>
  );
}

/** A typed supplement: its name, and the amount in the person's own words. Renaming keeps every record: the id does not change. */
export function NameAmount({ s, id }: { s: State; id: string }) {
  const item = s.items[id];
  const [name, setName] = useState(item.name);
  const [note, setNote] = useState<string | null>(null);
  const save = () => {
    const clean = name.trim();
    if (!clean) { setName(item.name); setNote(ITEM.nameEmpty); return; }
    if (clean === item.name) { setNote(null); return; }
    if (s.extras.includes(clean)) { setNote(ITEM.nameTaken); return; }
    renameItem(id, clean);
    setNote(ITEM.nameSaved);
  };
  return (
    <Fold id="check-bottle" title={ITEM.edit}>
      <FieldRow wide label={ITEM.name} note={ITEM.nameNote} max={24} value={name} onChange={(v) => { setName(v); setNote(null); }} />
      <p aria-live="polite" className={TYPE.secondary}>{note}</p>
      <Button quiet disabled={name.trim() === item.name} onPress={save} className="mt-1">{ITEM.nameSave}</Button>
      <div className="mt-4"><FieldRow wide label={ITEM.amountLabel} note={ITEM.typedAmountNote} max={24} placeholder={ITEM.amountHint} value={item.amountText ?? ""} onChange={(amountText) => updateItem(id, { amountText })} /></div>
    </Fold>
  );
}

/** Which moment of the day it sits in: only the moments the label allows. It moves a reminder, not what is taken. */
export function Moment({ s, id, today }: { s: State; id: string; today: string | null }) {
  const { current, options } = placementOf(s, id);
  if (options.length < 2) return current.length ? <p className={`mt-1 ${TYPE.meta}`}>{ITEM.fixed}</p> : null;
  return (
    <div className="mt-3">
      <p className={`mb-2 ${TYPE.secondary}`}>{current.length ? ITEM.momentNote : ITEM.momentFirst}</p>
      <Segments label={ITEM.moment} options={options.map((m) => ({ id: m, label: MOMENT_LABEL[m] }))} value={options.find((m) => current.includes(m)) ?? null} onChange={(m) => { if (today) moveItem(id, m, today); }} />
    </div>
  );
}

/** When it was started and why. Inside the plan where there is one, on its own where there is not. */
export function PersonalFields({ s, id, today }: { s: State; id: string; today: string | null }) {
  const p = s.profile;
  const why = p.why[id];
  const pick = (w: WhyStarted | null) => {
    const next = { ...p.why };
    if (w) next[id] = w; else delete next[id];
    updateProfile({ why: next });
  };
  return (
      <div className="mt-1">
        <FieldRow type="month" label={ITEM.started} value={p.startedOn[id] ?? ""} latest={today?.slice(0, 7)} onChange={(v) => updateProfile({ startedOn: { ...p.startedOn, [id]: v } })} />
        <Fold title={ITEM.why} summary={why ? WHY_NAME[why] : "未填写"}>
          <Picks single label={ITEM.why} options={WHYS.map((w) => ({ id: w, label: WHY_NAME[w] }))} value={why ? [why] : []} onToggle={pick} className="" />
          {why ? <TextButton onPress={() => pick(null)}>清除<span className="sr-only">：{ITEM.why}</span></TextButton> : null}
        </Fold>
      </div>
  );
}

/** Delete a typed supplement, after a second look. Its records are not touched. */
function Remove({ name, id, onRemoved }: { name: string; id: string; onRemoved?: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <TextButton onPress={() => setAsking(true)}>{T.remove}</TextButton>;
  return (
    <Notice className="mt-3">
      <div role="group" aria-label={T.remove}>
        <p role="status">{T.removeAsk(name)}</p>
        <TextButton onPress={() => { removeCustom(id); onRemoved?.(); }} className="mr-6 font-medium!">{T.removeYes}</TextButton>
        <TextButton onPress={() => setAsking(false)}>{T.removeNo}</TextButton>
      </div>
    </Notice>
  );
}

export function Status({ s, id, onRemoved }: { s: State; id: string; onRemoved?: () => void }) {
  const [newBottle, setNewBottle] = useState(false);
  const p = s.profile;
  const life = p.lifecycle[id] ?? "active";
  const last = p.pauses?.[id]?.at(-1);
  const held = life === "paused" && last && !last.to ? last : null;
  return (
    <Group title={ITEM.status}>
      <div className="mt-3"><Segments label={ITEM.status} options={LIFECYCLES.map((l) => ({ id: l, label: LIFECYCLE_LABEL[l] }))} value={life} onChange={(l) => updateProfile({ lifecycle: { ...p.lifecycle, [id]: l } })} /></div>
      <p aria-live="polite" className={`mt-2 ${TYPE.secondary}`}>{life === "active" ? ITEM.statusActive : life === "paused" ? ITEM.statusPaused : ITEM.statusArchived}</p>
      {held ? <FieldRow type="date" label={NOTES.askOnLabel} note={NOTES.askOnNote} value={held.askOn ?? ""} onChange={(d) => updateProfile(askOnPatch(s, id, d))} /> : null}
      {isKnown(id) ? (
        <div className="mt-3">
          <TextButton onPress={() => { updateItem(id, { verified: false, backPhoto: false, panel: undefined }); setNewBottle(true); }}>{ITEM.newBottle}</TextButton>
          <p aria-live="polite" className={TYPE.meta}>{newBottle && !s.items[id].verified ? ITEM.newBottleDone : ITEM.newBottleNote}</p>
        </div>
      ) : <Remove name={s.items[id].name} id={id} onRemoved={onRemoved} />}
    </Group>
  );
}
