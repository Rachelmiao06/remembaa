"use client";
// Prototype state. Everything stays in this browser (localStorage). Nothing is sent anywhere.
import { useSyncExternalStore } from "react";
import { SUPPLEMENTS, type Food, type MomentId } from "./supplements.ts";
import type { Tri } from "./schedule.ts";
import type { Aim, Purpose } from "./timing.ts";
import { clear, dateKey, record, type IntakeLog, type IntakeMark, type Slot } from "./intake.ts";
import { initialProfile, reviewAfterChange, type Profile } from "./profile.ts";
import type { MomentLedger, Now, Reminder, ReminderLedger, SnoozeChoice } from "./reminders.ts";
import { addPicked, adoptExtras, afterChange, closeReminder, deliverDue, keepRoutineFacts, moveSupplement, pastFromDates, placeCustom, renameIn, routineItems, settleRecords, slotsOn, snoozeMoment, timesADay, versionsOf } from "./day.ts";
import { withVersion } from "./plan-schedule.ts";
import { secondName } from "./duplicates.ts";
import { keepAside, parseSaved, type Recovery } from "./recovery.ts";
import { onWake } from "./wake.ts";
import { clearPhotos } from "./photos.ts";
import { setupStepOf, type SetupStep } from "./resume.ts";
import type { FromLabel } from "./label-directions.ts";
import type { SeenOnPhoto } from "./find-bottles.ts";
import { frozen, labelOf, sameLabel, type ConfirmedBottle, type Identified, type KeptFacts, type PanelRead, type Picked, type SavedLabel } from "./label.ts";

export type View =
  | "capture" | "confirm" | "who" | "context" | "preparing"
  | "routine" | "card" | "today" | "alert" | "remind" | "notsure" | "done";

export type ItemState = {
  name: string;
  included: boolean;
  sure: boolean;
  backPhoto: boolean;
  verified: boolean;
  amount: number;
  food: Food;
  since: string;
  /**
   * True for a supplement the person typed in themselves. Nothing about it was looked up:
   * `amount` stays 0 and `food` stays "any" as "not known", never as a direction.
   */
  custom?: boolean;
  /** Typed supplement only: the moment the person chose. null: not placed yet, and the app does not place it. */
  moment?: MomentId | null;
  /** Typed supplement taken more than once a day: its other moments. Read with `momentsOf`, written with `withMoments` (day.ts). */
  also?: MomentId[];
  /** Typed supplement only: how many times a day, when the person said it. Left out: the checked label says it (`perDayOf`). */
  perDay?: number;
  /** Typed supplement only: the amount in the person's own words. Empty: "as the bottle says". */
  amountText?: string;
  /** Only in data saved before `State.past`: the day it joined the routine, and the day it was last taken out. `hydrate` turns both into `past`. */
  addedOn?: string;
  leftOn?: string;
  /**
   * What the answer "想改善某个问题" was about (an id in src/lib/explain.ts), or "skipped" when the question
   * was put aside. The answer itself is `profile.why`. Only the order of an explanation depends on it.
   */
  whyDetail?: string;
  /** Typed supplement that was found by search or barcode. Three separate things, see label.ts. None of them says anything about `verified`. */
  identified?: Identified;
  label?: SavedLabel;
  bottle?: ConfirmedBottle;
  /** Typed supplement only: the person's own picture of it, a key in lib/photos.ts. The photo itself stays in this browser's IndexedDB. */
  photoId?: string;
  /** The piece of the photo that picture was cut from, also a key in lib/photos.ts. */
  originalId?: string;
  /** Typed supplement only: what was read of the bottle on a photo. It names no package and confirms nothing. */
  seen?: SeenOnPhoto;
  /** What the label said when the amount was checked. The amount above is the person's own, and may be another. */
  fromLabel?: FromLabel;
  /** Typed supplement only: the app proposed `moment`, and this is why. Gone as soon as the person moves it. */
  proposed?: string;
  /** What it is taken for, asked only where that can change the time (src/lib/timing.ts). */
  purpose?: Purpose;
  /** Sample only: the time that answer gave in the setup. */
  aim?: Aim;
  /** true: that answer came after the setup, so its time is offered and moves nothing until it is accepted. false: the offer was answered. */
  timeOffer?: boolean;
  /** Sample only: the label facts as they were when it joined the routine. */
  kept?: KeptFacts;
  /** Sample only: amounts the person copied from the facts panel. Read with `panelOf`; a new bottle clears it. */
  panel?: PanelRead;
};

