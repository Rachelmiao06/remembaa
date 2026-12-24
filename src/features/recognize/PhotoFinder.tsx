"use client";
/* eslint-disable @next/next/no-img-element -- the person's own photo, read and shown on this device, never uploaded */
// One photo, one or several bottles. She touches every bottle, so the number of bottles is hers and none can go missing without a word:
// each one she touched gets a row, read or not. The words are read inside this page. What is read is a candidate she compares.
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { TextAction } from "@/components/ui";
import { largest, readBottle, shareOut, type Bottle as Read } from "@/lib/bottle-text";
import type { LabelIndex } from "@/lib/product-search";
import { type State } from "@/lib/store";
import { useAdder, type Added } from "./Adder";
import { PHOTO as c, PICTURE } from "./content";
import { cutLater } from "./sticker";
import { threeOf } from "./reader/cutout";
import { cutUrl, frameOf, keepPicture, openPhoto, pixelsOf, type Frame } from "./crop";
import { Bottle, BODY, LabelResults, META, sayOf, Source, type PickedLabel } from "./Finder";
import { openIndex } from "./load";
import { pictureOf } from "./picture";
import { inIosApp } from "@/native/bridge";
import type { Line } from "./reader/lines";
import { MEGABYTES, isReaderHere, openReader, type Reader } from "./reader/open";
import { PHOTO_EDGE } from "./reader/size";

type Dot = { x: number; y: number; /** She said there is only one bottle on the photo. */ alone?: true };
type Seen = { dot: Dot; read: Read; /** The largest print on it, for her to correct. */ words: string; frame: Frame; cut: string; /** Places on the photo: words on it, and one on each bottle beside it. */ at: { x: number; y: number }[]; others: { x: number; y: number }[] };
type Step =
  | { is: "point" } | { is: "ask" } | { is: "failed" } | { is: "unopened" }
  | { is: "fetching" | "reading"; done: number }
  | { is: "seen"; bottles: Seen[]; index: LabelIndex; img: HTMLImageElement };

const BLACK = `flex min-h-[3.25rem] w-full items-center justify-center rounded-pill border-0 bg-ink px-5 font-body text-[1.0625rem] font-medium text-surface disabled:opacity-45`;
/** A breath for the screen between two pieces of work. */
const breath = () => new Promise((ok) => setTimeout(ok, 0));

/** The photo with a number on every bottle she touched. A second touch on a number takes it away. */
function Points({ src, dots, onDots, fixed }: { src: string; dots: Dot[]; onDots: (d: Dot[]) => void; fixed: boolean }) {
  /* A click, not a touch: a scroll that begins on the photo leaves no number behind. */
  const put = (e: MouseEvent<HTMLDivElement>) => {
    if (fixed || (e.target as HTMLElement).closest("button")) return;
    const r = e.currentTarget.getBoundingClientRect();
    onDots([...dots, { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }]);
  };
  return (
    <div className="relative w-fit max-w-full touch-manipulation select-none" onClick={put}>
      <img src={src} alt={c.alt} draggable={false} className="block max-h-[62dvh] max-w-full border-(length:--hairline) border-line-soft bg-paper" />
      {dots.map((d, i) => (
        <button key={`${d.x} ${d.y}`} type="button" disabled={fixed} aria-label={c.dot(i + 1)} onClick={() => onDots(dots.filter((o) => o !== d))} style={{ left: `${d.x * 100}%`, top: `${d.y * 100}%` }}
          className="absolute flex size-(--tap) -translate-1/2 items-center justify-center rounded-flat border-0 bg-transparent p-0">
          <span className="flex size-7 items-center justify-center border-(length:--rule) border-ink bg-butter font-numeral text-[1.0625rem] leading-none font-medium text-ink lining-nums">{i + 1}</span>
        </button>
      ))}
    </div>
  );
}

