// Fetches the reader from this app's own address, once she has agreed to the download, and talks to it.
// The photo goes to a worker inside this page. Neither the photo nor what is on it is sent anywhere.
import { onPhone } from "../../../native/bridge.ts";
import type { Line, Pixels } from "./lines";
import type { Ask, Tell } from "./worker";

/** Bytes as they travel (gzip). A test compares them with the files. */
export const FILES = { "engine.wasm": 3792479, "find.onnx": 1595416, "read.onnx": 4123647, "letters.txt": 15174 } as const;
/** The two halves of the model that cuts a bottle out (SlimSAM-77, Apache-2.0). Fetched after the reading, while she goes on. */
export const CUT_FILES = { "see.onnx": 6765313, "cut.onnx": 3475690 } as const;
const SIZE = { ...FILES, ...CUT_FILES };
type File = keyof typeof SIZE;
const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
const TOTAL = sum(FILES);
/** What the question before the download says: everything a photo of bottles needs. */
export const MEGABYTES = Math.ceil(sum(SIZE) / 1e6);
const SHELF = "ocr-pp6-tiny-ort-1.31.1";
const urlOf = (f: File) => `/ocr/${f}.gz`;

/** The iPhone app carries the files, so it needs no second copy. Only on https or localhost. On a plain http address the browser's ordinary cache has to do. */
const shelf = async (): Promise<Cache | null> => { try { return onPhone() || typeof caches === "undefined" ? null : await caches.open(SHELF); } catch { return null; } };
let had = false;

/** True when nothing has to be downloaded. */
export async function isReaderHere(): Promise<boolean> {
  if (had || onPhone()) return true;
  const s = await shelf();
  if (!s) return false;
  return (await Promise.all((Object.keys(FILES) as (keyof typeof FILES)[]).map((f) => s.match(urlOf(f))))).every(Boolean);
}

/** Kept on this device already, by this page or by the installed app's helper. Nothing is fetched to find out. */
export async function isCutterHere(): Promise<boolean> {
  if (onPhone()) return true;
  if (typeof caches === "undefined") return false;
  try { return (await Promise.all(["engine.wasm" as const, ...(Object.keys(CUT_FILES) as (keyof typeof CUT_FILES)[])].map((f) => caches.match(urlOf(f), { ignoreSearch: true })))).every(Boolean); } catch { return false; }
}

/** Some servers unpack .gz on the way. The first two bytes say whether this one did. */
async function unpacked(bytes: Uint8Array<ArrayBuffer>): Promise<ArrayBuffer> {
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes.buffer;
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

export async function fetchPart(f: File, onBytes: (n: number) => void, stop?: AbortSignal): Promise<ArrayBuffer> {
  const s = await shelf();
  const kept = await s?.match(urlOf(f));
  if (kept) { onBytes(SIZE[f]); return unpacked(new Uint8Array(await kept.arrayBuffer())); }
  const res = await fetch(urlOf(f), { signal: stop });
  if (!res.ok || !res.body) throw new Error(`${f}: ${res.status}`);
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let got = 0;
  for (const r = res.body.getReader(); ;) {
    const { done, value } = await r.read();
    if (done) break;
    chunks.push(value as Uint8Array<ArrayBuffer>);
    got += value.length;
    onBytes(Math.min(got, SIZE[f]));
  }
  onBytes(SIZE[f]);
  const all = new Uint8Array(await new Blob(chunks).arrayBuffer());
  try { await s?.put(urlOf(f), new Response(all, { headers: { "Content-Type": "application/octet-stream" } })); } catch { /* no room: it is fetched again next time */ }
  return unpacked(all);
}

export type Reader = { read: (p: Pixels, onStep: (done: number) => void) => Promise<Line[]>; close: () => void };

export async function openReader(onProgress: (done: number) => void, stop?: AbortSignal): Promise<Reader> {
  const got: Partial<Record<File, number>> = {};
  const part = (f: File) => fetchPart(f, (n) => { got[f] = n; onProgress(Object.values(got).reduce((a, b) => a + b, 0) / TOTAL); }, stop);
  const [engine, find, read, letters] = await Promise.all([part("engine.wasm"), part("find.onnx"), part("read.onnx"), part("letters.txt")]);
  stop?.throwIfAborted();
  const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
  const ask = <T>(m: Ask, move: Transferable[], hear: (t: Tell) => T | undefined) => new Promise<T>((ok, no) => {
    worker.onmessage = ({ data }: MessageEvent<Tell>) => { if (data.is === "failed") no(new Error(data.why)); else { const t = hear(data); if (t !== undefined) ok(t); } };
    worker.onerror = (e) => no(new Error(e.message || "reader stopped"));
    worker.postMessage(m, move);
  });
  try {
    await ask({ open: { engine, find, read }, letters: new TextDecoder().decode(letters).split("\n") }, [engine, find, read], (t) => (t.is === "open" ? true : undefined));
  } catch (e) { worker.terminate(); throw e; }
  had = true;
  return {
    read: (p, onStep) => ask<Line[]>({ read: p }, [p.data.buffer as ArrayBuffer], (t) => { if (t.is === "step") onStep(t.done); return t.is === "lines" ? t.lines : undefined; }),
    close: () => worker.terminate(),
  };
}