/** What the routine consisted of on the days before `until` (and from the entry before it on). */
export type PastList = { until: string; slots: Slot[] };

export type DoseMark = "taken" | "skipped";

/** A reminder now on screen: when it was shown, and the moment's ledger as it was just before. */
export type OpenReminder = { at: string; before: MomentLedger | null };

/** What the reminder rules did on one day. Another day starts empty: nothing carries over. */
export type ReminderDay = {
  date: string;
  ledger: ReminderLedger;
  open: Partial<Record<MomentId, OpenReminder>>;
};

export type State = {
  view: View;
  cardId: string | null;
  momentId: MomentId | null;
  remindIndex: number;
  photo: "none" | "sample" | "own";
  /** The five samples by their id, and every typed supplement under a stable id of its own ("extra-1", …). */
  items: Record<string, ItemState>;
  /** Names of the typed supplements in the list, in order. Appending a name here is enough: `adoptExtras` gives it an item. */
  extras: string[];
  who: "self" | "other" | null;
  callName: string;
  meds: Tri | null;
  medsNote: string;
  thinner: Tri | null;
  bp: Tri | null;
  breakfast: string;
  dinner: string;
  skipsBreakfast: boolean;
  /** The usual bedtime, "23:00" or "00:30". Left out: it was not given. */
  bedtime?: string | null;
  overrides: Record<string, MomentId>;
  log: Record<string, DoseMark>;
  /** Per day, per supplement: what was recorded and when. */
  intake: IntakeLog;
  profile: Profile;
  /** True once the first-time flow ended with a confirmed routine. */
  onboarded: boolean;
  /** The screen of the first-time flow last looked at, so that leaving in the middle picks up there. null: not begun, or saved before this was kept. */
  setupStep: SetupStep | null;
  /** True while the sample is being tried out (`enterDemo`). Never part of the saved records. */
  demo: boolean;
  /** The day the routine began, YYYY-MM-DD. Set once, when the first-time flow ends. Earlier days had nothing scheduled. */
  routineSince: string | null;
  /** Earlier lists, oldest first, one for every day the routine changed. Kept by `update`; read through `slotsOn`. */
  past: PastList[];
  /** The reminder ledger of one day (simulated delivery only). */
  reminderDay: ReminderDay | null;
  /** Set when the saved records could not be read; the raw text was kept. null once the notice is put away. */
  recovery: Recovery | null;
  /** iPhone app only: the notification answers already in `intake`, by number, so that each counts once (src/native/merge.ts). */
  phoneSeen?: string[];
  /** iPhone app only: the offer to turn reminders on was declined on this phone. Not asked again. */
  phoneOfferOff?: boolean;
  /** True while changes cannot be written to this device. Never saved itself. */
  saveFailed: boolean;
  /** Which defaults the saved data was made with. Absent before 2: the form of address was then "妈" until it was changed. */
  schema: number;
  /** The day a backup file was last made. */
  backedUpOn?: string | null;
};

const SCHEMA = 2;
const KEY = "pill-reminder-prototype-v1";
/** What was here before a backup was brought in, so that it can be taken back. */
const BEFORE_KEY = `${KEY}.before-restore`;
/**
 * The demo lives in sessionStorage, under a key of its own: it survives a refresh, belongs to one tab, and is
 * gone when the app is closed. While it is on, nothing is read from or written to KEY.
 */
const DEMO_KEY = "pill-reminder-demo-v1";

