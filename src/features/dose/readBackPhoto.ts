"use client";
// The back of one bottle, read inside this page. The photo is let go as soon as it was read; only the words of the directions are given back.
import { openPhoto, pixelsOf } from "@/features/recognize/crop";
import { isReaderHere, openReader, type Reader } from "@/features/recognize/reader/open";
import { PHOTO_EDGE } from "@/features/recognize/reader/size";
import { readBack, type BackRead } from "@/lib/back-label";

export type Reading = { is: "fetching" | "reading"; done: number };

/** null: there is nothing on it that reads like directions. Throws when the reader or the photo cannot be opened. */
export async function readBackPhoto(file: File, stop: AbortSignal, onStep: (r: Reading) => void): Promise<BackRead | null> {
  const url = URL.createObjectURL(file);
  let reader: Reader | null = null;
  try {
    onStep({ is: "reading", done: 0 });
    let img: HTMLImageElement;
    try { img = await openPhoto(url); } catch { return null; }
    const pixels = pixelsOf(img, PHOTO_EDGE);
    const first = !await isReaderHere();
    reader = await openReader((done) => { if (first && !stop.aborted) onStep({ is: "fetching", done }); }, stop);
    onStep({ is: "reading", done: 0 });
    const lines = await reader.read(pixels, (done) => { if (!stop.aborted) onStep({ is: "reading", done }); });
    stop.throwIfAborted();
    return readBack(lines);
  } finally { reader?.close(); URL.revokeObjectURL(url); }
}
