"use client";
/* eslint-disable @next/next/no-img-element -- the person's own photo, shown on this device, never uploaded */
import { useEffect, useState } from "react";
import { enterDemo, getOwnPhoto, setOwnPhoto, update } from "@/lib/store";
import { COPY, TYPE } from "./content";
import { openManual } from "./model";
import { Frame, Primary, Quiet, QuietFile } from "./parts";

const c = COPY.photo;

/** The photo that lives in memory only, read after the first frame. Gone after a reload. */
export function useOwnPhoto(): [string | null, (file: File) => void] {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => { const t = setTimeout(() => setUrl(getOwnPhoto()), 0); return () => clearTimeout(t); }, []);
  return [url, (file) => { const u = URL.createObjectURL(file); setOwnPhoto(u); setUrl(u); }];
}

/** The person's own photo, next to which the person adds what they read. Nothing is recognised or guessed from it and nothing is added; every way on stays open. */
export function Photo({ back, next, demo }: { back: () => void; next: () => void; demo: () => void }) {
  const [photo, pick] = useOwnPhoto();
  return (
    <Frame stage={2} onBack={back}
      footer={<>
        <Primary onPress={() => { update(openManual); next(); }}>{c.manual}</Primary>
        <div className="mt-2 grid grid-cols-[1fr_1px_1fr] items-center">
          <QuietFile onPick={pick} className="justify-center text-ink!">{c.again}</QuietFile>
          <span aria-hidden="true" className="h-4 bg-line-soft" />
          <Quiet className="justify-center text-ink!" onPress={() => { enterDemo(); demo(); }}>{c.sample}</Quiet>
        </div>
      </>}>
      <h1 className={TYPE.h1}>{photo ? c.title : c.goneTitle}</h1>
      <p className={`mt-2 ${TYPE.body}`}>{photo ? c.sub : c.goneSub}</p>
      {photo ? <img src={photo} alt={c.alt} className="mt-5 max-h-[42dvh] w-full border-(length:--hairline) border-line-soft bg-paper object-contain" /> : null}
      <p className={`mt-4 ${TYPE.secondary}`}>{c.tip}</p>
    </Frame>
  );
}
