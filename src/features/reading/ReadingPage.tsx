"use client";
// The same reading inside a supplement's own page. What was recorded and how much each time stand elsewhere on that page.
import { useState } from "react";
import { css, References, TYPE } from "@/features/secondary/controls";
import { answers } from "@/lib/day";
import type { State } from "@/lib/store";
import { sourcesOf, type Reading } from "@/lib/reading";
import { AnswerList, CareNotice, MyCare } from "./Parts";
import { Reader } from "./Reader";
import { extraCare } from "./ReadingSheet";

export function ReadingPage({ s, id, reading }: { s: State; id: string; reading: Reading }) {
  const [at, setAt] = useState<string | null>(null);
  const a = answers(s);
  const extra = extraCare(s, id, reading);
  return (
    <div className={`mt-6 ${css.root} ${TYPE.body}`}>
      <MyCare reading={reading} a={a} extra={extra.mine} />
      <AnswerList reading={reading} onOpen={setAt} className="mt-5" />
      <CareNotice reading={reading} a={a} extra={extra.others} />
      <References className="mt-4" list={sourcesOf(reading)} />
      {at ? <Reader reading={reading} name={s.items[id].name} first={at} onClose={() => setAt(null)} /> : null}
    </div>
  );
}
