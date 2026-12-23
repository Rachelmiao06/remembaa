"use client";
// Whether the reminder setup is open over Today. Kept in memory only: closed is closed, and the quiet line on Today stays.
import { useSyncExternalStore } from "react";
import type { State } from "../lib/store.ts";
import { onPhone } from "./bridge.ts";
import { offersReminders } from "./plan.ts";

let open = false;
const hearing = new Set<() => void>();
const set = (v: boolean) => { open = v; hearing.forEach((f) => f()); };

export const openReminderSetup = () => set(true);
export const closeReminderSetup = () => set(false);
/** Called when first-time setup ends. Only in the app, and only if something has days that were confirmed. */
export function askAfterSetup(s: State, today: string) {
  if (onPhone() && offersReminders({ ...s, onboarded: true, routineSince: s.routineSince ?? today }, today)) set(true);
}
export const useReminderSetup = () => useSyncExternalStore((f) => { hearing.add(f); return () => { hearing.delete(f); }; }, () => open, () => false);
