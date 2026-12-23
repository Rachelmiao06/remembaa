"use client";
// The iPhone app around these screens (ios-app/). In a browser there is none, and everything here does nothing.
import { useSyncExternalStore } from "react";
import type { Answer } from "./merge.ts";
import type { PhonePlanData } from "./plan.ts";

export type Permission = "granted" | "denied" | "unasked";
export type News = { answers: Answer[]; permission: Permission; open?: { day: string; moment: string } };

/** Sent by the app when a notification was answered or opened. */
export const NEWS = "jidemie:news";

type Capacitor = { isNativePlatform?: () => boolean; nativePromise?: (plugin: string, method: string, options?: object) => Promise<unknown> };
const shell = (): Capacitor | null => {
  const c = typeof window === "undefined" ? undefined : (window as { Capacitor?: Capacitor }).Capacitor;
  return c?.isNativePlatform?.() && c.nativePromise ? c : null;
};
const call = <T,>(method: string, options: object = {}) => shell()!.nativePromise!("Jidemie", method, options) as Promise<T>;

export const phone = {
  pull: async (): Promise<News> => {
    const r = await call<Omit<News, "answers"> & { answers: string }>("pull");
    return { ...r, answers: JSON.parse(r.answers) as Answer[] };
  },
  sync: (plan: PhonePlanData) => call<void>("sync", { plan: JSON.stringify(plan) }),
  ask: () => call<{ permission: Permission }>("ask"),
  openSettings: () => call<void>("openSettings"),
  test: (seconds: number) => call<void>("test", { seconds }),
};

/** Also outside a component. True only inside the iPhone app. */
export const onPhone = () => shell() !== null;

const never = () => () => {};
/** True inside the iPhone app. False on the first frame everywhere, so both builds draw the same one. */
export const useOnPhone = () => useSyncExternalStore(never, onPhone, () => false);
