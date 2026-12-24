"use client";
// Whether the reminder setup is open over Today. Kept in memory only: closed is closed, and the quiet line on Today stays.
import { useSyncExternalStore } from "react";

let open = false;
const hearing = new Set<() => void>();
const set = (v: boolean) => { open = v; hearing.forEach((f) => f()); };

export const openReminderSetup = () => set(true);
export const closeReminderSetup = () => set(false);
export const useReminderSetup = () => useSyncExternalStore((f) => { hearing.add(f); return () => { hearing.delete(f); }; }, () => open, () => false);