function initial(): State {
  return {
    view: "capture",
    cardId: null,
    momentId: null,
    remindIndex: 0,
    photo: "none",
    items: Object.fromEntries(
      SUPPLEMENTS.map((s) => [
        s.id,
        { name: s.nameZh, included: true, sure: !s.uncertain, backPhoto: false, verified: false, amount: s.amount, food: s.food, since: "" },
      ]),
    ),
    extras: [],
    who: null,
    callName: "妈妈",
    meds: null,
    medsNote: "",
    thinner: null,
    bp: null,
    breakfast: "08:00",
    dinner: "18:30",
    skipsBreakfast: false,
    overrides: {},
    log: {},
    intake: {},
    profile: initialProfile(),
    onboarded: false,
    setupStep: null,
    demo: false,
    routineSince: null,
    past: [],
    reminderDay: null,
    recovery: null,
    saveFailed: false,
    schema: SCHEMA,
  };
}

/**
 * Saved data from any earlier version, with today's defaults filled in.
 * A routine saved before its start day was kept is taken to begin at its first record, or today.
 */
export function hydrate(saved: Partial<State>, today: string): State {
  const base = initial();
  const next: State = { ...base, ...saved, items: { ...base.items, ...saved.items }, profile: { ...initialProfile(), ...saved.profile } };
  if (saved.schema === undefined && next.callName === "妈") next.callName = base.callName;
  next.schema = SCHEMA;
  if (next.photo === "own") next.photo = "sample";
  next.setupStep = setupStepOf(next.setupStep);
  next.demo = false;
  if (next.onboarded && !next.routineSince) {
    const first = Object.keys(next.intake).sort()[0];
    next.routineSince = first && first < today ? first : today;
  }
  const day = next.reminderDay;
  if (!day || typeof day.date !== "string" || !day.ledger?.moments) next.reminderDay = null;
  else next.reminderDay = { date: day.date, ledger: { moments: day.ledger.moments, familyNotified: day.ledger.familyNotified ?? [] }, open: day.open ?? {} };
  /* Typed supplements saved as bare names (and their time under overrides["extra:名字"]) become items. */
  next.saveFailed = false;
  next.past = (Array.isArray(next.past) ? next.past : []).filter((p) => typeof p?.until === "string" && Array.isArray(p.slots));
  return settleRecords(pastFromDates(keepRoutineFacts(adoptExtras({ ...next, extras: Array.isArray(next.extras) ? next.extras : [] }), today)), today);
}

const SERVER = initial();
let state: State = SERVER;
let loaded = false;
/** The real state while the demo is on, when this page had read it already. */
let held: State | null = null;
const listeners = new Set<() => void>();

/** A photo the person picked. Kept in memory only, so it is gone after a reload. */
let ownPhotoUrl: string | null = null;
export function setOwnPhoto(url: string) { ownPhotoUrl = url; }
export function getOwnPhoto() { return ownPhotoUrl; }

/** Saved text that could not be read and could not be copied either. While it is set, nothing is written over it. */
let unread: string | null = null;

/** The saved text as this page last read or wrote it. Anything else in storage was written by another tab. */
let lastRaw: string | null = null;

/** The state in the saved text, or null when it cannot be read or cannot be turned into a day. */
function readSaved(raw: string, today: string): State | null {
  try {
    const saved = parseSaved(raw);
    if (!saved) return null;
    const next = hydrate(saved, today);
    slotsOn(next, today);
    return next;
  } catch { return null; }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  watch();
  state = readDemo() ?? initial();
  if (!state.demo) readReal();
}

/** The demo this tab was in before a refresh, or null. */
function readDemo(): State | null {
  try {
    const raw = window.sessionStorage.getItem(DEMO_KEY);
    const saved = raw ? readSaved(raw, dateKey(new Date())) : null;
    return saved && { ...saved, demo: true };
  } catch { return null; }
}

