"use client";
import { useSyncExternalStore } from "react";
import { sheepMoves } from "@/lib/profile";
import { useStore } from "@/lib/store";

const REDUCED = "(prefers-reduced-motion: reduce)";

function onChange(run: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", run);
  return () => query.removeEventListener("change", run);
}

/** May decoration move? Only with 小羊动一动 on and no reduced motion asked for. For motion driven by script, which the CSS rules do not stop. */
export function useMoves(): boolean {
  const on = sheepMoves(useStore().profile);
  const reduced = useSyncExternalStore(onChange, () => window.matchMedia(REDUCED).matches, () => true);
  return on && !reduced;
}
