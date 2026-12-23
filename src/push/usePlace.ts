"use client";
import { useSyncExternalStore } from "react";
import { placeOf, type Place } from "./place.ts";
import { PUSH_BUILD } from "./web.ts";

const standalone = () => (navigator as { standalone?: boolean }).standalone === true || window.matchMedia("(display-mode: standalone)").matches;
export const place = (): Place => (PUSH_BUILD ? placeOf(navigator.userAgent, navigator.maxTouchPoints, standalone()) : "elsewhere");
const never = () => () => {};
/** "elsewhere" on the first frame and in every other build. */
export const usePlace = () => useSyncExternalStore(never, place, () => "elsewhere" as Place);
