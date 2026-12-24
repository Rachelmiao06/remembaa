"use client";
// How much each time: the app shows what the label says, the person compares it with the bottle or says what they take. The same on Today, in
// setup and in the Journal. Nothing here is saved before one of its buttons is pressed.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, css, Fold, Picks, TextButton, TYPE } from "@/features/secondary/controls";
import { useLabelIndex } from "@/features/recognize/load";
import { ProductSlot } from "@/components/ProductSlot";
import { isKnown } from "@/lib/day";
import { dateKey } from "@/lib/intake";
import type { BackRead } from "@/lib/back-label";
import { labelOf } from "@/lib/label";
import { adviceOf, countsOf, findFor, productsOf, type Advice, type Finding } from "@/lib/label-directions";
import { updateItem, type State } from "@/lib/store";
import { byId } from "@/lib/supplements";
import { AmountForm } from "./AmountForm";
import { D } from "./content";
import { useDirections } from "./load";
import { packsById } from "./packs";
import { readBackPhoto, type Reading } from "./readBackPhoto";
import { confirmLabel } from "./save";
import { headline, lineNow, needsIndex, notesOf, productOf } from "./view";

/** Opens the camera or the photos. `look`: how the button looks. */
export function ShootBack({ onPick, className, children }: { onPick: (f: File) => void; className: string; children: ReactNode }) {
  return (
    <label className={`cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${className}`}>
      {children}
      <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f); e.target.value = ""; }} />
    </label>
  );
}
const FULL = `${css.button} flex w-full items-center justify-center ${TYPE.body} font-medium!`;

/** What a label says, big, with the two answers under it. */
function Suggestion({ s, id, advice, product, kicker, words, at, onSaved, onEdit, onOther, onAgain }: {
  s: State; id: string; advice: Advice; product: string; kicker: string; words?: string; at?: string | null; onSaved: () => void; onEdit: () => void; onOther?: () => void; onAgain?: (f: File) => void;
}) {
  const counts = countsOf(advice);
  const [picked, setPicked] = useState<number | null>(null);
  const n = counts.length === 1 ? counts[0] : picked;
  const single = counts.length === 1;
  const unit = advice.choices[0].way.unit;
  return (
    <>
      <div className="flex items-center gap-3">
        <ProductSlot id={id} className="h-[4.5rem]! w-[3.5rem]!" />
        <p className={`min-w-0 break-words ${TYPE.secondary}`}>{product}</p>
      </div>
      <p className={`mt-4 ${TYPE.meta}`}>{kicker}</p>
      {words ? <p className={`mt-1 break-words ${TYPE.secondary}`} translate="no">“{words}”</p> : null}
      <p className={`mt-1 text-balance ${TYPE.section} lining-nums`} data-dose>{headline(advice, single)}</p>
      {notesOf(s, id, advice, single, at).map((t) => <p key={t} className={`mt-1.5 ${TYPE.secondary} lining-nums`}>{t}</p>)}
      {counts.length > 1 ? (
        <>
          <p className="mt-4">{D.howManyOf(unit)}</p>
          <Picks single label={D.howManyOf(unit)} options={counts.map((c) => ({ id: String(c), label: `${c} ${unit}` }))} value={picked === null ? [] : [String(picked)]} onToggle={(v) => setPicked(Number(v))} className="mt-2" />
        </>
      ) : null}
      {counts.length > 0 ? <Button disabled={n === null} onPress={() => { if (n !== null) { confirmLabel(id, advice, n); onSaved(); } }} className="mt-5 w-full">{D.same}</Button> : null}
      <p className="mt-1 flex flex-wrap gap-x-6">
        <TextButton onPress={onEdit}>{counts.length > 0 ? D.edit : D.byHand}</TextButton>
        {onAgain ? <ShootBack onPick={onAgain} className={`inline-flex min-h-(--tap) items-center underline decoration-1 underline-offset-4 ${TYPE.secondary} text-ink!`}>{D.again}</ShootBack> : null}
        {onOther ? <TextButton onPress={onOther}>{D.other}</TextButton> : null}
      </p>
      <Sources advice={advice} />
    </>
  );
}

function Sources({ advice: { source, serving } }: { advice: Advice }) {
  const url = source.kind === "dsld" ? `https://dsld.od.nih.gov/label/${source.labelId}` : source.kind === "maker" ? source.url : null;
  return (
    <Fold title={D.source}>
      <div className={`${TYPE.secondary} lining-nums`}>
        <p>{D.from(source)}</p>
        {source.kind === "dsld" && source.alike > 0 ? <p className="mt-1">{D.alike(source.alike)}</p> : null}
        {serving ? <p className="mt-1">{D.oneServing(serving.n, serving.unit)}</p> : null}
        {source.kind === "photo" ? null : <p className="mt-1">{D.version}</p>}
        {url ? <a href={url} target="_blank" rel="noreferrer" className="inline-block py-2 text-ink underline decoration-1 underline-offset-4">{D.open}</a> : null}
      </div>
    </Fold>
  );
}

