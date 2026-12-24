"use client";
import { useEffect, useState } from "react";
import { forgetLook, lookAt } from "@/features/recognize/look";
import { isReaderHere, MEGABYTES } from "@/features/recognize/reader/open";
import { enterDemo, update } from "@/lib/store";
import { COPY, TYPE } from "./content";
import { Demo } from "./Demo";
import { openManual } from "./model";
import { Frame, Icon, PrimaryFile, Quiet, QuietFile } from "./parts";
import { WaitingSheep } from "./Sheeps";

const c = COPY.add;

/**
 * Stage 1. One centred column: the sheep on the wordmark with its tagline, then what will happen.
 * A photo of the person's own is looked at as soon as it is chosen; the demo is one choice among the others, and is kept apart from the person's own list.
 */
export function Add({ next, demo, restore }: { next: () => void; demo: () => void; restore: () => void }) {
  /* What a first photo costs is said here, so choosing one is also the yes to it. */
  const [here, setHere] = useState(true);
  useEffect(() => { let live = true; void isReaderHere().then((h) => { if (live) setHere(h); }); return () => { live = false; }; }, []);
  const own = (file: File) => { update(openManual); void lookAt(URL.createObjectURL(file)); next(); };
  return (
    <Frame stage={1}
      footer={<>
        <p className={`mb-2 text-center ${TYPE.meta}`}>{c.demo}{here ? null : <span className="inline-block">{c.first(MEGABYTES)}</span>}</p>
        <PrimaryFile onPick={own}>{c.primary}</PrimaryFile>
        <div className="mt-2 grid grid-cols-[1fr_1px_1fr] items-center">
          <QuietFile onPick={own} className="justify-center text-ink!"><Icon name="image" className="size-5" />{c.album}</QuietFile>
          <span aria-hidden="true" className="h-4 bg-line-soft" />
          <Quiet onPress={() => { forgetLook(); update(openManual); next(); }} className="justify-center text-ink!"><Icon name="pen" className="size-5" />{c.manual}</Quiet>
        </div>
        <div className="flex justify-center gap-x-7">
          <Quiet onPress={() => { forgetLook(); enterDemo(); demo(); }}>{c.sample}<Icon name="arrow" className="size-4" /></Quiet>
          <Quiet onPress={restore}>{c.restore}</Quiet>
        </div>
      </>}>
      <div className="flex flex-1 flex-col items-center">
        <div aria-hidden="true" className="flex-[2]" />
        {/* Sized in em of the wordmark, so the sheep keeps its place when the text is larger. */}
        <div className={`relative pt-[1.38em] ${TYPE.wordmark}`}>
          <WaitingSheep className="pointer-events-none absolute top-[-0.19em] left-[2.33em] h-[1.79em] w-[1.67em]" />
          {/* The full-width mark is half empty; its box is trimmed so the word sits in the true centre. */}
          <p className="relative whitespace-nowrap">{c.brand}<span className="inline-block w-[0.46em]">{c.mark}</span></p>
        </div>
        <h1 className={`mt-4 text-center [@media(max-height:620px)]:mt-2 ${TYPE.pitch}`}><span className="inline-block">{c.pitch[0]}</span><span className="inline-block">{c.pitch[1]}</span></h1>
        <div className="mt-14 w-full [@media(max-height:700px)]:mt-6 [@media(max-height:620px)]:mt-3"><Demo /></div>
        <div aria-hidden="true" className="flex-[3]" />
      </div>
    </Frame>
  );
}
