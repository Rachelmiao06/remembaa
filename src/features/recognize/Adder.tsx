"use client";
// Adding one supplement, with a question first when it looks like one that is already in the list. Used by every way of adding,
// so a photo, a barcode, a search and a typed name all ask the same thing. It never sets an amount.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { TextAction } from "@/components/ui";
import { routineItems } from "@/lib/day";
import { secondName, twinOf, type Twin } from "@/lib/duplicates";
import { labelOf, sameLabel, type Picked } from "@/lib/label";
import { addCustom, relabelItem, type State } from "@/lib/store";
import { TWIN as t } from "./content";
import { BODY, META } from "./Finder";

type Wish = { name: string; picked?: Picked; twin: Twin };
export type Added = { id: string; name: string; /** False: it was in the list already, and nothing was added. */ fresh: boolean };

/** `question` goes where she is looking. `onDone` hears what became of it. */
export function useAdder({ s, say, onDone }: { s: State; say: (line: string) => void; onDone?: (a: Added) => void }): { add: (name: string, picked?: Picked) => void; question: ReactNode } {
  const [wish, setWish] = useState<Wish | null>(null);
  const put = (name: string, picked?: Picked) => {
    const r = addCustom(name, picked);
    if (r.status !== "empty") onDone?.({ id: r.id, name: name.trim(), fresh: r.status === "added" });
  };
  const add = (name: string, picked?: Picked) => {
    if (!name.trim()) return;
    const twin = twinOf(s, name, picked);
    if (twin) setWish({ name, picked, twin }); else put(name, picked);
  };
  const close = () => setWish(null);
  if (!wish) return { add, question: null };
  const { name, picked, twin } = wish;
  const there = s.items[twin.id];
  const attach = picked && there?.custom && !sameLabel(labelOf(there), picked.label) ? picked : null;
  const same = () => {
    if (attach) relabelItem(twin.id, attach, "wrong");
    say(attach ? t.saidAttached(twin.name) : t.saidSame(twin.name));
    close();
    onDone?.({ id: twin.id, name: twin.name, fresh: false });
  };
  const other = () => {
    const taken = (n: string) => routineItems(s).some((x) => x.name.trim() === n.trim());
    close();
    put(taken(name) ? secondName(name, taken) : name, picked);
  };
  return { add, question: <Question key={`${twin.id} ${name}`} twin={twin} attach={!!attach} same={same} other={other} cancel={close} /> };
}

function Question({ twin, attach, same, other, cancel }: { twin: Twin; attach: boolean; same: () => void; other: () => void; cancel: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.focus({ preventScroll: true }); box.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }, []);
  return (
    <div ref={box} tabIndex={-1} role="group" aria-label={t.title(twin.name)} className="my-3 rounded-card bg-butter/40 px-4 pt-3 pb-1 outline-none!">
      <p role="status" className={`${BODY} break-words`}>{t.title(twin.name)}</p>
      <p className={`${META} text-ink!`}>{t.why[twin.why]}</p>
      <div className="flex flex-wrap gap-x-5">
        <TextAction className="font-medium" onPress={same}>{attach ? t.attach : t.same}</TextAction>
        <TextAction onPress={other}>{t.other}</TextAction>
        <TextAction onPress={cancel}>{t.cancel}</TextAction>
      </div>
    </div>
  );
}
