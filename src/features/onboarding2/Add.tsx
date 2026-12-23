"use client";
/* eslint-disable @next/next/no-img-element -- a small local sample photo, shown as it is */
import { Sheep } from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { SAMPLE_PHOTO } from "@/features/onboarding/content";
import { setOwnPhoto, update } from "@/lib/store";
import { COPY, TYPE } from "./content";
import { Frame, Icon, Primary, Quiet, QuietFile } from "./parts";

const c = COPY.add;

/** What the person gets, at a glance: a photo, each bottle recognised, a day. */
function ThreeSteps() {
  const cap = `mt-2 block text-center ${TYPE.meta}`;
  return (
    <ol aria-label={c.stepsLabel} className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-start gap-x-1">
      <li>
        <span className="flex h-[60px] items-end justify-center"><img src={SAMPLE_PHOTO} alt="" className="h-[46px] w-[84px] border-(length:--hairline) border-ink object-cover" /></span>
        <span className={cap}>{c.steps[0]}</span>
      </li>
      <li aria-hidden="true" className="flex h-[60px] items-center text-ink-soft"><Icon name="arrow" className="size-4" /></li>
      <li>
        <span className="flex h-[60px] items-end justify-center gap-1">
          {["omega", "multivitamin", "theanine"].map((id) => <ProductSlot key={id} id={id} className="h-[52px]! w-[30px]!" />)}
        </span>
        <span className={cap}>{c.steps[1]}</span>
      </li>
      <li aria-hidden="true" className="flex h-[60px] items-center text-ink-soft"><Icon name="arrow" className="size-4" /></li>
      <li>
        <span aria-hidden="true" className="relative mx-auto block h-[60px] w-[72px]">
          <span className="absolute top-[8px] bottom-0 left-[8px] border-l-(length:--rule) border-ink" />
          {["08:30", "19:00"].map((t, i) => (
            <span key={t} className="absolute left-[3px] flex items-center gap-2" style={{ top: 10 + i * 26 }}>
              <span className={`size-[11px] rounded-dot border-(length:--rule) border-ink ${i === 0 ? "bg-butter" : "bg-surface"}`} />
              <span className={`${TYPE.meta} text-ink lining-nums`}>{t}</span>
            </span>
          ))}
        </span>
        <span className={cap}>{c.steps[2]}</span>
      </li>
    </ol>
  );
}

/** Stage 1. One primary action. The prototype cannot read photos, so every path continues with the sample set. */
export function Add({ next, nextManual }: { next: () => void; nextManual: () => void }) {
  const sample = () => { update({ photo: "sample" }); next(); };
  const own = (file: File) => { setOwnPhoto(URL.createObjectURL(file)); update({ photo: "own" }); next(); };
  return (
    <Frame stage={1}
      footer={<>
        <div className="flex justify-around">
          <QuietFile onPick={own}>{c.album}</QuietFile>
          <Quiet onPress={nextManual}>{c.manual}</Quiet>
        </div>
        <Primary onPress={sample}><Icon name="camera" />{c.primary}</Primary>
        <div className="flex justify-center"><Quiet onPress={sample}>{c.sample}</Quiet></div>
      </>}>
      {/* Sized in em of the wordmark, so the sheep keeps its place when the text is larger. */}
      <div className={`relative pt-[1.38em] ${TYPE.wordmark}`}>
        {/* The sheep waits on the wordmark, legs over the question mark it is asking. */}
        <Sheep pose="wait" className="pointer-events-none absolute top-[-0.19em] left-[2.33em] h-[1.79em] w-[1.67em]" />
        <p className="relative">{c.brand}<span>{c.mark}</span></p>
      </div>
      <div className="flex flex-1 flex-col justify-center gap-8 py-5">
        <h1 className={`${TYPE.pitch} text-center`}>{c.pitch[0]}<br />{c.pitch[1]}</h1>
        <ThreeSteps />
      </div>
    </Frame>
  );
}
