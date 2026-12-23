"use client";
import { useEffect, useState } from "react";
import { CUE_MS, type Cue } from "./cues";

/** The cue of the latest record, dropped once its motion is over. `n` stays, so dropping it changes nothing on screen. */
export function useCue() {
  const [cue, setCue] = useState<Cue | null>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!cue) return;
    const id = window.setTimeout(() => setCue(null), CUE_MS);
    return () => window.clearTimeout(id);
  }, [cue]);
  const play = (x: Omit<Cue, "n">) => { setN(n + 1); setCue({ ...x, n: n + 1 }); };
  return { cue, n, play, stop: () => setCue(null) };
}
