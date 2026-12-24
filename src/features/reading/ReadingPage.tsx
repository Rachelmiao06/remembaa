"use client";
// The same reading inside a supplement's own page. What was recorded and how much each time stand elsewhere on that page.
import { css, References, TYPE } from "@/features/secondary/controls";
import { answers } from "@/lib/day";
import type { State } from "@/lib/store";
import type { Reading } from "@/lib/reading";
import { CareNotice, MyCare, ReadingText } from "./Parts";
import { extraCare } from "./ReadingSheet";

export function ReadingPage({ s, id, reading }: { s: State; id: string; reading: Reading }) {
  const a = answers(s);
  const extra = extraCare(s, id, reading);
  return (
    <div className={`mt-6 ${css.root} ${TYPE.body}`}>
      <MyCare reading={reading} a={a} extra={extra.mine} />
      <ReadingText reading={reading} className="mt-5" />
      <CareNotice reading={reading} a={a} extra={extra.others} />
      <References className="mt-4" list={reading.sources} />
    </div>
  );
}
