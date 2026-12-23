"use client";
// Unlinked since the revised screens became the product: /compare leads to /.
// A plain review page: the current screen and the calm one, side by side, on the same stored data.
import { useState } from "react";
import { DEFAULT_FONT, FONT_SETS } from "@/features/today2/fonts";

const SCREENS = {
  today: { label: "Today", now: "/old", next: "/" },
  journal: { label: "Journal", now: "/old/journal", next: "/journal" },
} as const;
type ScreenId = keyof typeof SCREENS;

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const BTN = "min-h-(--tap) rounded-flat border-(length:--hairline) border-ink px-4";

function Phone({ label, src }: { label: string; src: string }) {
  return (
    <figure className="shrink-0">
      <figcaption className="flex min-h-(--tap) items-baseline gap-3">
        <span className="text-[1.25rem] font-medium">{label}</span>
        <a href={src} target="_blank" rel="noreferrer" className="text-[0.9375rem] text-ink-soft underline decoration-1 underline-offset-4">{src}</a>
      </figcaption>
      {/* The frame is outside the 390 by 844 box, so the page inside gets exactly that viewport. */}
      <div className="box-content h-[844px] w-[390px] border-(length:--hairline) border-line-soft">
        <iframe key={src} src={src} title={label} width={390} height={844} className="block h-[844px] w-[390px] border-0 bg-surface" />
      </div>
    </figure>
  );
}

export function Compare() {
  const [screen, setScreen] = useState<ScreenId>("today");
  const [time, setTime] = useState("");
  const [font, setFont] = useState(DEFAULT_FONT);
  const [round, setRound] = useState(0);
  const pick = SCREENS[screen];
  const now = screen === "today" && TIME.test(time) ? [`now=${time}`] : [];
  const query = (parts: string[]) => (parts.length ? `?${parts.join("&")}` : "");
  /* The type pairing is a matter of the revised screens only: it goes to the right-hand frame. */
  const q = query(now);
  const q2 = query([...now, ...(font === DEFAULT_FONT ? [] : [`font=${font}`])]);
  return (
    <main className="min-h-dvh w-max min-w-full px-6 py-5 font-ui text-ink">
      <h1 className="text-[1.25rem] font-medium">现在 / 改版</h1>
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div role="group" aria-label="看哪一页" className="flex">
          {(Object.keys(SCREENS) as ScreenId[]).map((id) => (
            <button key={id} type="button" aria-pressed={screen === id} onClick={() => setScreen(id)} className={`${BTN} ${screen === id ? "bg-ink text-surface" : "bg-surface"}`}>
              {SCREENS[id].label}
            </button>
          ))}
        </div>
        <label className={`flex items-center gap-2 ${screen === "today" ? "" : "invisible"}`}>
          <span className="text-[0.9375rem] text-ink-soft">时间（可不填）</span>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={`${BTN} bg-surface px-2`} />
        </label>
        <label className="flex items-center gap-2">
          <span className="text-[0.9375rem] text-ink-soft">改版字体</span>
          <select value={font} onChange={(e) => setFont(e.target.value)} className={`${BTN} bg-surface px-2`}>
            {Object.entries(FONT_SETS).map(([key, set]) => <option key={key} value={key}>{set.label}</option>)}
          </select>
        </label>
        <button type="button" onClick={() => setRound(round + 1)} className={`${BTN} bg-surface`}>重新载入</button>
      </div>
      <p className="mt-2 text-[0.9375rem] text-ink-soft">两边读的是这台浏览器里的同一份数据，在一边记一笔，点“重新载入”另一边就跟上。</p>
      <div key={round} className="mt-4 flex gap-8">
        <Phone label="现在" src={`${pick.now}${q}`} />
        <Phone label="改版" src={`${pick.next}${q2}`} />
      </div>
    </main>
  );
}
