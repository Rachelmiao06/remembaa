"use client";
// Which label a supplement in the list belongs to, and another one when that was wrong or the bottle is new. Name, time, plan, notes and
// records are left alone (relabelItem in lib/store). The amount is open again: finding a label checks no amount.
import { useState } from "react";
import { TextAction } from "@/components/ui";
import { routineItems } from "@/lib/day";
import { labelOf } from "@/lib/label";
import { titleOf } from "@/lib/product-search";
import { relabelItem, renameItem, updateItem, type State } from "@/lib/store";
import { RELABEL as c } from "./content";
import { BarcodeFinder, BODY, LabelResults, META, type PickedLabel } from "./Finder";

type Why = "wrong" | "new-bottle";

export function Relabel({ s, id }: { s: State; id: string }) {
  const item = s.items[id];
  const label = labelOf(item);
  const [why, setWhy] = useState<Why | null>(null);
  const [text, setText] = useState("");
  const [done, setDone] = useState<{ title: string; name: string } | null>(null);
  const [note, setNote] = useState("");
  const start = (w: Why) => { setWhy(w); setText(""); setDone(null); setNote(""); };
  const pick = {
    onPick: (l: PickedLabel) => { relabelItem(id, l.picked, why ?? "wrong"); setWhy(null); setDone({ title: titleOf(l.picked.label.facts), name: l.itemName }); },
  };
  const rename = (to: string) => {
    if (routineItems(s).some((x) => x.id !== id && x.name.trim() === to.trim())) { setNote(c.taken); return; }
    renameItem(id, to);
    setNote(c.renamed(to));
  };
  if (why) return (
    <div className="mt-2">
      <p className={BODY}>{c.lead}</p>
      <input autoFocus value={text} onChange={(e) => setText(e.target.value)} aria-label={c.search} placeholder={c.search} maxLength={80} enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false}
        className={`mt-2 block min-h-[3.25rem] w-full rounded-flat border-(length:--rule) border-ink bg-surface px-3 text-ink placeholder:text-ink-soft ${BODY}`} />
      <LabelResults query={text} {...pick} />
      {text.trim() ? null : <BarcodeFinder {...pick} />}
      <div className="flex flex-wrap gap-x-5">
        {why === "new-bottle" ? <TextAction onPress={() => { updateItem(id, { verified: false, backPhoto: false }); setWhy(null); }}>{c.same}</TextAction> : null}
        <TextAction onPress={() => setWhy(null)}>{c.cancel}</TextAction>
      </div>
    </div>
  );
  const facts = label ? [label.facts.count ? `${label.facts.count} ${label.facts.form === "片" ? "片" : "粒"}` : label.facts.size ?? ""].filter(Boolean).join("") : "";
  return (
    <div className="mt-2">
      <p className={`${META} text-ink! break-words`}>{label ? c.now(titleOf(label.facts), facts) : c.none}</p>
      {done ? (
        <div className="-mx-5 my-2 bg-butter px-5 py-2">
          <p role="status" className={`${BODY} break-words`}>{c.done(done.title)}</p>
          {item.amountText?.trim() ? <p className={`${BODY} break-words`}>{c.amount(item.amountText.trim())}</p> : null}
          {done.name !== item.name && !note ? <TextAction className="max-w-full text-left break-words" onPress={() => rename(done.name)}>{c.rename(done.name)}</TextAction> : null}
        </div>
      ) : null}
      <p role="status" className={META}>{note}</p>
      <div className="flex flex-wrap gap-x-5">
        <TextAction onPress={() => start("wrong")}>{label ? c.wrong : c.find}</TextAction>
        <TextAction onPress={() => start("new-bottle")}>{c.bottle}</TextAction>
      </div>
    </div>
  );
}
