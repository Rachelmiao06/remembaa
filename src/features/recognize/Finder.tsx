"use client";
import { useState, type ReactNode } from "react";
import { TextAction } from "@/components/ui";
import { readTyped } from "@/lib/barcode";
import { factsOf, findByBarcode, itemNameOf, searchLabels, titleOf, type Hit, type LabelProduct } from "@/lib/product-search";
import { COPY as c } from "./content";
import { readBarcode } from "./decode";
import { useLabelIndex } from "./load";

/** What the add screen gets when the person says it is their bottle. A name and where it came from: no amount, nothing confirmed. */
export type PickedLabel = { itemName: string; labelName: string; dsldId: number; year: number; offMarket: boolean };
type Pick = { onPick: (label: PickedLabel) => void; isListed?: (itemName: string) => boolean };

const NAME = "block break-words font-name text-[1.125rem] leading-[1.3] font-medium";
const META = "block break-words font-body text-[0.875rem] leading-[1.4] text-ink-soft lining-nums";
const BODY = "font-body text-[1.0625rem] leading-[1.5]";
const LINE = "border-b-(length:--hairline) border-line-soft";

const Note = ({ children }: { children: ReactNode }) => <p role="status" className={`mt-3 ${BODY}`}>{children}</p>;

/** Two bottles on one screen never share a list name: "Kirkland 鱼油" twice becomes the two label names. */
function pickedOf(p: LabelProduct, all: Hit[]): PickedLabel {
  const latest = p.sizes.reduce((a, b) => (b.year > a.year ? b : a));
  const short = itemNameOf(p);
  const shared = all.some((h) => h.product !== p && itemNameOf(h.product) === short);
  return { itemName: shared ? titleOf(p) : short, labelName: titleOf(p), dsldId: latest.dsldId, year: latest.year, offMarket: factsOf(p).offMarket };
}

/** Labels, each asking whether it is the person's own bottle before anything is added. No picture: there is none we may show. */
function Labels({ hits, onPick, isListed }: Pick & { hits: Hit[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ul>
      {hits.map(({ product: p, panelOnly }) => {
        const picked = pickedOf(p, hits);
        const title = itemNameOf(p);
        const facts = factsOf(p);
        const listed = isListed?.(picked.itemName) ?? false;
        const on = open === picked.dsldId && !listed;
        return (
          <li key={picked.dsldId} className={LINE}>
            <button type="button" disabled={listed} aria-expanded={listed ? undefined : on} onClick={() => setOpen(on ? null : picked.dsldId)}
              className="flex min-h-(--tap) w-full items-center justify-between gap-4 rounded-flat border-0 bg-transparent px-0 py-3 text-left text-ink">
              <span className="min-w-0">
                <span className={NAME}>{title}</span>
                {picked.labelName !== title ? <span className={META} lang="en">{picked.labelName}</span> : null}
                <span className={META}>{[facts.counts, c.year(facts.year), facts.offMarket ? c.offMarket : ""].filter(Boolean).join(" · ")}</span>
                {panelOnly ? <span className={META}>{c.panelOnly}</span> : null}
              </span>
              {listed ? <span className={`shrink-0 ${META}`}>{c.added}</span> : <span aria-hidden="true" className="shrink-0 font-body text-[1.5rem] leading-none">{on ? "−" : "+"}</span>}
            </button>
            {on ? (
              <div className="-mx-5 bg-butter px-5 pt-3 pb-1">
                <p className={BODY}>{c.confirm}</p>
                <div className="flex flex-wrap gap-x-5">
                  <TextAction className="font-medium" onPress={() => { setOpen(null); onPick(picked); }}>{c.yes}</TextAction>
                  <TextAction onPress={() => setOpen(null)}>{c.no}</TextAction>
                </div>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

const Opening = ({ failed, again }: { failed: boolean; again: () => void }) => (
  failed ? <><Note>{c.failed}</Note><TextAction onPress={again}>{c.retry}</TextAction></> : <Note>{c.opening}</Note>
);
const Source = () => <p className={`mt-3 ${META}`}>{c.source}</p>;

function CodeResult({ digits, products, ...pick }: Pick & { digits: string; products: LabelProduct[] }) {
  return (
    <>
      <p className={`mt-3 ${META}`}>{c.code(digits)}</p>
      <p role="status" className={BODY}>{products.length > 0 ? c.codeFound : c.codeMissing}</p>
      {products.length > 0 ? <><Labels key={digits} hits={products.map((product) => ({ product, panelOnly: false }))} {...pick} /><Source /></> : null}
    </>
  );
}

/** Results for whatever is in a search field: a name, an ingredient, text copied from a label, or barcode digits. */
export function LabelResults({ query, shown = 5, ...pick }: Pick & { query: string; shown?: number }) {
  const text = query.trim();
  const [state, again] = useLabelIndex(text.length > 0);
  if (!text) return null;
  if (state.is !== "ready") return <Opening failed={state.is === "failed"} again={again} />;
  const typed = readTyped(text);
  if (typed.is === "slip") return <Note>{c.slip}</Note>;
  if (typed.is === "code") return <CodeResult digits={typed.digits} products={findByBarcode(state.index, typed.digits)} {...pick} />;
  const found = searchLabels(state.index, text, shown);
  if (found.hits.length === 0) return <Note>{found.unread ? c.unread(found.unread) : c.nothing}</Note>;
  return (
    <section>
      {found.how === "text" ? <Note>{c.fromText}</Note> : null}
      <Labels key={text} hits={found.hits} {...pick} />
      {found.total > found.hits.length ? <p className={`mt-2 ${META}`}>{c.more(found.total - found.hits.length)}</p> : null}
      <Source />
    </section>
  );
}

type Scanned = { is: "idle" | "reading" | "none" | "unopened" } | { is: "read"; digits: string[] };

/** One photo of the bars, read on this phone, looked up in the bundled labels. */
export function BarcodeFinder(pick: Pick) {
  const [scan, setScan] = useState<Scanned>({ is: "idle" });
  const [state, again] = useLabelIndex(scan.is !== "idle");
  const look = async (file: File) => {
    setScan({ is: "reading" });
    try { setScan(await readBarcode(file)); } catch { setScan({ is: "none" }); }
  };
  return (
    <div>
      <label className="inline-flex min-h-(--tap) cursor-pointer items-center font-ui text-body underline decoration-1 underline-offset-[5px] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
        {scan.is === "idle" ? c.scan : c.scanAgain}
        <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void look(f); e.target.value = ""; }} />
      </label>
      <p className={META}>{c.scanTip}</p>
      {scan.is === "reading" ? <Note>{c.reading}</Note> : null}
      {scan.is === "none" ? <Note>{c.unreadable}</Note> : null}
      {scan.is === "unopened" ? <Note>{c.unopened}</Note> : null}
      {scan.is === "read" ? (state.is === "ready"
        ? scan.digits.map((d) => <CodeResult key={d} digits={d} products={findByBarcode(state.index, d)} {...pick} />)
        : <Opening failed={state.is === "failed"} again={again} />) : null}
    </div>
  );
}
