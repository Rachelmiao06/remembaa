"use client";
// Prototype state. Everything stays in this browser (localStorage). Nothing is sent anywhere.
import { useSyncExternalStore } from "react";
import { SUPPLEMENTS, type Food, type MomentId } from "./supplements.ts";
import type { Tri } from "./schedule.ts";
import { clear, dateKey, record, type IntakeLog, type IntakeMark } from "./intake.ts";
import { initialProfile, reviewAfterChange, type Profile } from "./profile.ts";
import type { MomentLedger, Now, Reminder, ReminderLedger, SnoozeChoice } from "./reminders.ts";
import { adoptExtras, closeReminder, deliverDue, moveSupplement, placeCustom, renameIn, snoozeMoment } from "./day.ts";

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
  /** Typed supplement only: the amount in the person's own words. Empty: "as the bottle says". */
  amountText?: string;
};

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
  overrides: Record<string, MomentId>;
  log: Record<string, DoseMark>;
  /** Per day, per supplement: what was recorded and when. */
  intake: IntakeLog;
  profile: Profile;
  /** True once the first-time flow ended with a confirmed routine. */
  onboarded: boolean;
  /** The day the routine began, YYYY-MM-DD. Set once, when the first-time flow ends. Earlier days had nothing scheduled. */
  routineSince: string | null;
  /** The reminder ledger of one day (simulated delivery only). */
  reminderDay: ReminderDay | null;
};

const KEY = "pill-reminder-prototype-v1";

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
    callName: "妈",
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
    routineSince: null,
    reminderDay: null,
  };
}

/**
 * Saved data from any earlier version, with today's defaults filled in.
 * A routine saved before its start day was kept is taken to begin at its first record, or today.
 */
export function hydrate(saved: Partial<State>, today: string): State {
  const base = initial();
  const next: State = { ...base, ...saved, items: { ...base.items, ...saved.items }, profile: { ...initialProfile(), ...saved.profile } };
  if (next.photo === "own") next.photo = "sample";
  if (next.onboarded && !next.routineSince) {
    const first = Object.keys(next.intake).sort()[0];
    next.routineSince = first && first < today ? first : today;
  }
  const day = next.reminderDay;
  if (!day || typeof day.date !== "string" || !day.ledger?.moments) next.reminderDay = null;
  else next.reminderDay = { date: day.date, ledger: { moments: day.ledger.moments, familyNotified: day.ledger.familyNotified ?? [] }, open: day.open ?? {} };
  /* Typed supplements saved as bare names (and their time under overrides["extra:名字"]) become items. */
  return adoptExtras({ ...next, extras: Array.isArray(next.extras) ? next.extras : [] });
}

const SERVER = initial();
let state: State = SERVER;
let loaded = false;
const listeners = new Set<() => void>();

/** A photo the person picked. Kept in memory only, so it is gone after a reload. */
let ownPhotoUrl: string | null = null;
export function setOwnPhoto(url: string) { ownPhotoUrl = url; }
export function getOwnPhoto() { return ownPhotoUrl; }

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      state = hydrate(JSON.parse(raw) as Partial<State>, dateKey(new Date()));
    } else {
      state = initial();
    }
  } catch {
    state = initial();
  }
}

function emit() {
  try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked: keep working in memory */ }
  listeners.forEach((l) => l());
}

export function useStore(): State {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => { load(); return state; },
    () => SERVER,
  );
}

export function update(patch: Partial<State> | ((s: State) => Partial<State>)) {
  load();
  state = adoptExtras({ ...state, ...(typeof patch === "function" ? patch(state) : patch) });
  /* However the first-time flow ends, the routine's first day is kept, once. */
  if (state.onboarded && !state.routineSince) state = { ...state, routineSince: dateKey(new Date()) };
  emit();
}

export function updateItem(id: string, patch: Partial<ItemState>) {
  update((s) => ({ items: { ...s.items, [id]: { ...s.items[id], ...patch } } }));
}

export function go(view: View, extra: Partial<State> = {}) {
  update({ view, ...extra });
  if (typeof window !== "undefined") window.scrollTo(0, 0);
}

export function reset() {
  ownPhotoUrl = null;
  state = initial();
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
export function moveItem(id: string, to: MomentId, today: string) {
  update((s) => moveSupplement(s, id, to, today));
}

/**
 * Add a supplement by name. It becomes an item like any other, with nothing known about it and no time
 * until the person picks one. Returns its id, or null when the name is empty.
 */
export function addCustom(name: string): string | null {
  const clean = name.trim();
  if (!clean) return null;
  update((s) => (s.extras.includes(clean) ? {} : { extras: [...s.extras, clean] }));
  return Object.keys(state.items).find((id) => state.items[id].custom && state.items[id].name === clean) ?? null;
}

/** Rename any item. Its id, records, time and plan stay as they are. */
export function renameItem(id: string, name: string) {
  update((s) => renameIn(s, id, name));
}

/** Put a typed supplement in a moment, or take it out again (null). Today's record moves with it. */
export function placeItem(id: string, to: MomentId | null, today: string) {
  update((s) => (to ? moveSupplement(s, id, to, today) : placeCustom(s, id, null)));
}

/** Take a typed supplement off the list. Records already made stay in the log, with its name. */
export function removeCustom(id: string) {
  update((s) => (s.items[id]?.custom ? { extras: s.extras.filter((n) => n !== s.items[id].name) } : {}));
}

/** Simulated delivery: note every reminder that is due at `now` as shown. Safe to call again and again. */
export function deliverReminders(now: Now) {
  load();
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
