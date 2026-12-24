"use client";
// One photo, looked at by itself: the words are read inside this page, every bottle that is found becomes a row of the list with its own cut of
// the photo, and a bottle that was missed is added by touching it. The photo and what was read of it live in memory only.
import { useSyncExternalStore } from "react";
import { readBottle, type SeenLine } from "@/lib/bottle-text";
import { groupLines, looksLikeSupplement, nameOf, UNNAMED, type Named } from "@/lib/find-bottles";
import { addFound, here } from "@/lib/store";
import { cutLater, type ToCut } from "./sticker";
import { threeOf } from "./reader/cutout";
import { frameOf, keepPicture, openPhoto, pixelsOf } from "./crop";
import { openIndex } from "./load";
import type { Line } from "./reader/lines";
import { isReaderHere, openReader, type Reader } from "./reader/open";
import { PHOTO_EDGE } from "./reader/size";

/** Where a row of the list stands on the photo, 0 to 1. */
export type Mark = { id: string; x: number; y: number };
export type Look = {
  url: string;
  /** stopped: the person did not want to wait. unopened: it is no picture. */
  is: "fetching" | "reading" | "done" | "failed" | "stopped" | "unopened";
  done: number;
  marks: Mark[];
  /** One of the cuts could not be kept on this device. */
  lost: boolean;
};

let now: Look | null = null;
let img: HTMLImageElement | null = null;
let size = { width: 1, height: 1 };
let lines: Line[] | null = null;
let stop: AbortController | null = null;
/** Bottles that have their picture from this very photo. */
let pictured = new Set<string>();
const hearing = new Set<() => void>();
const set = (patch: Partial<Look>) => { if (now) { now = { ...now, ...patch }; hearing.forEach((f) => f()); } };
/** A breath for the screen between two pieces of work. */
const breath = () => new Promise((ok) => setTimeout(ok, 0));

export const useLook = (): Look | null => useSyncExternalStore((f) => { hearing.add(f); return () => { hearing.delete(f); }; }, () => now, () => null);

type Found = { named: Named; at: { x: number; y: number }; lines: (SeenLine & { w: number })[] };

/** Into the list, each with its own piece of the photo. */
async function keep(found: Found[], taken: { x: number; y: number }[]): Promise<string[]> {
  const ids = addFound(found.map(({ named: n }) => (n.name ? { name: n.name, seen: n.seen } : { name: UNNAMED, seen: { ...n.seen, unnamed: true as const, ...(n.words ? { words: n.words } : {}) } })));
  set({ marks: [...(now?.marks ?? []), ...found.map((f, i) => ({ id: ids[i], x: f.at.x / size.width, y: f.at.y / size.height }))] });
  const photo = img;
  if (!photo || here().demo) return ids;
  const scale = photo.naturalWidth / size.width;
  const spots = [...found.map((f) => f.at), ...taken];
  const up = (p: { x: number; y: number }) => ({ x: p.x * scale, y: p.y * scale }), cuts: ToCut[] = [];
  for (const [i, f] of found.entries()) {
    /* Photographed again, the newer picture counts: she was not content with the one before. */
    if (pictured.has(ids[i])) continue;
    const r = frameOf(size, f.at, f.lines, spots.filter((s) => s !== f.at));
    const others = [...found.filter((o) => o !== f).map((o) => threeOf(o.lines)[1] ?? o.at), ...taken];
    const b = { frame: { ...up(r), w: r.w * scale, h: r.h * scale }, words: (f.lines.length > 0 ? threeOf(f.lines) : [f.at]).map(up), others: others.map(up) };
    const photoId = await keepPicture(here(), ids[i], photo, b);
    if (!photoId) { set({ lost: true }); continue; }
    pictured.add(ids[i]);
    cuts.push({ id: ids[i], photoId, ...b });
  }
  void cutLater(photo, cuts);
  return ids;
}

/** Looks at this photo, once. Asked again for the same one, it goes on with what it has. */
export async function lookAt(url: string, again = false): Promise<void> {
  if (now?.url === url && !again) return;
  stop?.abort();
  const mine = (stop = new AbortController());
  const gone = () => mine.signal.aborted;
  lines = null;
  pictured = new Set();
  now = { url, is: "reading", done: 0, marks: [], lost: false };
  set({});
  let reader: Reader | null = null;
  try {
    try { img = await openPhoto(url); } catch { if (!gone()) set({ is: "unopened" }); return; }
    if (gone()) return;
    const pixels = pixelsOf(img, PHOTO_EDGE);
    size = { width: pixels.width, height: pixels.height };
    const first = !await isReaderHere();
    const index = openIndex();
    index.catch(() => {});
    reader = await openReader((done) => { if (!gone() && first) set({ is: "fetching", done }); }, mine.signal);
    if (gone()) return;
    set({ is: "reading", done: 0 });
    const got = await reader.read(pixels, (done) => { if (!gone()) set({ is: "reading", done }); });
    /* The models take a lot of memory. They are not needed again for this photo. */
    reader.close();
    if (gone()) return;
    lines = got;
    const labels = await index;
    const found: Found[] = [];
    for (const g of groupLines(got)) {
      await breath();
      if (gone()) return;
      const read = readBottle(labels, g.lines);
      if (looksLikeSupplement(read, g.lines)) found.push({ named: nameOf(labels, read, g.lines), at: { x: g.x, y: g.y }, lines: g.lines });
    }
    await keep(found, []);
    if (!gone()) set({ is: "done" });
  } catch { if (!gone()) set({ is: "failed" }); } finally { reader?.close(); }
}

export function stopLooking() {
  stop?.abort();
  set({ is: "stopped" });
}

/** The person touched a bottle that has no mark. What was read there is used; with nothing there, she writes the name. */
export async function addAt(x: number, y: number): Promise<string | null> {
  if (!img || !now) return null;
  const marks = now.marks.filter((m) => here().items[m.id]?.included);
  const at = { x: x * size.width, y: y * size.height };
  const taken = marks.map((m) => ({ x: m.x * size.width, y: m.y * size.height }));
  /* Only words right where she touched, and none of a bottle that is marked. */
  const near = lines ? groupLines(lines, true).filter((g) => !taken.some((t) => Math.hypot(t.x - g.x, t.y - g.y) < 2)).filter((g) => {
    const [l, r] = [Math.min(...g.lines.map((k) => k.x - k.w / 2)), Math.max(...g.lines.map((k) => k.x + k.w / 2))];
    const [t, b] = [Math.min(...g.lines.map((k) => k.y - k.h)), Math.max(...g.lines.map((k) => k.y + k.h))];
    return at.x >= l - 0.2 * (r - l) && at.x <= r + 0.2 * (r - l) && at.y >= t - 0.5 * (b - t) && at.y <= b + 0.5 * (b - t);
  }) : [];
  const words = near.sort((a, b) => Math.abs(a.x - at.x) - Math.abs(b.x - at.x))[0]?.lines ?? [];
  let named: Named = { name: null, words: "", seen: { brand: null, ids: [], own: [], inside: [] } };
  if (words.length > 0) try { const index = await openIndex(); named = nameOf(index, readBottle(index, words), words); } catch { /* offline: she writes the name */ }
  return (await keep([{ named, at, lines: words }], taken))[0] ?? null;
}

/** Nothing of the photo is needed any more. */
export function forgetLook() {
  stop?.abort();
  [now, img, lines] = [null, null, null];
  hearing.forEach((f) => f());
}