const ROW = `flex min-h-[3rem] w-full items-center rounded-flat border-0 border-b-(length:--hairline) border-line-soft bg-transparent px-0 py-2 text-left break-words ${TYPE.body}`;

/** Which product it is, asked before any amount is shown for it. */
function WhichBottle({ s, id, guess, onSet }: { s: State; id: string; guess?: string; onSet?: () => void }) {
  const seen = s.items[id].seen!;
  const [state] = useLabelIndex(!guess);
  const set = (patch: Partial<typeof seen>) => { updateItem(id, { seen: { ...seen, ...patch, chosen: true } }); onSet?.(); };
  if (guess) return (
    <>
      <div className="flex items-center gap-3">
        <ProductSlot id={id} className="h-[4.5rem]! w-[3.5rem]!" />
        <p className={`min-w-0 ${TYPE.section}`}>{byId(guess).nameEn}</p>
      </div>
      <p className="mt-4">{D.guess}</p>
      <Button onPress={() => set({ like: guess })} className="mt-3 w-full">{D.yes}</Button>
      <p className="mt-1"><TextButton onPress={() => set({ ids: [], like: undefined })}>{D.no}</TextButton></p>
    </>
  );
  const packs = state.is === "ready" ? packsById(state.index) : null;
  const products = packs ? productsOf(seen.ids.flatMap((n) => packs.get(n) ?? [])).slice(0, 8) : [];
  return (
    <>
      <h3 className={TYPE.name}>{D.which}</h3>
      <p className={`mt-1 ${TYPE.secondary}`}>{state.is === "failed" ? D.unloaded : state.is === "ready" ? D.whichNote : D.looking}</p>
      <ul className="mt-2">
        {products.map((p) => <li key={`${p.name} ${p.form}`}><button type="button" className={ROW} onClick={() => set({ ids: p.ids, like: undefined })}>{[p.name, p.form].filter(Boolean).join("，")}</button></li>)}
        <li><button type="button" className={ROW} onClick={() => set({ ids: [], like: undefined })}>{D.none}</button></li>
      </ul>
    </>
  );
}

type Mode = { is: "main" } | { is: "form"; advice: Advice | null; note?: string; words?: string } | { is: "busy"; step: Reading } | { is: "read"; back: BackRead } | { is: "unclear" | "failed" };

