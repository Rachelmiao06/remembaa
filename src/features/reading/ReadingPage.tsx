"use client";
// The same reading inside a supplement's own page. What was recorded and how much each time stand elsewhere on that page.
import { useState } from "react";
import { css, References, TYPE } from "@/features/secondary/controls";
import type { State } from "@/lib/store";
import type { Reading } from "@/lib/reading";
import { allSources, CareNotice, Questions } from "./Parts";
import { Reader } from "./Reader";
import { extraCare } from "./ReadingSheet";

export function ReadingPage({ s, id, reading }: { s: State; id: string; reading: Reading }) {
  const [at, setAt] = useState<string | null>(null);
  return (
    <div className={`mt-6 ${css.root} ${TYPE.body}`}>
      <CareNotice care={reading.care} extra={extraCare(s, id, reading)} />
      <Questions reading={reading} onOpen={setAt} className="mt-7" />
      <References className="mt-2" list={allSources(reading)} />
      {at ? <Reader reading={reading} name={s.items[id].name} first={at} onClose={() => setAt(null)} /> : null}
    </div>
  );
}
