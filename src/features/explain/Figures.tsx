"use client";
// The two drawings of part 8. Tapping changes what is compared; nothing here is a dose.
import { useState, type ReactNode } from "react";

const TXT = "fill-ink font-body text-[16px]";
const BOLD = `${TXT} font-medium`;

function Walker({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <path className="pen-d" d="M25 46 q-8 -3 -7 4 q1 5 6 2" />
      <path className="pen-d" d="M40 66 l-2 22 l5 0 M51 68 l0 21 l5 0 M74 68 l1 21 l5 0 M84 66 l3 22 l5 0" />
      <path className="pen-d pen-w" d="M30 50 q-8 -10 4 -16 q2 -12 16 -9 q8 -10 20 -3 q12 -6 18 5 q12 1 9 13 q8 9 -2 16 q1 11 -12 10 q-8 8 -18 2 q-10 7 -19 -1 q-13 2 -13 -9 q-9 -3 -3 -8 z" />
      <g transform="translate(93 37) rotate(4)">
        <path className="pen-d pen-w" d="M-9 -4 q-11 -2 -14 5 q7 4 14 -1" />
        <path className="pen-d pen-w" d="M9 -4 q11 -2 14 5 q-7 4 -14 -1" />
        <path className="pen-d pen-w" d="M0 -13 q10 0 11 11 q1 13 -10 15 q-12 1 -12 -13 q0 -12 11 -13 z" />
        <path className="pen-d pen-w" d="M-7 -10 q-3 -6 3 -7 q3 -5 8 -1 q6 0 3 7" />
        <circle className="pen-k" cx="-4.2" cy="-1" r="1.35" /><circle className="pen-k" cx="5" cy="-1.2" r="1.35" />
        <path className="pen-d" d="M-1 6 h3.6" />
      </g>
    </g>
  );
}

function Frame({ title, cue, label, options, picked, onPick, caption, note, children }: {
  title: string; cue: string; label: string; options: string[]; picked: number; onPick: (i: number) => void;
  caption: string; note: string; children: ReactNode;
}) {
  return (
    <figure className="my-4 border-y-(length:--rule) border-ink py-3">
      <p className="font-medium">{title}</p>
      <p className="mb-2 text-small text-ink-soft">{cue}</p>
      <div role="group" aria-label={label} className="mb-4 flex gap-2">
        {options.map((o, i) => (
          <button key={o} type="button" aria-pressed={picked === i} onClick={() => onPick(i)}
            className="min-h-(--tap) flex-1 rounded-flat border-(length:--rule) border-ink bg-surface px-1.5 text-center text-body text-ink aria-pressed:bg-ink aria-pressed:text-surface">{o}</button>
        ))}
      </div>
      {children}
      <figcaption className="mt-1 text-small"><span aria-live="polite" className="block">{caption}</span><span className="block text-ink-soft">{note}</span></figcaption>
    </figure>
  );
}

function Capsule({ y }: { y: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <g clipPath="url(#explain-capsule)">
        <rect className="pen-butter" x="10" y="80" width="170.5" height="34" /><rect className="pen-sage" x="180.5" y="80" width="27.9" height="34" />
      </g>
      <path className="pen-d" d="M180.5 80 v34 M208.4 80 v34" /><rect className="pen-d" x="10" y="80" width="310" height="34" rx="17" />
      <text className={BOLD} x="96" y="102.5" textAnchor="middle">EPA 加 DHA</text><text className={TXT} x="262" y="102.5" textAnchor="middle">别的脂肪</text>
    </g>
  );
}

