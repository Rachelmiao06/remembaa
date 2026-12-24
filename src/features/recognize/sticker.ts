"use client";
// Turns the rectangles that were kept into bottles without their background. She never waits for it: the rectangle is there at once,
// and is exchanged when its bottle is cut out. What cannot be cut out cleanly stays a rectangle. The photo never leaves this page.
import { dateKey } from "@/lib/intake";
import { KEPT_EDGE, allPhotos, getPhoto, isLeftOver, putPhoto } from "@/lib/photos";
import { here, updateItem } from "@/lib/store";
import { pixelsOf } from "./crop";
import type { Bottle, Frame } from "./reader/cutout";
import type { CutAsk, CutTell } from "./reader/cut-worker";
import { CUT_FILES, fetchPart, isCutterHere, isReaderHere } from "./reader/open";
import { PHOTO_EDGE } from "./reader/size";

/** Raised when the cutter gets better: rectangles an earlier one gave up on are then looked at once more. */
export const CUTTER = 2;

/** Places are in the pixels of `img`. `photoId`: the picture this bottle has now. */
export type ToCut = Bottle & { id: string; photoId: string };
type Job = { img: HTMLImageElement; bottles: ToCut[]; /** One of the pictures that were left over. */ late: boolean; done: (cut: number) => void };
type Got = NonNullable<Extract<CutTell, { is: "cut" }>["got"]>;

const jobs: Job[] = [];
let busy = false;

/** The bottle on nothing, as large as pictures are kept. */
async function draw(img: HTMLImageElement, scale: number, { alpha, width, height, piece, frame }: Got): Promise<{ blob: Blob; width: number; height: number }> {
  const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const mask = canvas(width, height), dots = new ImageData(width, height);
  for (let i = 0; i < alpha.length; i++) dots.data[i * 4 + 3] = alpha[i];
  mask.getContext("2d")!.putImageData(dots, 0, 0);
  const s = Math.min(1 / scale, KEPT_EDGE / Math.max(frame.w, frame.h)), out = canvas(frame.w * s, frame.h * s), ink = out.getContext("2d")!;
  ink.imageSmoothingQuality = "high";
  ink.drawImage(img, frame.x / scale, frame.y / scale, frame.w / scale, frame.h / scale, 0, 0, out.width, out.height);
  ink.globalCompositeOperation = "destination-in";
  const k = width / piece.w;
  ink.drawImage(mask, (frame.x - piece.x) * k, (frame.y - piece.y) * k, frame.w * k, frame.h * k, 0, 0, out.width, out.height);
  /* Safari writes no WebP and gives PNG instead. Both keep what is see-through. */
  const blob = await new Promise<Blob | null>((ok) => out.toBlob(ok, "image/webp", 0.9));
  if (!blob) throw new Error("no picture");
  return { blob, width: out.width, height: out.height };
}

/** True when the bottle now has its cutout. */
async function keep(img: HTMLImageElement, scale: number, b: ToCut, got: Got | null): Promise<boolean> {
  /* Another picture, or none, by now: hers goes first. */
  const stillHers = () => here().items[b.id]?.photoId === b.photoId;
  if (!stillHers()) return false;
  const before = await getPhoto(b.photoId);
  if (!got) { if (before) await putPhoto({ ...before, tried: CUTTER }); return false; }
  const { blob, width, height } = await draw(img, scale, got);
  const photoId = await putPhoto({ type: blob.type, bytes: await blob.arrayBuffer(), width, height, on: dateKey(new Date()), tried: CUTTER });
  if (!stillHers()) return false;
  /* A picture from before originals were kept: the rectangle itself is the original. */
  const originalId = here().items[b.id].originalId ?? (before?.type === "image/jpeg" ? b.photoId : undefined);
  updateItem(b.id, { photoId, ...(originalId ? { originalId } : {}) });
  return true;
}

async function openWorker(): Promise<Worker> {
  const none = () => {};
  const [engine, see, cut] = await Promise.all([fetchPart("engine.wasm", none), fetchPart("see.onnx", none), fetchPart("cut.onnx", none)]);
  const worker = new Worker(new URL("./reader/cut-worker.ts", import.meta.url), { type: "module" });
  try { await talk(worker, { open: { engine, see, cut } }, [engine, see, cut], "open"); } catch (e) { worker.terminate(); throw e; }
  return worker;
}
function talk(worker: Worker, m: CutAsk, move: Transferable[], until: CutTell["is"], hear?: (t: CutTell) => void): Promise<void> {
  return new Promise((ok, no) => {
    worker.onmessage = ({ data }: MessageEvent<CutTell>) => { if (data.is === "failed") no(new Error(data.why)); else if (data.is === until) ok(); else hear?.(data); };
    worker.onerror = (e) => no(new Error(e.message || "cutter stopped"));
    worker.postMessage(m, move);
  });
}

