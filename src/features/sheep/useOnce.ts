"use client";
import { useEffect, useState } from "react";
import { CUE_MS } from "./cues";

/** Names already played since the app was opened. */
const played = new Set<string>();

/** True for one short while, the first time `when` holds since the app was opened. For a motion nobody needs to see twice. */
export function useOnce(name: string, when: boolean): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!when || played.has(name)) return;
    const start = window.setTimeout(() => { played.add(name); setOn(true); }, 0);
    return () => window.clearTimeout(start);
  }, [name, when]);
  useEffect(() => {
    if (!on) return;
    const stop = window.setTimeout(() => setOn(false), CUE_MS);
    return () => window.clearTimeout(stop);
  }, [on]);
  return on;
}
