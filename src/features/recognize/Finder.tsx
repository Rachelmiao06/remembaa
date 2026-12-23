"use client";
import { useState, type ReactNode } from "react";
import { ProductSlot } from "@/components/ProductSlot";
import { TextAction } from "@/components/ui";
import { readTyped } from "@/lib/barcode";
import { dateKey } from "@/lib/intake";
import { lookAlikes, pickedFrom, type Identified, type Picked } from "@/lib/label";
import { isLabelText, readLabelText, type Section } from "@/lib/label-text";
import { factsOf, findByBarcode, itemNameOf, searchLabels, titleOf, type Candidate, type LabelIndex, type Pack } from "@/lib/product-search";
import { COPY as c, LEVEL } from "./content";
import { readBarcode } from "./decode";
import { useLabelIndex } from "./load";
import { pictureOf } from "./picture";

/** What the add screen gets when the person says it is their bottle: a name for the list and the label record to keep. No amount, nothing confirmed about one. */
export type PickedLabel = { itemName: string; picked: Picked };
/** The index a result came from and how it was found: both are kept with a pick. */
type From = { index: LabelIndex; by: Identified["by"]; barcode?: string };
type Pick = {
  /** She compared it with the bottle and said yes: match level "confirmed-by-her". */
  onPick: (label: PickedLabel) => void;
  isListed?: (itemName: string) => boolean;
  /** Offered wherever nothing fits: add what she wrote, as she wrote it. Match level "typed". */
  onKeep?: (name: string) => void;
  /** None of the packages of a product is hers: add its name without a label. */
  onNone?: (name: string) => void;
};

const NAME = "block break-words font-name text-[1.125rem] leading-[1.3] font-medium";
export const META = "block break-words font-body text-[0.875rem] leading-[1.4] text-ink-soft lining-nums";
export const BODY = "font-body text-[1.0625rem] leading-[1.5]";
const LINE = "border-b-(length:--hairline) border-line-soft";
const CHOICE = "min-h-(--tap) rounded-card border-0 bg-surface px-4 text-left text-ink lining-nums";
/** More packages than this and the count is asked first. */
const MANY = 4;

export const Note = ({ children }: { children: ReactNode }) => <p role="status" className={`mt-3 ${BODY}`}>{children}</p>;
export const Source = () => <p className={`mt-3 ${META}`}>{c.source}</p>;
const Keep = ({ name, onKeep }: { name: string; onKeep?: (name: string) => void }) => (
  onKeep && name.length <= 40 ? <TextAction className="max-w-full text-left break-all" onPress={() => onKeep(name)}>{c.keep(name)}</TextAction> : null
);

/** Two bottles on one screen never share a list name: "Kirkland 鱼油" twice becomes the two label names. */
function listName(p: Pack, own: Candidate, all: Candidate[]): string {
  const short = itemNameOf(p);
  const shared = all.some((o) => o !== own && itemNameOf(o.packs[0]) === short) || new Set(own.packs.map((o) => o.hay)).size > 1;
  return shared ? titleOf(p) : short;
}

const pickedOf = (p: Pack, own: Candidate, all: Candidate[], { index, by, barcode }: From): PickedLabel => ({
  itemName: listName(p, own, all),
  picked: pickedFrom(p, index.meta, { by, barcode, alsoFits: lookAlikes(index.packs, p) }, dateKey(new Date())),
});

const facts = (p: Pack, among: Pack[]) => [...factsOf(p, among), c.year(p.year), p.offMarket ? c.offMarket : ""].filter(Boolean).join(" · ");
const amountOf = (p: Pack) => factsOf(p)[0] ?? "";

