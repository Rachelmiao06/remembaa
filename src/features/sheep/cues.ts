// What the small sheep on Today shows and how it answers a record. Pure, so it can be tested without a page.
// The motion is decoration after the fact: the record is already kept when a cue is made.
import type { SheepPose } from "@/components/ui";

/** The latest record. `n` counts them, so a new one restarts the motion and never waits for the one before. */
export type Cue = { n: number; mark: "taken" | "skipped" | "unsure"; finishes: boolean };

/**
 * Every motion there is. On Today a "curl" that completes the day is the stretch and every other one the short look up
 * (src/features/today2/DateSheep.tsx); "lookUp" is the class in sheep.module.css.
 */
export type Motion = "nod" | "tilt" | "jot" | "arrive" | "curl" | "stir" | "lookUp";

/** Longer than any motion. After this the cue is dropped, so coming back to the page replays nothing. */
export const CUE_MS = 800;

/** Asleep when everything is recorded, on a past day and at night; with the pencil once a moment is finished; else waiting. */
export function poseOf(x: { mode: "today" | "past" | "future"; allDone: boolean; noted: boolean; night: boolean }): SheepPose {
  if (x.mode === "past" || x.allDone) return "sleep";
  if (x.mode === "future") return "wait";
  return x.noted ? "note" : x.night ? "sleep" : "wait";
}

/** One small answer per record. 不确定 and 今天不吃 get the same tilt of the head: neither is better or worse. */
export function motionOf(pose: SheepPose, cue: Cue | null): Motion | null {
  if (!cue) return null;
  if (pose === "sleep") return cue.finishes ? "curl" : "stir";
  if (pose === "note") return cue.finishes ? "arrive" : cue.mark === "taken" ? "jot" : "tilt";
  return cue.mark === "taken" ? "nod" : "tilt";
}
