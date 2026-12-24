"use client";
/* eslint-disable @next/next/no-img-element -- local cutouts with transparency, and the person's own pictures from this device */
// The one way a screen shows a product, for every item of the list. In this order: the checked packshot of one of the app's own bottles
// (only a drawing in the public web build, so there the person's own picture goes before it); the person's own picture of their bottle; the packshot of exactly the label they picked; an empty frame. Never another product's picture.
import { useEffect, useState } from "react";
import { pictureOf } from "@/features/recognize/picture";
import { isKnown } from "@/lib/day";
import { DRAWN } from "@/lib/drawn";
import { labelOf } from "@/lib/label";
import { getPhoto } from "@/lib/photos";
import { useStore } from "@/lib/store";

const BOX = { row: "h-[72px] w-[52px]", feature: "h-[150px] w-[104px]", hero: "h-[300px] w-[200px]" } as const;
const FRAME = { row: "h-[72px] w-[52px]", feature: "h-[132px] w-[88px]", hero: "h-[300px] w-[200px]" } as const;

export type ProductSlotProps = { id: string; size?: keyof typeof BOX; alt?: string; className?: string };

/** One address for each picture, for as long as the page lives. A picture never changes under its id. */
const urls = new Map<string, Promise<string | null>>();
function urlOf(photoId: string): Promise<string | null> {
  let url = urls.get(photoId);
  if (!url) {
    url = getPhoto(photoId).then((p) => (p ? URL.createObjectURL(new Blob([p.bytes], { type: p.type })) : null)).catch(() => null);
    urls.set(photoId, url);
    void url.then((u) => { if (!u) urls.delete(photoId); });
  }
  return url;
}

/** When the page has come to rest, and each time she comes back to it: pictures that are still rectangles get their background taken away. */
let looked = false;
function tidyLater() {
  if (looked) return;
  looked = true;
  const tidy = () => window.setTimeout(() => { void import("@/features/recognize/sticker").then((m) => m.cutLeftOver()).catch(() => {}); }, 3000);
  tidy();
  /* An app on the home screen stays open for days. */
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") tidy(); });
}

/** undefined: still being read. null: there is none. */
function useOwnPicture(photoId: string | undefined): string | null | undefined {
  const [got, setGot] = useState<{ id: string; url: string | null } | null>(null);
  useEffect(() => {
    if (!photoId) return;
    let live = true;
    void urlOf(photoId).then((url) => { if (url) tidyLater(); if (live) setGot({ id: photoId, url }); });
    return () => { live = false; };
  }, [photoId]);
  return !photoId ? null : got?.id === photoId ? got.url : undefined;
}

export function ProductSlot({ id, size = "row", alt = "", className = "" }: ProductSlotProps) {
  const item = useStore().items[id];
  const known = isKnown(id);
  const own = useOwnPicture(known && !DRAWN ? undefined : item?.photoId);
  const label = known ? null : labelOf(item);
  const packshot = known ? id : label && pictureOf(label.labelId);
  const box = `inline-flex shrink-0 items-end justify-center ${BOX[size]} ${className}`;
  if (own === undefined) return <span className={box} />;
  const src = own ?? (packshot ? `/assets/products/${packshot}.webp` : null);
  if (!src) return <span role="img" aria-label="没有图片" className={`inline-block shrink-0 border-(length:--hairline) border-dashed border-ink-soft ${FRAME[size]} ${className}`} />;
  return (
    <span data-picture={own ? "own-photo" : "packshot"} className={box}>
      <img src={src} alt={alt || (own ? "你拍的照片" : "")} className="max-h-full max-w-full object-contain" />
    </span>
  );
}