/** The person's own records, from this device. */
function readReal() {
  state = initial();
  try {
    const raw = window.localStorage.getItem(KEY);
    lastRaw = raw;
    if (!raw) return;
    const today = dateKey(new Date());
    const saved = readSaved(raw, today);
    if (saved) { state = saved; return; }
    const key = keepAside(window.localStorage, KEY, raw, today);
    if (!key) unread = raw;
    state = { ...state, recovery: { at: today, key }, saveFailed: !key };
  } catch {
    state = { ...state, saveFailed: true };
  }
}

/**
 * Takes over what another tab saved since this page last looked. A calendar reminder opens Today in a tab of
 * its own, so the older tab must never write its old copy over the newer records. True when something changed.
 * Storage that is empty now is no newer state: this page keeps what it has.
 */
function sync(): boolean {
  if (state.demo || unread !== null) return false;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw || raw === lastRaw) return false;
    lastRaw = raw;
    const today = dateKey(new Date());
    const saved = readSaved(raw, today);
    if (saved) { state = saved; return true; }
    /* Not readable: set aside before this page's own state is written over it. */
    if (!keepAside(window.localStorage, KEY, raw, today)) unread = raw;
    return false;
  } catch { return false; }
}

const syncAndShow = () => { if (sync()) listeners.forEach((l) => l()); };

/** Follows the other tabs from the first read on, for as long as the page lives. */
function watch() {
  if (typeof window.addEventListener !== "function") return;
  window.addEventListener("storage", (e) => { if (e.key === KEY) syncAndShow(); });
  onWake(syncAndShow);
}

/** The state to change: loaded, and including whatever another tab saved. */
function fresh() {
  load();
  sync();
}

function save(): boolean {
  try {
    if (state.demo) {
      window.sessionStorage.setItem(DEMO_KEY, JSON.stringify({ ...state, saveFailed: undefined, demo: undefined }));
      return true;
    }
    if (unread !== null) {
      const key = keepAside(window.localStorage, KEY, unread, dateKey(new Date()));
      if (!key) return false;
      unread = null;
      if (state.recovery) state = { ...state, recovery: { ...state.recovery, key } };
    }
    const raw = JSON.stringify({ ...state, saveFailed: undefined, demo: undefined });
    window.localStorage.setItem(KEY, raw);
    lastRaw = raw;
    return true;
  } catch { return false; /* storage full or blocked: keep working in memory, and say so */ }
}

function emit() {
  const saveFailed = !save();
  if (saveFailed !== state.saveFailed) state = { ...state, saveFailed };
  listeners.forEach((l) => l());
}

export function useStore(): State {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => { load(); return state; },
    () => SERVER,
  );
}

/** The state as it is now, for work that goes on outside a component. */
export const here = (): State => { load(); return state; };

/** False only for the first frame, before this device's records are read: nothing in the state is about the person yet. */
export const isReady = (s: State): boolean => s !== SERVER;

/** Try the app with the sample supplements. The person's own state is put aside untouched. */
export function enterDemo() {
  fresh();
  if (state.demo) return;
  held = state;
  state = { ...initial(), demo: true };
  emit();
}

/** Back to the person's own state, exactly as it was. Everything done in the demo is dropped. */
export function leaveDemo() {
  fresh();
  if (!state.demo) return;
  try { window.sessionStorage.removeItem(DEMO_KEY); } catch { /* blocked: there was nothing kept */ }
  if (held) { state = held; held = null; sync(); }
  else readReal();
  listeners.forEach((l) => l());
}

/**
 * Puts a restored state in place of the present one. What was here is kept first; when it cannot be kept,
 * nothing changes and the answer is false.
 */
