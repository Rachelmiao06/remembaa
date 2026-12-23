"use client";
// Prototype state. Everything stays in this browser (localStorage). Nothing is sent anywhere.
import { useSyncExternalStore } from "react";
import { SUPPLEMENTS, type Food, type MomentId } from "./supplements.ts";
import type { Tri } from "./schedule.ts";
import { clear, record, type IntakeLog, type IntakeMark } from "./intake.ts";
import { initialProfile, reviewAfterChange, type Profile } from "./profile.ts";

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
};

export type DoseMark = "taken" | "skipped";

export type State = {
  view: View;
  cardId: string | null;
  momentId: MomentId | null;
  remindIndex: number;
  photo: "none" | "sample" | "own";
  items: Record<string, ItemState>;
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
  };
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
      const saved = JSON.parse(raw) as Partial<State>;
      state = { ...initial(), ...saved, items: { ...initial().items, ...saved.items }, profile: { ...initialProfile(), ...saved.profile } };
      if (state.photo === "own") state = { ...state, photo: "sample" };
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
  state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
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

/** Change a medicine answer and remember which supplements need another look. */
export function setMedAnswers(patch: Partial<Pick<State, "meds" | "thinner" | "bp">>) {
  update((s) => {
    const before = { meds: s.meds, thinner: s.thinner, bp: s.bp };
    const after = { ...before, ...patch };
    const touched = reviewAfterChange(before, after, SUPPLEMENTS.filter((x) => s.items[x.id].included).map((x) => ({ id: x.id, asks: x.flags.map((f) => f.ask) })));
    return { ...patch, profile: { ...s.profile, needsReview: [...new Set([...s.profile.needsReview, ...touched])] } };
  });
}
