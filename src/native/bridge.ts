"use client";
// Whatever delivers real reminders around these screens: the iPhone app (ios-app/), or the installed web app (src/push/web.ts).
// In an ordinary browser there is neither, and everything here does nothing.
import { useSyncExternalStore } from "react";
import type { Answer } from "./merge.ts";
import type { PhonePlanData } from "./plan.ts";
import { canPush, web } from "../push/web.ts";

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

const native = {
  pull: async (): Promise<News> => {
    const r = await call<Omit<News, "answers"> & { answers: string }>("pull");
    return { ...r, answers: JSON.parse(r.answers) as Answer[] };
  },
  sync: (plan: PhonePlanData) => call<void>("sync", { plan: JSON.stringify(plan) }),
  ask: () => call<{ permission: Permission }>("ask"),
  openSettings: () => call<void>("openSettings"),
  test: (seconds: number) => call<void>("test", { seconds }),
  /** The app asks by itself when reminders go on. */
  allow: async () => {},
};
const via = () => (shell() ? native : web);
export const phone: typeof native = {
  pull: () => via().pull(),
  sync: (plan) => via().sync(plan),
  ask: () => via().ask(),
  allow: () => via().allow(),
  openSettings: () => via().openSettings(),
  test: (seconds) => via().test(seconds),
};

/** True only inside the iPhone app. */
export const inIosApp = () => shell() !== null;
/** Also outside a component. True where reminders really ring while the app is closed. */
export const onPhone = () => inIosApp() || canPush();

const never = () => () => {};
/** `onPhone` in a component. False on the first frame everywhere, so both builds draw the same one. */
export const useOnPhone = () => useSyncExternalStore(never, onPhone, () => false);