export function bringIn(next: State | ((here: State) => State)): boolean {
  fresh();
  if (state.demo || unread !== null) return false;
  const before = state;
  try { window.localStorage.setItem(BEFORE_KEY, JSON.stringify({ at: new Date().toISOString(), state: { ...before, saveFailed: undefined, demo: undefined } })); }
  catch { return false; }
  /* What belongs to this phone and not to the records stays this phone's. */
  state = { ...(typeof next === "function" ? next(before) : next), phoneSeen: before.phoneSeen, phoneOfferOff: before.phoneOfferOff, demo: false, saveFailed: false, schema: SCHEMA };
  if (!save()) { state = before; return false; }
  listeners.forEach((l) => l());
  return true;
}

function keptBefore(): { at: string; state: State } | null {
  try {
    const kept = JSON.parse(window.localStorage.getItem(BEFORE_KEY) ?? "null") as { at?: unknown; state?: unknown } | null;
    const saved = kept && typeof kept.at === "string" ? readSaved(JSON.stringify(kept.state), dateKey(new Date())) : null;
    return saved && { at: kept?.at as string, state: saved };
  } catch { return null; }
}

/** When a backup was last brought in, if that can still be taken back. */
export const broughtInAt = (): string | null => keptBefore()?.at ?? null;

/** What an item points at in lib/photos.ts. */
export const picturesOfItem = (x: Pick<ItemState, "photoId" | "originalId">): string[] => [x.photoId, x.originalId].filter((id) => id !== undefined);

/** Pictures the list points at, and those of the copy kept from before the last restore, so taking it back loses none. */
export const picturesInUse = (): Set<string> =>
  new Set([state, keptBefore()?.state].flatMap((s) => Object.values(s?.items ?? {}).flatMap(picturesOfItem)));

/** Takes the last restore back. The state left now is kept in turn, so this can be undone as well. */
export function takeBack(): boolean {
  const kept = keptBefore();
  return kept !== null && bringIn(kept.state);
}

/** Of the records made before setup, those of supplements the person added. Ticks on the sample ones were practice. */
const ownRecords = (s: State): IntakeLog => Object.fromEntries(Object.entries(s.intake)
  .map(([day, marks]) => [day, Object.fromEntries(Object.entries(marks).filter(([slot]) => s.items[slot.slice(slot.indexOf(":") + 1)]?.custom))] as const)
  .filter(([, marks]) => Object.keys(marks).length > 0));

export function update(patch: Partial<State> | ((s: State) => Partial<State>)) {
  fresh();
  const today = dateKey(new Date());
  const before = state;
  let merged: State = { ...before, ...(typeof patch === "function" ? patch(before) : patch) };
  /* The routine begins now: what was ticked on the sample day before it was practice, not history. */
  if (merged.onboarded && !before.onboarded && !before.routineSince && merged.intake === before.intake) merged = { ...merged, intake: ownRecords(merged), log: {}, reminderDay: null };
  /* Whatever changed and whoever changed it: earlier days keep their list, and today's records stay with their supplement. */
  state = afterChange(before, merged, today);
  /* However the first-time flow ends, the routine's first day is kept, once. */
  if (state.onboarded && !state.routineSince) state = { ...state, routineSince: today };
  emit();
}

/** Change an item. A different amount or way of taking it was not checked against the bottle, unless the patch says so. */
export function updateItem(id: string, patch: Partial<ItemState>) {
  update((s) => {
    const old = s.items[id];
    const next = { ...old, ...patch };
    if (patch.verified === undefined && (next.amount !== old.amount || next.food !== old.food || next.amountText !== old.amountText)) next.verified = false;
    /* What the label said belongs to the check it was made with. */
    if (!("fromLabel" in patch) && (patch.verified !== undefined || next.verified !== old.verified)) delete next.fromLabel;
    return { items: { ...s.items, [id]: next } };
  });
}

/** Put the "could not be read" notice away. The copy of the old text stays where it is. */
export function dismissRecovery() {
  update({ recovery: null });
}

export function go(view: View, extra: Partial<State> = {}) {
  update({ view, ...extra });
  if (typeof window !== "undefined") window.scrollTo(0, 0);
}

export function reset() {
  ownPhotoUrl = null;
  if (!state.demo) void clearPhotos().catch(() => { /* blocked: nothing was kept */ });
  state = { ...initial(), demo: state.demo };
  emit();
}