/** Which package is hers, and only then whether it is hers. Nothing is chosen in advance, also when there is only one. */
function Ask({ own, all, from, onPick, onNone, close }: { own: Candidate; all: Candidate[]; from: From; onPick: Pick["onPick"]; onNone?: Pick["onNone"]; close: () => void }) {
  const [none, setNone] = useState(false);
  const [amount, setAmount] = useState<string | null>(null);
  const [chosen, setChosen] = useState<Pack | null>(own.packs.length === 1 ? own.packs[0] : null);
  const amounts = [...new Set(own.packs.map(amountOf).filter(Boolean))].sort((a, b) => parseFloat(a) - parseFloat(b));
  const byAmount = own.packs.length > MANY && amounts.length > 1;
  const packs = byAmount && amount !== null ? own.packs.filter((p) => amountOf(p) === amount || amountOf(p) === "") : own.packs;
  const picture = chosen ? pictureOf(chosen.dsldId) : null;
  if (none) return (
    <>
      <p role="status" className={BODY}>{c.notThese}</p>
      <div className="flex flex-wrap gap-x-5">
        {onNone ? <TextAction className="max-w-full text-left break-words" onPress={() => { close(); onNone(itemNameOf(own.packs[0])); }}>{c.keep(itemNameOf(own.packs[0]))}</TextAction> : null}
        <TextAction onPress={() => { setNone(false); setAmount(null); }}>{c.whichAgain}</TextAction>
      </div>
    </>
  );
  if (chosen) return (
    <>
      <div className="flex items-end gap-4">
        {picture ? <ProductSlot id={picture} /> : null}
        <div className="min-w-0">
          <span className={NAME} lang="en">{titleOf(chosen)}</span>
          <span className={META}>{facts(chosen, own.packs)}</span>
        </div>
      </div>
      <p className={`mt-2 ${BODY}`}>{c.confirm}</p>
      <div className="flex flex-wrap gap-x-5">
        <TextAction className="font-medium" onPress={() => { close(); onPick(pickedOf(chosen, own, all, from)); }}>{c.yes}</TextAction>
        <TextAction onPress={() => (own.packs.length === 1 ? close() : setChosen(null))}>{c.no}</TextAction>
      </div>
    </>
  );
  if (byAmount && amount === null) return (
    <>
      <p className={BODY}>{c.whichCount}</p>
      <div className="mt-2 flex flex-wrap gap-2">{amounts.map((a) => <button key={a} type="button" onClick={() => setAmount(a)} className={`${CHOICE} ${BODY}`}>{a}</button>)}</div>
      <TextAction onPress={() => setNone(true)}>{c.noneOfThese}</TextAction>
    </>
  );
  return (
    <>
      <p className={BODY}>{c.whichPack}</p>
      <div className="mt-2 grid gap-2">
        {packs.map((p) => (
          <button key={p.dsldId} type="button" onClick={() => setChosen(p)} className={`${CHOICE} py-2`}>
            <span className={`block break-words ${BODY}`} lang="en">{p.name}</span>
            <span className={META}>{facts(p, own.packs)}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-x-5">
        {amount !== null ? <TextAction onPress={() => setAmount(null)}>{c.otherCount}</TextAction> : null}
        <TextAction onPress={() => setNone(true)}>{c.noneOfThese}</TextAction>
      </div>
    </>
  );
}

/** Products, each marked as a candidate until she has compared it with her bottle. A picture only for the exact label it shows. */
function Labels({ candidates, from, onPick, onNone, isListed }: Pick & { candidates: Candidate[]; from: From }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ul>
      {candidates.map((own) => {
        const first = own.packs[0];
        const one = own.packs.length === 1;
        const title = itemNameOf(first);
        const listed = one && (isListed?.(listName(first, own, candidates)) ?? false);
        const on = open === first.dsldId && !listed;
        return (
          <li key={first.dsldId} className={LINE}>
            <button type="button" disabled={listed} aria-expanded={listed ? undefined : on} onClick={() => setOpen(on ? null : first.dsldId)}
              className="flex min-h-(--tap) w-full items-center justify-between gap-4 rounded-flat border-0 bg-transparent px-0 py-3 text-left text-ink">
              <span className="min-w-0">
                <span className={NAME}>{title}</span>
                {titleOf(first) !== title ? <span className={META} lang="en">{titleOf(first)}</span> : null}
                <span className={META}>{one ? facts(first, own.packs) : c.which(own.packs.length)}</span>
                {own.panelOnly ? <span className={META}>{c.panelOnly}</span> : null}
              </span>
              {listed ? <span className={`shrink-0 ${META}`}>{c.added}</span> : (
                <span className="flex shrink-0 items-center gap-2"><span className={META}>{LEVEL.candidate}</span><span aria-hidden="true" className="font-body text-[1.5rem] leading-none">{on ? "−" : "+"}</span></span>
              )}
            </button>
            {on ? <div data-confirm className="mb-3 rounded-card bg-butter/40 px-4 pt-3 pb-1"><Ask own={own} all={candidates} from={from} onPick={onPick} onNone={onNone} close={() => setOpen(null)} /></div> : null}
          </li>
        );
      })}
    </ul>
  );
}

export const Opening = ({ failed, again }: { failed: boolean; again: () => void }) => (
  failed ? <><Note>{c.failed}</Note><TextAction onPress={again}>{c.retry}</TextAction></> : <Note>{c.opening}</Note>
);

function CodeResult({ digits, index, ...pick }: Pick & { digits: string; index: LabelIndex }) {
  const candidates = findByBarcode(index, digits);
  return (
    <>
      <p className={`mt-3 ${META}`}>{c.code(digits)}</p>
      <p role="status" className={BODY}>{candidates.length === 0 ? c.codeMissing : candidates.length > 1 ? c.codeSeveral : c.codeFound}</p>
      {candidates.length > 0 ? <><Labels key={digits} candidates={candidates} from={{ index, by: "barcode", barcode: digits }} {...pick} /><Source /></> : null}
    </>
  );
}

/** The honest line that goes with one bottle: what is missing, or null when there is nothing to warn about. */
export function sayOf(s: Section): string | null {
  if (s.is === "no-brand") return c.noBrand(s.brand);
  if (s.is === "no-product") return c.noProduct(s.brand);
  if (s.is === "other-edition") return c.otherEdition(s.brand, s.edition);
  return s.missingCount !== null ? c.missingCount(s.missingCount) : s.countOpen ? c.countOpen : null;
}

/** One brand seen in text, with what the data has for it or an honest line that it has nothing. `quiet`: the line is said elsewhere. */
export function Bottle({ s, index, quiet, ...pick }: Pick & { s: Section; index: LabelIndex; quiet?: boolean }) {
  const line = quiet ? null : sayOf(s);
  return <>{line ? <Note>{line}</Note> : null}{s.is === "found" ? <Labels candidates={s.candidates} from={{ index, by: "text" }} {...pick} /> : null}</>;
}

function TextResult({ text, index, ...pick }: Pick & { text: string; index: LabelIndex }) {
  const seen = readLabelText(index, text);
  if (seen.length === 0) return <Note>{c.pasteNothing}</Note>;
  return (
    <section>
      <Note>{c.pasteSeen}</Note>
      {seen.map((s, i) => <Bottle key={`${i} ${s.brand}`} s={s} index={index} {...pick} />)}
      <p className={`mt-3 ${BODY}`}>{c.pasteCount}</p>
      {seen.some((s) => s.is === "found") ? <Source /> : null}
    </section>
  );
}

/** Results for whatever is in a search field: a name, an ingredient, text copied from a label, or barcode digits. */
export function LabelResults({ query, shown = 5, ...pick }: Pick & { query: string; shown?: number }) {
  /* A spelling she accepted, for as long as the field says what it said then. The field itself keeps her own words. */
  const [instead, setInstead] = useState<{ typed: string; meant: string } | null>(null);
  const typed = query.trim();
  const text = instead?.typed === typed ? instead.meant : typed;
  const [state, again] = useLabelIndex(text.length > 0);
  if (!text) return null;
  if (state.is !== "ready") return <Opening failed={state.is === "failed"} again={again} />;
  const code = readTyped(text);
  if (code.is === "slip") return <Note>{c.slip}</Note>;
  if (code.is === "code") return <CodeResult digits={code.digits} index={state.index} {...pick} />;
  if (isLabelText(text)) return <TextResult text={text} index={state.index} {...pick} />;
  const found = searchLabels(state.index, text, shown);
  const search = (meant: string) => setInstead({ typed, meant });
  const keep = <Keep name={typed} onKeep={pick.onKeep} />;
  if (found.is === "suggest") return <><Note>{c.suggest(found.query)}</Note><div className="flex flex-wrap gap-x-5"><TextAction className="font-medium" onPress={() => search(found.query)}>{c.suggestYes}</TextAction>{keep}</div></>;
  if (found.is === "found") return (
    <section>
      {found.missingCount !== null ? <Note>{c.missingCount(found.missingCount)}</Note> : null}
      <Labels key={text} candidates={found.candidates} from={{ index: state.index, by: "name" }} {...pick} />
      {found.orElse ? <TextAction onPress={() => search(found.orElse!)}>{c.orElse(found.orElse)}</TextAction> : null}
      {found.total > found.candidates.length ? <p className={`mt-2 ${META}`}>{c.more(found.total - found.candidates.length)}</p> : null}
      <Source />
    </section>
  );
  const without = found.is === "no-brand" ? null : found.without;
  const number = without && /\d/.test(without.word);
  return (
    <>
      <Note>{number ? c.noNumber(found.is === "no-product" ? found.brand : null, without.word) : found.is === "no-brand" ? c.noBrand(found.brand.length === text.replace(/[\s的]/g, "").length ? text : found.brand) : found.is === "no-product" ? c.noProduct(found.brand) : c.nothing}</Note>
      <div className="flex flex-wrap gap-x-5">
        {without ? <TextAction onPress={() => search(without.query)}>{number ? c.withoutNumber : c.without(without.word)}</TextAction> : null}
        {keep}
      </div>
    </>
  );
}

/**
 * Text copied off one or several bottles. It needs a field with lines: in a one-line field the iPhone joins them, and the lines are what
 * tells one bottle from the next. `text` and `onText` belong to the screen around it, so nothing is lost when it closes.
 */
export function LabelTextFinder({ text, onText, ...pick }: Pick & { text: string; onText: (text: string) => void }) {
  const [state, again] = useLabelIndex(text.trim().length > 0);
  return (
    <div>
      <textarea value={text} onChange={(e) => onText(e.target.value)} rows={3} aria-label={c.paste} placeholder={c.paste} autoComplete="off" autoCorrect="off" spellCheck={false}
        className={`block w-full rounded-card border-0 bg-paper px-4 py-3 text-ink placeholder:text-ink-soft ${BODY}`} />
      <p className={`mt-1 ${META}`}>{c.pasteTip}</p>
      {!text.trim() ? null : state.is !== "ready" ? <Opening failed={state.is === "failed"} again={again} /> : <TextResult key={text} text={text} index={state.index} {...pick} />}
    </div>
  );
}

type Scanned = { is: "idle" | "reading" | "none" | "unopened" } | { is: "read"; digits: string[] };

/** One photo of the bars, read on this phone, looked up in the bundled labels. `onDigits`: what was read, for the screen to keep. */
export function BarcodeFinder({ onDigits, ...pick }: Pick & { onDigits?: (digits: string[]) => void }) {
  const [scan, setScan] = useState<Scanned>({ is: "idle" });
  const [state, again] = useLabelIndex(scan.is !== "idle");
  const look = async (file: File) => {
    setScan({ is: "reading" });
    try {
      const got = await readBarcode(file);
      setScan(got);
      if (got.is === "read") onDigits?.(got.digits);
    } catch { setScan({ is: "none" }); }
  };
  return (
    <div>
      <label className="inline-flex min-h-[3rem] cursor-pointer items-center rounded-pill bg-paper px-5 font-body text-[1.0625rem] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
        {scan.is === "idle" ? c.scan : c.scanAgain}
        <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void look(f); e.target.value = ""; }} />
      </label>
      <p className={`mt-2 ${META}`}>{c.scanTip}</p>
      {scan.is === "reading" ? <Note>{c.reading}</Note> : null}
      {scan.is === "none" ? <Note>{c.unreadable}</Note> : null}
      {scan.is === "unopened" ? <Note>{c.unopened}</Note> : null}
      {scan.is === "read" ? (state.is === "ready"
        ? <>{scan.digits.length > 1 ? <Note>{c.codesRead(scan.digits.length)}</Note> : null}{scan.digits.map((d) => <CodeResult key={d} digits={d} index={state.index} {...pick} />)}</>
        : <Opening failed={state.is === "failed"} again={again} />) : null}
    </div>
  );
}
