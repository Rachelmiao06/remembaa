// Cuts one bottle out of a photo as a small upright picture, and keeps it on this device. Nothing is repainted: it is a piece of her own photo. sticker.ts takes the background away afterwards.
import { dateKey } from "@/lib/intake";
import { KEPT_EDGE, deletePhoto, frameAt, putPhoto, tidyPhotos } from "@/lib/photos";
import { picturesInUse, updateItem, type State } from "@/lib/store";
import type { SeenLine, Spot } from "@/lib/bottle-text";
import type { Pixels } from "./reader/lines";

export type Frame = { x: number; y: number; w: number; h: number };

export async function openPhoto(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

function draw(img: HTMLImageElement, f: Frame, edge: number): HTMLCanvasElement {
  const scale = Math.min(1, edge / Math.max(f.w, f.h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(f.w * scale));
  canvas.height = Math.max(1, Math.round(f.h * scale));
  canvas.getContext("2d", { willReadFrequently: true })!.drawImage(img, f.x, f.y, f.w, f.h, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** The whole photo for the reader, no larger than it can use. */
export function pixelsOf(img: HTMLImageElement, edge: number): Pixels {
  const c = draw(img, { x: 0, y: 0, w: img.naturalWidth, h: img.naturalHeight }, edge);
  return c.getContext("2d")!.getImageData(0, 0, c.width, c.height);
}

export const cutUrl = (img: HTMLImageElement, f: Frame): string => draw(img, f, 240).toDataURL("image/jpeg", 0.8);

/** Where one bottle probably is: around its own words, no wider than the way to the next bottle. She can move it later. */
export function frameOf(img: { width: number; height: number }, spot: Spot, lines: (SeenLine & { w: number })[], others: Spot[]): Frame {
  const gap = Math.min(img.width, ...others.map((o) => Math.hypot(o.x - spot.x, o.y - spot.y)));
  if (lines.length === 0) return frameAt(img, spot, others.length > 0 ? gap * 1.7 : img.height * 0.9);
  const mid = (a: number, b: number) => (a + b) / 2;
  const [left, right] = [Math.min(...lines.map((l) => l.x - l.w / 2)), Math.max(...lines.map((l) => l.x + l.w / 2))];
  const [top, foot] = [Math.min(...lines.map((l) => l.y)), Math.max(...lines.map((l) => l.y))];
  const high = Math.max((foot - top) * 1.9, (right - left) * 1.75);
  /* The cap is above the words, so the middle of the bottle is too. */
  return frameAt(img, { x: mid(mid(left, right), spot.x), y: mid(top, foot) - (foot - top) * 0.12 }, others.length > 0 ? Math.min(high, gap * 1.9) : high);
}

/** Saves the cut as the picture of this item, in place of the one before, and gives its id. Null: this device would not keep it. */
export async function keepPicture(s: State, id: string, img: HTMLImageElement, f: Frame): Promise<string | null> {
  const c = draw(img, f, KEPT_EDGE);
  const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", 0.85));
  if (!blob) return null;
  const on = dateKey(new Date());
  try {
    const photoId = await putPhoto({ type: blob.type, bytes: await blob.arrayBuffer(), width: c.width, height: c.height, on });
    updateItem(id, { photoId });
    const old = s.items[id]?.photoId;
    if (old) void deletePhoto(old).catch(() => {});
    /* Damaged records leave the list empty for now; their pictures have to wait for them. */
    if (!s.recovery && !s.demo) void tidyPhotos(picturesInUse().add(photoId), on).catch(() => {});
    return photoId;
  } catch { return null; }
}

export function dropPicture(id: string, photoId: string) {
  updateItem(id, { photoId: undefined });
  void deletePhoto(photoId).catch(() => {});
}