export function updateProfile(patch: Partial<Profile>) {
  update((s) => ({ profile: { ...s.profile, ...patch } }));
}

/** Record one supplement for one day. `at` is the actual time; pass it only when correcting. */
export function mark(date: string, slot: string, value: IntakeMark, today: string, at: string = new Date().toISOString()) {
  update((s) => ({ intake: record(s.intake, date, slot, value, at, today) }));
}

/** Undo an accidental record. */
export function unmark(date: string, slot: string) {
  update((s) => ({ intake: clear(s.intake, date, slot) }));
}

/** The first-time flow ended with a confirmed routine. The start day is kept from the first time only. */
export function finishOnboarding(today: string) {
  update((s) => ({ onboarded: true, routineSince: s.routineSince ?? today }));
}

/** Move a flexible supplement to another allowed moment. Organizing only: nothing else changes. */
export function moveItem(id: string, to: MomentId, today: string, from?: MomentId) {
  update((s) => moveSupplement(s, id, to, today, from));
}

/** How many times a day, as the person says. */
export function setPerDay(id: string, n: number) {
  update((s) => (s.items[id]?.custom ? { items: { ...s.items, [id]: timesADay(s.items[id], n) } } : {}));
}

/** What came of adding a name. "exists": something in the list already goes by it, and `id` is that one. */
export type AddResult = { status: "added" | "exists"; id: string } | { status: "empty"; id: null };

/** What a screen says when a name is already in the list. */
export const ALREADY_LISTED = "已经有这一样了。";

/**
 * Add a supplement by name. It becomes an item like any other, with nothing known about it and no time
 * until the person picks one. A name already in the list, typed or sample, adds nothing and says so.
 * `picked`: the label it was found by. It is kept with the item and confirms no amount.
 */
export function addCustom(name: string, picked?: Picked): AddResult {
  fresh();
  const clean = name.trim();
  if (!clean) return { status: "empty", id: null };
  const there = routineItems(state).find((x) => x.name.trim() === clean);
  if (there) return { status: "exists", id: there.id };
  update((s) => {
    /* Taken off the list earlier: it comes back as the same item only when it is the same label. */
    const before = Object.values(s.items).find((x) => x.custom && !x.included && x.name === clean);
    if (!picked && (!before || !labelOf(before))) return { extras: [...s.extras, clean] };
    if (picked && before && sameLabel(labelOf(before), picked.label)) return { extras: [...s.extras, clean] };
    return addPicked(s, clean, picked ? frozen(picked) : null);
  });
  return { status: "added", id: Object.keys(state.items).find((id) => state.items[id].custom && state.items[id].included && state.items[id].name === clean) as string };
}

/**
 * Bottles found on a photo, each as an item of its own under a name nothing else has. Nothing about them is confirmed. A bottle that an
 * earlier photo gave under the same maker and name is that one: photographed again, it is not added twice. Returns their ids, in order.
 */
export function addFound(found: { name: string; seen: SeenOnPhoto }[]): string[] {
  const ids: string[] = [];
  update((s) => {
    let next = s;
    const again = Object.keys(s.items).filter((k) => s.items[k].included && s.items[k].seen);
    for (const f of found) {
      const there = f.seen.unnamed ? undefined : again.find((k) => !ids.includes(k) && s.items[k].seen!.brand === f.seen.brand && s.items[k].seen!.named === f.name);
      if (there) { ids.push(there); continue; }
      const taken = (n: string) => next.extras.includes(n) || routineItems(next).some((x) => x.name === n);
      const branded = f.seen.brand ? `${f.seen.brand} ${f.name}` : f.name;
      const name = [f.name, branded].find((n) => !taken(n)) ?? secondName(f.name, taken);
      next = { ...next, ...addPicked(next, name, null) };
      const id = Object.keys(next.items).find((k) => next.items[k].custom && next.items[k].included && next.items[k].name === name)!;
      next = { ...next, items: { ...next.items, [id]: { ...next.items[id], seen: frozen({ ...f.seen, named: f.name }) } } };
      ids.push(id);
    }
    return { items: next.items, extras: next.extras };
  });
  return ids;
}

