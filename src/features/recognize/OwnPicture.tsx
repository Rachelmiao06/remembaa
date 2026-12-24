"use client";
/* eslint-disable @next/next/no-img-element -- the person's own photo, kept on this device, never uploaded */
// Her own photo as the picture of her own bottle: she puts a frame around it, and only that part is kept. Its background is taken away afterwards (sticker.ts).
import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { TextAction } from "@/components/ui";
import { isKnown } from "@/lib/day";
import { labelOf } from "@/lib/label";
import { frameAt, getPhoto, type OwnPhoto } from "@/lib/photos";
import type { State } from "@/lib/store";
import { PICTURE as c } from "./content";
import { dropPicture, keepPicture, openPhoto, type Frame } from "./crop";
import { alone, cutLater } from "./sticker";
import { BODY, META } from "./Finder";
import { pictureOf } from "./picture";

function Pick({ capture, onPick, children }: { capture?: boolean; onPick: (f: File) => void; children: string }) {
  return (
    <label className="inline-flex min-h-(--tap) cursor-pointer items-center font-ui text-body underline decoration-1 underline-offset-[5px] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
      {children}
      <input type="file" accept="image/*" capture={capture ? "environment" : undefined} className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f); e.target.value = ""; }} />
    </label>
  );
}

/** The photo with a movable frame of a bottle's proportions. */
function Cropper({ img, start, saying, onSave, onCancel }: { img: HTMLImageElement; /** Where the bottle was the last time. */ start?: Frame; saying: string; onSave: (f: { x: number; y: number; w: number; h: number }) => void; onCancel: () => void }) {
  const size = { width: img.naturalWidth, height: img.naturalHeight };
  const [at, setAt] = useState(start ? { x: start.x + start.w / 2, y: start.y + start.h / 2 } : { x: size.width / 2, y: size.height / 2 });
  const most = Math.min(size.height, size.width * (72 / 52));
  const [part, setPart] = useState(start ? Math.min(1, Math.max(0.15, start.h / most)) : 0.8);
  const f = frameAt(size, at, most * part);
  const pc = (v: number, of: number) => `${(v / of) * 100}%`;
  const move = (dx: number, dy: number) => setAt({ x: f.x + f.w / 2 + dx * f.w * 0.1, y: f.y + f.h / 2 + dy * f.h * 0.1 });
  const keys: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const press = (e: KeyboardEvent) => { const k = keys[e.key]; if (k) { e.preventDefault(); move(...k); } };
  return (
    <div className="mt-2">
      <p className={BODY}>{c.move}</p>
      <button type="button" aria-label={c.frame} onKeyDown={press}
        onClick={(e) => { if (e.detail === 0) return; const r = e.currentTarget.getBoundingClientRect(); setAt({ x: ((e.clientX - r.left) / r.width) * size.width, y: ((e.clientY - r.top) / r.height) * size.height }); }}
        className="relative mt-2 block w-fit max-w-full touch-manipulation overflow-hidden rounded-flat border-0 bg-paper p-0">
        <img src={img.src} alt="" draggable={false} className="block max-h-[56dvh] max-w-full" />
        <span aria-hidden="true" className="absolute border-(length:--rule) border-ink outline-2 outline-surface" style={{ left: pc(f.x, size.width), top: pc(f.y, size.height), width: pc(f.w, size.width), height: pc(f.h, size.height) }} />
      </button>
      <div className="flex flex-wrap gap-x-5">
        <TextAction onPress={() => setPart(Math.max(0.15, part * 0.82))}>{c.nearer}</TextAction>
        <TextAction onPress={() => setPart(Math.min(1, part / 0.82))}>{c.farther}</TextAction>
      </div>
      <div className="flex flex-wrap gap-x-5">
        <TextAction className="font-medium" onPress={() => onSave(f)}>{saying}</TextAction>
        <TextAction onPress={onCancel}>{c.cancel}</TextAction>
      </div>
    </div>
  );
}

export function OwnPicture({ s, id }: { s: State; id: string }) {
  const item = s.items[id];
  const [url, setUrl] = useState<string | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [note, setNote] = useState("");
  /** Her own photo of this bottle, kept from before, to cut again. */
  const [kept, setKept] = useState<OwnPhoto | null>(null);
  const [recut, setRecut] = useState(false);
  const { photoId, originalId } = item;
  useEffect(() => {
    let live = true;
    const shown = photoId ? getPhoto(photoId) : Promise.resolve(null);
    void (originalId ? getPhoto(originalId).then((p) => p ?? shown) : shown).catch(() => null).then((p) => { if (live) setKept(p?.type === "image/jpeg" ? p : null); });
    return () => { live = false; };
  }, [photoId, originalId]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const label = useMemo(() => labelOf(item), [item]);
  const packshot = label ? pictureOf(label.labelId) : null;
  if (s.demo) return <p className={META}>{c.demo}</p>;
  const close = () => { setImg(null); setUrl(null); setRecut(false); };
  const open = async (file: Blob) => {
    setNote("");
    const next = URL.createObjectURL(file);
    try { const got = await openPhoto(next); setUrl(next); setImg(got); } catch { URL.revokeObjectURL(next); setNote(c.unopened); }
  };
  const cut = (from: HTMLImageElement, shown: string, f: Frame) => { setNote(c.cutting); void cutLater(from, [{ id, photoId: shown, ...alone(f) }]).then((n) => setNote(n > 0 ? c.cutDone : c.notCut)); };
  if (img && recut) return <Cropper img={img} start={kept?.at?.frame} saying={c.recut} onCancel={close} onSave={(f) => { if (photoId) cut(img, photoId, f); close(); }} />;
  if (img) return <Cropper img={img} saying={c.save} onCancel={close} onSave={(f) => { void keepPicture(s, id, img, alone(f)).then((now) => { if (now) cut(img, now, f); else setNote(c.failed); close(); }); }} />;
  return (
    <div>
      <p className={META}>{item.photoId ? c.own : packshot ? c.packshot : isKnown(id) ? c.drawn : c.none}</p>
      {item.photoId ? <p className={META}>{kept ? c.betterKept : c.better}</p> : null}
      <div className="flex flex-wrap gap-x-5">
        <Pick capture onPick={(f) => void open(f)}>{item.photoId ? c.again : c.take}</Pick>
        <Pick onPick={(f) => void open(f)}>{c.album}</Pick>
        {kept ? <TextAction onPress={() => { setRecut(true); void open(new Blob([kept.bytes], { type: kept.type })); }}>{c.recut}</TextAction> : null}
        {item.photoId ? <TextAction onPress={() => dropPicture(id, item)}>{c.remove}</TextAction> : null}
      </div>
      <p role="status" className={META}>{note}</p>
    </div>
  );
}