/** One bottle she touched. Always here, whatever could be read. */
function Row({ n, seen, index, img, s, say, keep, onAdded }: { n: number; seen: Seen; index: LabelIndex; img: HTMLImageElement; s: State; say: (line: string) => void; keep: boolean; onAdded?: (id: string) => void }) {
  const found = seen.read.is === "found";
  const { words } = seen;
  const [typing, setTyping] = useState(!found);
  const [text, setText] = useState(found ? "" : words);
  /* What was read is looked up at once only when nothing else is known about the bottle. */
  const [changed, setChanged] = useState(seen.read.is === "unread");
  const [mine, setMine] = useState<Added | null>(null);
  /** The label whose own packshot we have needs no cut. */
  const shown = useRef(false);
  const { add, question } = useAdder({
    s, say, onDone: (a) => {
      setMine(a);
      if (a.fresh) { say(c.added(a.name)); onAdded?.(a.id); }
      /* She said it is a bottle already in the list: this is its picture too, unless it has one. */
      if (keep && (a.fresh || !s.items[a.id]?.photoId) && !shown.current) { const b = { frame: seen.frame, words: seen.at, others: seen.others }; void keepPicture(s, a.id, img, b).then((photoId) => { if (photoId) void cutLater(img, [{ id: a.id, photoId, ...b }]); else say(PICTURE.failed); }); }
    },
  });
  const item = mine ? s.items[mine.id] : undefined;
  if (item?.included) return (
    <li className="flex items-center gap-4 border-b-(length:--hairline) border-line-soft py-3">
      <img src={seen.cut} alt="" className="h-[72px] w-[52px] shrink-0 object-cover" />
      <p className={`min-w-0 break-words ${BODY}`}><span className={`block ${META}`}>{c.nth(n)}</span>{(mine?.fresh ? c.added : c.there)(item.name)}</p>
    </li>
  );
  const pick = { onPick: (l: PickedLabel) => { shown.current = pictureOf(l.picked.label.labelId) !== null; add(l.itemName, l.picked); }, onNone: (name: string) => { shown.current = false; add(name); } };
  return (
    <li className="border-b-(length:--hairline) border-line-soft py-3">
      <div className="flex items-start gap-4">
        <img src={seen.cut} alt="" className="h-[72px] w-[52px] shrink-0 object-cover" />
        <div className="min-w-0">
          <h3 className={META}>{c.nth(n)}</h3>
          <p className={`${BODY} break-words`}>{seen.read.is === "unread" ? `${words ? c.saw(words) : ""}${c.unread}` : sayOf(seen.read) ?? c.compare}</p>
        </div>
      </div>
      {seen.read.is === "unread" ? null : <Bottle quiet s={seen.read} index={index} {...pick} />}
      {typing ? (
        <div className="mt-2">
          <input value={text} onChange={(e) => { setText(e.target.value); setChanged(true); }} aria-label={c.field(n)} placeholder={c.hint} maxLength={80} enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false}
            className={`block min-h-(--tap) w-full rounded-pill border-0 bg-paper px-4 text-ink placeholder:text-ink-soft ${BODY}`} />
          <LabelResults query={changed ? text : ""} shown={3} {...pick} />
          {text.trim() ? <TextAction className="max-w-full text-left break-all" onPress={() => pick.onNone(text.trim().slice(0, 40))}>{c.add(text.trim().slice(0, 40))}</TextAction> : null}
        </div>
      ) : <TextAction onPress={() => setTyping(true)}>{c.mine}</TextAction>}
      {question}
    </li>
  );
}