async function work(): Promise<void> {
  if (busy) return;
  busy = true;
  let worker: Worker | null = null, job: Job | undefined;
  try {
    worker = await openWorker();
    for (job = jobs.shift(); job; job = jobs.shift()) {
      const { img } = job, bottles = job.bottles.filter((b) => here().items[b.id]?.photoId === b.photoId);
      if (bottles.length === 0) { job.done(0); continue; }
      if (job.late) for (const b of bottles) await begun(b.photoId);
      const photo = pixelsOf(img, PHOTO_EDGE), scale = photo.width / img.naturalWidth, by = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, (v as number) * scale])) as T;
      const asked: Bottle[] = bottles.map((b) => ({ frame: by<Frame>(b.frame), words: b.words.map(({ x, y }) => by({ x, y })), others: b.others.map(({ x, y }) => by({ x, y })) }));
      const kept: Promise<boolean>[] = [];
      await talk(worker, { photo, bottles: asked }, [photo.data.buffer as ArrayBuffer], "done", (t) => { if (t.is === "cut") kept.push(keep(img, scale, bottles[t.n], t.got).catch(() => false)); });
      job.done((await Promise.all(kept)).filter(Boolean).length);
    }
  } catch { /* offline, or no memory for it: the rectangles stay, and the next visit tries again */ for (const j of [...(job ? [job] : []), ...jobs]) j.done(0); jobs.length = 0; } finally { worker?.terminate(); busy = false; }
}

/** Cuts these bottles out of their photo, one after the other, while she goes on. Gives how many came out; what did not keeps the picture it had. */
export function cutLater(img: HTMLImageElement, bottles: ToCut[], late = false): Promise<number> {
  if (bottles.length === 0 || typeof Worker === "undefined") return Promise.resolve(0);
  return new Promise((done) => { jobs.push({ img, bottles, late, done }); void work(); });
}

/** Noted before the work: a phone that closes the page over a picture must not be sent round in circles with it. */
async function begun(photoId: string): Promise<void> {
  const p = await getPhoto(photoId), on = dateKey(new Date());
  if (p) await putPhoto({ ...p, tries: { on, n: (p.tries?.on === on ? p.tries.n : 0) + 1 } });
}

let looking = false;
/**
 * Pictures kept as rectangles before, or left over when the page was closed too early. Whoever had a photo read agreed to that download;
 * what the cutter needs beside it is fetched here, or old pictures would wait for a later visit (seen on 2026-12-24). Nobody else downloads anything.
 */
export async function cutLeftOver(): Promise<void> {
  const s = here();
  if (busy || looking || s.demo || s.recovery) return;
  looking = true;
  try {
    const left = new Set((await allPhotos()).filter((p) => isLeftOver(p, CUTTER, dateKey(new Date()))).map((p) => p.id));
    const mine = Object.entries(s.items).filter(([, x]) => x.photoId && left.has(x.photoId));
    if (mine.length === 0) return;
    if (!await isCutterHere()) {
      if (!await isReaderHere()) return;
      for (const f of ["engine.wasm" as const, ...(Object.keys(CUT_FILES) as (keyof typeof CUT_FILES)[])]) await fetchPart(f, () => {});
    }
    for (const [id, item] of mine) {
      /* From the original when there is one: it has the whole cap and foot. */
      const own = item.originalId ? await getPhoto(item.originalId) : null, p = own?.at ? own : await getPhoto(item.photoId!);
      if (!p) continue;
      const url = URL.createObjectURL(new Blob([p.bytes], { type: p.type })), img = new Image();
      img.src = url;
      try { await img.decode(); } catch { continue; } finally { URL.revokeObjectURL(url); }
      const { naturalWidth: w, naturalHeight: h } = img;
      void cutLater(img, [{ id, photoId: item.photoId!, ...(p.at ?? alone({ x: 0, y: 0, w, h })) }], true);
    }
  } catch { /* no storage for photos here, or offline: the next look tries again */ } finally { looking = false; }
}

/** A frame she put around one bottle herself: it stands in the middle. */
export const alone = (f: Frame): Bottle => ({ frame: { x: f.x + f.w * 0.04, y: f.y + f.h * 0.03, w: f.w * 0.92, h: f.h * 0.94 }, words: [0.42, 0.56, 0.7].map((v) => ({ x: f.x + f.w / 2, y: f.y + f.h * v })), others: [] });
