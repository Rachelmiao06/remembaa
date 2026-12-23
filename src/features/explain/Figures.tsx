// The two figures of part 8: plain bars drawn to scale. Every number is in the text beside them. Nothing here is a dose.
import { css, TYPE, Unverified } from "@/features/secondary/controls";

const OMEGA = [
  { v: 1000, t: "一粒鱼油", c: "bg-surface text-ink!" },
  { v: 640, t: "Omega-3", c: "bg-line-soft text-ink!" },
  { v: 550, t: "EPA 和 DHA", c: "bg-ink-soft text-surface!" },
];

function OmegaFigure() {
  return (
    <figure className="my-4">
      <div className="flex flex-col gap-1.5">
        {OMEGA.map((r) => (
          <div key={r.v} className={`flex h-[2.5rem] items-center justify-between gap-2 whitespace-nowrap px-3 ${css.bar} ${r.c} ${TYPE.secondary} lining-nums`} style={{ width: `${r.v / 10}%` }}>
            <span>{r.t}</span><span>{r.v === 1000 ? "约 " : ""}{r.v}</span>
          </div>
        ))}
      </div>
      <figcaption className={`mt-2 ${TYPE.meta}`}>单位：毫克。两粒的 Omega-3 合计 1280 毫克。数字来自公开标签资料，<Unverified>未核对</Unverified></figcaption>
    </figure>
  );
}

const MAGNESIUM = [{ n: "甘氨酸镁", v: 14 }, { n: "氧化镁", v: 60 }];

function MagnesiumFigure() {
  return (
    <figure className="my-4">
      {MAGNESIUM.map((r) => (
        <div key={r.n} className="mt-3 first:mt-0">
          <p className={`flex justify-between ${TYPE.secondary} text-ink! lining-nums`}><span>{r.n}</span><span>镁约占 {r.v}%</span></p>
          <div className={`mt-1 h-[1.25rem] overflow-hidden bg-surface ${css.bar}`}><div className="h-full bg-ink-soft" style={{ width: `${r.v}%` }} /></div>
        </div>
      ))}
      <figcaption className={`mt-2 ${TYPE.meta}`}>按分子量计算的重量占比，以纯甘氨酸镁为准，不代表这一瓶的实际配方。</figcaption>
    </figure>
  );
}

export function Figure({ id }: { id: string }) {
  if (id === "omega") return <OmegaFigure />;
  if (id === "magnesium") return <MagnesiumFigure />;
  return null;
}
