"use client";
import { useState } from "react";
import { DaysAsk } from "@/features/planning/DaysAsk";
import { answers } from "@/lib/day";
import { dateKey } from "@/lib/intake";
import { placeItem, type State } from "@/lib/store";
import type { MomentId } from "@/lib/supplements";
import { AddedRow } from "./AddedList";
import { AddPanel } from "./AddPanel";
import { PhotoFinder } from "@/features/recognize/PhotoFinder";
import { COPY, TYPE } from "./content";
import { momentMeta, MOMENTS } from "./model";
import { Frame, Primary, Quiet, Segments } from "./parts";

const c = COPY.more;

/**
 * One more supplement, from the Journal, with the same search, kinds and free name as the first time.
 * The list the person already has is not touched: this screen only adds, and what it added can be undone here.
 */
export function AddMore({ s, done }: { s: State; done: () => void }) {
  const [line, say] = useState("");
  const [added, setAdded] = useState<string[]>([]);
  /* In memory only, for as long as this screen is open. Read inside the page. */
  const [photo, setPhoto] = useState<string | null>(null);
  const note = (id: string) => setAdded((ids) => [...ids.filter((x) => x !== id), id]);
  const a = answers(s);
  const picks = MOMENTS.map((id) => ({ value: id, label: momentMeta(a, id).short }));
  const shown = added.filter((id) => s.items[id]?.included);
  return (
    <Frame onBack={done}
      footer={<>
        <p role="status" className={`text-center ${TYPE.secondary} text-ink! ${line ? "mb-2" : ""}`}>{line}</p>
        <Primary onPress={done}>{c.done}</Primary>
      </>}>
      <h1 className={TYPE.h1}>{c.title}</h1>
      <p className={`mt-1 mb-4 ${TYPE.secondary}`}>{c.sub}</p>
      {photo ? (
        <>
          <PhotoFinder key={photo} src={photo} s={s} say={say} onAdded={note} onSelf={() => setPhoto(null)} />
          <Quiet underline className="mb-4 text-ink!" onPress={() => setPhoto(null)}>{c.noPhoto}</Quiet>
        </>
      ) : <AddPanel s={s} say={say} onPhoto={(file) => setPhoto(URL.createObjectURL(file))} onAdded={note} />}
      {shown.length > 0 ? (
        <section className="mt-8">
          <h2 className={`border-b-(length:--rule) border-ink pb-2 ${TYPE.question}`}>{c.added}</h2>
          <ul>{shown.map((id) => <AddedRow key={id} s={s} id={id} say={say} />)}</ul>
          {shown.filter((id) => s.items[id].custom).map((id) => (
            <div key={id} className="mt-4">
              <p className={TYPE.secondary}><span className="break-words text-ink">{s.items[id].name}</span>：{c.when}</p>
              <div className="mt-2">
                <Segments<MomentId> label={COPY.routine.pick(s.items[id].name)} value={s.items[id].moment ?? null} options={picks}
                  onPick={(v) => placeItem(id, v, dateKey(new Date()))} onClear={() => placeItem(id, null, dateKey(new Date()))} />
              </div>
            </div>
          ))}
          <DaysAsk s={s} ids={shown} />
        </section>
      ) : null}
    </Frame>
  );
}
