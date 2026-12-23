"use client";
// Around every page of the web app: keeps it usable without a connection, and on an iPhone asks to put it on the
// home screen before anything is entered. In the other builds it only hands its pages on.
import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Shell2 } from "@/features/today2/calm";
import { enterDemo, isReady, useStore } from "@/lib/store";
import { NEWS } from "@/native/bridge";
import { HomeGuide } from "./HomeGuide";
import { mustMove } from "./place";
import { place, usePlace } from "./usePlace";
import { PUSH_BUILD } from "./web";

/** Starting afresh with a new version is only fine when nobody is in the middle of something. */
const AWAY = 30 * 60_000;

function keepOffline() {
  let mayReload = false, hiddenAt = 0;
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (had && mayReload) window.location.reload(); });
  navigator.serviceWorker.addEventListener("message", (e) => { if (e.data === "tapped") window.dispatchEvent(new Event(NEWS)); });
  void navigator.serviceWorker.register("/sw.js").then((reg) => {
    const renew = () => { if (reg.waiting) { mayReload = true; reg.waiting.postMessage("use-now"); } };
    if (performance.now() < 5000) renew();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") { hiddenAt = Date.now(); return; }
      if (hiddenAt && Date.now() - hiddenAt > AWAY) { renew(); void reg.update().catch(() => {}); }
    });
    void navigator.serviceWorker.ready.then((r) => window.setTimeout(() => r.active?.postMessage("fetch-large"), 8000));
  }).catch(() => {});
  void navigator.storage?.persist?.().catch(() => {});
}

export function Installed({ children }: { children: ReactNode }) {
  const s = useStore();
  const router = useRouter();
  const where = usePlace();
  const [stay, setStay] = useState(false);
  useEffect(() => {
    if (PUSH_BUILD && "serviceWorker" in navigator && !mustMove(place())) keepOffline();
  }, []);
  /* Someone who already began here goes on here; Today then says how to move. */
  if (mustMove(where) && isReady(s) && !s.onboarded && !s.setupStep && !s.demo && !stay) {
    return <Shell2 tab={null}><HomeGuide place={where} hasRecords={false} onDemo={() => { enterDemo(); router.push("/"); }} onStay={where === "wechat" ? undefined : () => setStay(true)} /></Shell2>;
  }
  return children;
}
