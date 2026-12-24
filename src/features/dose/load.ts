"use client";
// Opens the bundled file with what labels say (0.2 MB, from this app's own address), once. The whole file comes down, so what is asked for
// never tells anybody which supplements somebody has.
import { useEffect, useState } from "react";
import { openText } from "@/features/recognize/load";
import { parseDirections, type DirectionsIndex } from "@/lib/label-directions";

let opening: Promise<DirectionsIndex> | null = null;
let here: DirectionsIndex | null = null;

function openDirections(): Promise<DirectionsIndex> {
  opening ??= openText("/data/dsld-directions.tsv.gz").then((t) => (here = parseDirections(t))).catch((e) => { opening = null; throw e; });
  return opening;
}

/** null: not here yet. */
export function useDirections(wanted: boolean): { x: DirectionsIndex | null; failed: boolean; retry: () => void } {
  const [x, setX] = useState<DirectionsIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!wanted) return;
    let live = true;
    openDirections().then((v) => { if (live) setX(v); }, () => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [wanted, attempt]);
  return { x: x ?? (wanted ? here : null), failed: failed && !x, retry: () => { setFailed(false); setAttempt((n) => n + 1); } };
}