export function PhotoFinder({ src, s, say, onAdded, onSelf }: {
  src: string; s: State; say: (line: string) => void; onAdded?: (id: string) => void;
  /** She would rather look for it herself. */
  onSelf?: () => void;
}) {
  const [dots, setDots] = useState<Dot[]>([]);
  const [step, setStep] = useState<Step>({ is: "point" });
  const [keep, setKeep] = useState(true);
  const stop = useRef<AbortController | null>(null);
  const reader = useRef<Reader | null>(null);
  /** What was read off this photo already: one more bottle needs no second reading. */
  const lines = useRef<Line[] | null>(null);
  const results = useRef<HTMLDivElement>(null);
  useEffect(() => () => { stop.current?.abort(); reader.current?.close(); }, []);
  useEffect(() => { if (step.is === "seen") { results.current?.focus({ preventScroll: true }); results.current?.scrollIntoView({ block: "start", behavior: "smooth" }); } }, [step.is]);

  const work = async (at: Dot[]) => {
    stop.current?.abort();
    const mine = (stop.current = new AbortController());
    const gone = () => mine.signal.aborted;
    let img: HTMLImageElement;
    try { img = await openPhoto(src); } catch { setStep({ is: "unopened" }); return; }
    try {
      const pixels = pixelsOf(img, PHOTO_EDGE);
      const { width, height } = pixels;
      if (!lines.current) {
        setStep({ is: "fetching", done: 0 });
        const r = await openReader((done) => { if (!gone()) setStep({ is: "fetching", done }); }, mine.signal);
        if (gone()) { r.close(); return; }
        reader.current = r;
        setStep({ is: "reading", done: 0 });
        const got = await r.read(pixels, (done) => { if (!gone()) setStep({ is: "reading", done }); });
        /* The models take a lot of memory. They are not needed again for this photo. */
        r.close();
        if (gone()) return;
        lines.current = got;
      }
      const index = await openIndex();
      const spots = at.map((d) => ({ x: d.x * width, y: d.y * height }));
      const parts = shareOut(lines.current, spots, at.length === 1 && at[0].alone);
      const scale = img.naturalWidth / width;
      const bottles: Seen[] = [];
      const at3 = (i: number) => (parts[i].length > 0 ? threeOf(parts[i]) : [spots[i]]).map((w) => ({ x: w.x * scale, y: w.y * scale }));
      for (const [i, dot] of at.entries()) {
        await breath();
        if (gone()) return;
        const f = frameOf({ width, height }, spots[i], parts[i], spots.filter((_, j) => j !== i));
        const frame = { x: f.x * scale, y: f.y * scale, w: f.w * scale, h: f.h * scale };
        bottles.push({ dot, read: readBottle(index, parts[i]), words: largest(parts[i]), frame, cut: cutUrl(img, frame), at: at3(i), others: spots.flatMap((_, j) => (j === i ? [] : [at3(j)[at3(j).length >> 1]])) });
      }
      setStep({ is: "seen", bottles, index, img });
    } catch { reader.current?.close(); if (!gone()) setStep({ is: "failed" }); }
  };
  const begin = async (at: Dot[]) => {
    if (at.length === 0) return;
    setDots(at);
    if (lines.current || await isReaderHere()) void work(at); else setStep({ is: "ask" });
  };
  const back = () => { stop.current?.abort(); setStep({ is: "point" }); };

  if (step.is === "unopened") return <p role="status" className={BODY}>{c.unopened}</p>;
  const pointing = step.is === "point";
  const read = step.is === "seen" ? step.bottles.filter((b) => b.read.is === "found").length : 0;
  return (
    <div>
      {pointing ? <p className={`mb-3 ${BODY}`}>{c.point}</p> : null}
      <Points src={src} dots={dots} onDots={setDots} fixed={!pointing} />
      {pointing ? (
        <div className="mt-3">
          <button type="button" disabled={dots.length === 0} onClick={() => void begin(dots)} className={BLACK}>{c.look(dots.length)}</button>
          <div className="flex flex-wrap gap-x-5">
            {dots.length === 0 ? <TextAction onPress={() => void begin([{ x: 0.5, y: 0.5, alone: true }])}>{c.one}</TextAction> : null}
          </div>
        </div>
      ) : null}
      {step.is === "ask" ? (
        <div role="group" aria-label={c.fetch} className="mt-3">
          <p role="status" className={BODY}>{c.ask(MEGABYTES)}</p>
          <button type="button" onClick={() => void work(dots)} className={`mt-3 ${BLACK}`}>{c.fetch}</button>
          <TextAction onPress={() => { if (onSelf) onSelf(); else back(); }}>{c.self}</TextAction>
        </div>
      ) : null}
      {step.is === "fetching" || step.is === "reading" ? (
        <div className="mt-3">
          <p role="status" className={`${BODY} lining-nums`}>{step.is === "fetching" && inIosApp() ? c.opening : (step.is === "fetching" ? c.fetching : c.reading)(Math.floor(step.done * 100))}</p>
          <div aria-hidden="true" className="mt-2 h-(--bar) bg-line-soft"><div className="h-full bg-ink" style={{ width: `${step.done * 100}%` }} /></div>
          <TextAction onPress={back}>{c.cancel}</TextAction>
        </div>
      ) : null}
      {step.is === "failed" ? (
        <div className="mt-3">
          <p role="status" className={BODY}>{c.failed}</p>
          <div className="flex flex-wrap gap-x-5"><TextAction className="font-medium" onPress={() => void work(dots)}>{c.retry}</TextAction>{onSelf ? <TextAction onPress={onSelf}>{c.self}</TextAction> : null}</div>
        </div>
      ) : null}
      {step.is === "seen" ? (
        <div ref={results} tabIndex={-1} className="mt-5 scroll-mt-4 outline-none!">
          <p role="status" className="font-name text-[1.1875rem] leading-[1.35] font-medium lining-nums">{c.count(step.bottles.length, read)}</p>
          <p className={`mt-1 ${BODY}`}>{c.check}</p>
          <TextAction onPress={back}>{c.more}</TextAction>
          {s.demo ? null : (
            <label className={`flex min-h-(--tap) cursor-pointer items-center gap-3 ${BODY}`}>
              <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} className="size-5 shrink-0 accent-ink" />
              <span>{c.keep}<span className={`block ${META}`}>{c.keepNote}</span></span>
            </label>
          )}
          <ul className="mt-2 border-t-(length:--rule) border-ink">
            {step.bottles.map((b, i) => <Row key={`${b.dot.x} ${b.dot.y}`} n={i + 1} seen={b} index={step.index} img={step.img} s={s} say={say} keep={keep && !s.demo} onAdded={onAdded} />)}
          </ul>
          {read > 0 ? <Source /> : null}
        </div>
      ) : null}
    </div>
  );
}