export function DoseCheck({ id, state: s, onDone, at, photo, start, later = true }: {
  id: string; state: State; onDone?: () => void;
  /** The moment it stands in while the day is only proposed. */
  at?: string | null;
  /** A photo of the back that was picked before this opened. */
  photo?: File | null;
  start?: "form";
  /** Whether 以后再说 closes something here. */
  later?: boolean;
}) {
  const { x, failed, retry } = useDirections(true);
  const item = s.items[id];
  const found: Finding | null = x ? findFor(x, id, item) : null;
  const [index] = useLabelIndex(needsIndex(s, id, found));
  const [mode, setMode] = useState<Mode>({ is: "main" });
  const [byHand, setByHand] = useState(start === "form");
  /** 不是这个产品: the others that fit what was read are shown to choose from. */
  const [which, setWhich] = useState(false);
  const stop = useRef<AbortController | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const done = () => { setMode({ is: "main" }); setByHand(false); onDone?.(); };

  const shoot = async (file: File) => {
    stop.current?.abort();
    const mine = (stop.current = new AbortController());
    const put = (m: Mode) => { if (!mine.signal.aborted) setMode(m); };
    setByHand(false);
    put({ is: "busy", step: { is: "reading", done: 0 } });
    try {
      const back = await readBackPhoto(file, mine.signal, (step) => put({ is: "busy", step }));
      put(!back ? { is: "unclear" } : back.directions ? { is: "read", back } : { is: "form", advice: null, note: D.noNumber, words: back.words });
    } catch { put({ is: "failed" }); }
  };
  const first = useRef(photo);
  useEffect(() => {
    /* Not in the effect itself: it begins once this is on screen. */
    const t = window.setTimeout(() => { if (first.current) { void shoot(first.current); first.current = null; } }, 0);
    return () => { window.clearTimeout(t); stop.current?.abort(); };
  }, []);
  useEffect(() => { top.current?.closest("dialog")?.scrollTo({ top: 0 }); }, [mode.is, byHand]);

  const label = found?.is === "found" ? found.advice : null;
  const like = isKnown(id) ? id : item.seen?.like;
  const facts = like ? byId(like) : null;
  const panel = facts?.facts.servingUnits.value && facts.ingredients.some((i) => i.perServing.value) ? D.serving(facts.facts.servingUnits.value, facts.unit, facts.ingredients.filter((i) => i.perServing.value).slice(0, 2).map((i) => ` ${i.perServing.value} ${i.unit === "mg" ? "毫克" : "微克"}${i.nameZh}`).join("、")) : null;
  const now = lineNow(s, id);

  const body = () => {
    if (mode.is === "busy") return (
      <div role="status">
        <p>{(mode.step.is === "fetching" ? D.fetching : D.reading)(Math.round(mode.step.done * 100))}</p>
        <p className={`mt-1 ${TYPE.secondary}`}>{D.local}</p>
        <TextButton onPress={() => { stop.current?.abort(); setMode({ is: "main" }); }}>{D.stop}</TextButton>
      </div>
    );
    if (mode.is === "read") {
      const advice = adviceOf(mode.back.directions!, mode.back.serving, { kind: "photo", on: dateKey(new Date()), words: mode.back.words });
      return <Suggestion s={s} id={id} advice={advice} product={productOf(s, id, found, index.index)} kicker={D.photo} words={mode.back.words} at={at} onSaved={done} onEdit={() => setMode({ is: "form", advice })} onAgain={(f) => void shoot(f)} />;
    }
    if (mode.is === "form" || byHand) {
      const m = mode.is === "form" ? mode : { advice: label, note: undefined, words: undefined };
      return (
        <>
          {m.note ? <p role="status" className="mb-2">{m.note}</p> : null}
          {m.words ? <p className={`mb-3 break-words ${TYPE.secondary}`} translate="no">“{m.words}”</p> : null}
          <AmountForm key={m.advice ? "label" : "empty"} id={id} state={s} advice={m.advice} onDone={done} />
          <p className="mt-1 flex flex-wrap gap-x-6">
            <TextButton onPress={() => { setMode({ is: "main" }); setByHand(false); }}>{D.back}</TextButton>
            <ShootBack onPick={(f) => void shoot(f)} className={`inline-flex min-h-(--tap) items-center underline decoration-1 underline-offset-4 ${TYPE.secondary} text-ink!`}>{D.shoot}</ShootBack>
          </p>
        </>
      );
    }
    if (mode.is === "main" && which) return <WhichBottle s={s} id={id} onSet={() => setWhich(false)} />;
    if (mode.is === "main" && found?.is === "found") return (
      <Suggestion s={s} id={id} advice={found.advice} product={productOf(s, id, found, index.index)} kicker={D.suggested} at={at} onSaved={done} onEdit={() => setByHand(true)}
        onOther={!isKnown(id) && !labelOf(item) && item.seen ? () => { if (item.seen!.ids.length > 1) setWhich(true); else updateItem(id, { seen: { ...item.seen!, like: undefined, chosen: true, ids: [] } }); } : undefined} />
    );
    if (mode.is === "main" && found?.is === "bottle") return <WhichBottle s={s} id={id} guess={found.guess} />;
    if (mode.is === "main" && !found && !failed) return <p role="status" className={TYPE.secondary}>{D.looking}</p>;
    return (
      <>
        <p role="status">{mode.is === "unclear" ? D.unclear : mode.is === "failed" ? D.failed : found ? D.nothing : D.unloaded}</p>
        {!found && failed ? <TextButton onPress={retry}>{D.retry}</TextButton> : null}
        {mode.is === "main" && found && panel ? <p className={`mt-2 ${TYPE.secondary} lining-nums`}>{panel}</p> : null}
        <ShootBack onPick={(f) => void shoot(f)} className={`mt-4 ${FULL}`}>{mode.is === "main" ? D.shoot : D.again}</ShootBack>
        <p className="mt-1 flex flex-wrap gap-x-6">
          <TextButton onPress={() => setByHand(true)}>{D.byHand}</TextButton>
          {later && onDone ? <TextButton onPress={onDone}>{D.later}</TextButton> : null}
        </p>
        <p className={`mt-1 ${TYPE.meta}`}>{D.local}</p>
      </>
    );
  };
  return (
    <div ref={top} className={`${css.root} ${TYPE.body}`}>
      {now && mode.is === "main" && !byHand ? <p className={`mb-3 ${TYPE.secondary} text-ink! lining-nums`}>{D.now(now.replace(/^每次 /, ""))}</p> : null}
      {body()}
    </div>
  );
}
