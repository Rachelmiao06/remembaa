"use client";
// The 30-second depth: precautions, one sentence, the optional question, then one row per thing a reader asks.
import Link from "next/link";
import { Icon, QuietLink, TYPE } from "@/features/today2/calm";
import { EXPLAIN, arrange, explanationOf } from "@/lib/explain";
import type { State } from "@/lib/store";
import { MARKED, SafetyBox } from "./parts";
import { WhyAsk, useLens } from "./WhyAsk";

export function ExplainSheet({ id, state, confirmed }: { id: string; state: State; confirmed: boolean }) {
  const key = useLens(state, id);
  const e = explanationOf(id)!;
  const a = arrange(id, key)!;
  const href = `/journal?s=${encodeURIComponent(id)}`;
  return (
    <>
      <SafetyBox title={e.ask.title}><p className="mt-1">{e.ask.sheet}</p></SafetyBox>
      <p className={`mt-3 ${a.leadMarked ? MARKED : ""}`}>{e.lead}</p>
      <WhyAsk s={state} id={id} />
      <ul>
        {a.rows.map((r) => (
          <li key={r.id} className="border-b-(length:--hairline) border-b-line-soft">
            <Link href={`${href}&p=${r.part}`} className={`block py-2.5 text-ink no-underline ${r.marked ? MARKED : ""}`}>
              <span className={`flex items-center justify-between ${TYPE.name}`}>{r.title}<Icon name="right" className="size-[1.125rem] text-ink-soft" /></span>
              <span className="block">{r.id === "how" && confirmed ? EXPLAIN.howConfirmed : r.lines.map((l) => l.t).join("")}</span>
            </Link>
          </li>
        ))}
      </ul>
      <QuietLink href={`${href}&t=learn`} className="mt-1 font-medium!">{EXPLAIN.readAll}</QuietLink>
      <p className={`pb-3 ${TYPE.meta}`}>{EXPLAIN.compiled}</p>
    </>
  );
}