/** Rename any item. Its id, records, time and plan stay as they are. */
export function renameItem(id: string, name: string) {
  update((s) => renameIn(s, id, name));
}

/**
 * Another label for a supplement the person added: the first pick was wrong, or this is a new bottle. Name, time, plan, notes and every
 * record stay. What was checked against the old label is open again: a search result never says how much to take. The amount in the
 * person's own words stays too, as their words. A picture of the old bottle is not a picture of a new one.
 */
export function relabelItem(id: string, picked: Picked, why: "wrong" | "new-bottle") {
  update((s) => {
    const old = s.items[id];
    if (!old?.custom) return {};
    const next: ItemState = { ...old, ...frozen({ identified: picked.identified, label: picked.label }), verified: false, backPhoto: false };
    delete next.fromLabel;
    delete next.perDay;
    if (picked.bottle) next.bottle = frozen(picked.bottle); else delete next.bottle;
    if (why === "new-bottle") { delete next.photoId; delete next.originalId; }
    return { items: { ...s.items, [id]: next } };
  });
}

/** Put a typed supplement in a moment, or take it out again (null). Today's record moves with it. */
export function placeItem(id: string, to: MomentId | null, today: string) {
  update((s) => (to ? moveSupplement(s, id, to, today) : placeCustom(s, id, null)));
}

/** Take a typed supplement off the list. Records already made stay in the log, with its name. */
export function removeCustom(id: string) {
  update((s) => {
    if (!s.items[id]?.custom) return {};
    // What was written about it (its long-term plan) goes with it, so a later supplement can never inherit it.
    // Only which days it was planned stays, for the days that are over; from today on nothing of it is left,
    // and nothing is confirmed: added again, it is asked about again.
    const plans = { ...s.profile.plans };
    delete plans[id];
    const versions = versionsOf(s, id);
    if (versions.length) plans[id] = { schedule: withVersion(versions, { rule: { kind: "unknown" }, source: "me" }, dateKey(new Date())) };
    return { extras: s.extras.filter((n) => n !== s.items[id].name), profile: { ...s.profile, plans } };
  });
}

/** Simulated delivery: note every reminder that is due at `now` as shown. Safe to call again and again. */
export function deliverReminders(now: Now) {
  fresh();
  const patch = deliverDue(state, now);
  if (patch) update(patch);
}

export function snoozeReminder(momentId: MomentId, choice: SnoozeChoice, now: Now) {
  update((s) => snoozeMoment(s, momentId, choice, now));
}

/** Put a shown reminder away. The ledger keeps counting it as shown. */
export function dismissReminder(reminder: Pick<Reminder, "momentId">, date: string) {
  if (reminder.momentId === null) return;
  const id = reminder.momentId;
  update((s) => closeReminder(s, id, date));
}

/**
 * A medicine answer and, when it changed an earlier one, the supplements that need another look.
 * Answers given during the first-time flow are the first answers, not a change.
 */
export function medPatch(s: State, patch: Partial<Pick<State, "meds" | "thinner" | "bp">>): Partial<State> {
  if (!s.onboarded) return patch;
  const before = { meds: s.meds, thinner: s.thinner, bp: s.bp };
  const after = { ...before, ...patch };
  const touched = reviewAfterChange(before, after, SUPPLEMENTS.filter((x) => s.items[x.id].included).map((x) => ({ id: x.id, asks: x.flags.map((f) => f.ask) })));
  return { ...patch, profile: { ...s.profile, needsReview: [...new Set([...s.profile.needsReview, ...touched])] } };
}

export function setMedAnswers(patch: Partial<Pick<State, "meds" | "thinner" | "bp">>) {
  update((s) => medPatch(s, patch));
}
