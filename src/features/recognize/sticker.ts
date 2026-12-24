"use client";
// Turns the rectangles that were kept into bottles without their background. She never waits for it: the rectangle is there at once,
// and is exchanged when its bottle is cut out. What cannot be cut out cleanly stays a rectangle. The photo never leaves this page.
import { dateKey } from "@/lib/intake";
import { KEPT_EDGE, allPhotos, getPhoto, putPhoto } from "@/lib/photos";
import { here, updateItem } from "@/lib/store";
import { pixelsOf } from "./crop";
import type { Bottle, Frame } from "./reader/cutout";
import type { CutAsk, CutTell } from "./reader/cut-worker";
import { fetchPart, isCutterHere } from "./reader/open";
import { PHOTO_EDGE } from "./reader/size";

/** Places are in the pixels of `img`. `photoId`: the rectangle this bottle has now. */
export type ToCut = Bottle & { id: string; photoId: string };
type Job = { img: HTMLImageElement; bottles: ToCut[] };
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

async function keep(img: HTMLImageElement, scale: number, b: ToCut, got: Got | null): Promise<void> {
  /* Another picture, or none, by now: hers goes first. */
  const stillHers = () => here().items[b.id]?.photoId === b.photoId;
  if (!stillHers()) return;
  if (!got) { const p = await getPhoto(b.photoId); if (p) await putPhoto({ ...p, tried: true }); return; }
  const { blob, width, height } = await draw(img, scale, got);
  const photoId = await putPhoto({ type: blob.type, bytes: await blob.arrayBuffer(), width, height, on: dateKey(new Date()), tried: true });
  /* The rectangle is not deleted here: it goes with the other pictures nothing points at, on a later day. */
  if (stillHers()) updateItem(b.id, { photoId });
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
  let worker: Worker | null = null;
  try {
    worker = await openWorker();
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const { img } = job, bottles = job.bottles.filter((b) => here().items[b.id]?.photoId === b.photoId);
      if (bottles.length === 0) continue;
      const photo = pixelsOf(img, PHOTO_EDGE), scale = photo.width / img.naturalWidth, by = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, (v as number) * scale])) as T;
      const asked: Bottle[] = bottles.map((b) => ({ frame: by<Frame>(b.frame), words: b.words.map(({ x, y }) => by({ x, y })), others: b.others.map(({ x, y }) => by({ x, y })) }));
      const kept: Promise<void>[] = [];
      await talk(worker, { photo, bottles: asked }, [photo.data.buffer as ArrayBuffer], "done", (t) => { if (t.is === "cut") kept.push(keep(img, scale, bottles[t.n], t.got).catch(() => {})); });
      await Promise.all(kept);
    }
  } catch { /* offline, or no memory for it: the rectangles stay, and the next visit tries again */ jobs.length = 0; } finally { worker?.terminate(); busy = false; }
}

/** Cuts these bottles out of their photo, one after the other, while she goes on. */
export function cutLater(img: HTMLImageElement, bottles: ToCut[]): void {
  if (bottles.length === 0 || typeof Worker === "undefined") return;
  jobs.push({ img, bottles });
  void work();
}

/** Pictures kept as rectangles before, or left over when the page was closed too early. Only with what is on the device already: nothing is fetched for this. */
export async function cutLeftOver(): Promise<void> {
  try {
    const s = here();
    if (busy || s.demo || s.recovery || !await isCutterHere()) return;
    const left = new Set((await allPhotos()).filter((p) => !p.tried).map((p) => p.id));
    for (const [id, item] of Object.entries(s.items)) {
      if (!item.photoId || !left.has(item.photoId)) continue;
      const p = await getPhoto(item.photoId);
      if (!p) continue;
      const url = URL.createObjectURL(new Blob([p.bytes], { type: p.type })), img = new Image();
      img.src = url;
      try { await img.decode(); } catch { continue; } finally { URL.revokeObjectURL(url); }
      const { naturalWidth: w, naturalHeight: h } = img;
      cutLater(img, [{ id, photoId: item.photoId, ...alone({ x: 0, y: 0, w, h }) }]);
    }
  } catch { /* no storage for photos here */ }
}

/** A frame she put around one bottle herself: it stands in the middle. */
export const alone = (f: Frame): Bottle => ({ frame: { x: f.x + f.w * 0.04, y: f.y + f.h * 0.03, w: f.w * 0.92, h: f.h * 0.94 }, words: [0.42, 0.56, 0.7].map((v) => ({ x: f.x + f.w / 2, y: f.y + f.h * v })), others: [] });