function OmegaFigure() {
  const [i, setI] = useState(0);
  const n = i + 1;
  return (
    <Frame title="一粒油里的三个数" cue="点一下，看看 1280 是哪来的" label="看一粒，还是看两粒" options={["一粒", "两粒"]} picked={i} onPick={setI}
      caption={n === 2 ? "两粒加起来，木牌上就成了 1280，正是瓶子正面印的那个数。" : "一粒：木牌插在 Omega-3 到头的地方，640 毫克。"}
      note="数字来自标签库记录，还没和你这瓶对过。">
      <svg viewBox="0 0 330 262" role="img" aria-label="每一粒油画成一样长的一条，约 1000 毫克：EPA 加 DHA 550，别的 Omega-3 90，别的脂肪 360。小羊扶着一块木牌，插在 Omega-3 结束的地方。" className="block h-auto w-full">
        <clipPath id="explain-capsule"><rect x="10" y="80" width="310" height="34" rx="17" /></clipPath>
        <Walker transform="translate(134 26) scale(.6)" />
        <path className="pen-d stroke-[3px]!" d={`M208.4 34 V${n === 2 ? 156 : 114}`} />
        <rect className="pen-d pen-w" x="196" y="4" width="124" height="32" />
        <text className={BOLD} x="258" y="26" textAnchor="middle">Omega-3 {640 * n}</text>
        <Capsule y={0} />
        {n === 2 ? <Capsule y={42} /> : (
          <g><rect className="pen-d" x="10" y="122" width="310" height="34" rx="17" strokeDasharray="4 6" /><text className={TXT} x="165" y="144.5" textAnchor="middle">另一粒，先不数</text></g>
        )}
        <path className="pen-d" d="M10 166 v5 H180.5 v-5" /><text className={BOLD} x="10" y="188">馅：EPA 加 DHA {550 * n}</text>
        <path className="pen-d" d="M10 198 v5 H208.4 v-5" /><text className={BOLD} x="10" y="220">馄饨：Omega-3 {640 * n}</text>
        <path className="pen-d" d="M10 230 v5 H320 v-5" /><text className={BOLD} x="10" y="252">整碗：油约 {1000 * n} 毫克</text>
      </svg>
    </Frame>
  );
}

/** The partner's weight beside 250 mg of magnesium, from molecular weights. */
const FORMS = [
  { name: "氧化镁", partner: "氧", mg: 165, caption: "氧化镁：搭档轻，车就短。" },
  { name: "柠檬酸镁", partner: "柠檬酸", mg: 1297, caption: "柠檬酸镁：车长了，黄色那块还是那么大。" },
  { name: "甘氨酸镁", partner: "甘氨酸", mg: 1523, caption: "甘氨酸镁：搭档最重，车也最长。" },
];

function MagnesiumFigure() {
  const [i, setI] = useState(2);
  const f = FORMS[i];
  const w = (30 * f.mg) / 250;
  return (
    <Frame title="车上的镁一样多" cue="点一下，换个搭档看看" label="换一种镁" options={FORMS.map((x) => x.name)} picked={i} onPick={setI} caption={f.caption} note="按纯的甘氨酸镁画的，这瓶的背面还没读到。">
      <svg viewBox="0 0 330 118" role="img" aria-label={`小羊推着一辆车。车上黄色的一小块是 250 毫克镁，旁边白色的一块是搭档，按重量画：${f.partner}约 ${f.mg} 毫克。`} className="block h-auto w-full">
        <Walker transform="translate(2 38) scale(.62)" />
        <path className="pen-d" d="M62 72 q10 6 22 2 M84 74 v8" />
        <rect className="pen-solid" x="84" y="81.2" width={46 + w} height="1.6" />
        <circle className="pen-d pen-w" cx="104" cy="88" r="6" /><circle className="pen-d pen-w" cx={110 + w} cy="88" r="6" />
        <rect className="pen-d pen-butter" x="94" y="50" width="30" height="30" /><text className={BOLD} x="109" y="70.5" textAnchor="middle">镁</text>
        <rect className="pen-d pen-w" x="124" y="50" width={w} height="30" />
        <text className={TXT} x={i === 0 ? 124 + w + 6 : 124 + w / 2} y="70.5" textAnchor={i === 0 ? "start" : "middle"}>{f.partner}</text>
        <text className={BOLD} x="94" y="38">250 毫克镁</text><text className={TXT} x="180" y="38">＋ {f.mg} 毫克{f.partner}</text>
        <path className="pen-d" d="M4 94 H326" />
      </svg>
    </Frame>
  );
}

export function Figure({ id }: { id: string }) {
  if (id === "omega") return <OmegaFigure />;
  if (id === "magnesium") return <MagnesiumFigure />;
  return null;
}
