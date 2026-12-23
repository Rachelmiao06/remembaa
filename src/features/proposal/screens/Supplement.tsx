"use client";
import { useMemo, useState } from "react";
import { ProductSlot } from "@/components/ProductSlot";
import { articleFor } from "@/lib/literacy";
import { explanationOf, lensKey } from "@/lib/explain";
import { historyOf } from "@/lib/intake";
import type { WhyStarted } from "@/lib/profile";
import { safetyFor } from "@/lib/safety";
import { SUPPLEMENTS } from "@/lib/supplements";
import type { State } from "@/lib/store";
import { assess, type Finding } from "../assess";
import { FOOD_NAME, WHY_NAME } from "../copy";
import { EDUCATION, STRENGTH, type Education, type Evidence, type Strength } from "../education";
import { TODAY } from "../fixtures";
import { css, Disclosure, Group, HEAD, Lines, NavRow, Page, Picks, Segments, Sheet, StateGlyph, SwitchRow, TYPE, useNav } from "../kit";
import { FindingSheet } from "./Assessment";
import { amountOf, timesOf } from "./Overview";

const FILL: Record<Strength, string> = { supported: "var(--color-sage)", small: "var(--color-butter)", none: "var(--color-line-soft)", unclear: "transparent", unread: "transparent" };
/** The word carries the meaning; the fill only groups. An open question has a dashed edge, like every unknown in the proposal. */
export function StrengthTag({ v }: { v: Strength }) {
  const open = v === "unclear" || v === "unread";
  return <span className={`shrink-0 whitespace-nowrap px-2.5 py-0.5 text-[0.875rem] leading-[1.5] text-ink ${css.pill}`} style={{ background: FILL[v], outline: open ? "1.5px dashed var(--color-line-soft)" : undefined, outlineOffset: -1.5 }}>{STRENGTH[v]}</span>;
}

/** The answer 服用原因 moves the matching use to the top. It never adds or hides one. */
function ordered(e: Education, key: string | null): Evidence[] {
  return key ? [...e.evidence.filter((x) => x.key === key), ...e.evidence.filter((x) => x.key !== key)] : e.evidence;
}

function OmegaFigure() {
  const rows = [{ v: 1000, t: "一粒鱼油", c: "var(--color-paper)" }, { v: 640, t: "其中 Omega-3", c: "color-mix(in srgb, var(--color-pink) 55%, var(--color-surface))" }, { v: 550, t: "其中 EPA 和 DHA", c: "var(--color-pink)" }];
  return (
    <figure className="mt-4">
      <div className="flex flex-col gap-1.5">
        {rows.map((r) => <div key={r.v} className={`flex h-[2.5rem] items-center justify-between gap-2 px-3 whitespace-nowrap ${TYPE.secondary} text-ink! lining-nums`} style={{ width: `${r.v / 10}%`, background: r.c, borderRadius: 8 }}><span>{r.t}</span><span>{r.v === 1000 ? "约 " : ""}{r.v}</span></div>)}
      </div>
      <figcaption className={`mt-2 ${TYPE.meta}`}>单位：毫克。根据公开标签资料，<span className={css.unverified}>未核对</span></figcaption>
    </figure>
  );
}
function MagnesiumFigure() {
  return (
    <figure className="mt-4">
      {[{ n: "甘氨酸镁", v: 14 }, { n: "氧化镁", v: 60 }].map((r) => (
        <div key={r.n} className="mt-3 first:mt-0">
          <p className={`flex justify-between ${TYPE.secondary} text-ink! lining-nums`}><span>{r.n}</span><span>镁约占 {r.v}%</span></p>
          <div className="mt-1 h-[1.25rem] overflow-hidden" style={{ background: "var(--p-fill)", borderRadius: 8 }}><div className="h-full bg-pink" style={{ width: `${r.v}%` }} /></div>
        </div>
      ))}
      <figcaption className={`mt-2 ${TYPE.meta}`}>按分子量计算的重量占比，不代表这一瓶的实际配方</figcaption>
    </figure>
  );
}

/** Depth 3: the article. Safety first and never folded; every answer readable without opening anything. */
function Learn({ s, id, e }: { s: State; id: string; e: Education }) {
  const x = explanationOf(id);
  const reason = s.profile.why[id];
  const key = lensKey(id, reason, s.items[id].whyDetail);
  return (
    <>
      <div className="pt-7">
        <h2 className={`${css.title} text-[1.5rem] leading-[1.4]`}>{e.question}</h2>
        <div className={`mt-3 ${TYPE.body}`}><Lines parts={e.answer} /></div>
      </div>
      <section className="-mx-5 mt-8 px-5 py-5" style={{ background: "color-mix(in srgb, var(--color-butter) 34%, var(--color-surface))" }}>
        <h2 className={HEAD}>以下情况，请先咨询医生或药师</h2>
        <ul className="mt-3 flex flex-col gap-2.5">{e.check.items.map((p) => <li key={p.t} className="flex gap-2.5"><span aria-hidden="true" className="mt-[0.62rem] size-[0.375rem] shrink-0 rounded-dot bg-ink" /><div className={TYPE.body}><Lines parts={[p]} /></div></li>)}</ul>
      </section>
      <Group title="作用与依据" note={key && e.evidence.some((v) => v.key === key) ? "已将你的服用原因排在首位。" : "按现有研究的依据列出。"}>
        <ul className="mt-3">
          {ordered(e, key).map((v) => (
            <li key={v.key} className="border-t-(length:--hairline) border-line-soft py-3.5 first:border-t-0">
              <div className="flex items-start justify-between gap-3"><h3 className={TYPE.name}>{v.topic}</h3><StrengthTag v={v.strength} /></div>
              <div className={`mt-1 ${TYPE.secondary}`}><Lines parts={v.text} /></div>
              {v.more ? <div className="-mb-3"><Disclosure title={<span className={`${TYPE.secondary} text-ink!`}>研究详情</span>}><div className={TYPE.secondary}><Lines parts={v.more} /></div></Disclosure></div> : null}
            </li>
          ))}
        </ul>
        {e.evidenceNote ? <div className={`mt-2 ${TYPE.secondary}`}><Lines parts={e.evidenceNote} /></div> : null}
      </Group>
      <Group title="它是什么？"><div className={`mt-2 ${TYPE.body}`}><Lines parts={e.what} /></div></Group>
      {e.sections.map((x2) => (
        <Group key={x2.id} title={x2.title}>
          <div className={`mt-2 ${TYPE.body}`}><Lines parts={x2.answer} /></div>
          {x2.figure === "omega" ? <OmegaFigure /> : x2.figure === "magnesium" ? <MagnesiumFigure /> : null}
          {x2.more ? <Disclosure title={<span className={`${TYPE.secondary} text-ink!`}>了解更多</span>}><div className={TYPE.secondary}><Lines parts={x2.more} /></div></Disclosure> : null}
        </Group>
      ))}
      {x ? (
        <Group title="资料来源" note="整理于 2026 年 12 月 23 日，尚未经药师审阅。">
          <Disclosure title={`查看 ${x.sources.length} 份资料`} summary="文中数字对应资料编号">
            <ol className="flex list-decimal flex-col gap-4 pl-6 marker:font-numeral">
              {x.sources.map((r) => <li key={r.name} className={TYPE.secondary}>{r.url ? <a href={r.url} target="_blank" rel="noreferrer" className="text-ink underline decoration-1 underline-offset-4">{r.name}</a> : <span className="text-ink">{r.name}</span>}<span className={`block ${TYPE.meta}`}>{r.read}</span></li>)}
            </ol>
            <p className={`mt-4 ${TYPE.meta}`}>{x.unread}</p>
          </Disclosure>
        </Group>
      ) : null}
    </>
  );
}

/** The three supplements whose text was not rewritten: their present article and safety answers, in the new structure. */
function LearnAsIs({ id }: { id: string }) {
  const article = articleFor(id);
  const safety = safetyFor(id);
  return (
    <>
      <Group title="补剂说明" note="此补剂沿用现有文案，仅调整了结构。" className="pt-7!">
        <div className="mt-1">{article?.sections.map((x, i) => <Disclosure key={x.id} title={x.title} open={i === 0}>{x.items.map((t) => <p key={t.text} className={`mt-2 first:mt-0 ${TYPE.secondary}`}>{t.text}</p>)}</Disclosure>)}</div>
      </Group>
      <Group title="安全须知">
        <div className="mt-1">{safety?.answers.map((x) => <Disclosure key={x.id} title={x.question}><p className={TYPE.secondary}>{x.text}</p><p className={`mt-1 ${TYPE.meta}`}>来源：{x.source.name}{x.status === "unverified" ? "（尚未核对）" : ""}</p></Disclosure>)}</div>
      </Group>
    </>
  );
}

const WHYS: WhyStarted[] = ["doctor", "deficiency", "family", "goal", "general", "unsure"];

function Use({ s, set, id }: { s: State; set: (p: Partial<State>) => void; id: string }) {
  const { later } = useNav();
  const [why, setWhy] = useState(false);
  const [finding, setFinding] = useState<Finding | null>(null);
  const a = useMemo(() => assess(s, TODAY), [s]);
  const x = SUPPLEMENTS.find((p) => p.id === id);
  const e = explanationOf(id);
  const it = s.items[id];
  const mine = a ? [...a.findings, ...a.conditionals].filter((f) => f.products.includes(id)) : [];
  const reason = s.profile.why[id];
  const goal = e?.goals.find((g) => g.id === it.whyDetail);
  const amount = amountOf(s, id);
  const started = s.profile.startedOn[id];
  const setItem = (patch: Partial<State["items"][string]>) => set({ items: { ...s.items, [id]: { ...it, ...patch } } });
  const setReason = (w: WhyStarted) => set({ profile: { ...s.profile, why: { ...s.profile.why, [id]: w } }, items: { ...s.items, [id]: { ...it, whyDetail: w === "goal" ? it.whyDetail : undefined } } });
  const taken = historyOf(s.intake, id).filter((r) => r.record.mark === "taken").length;
  return (
    <>
      <Group title="服用安排" className="pt-7!">
        <div className="mt-1">
          <NavRow label="服用时间" value={timesOf(s, id)} onPress={() => later("调整服用时间")} />
          <NavRow label="用量" value={<span className={amount?.checked ? "" : css.unverified}>{amount?.text}</span>} onPress={() => later("修改用量")} />
          <NavRow label="服用方式" value={FOOD_NAME[it.food]} onPress={() => later("修改服用方式")} />
          <SwitchRow label="已与瓶身核对" note={it.verified ? undefined : `目前信息来自${x?.basis.includes("商品页面") ? "瓶身照片和商品页面" : "公开标签资料"}`} on={it.verified} onChange={(verified) => setItem({ verified, ...(verified ? { sure: true } : {}) })} />
        </div>
      </Group>
      {mine.length ? (
        <Group title="需要咨询或核对">
          <div className="mt-1">{mine.map((f) => <NavRow key={f.id} lead={<StateGlyph level={f.level} />} label={f.title} onPress={() => setFinding(f)} />)}</div>
        </Group>
      ) : null}
      <Group title="个人记录">
        <div className="mt-1">
          <NavRow label="服用原因" value={reason ? (reason === "goal" && goal ? `改善${goal.label}` : WHY_NAME[reason]) : "未填写"} onPress={() => setWhy(true)} />
          <NavRow label="开始时间" value={started ? `${started.slice(0, 4)} 年 ${Number(started.slice(5))} 月` : "未填写"} onPress={() => later("开始时间")} />
          <NavRow label="服用计划" value="未设置" onPress={() => later("服用计划")} />
          <NavRow label="服用记录" value={`已记录 ${taken} 次`} onPress={() => later("单项服用记录")} />
        </div>
      </Group>
      <Group><NavRow label="暂停或移出列表" note="暂停提醒，或移出当前列表。历史记录会保留" onPress={() => later("暂停或移出列表")} /></Group>
      <Sheet open={why} onClose={() => setWhy(false)} title="服用原因">
        <p className={TYPE.secondary}>选填。{e ? "用于调整说明中各项作用的先后顺序。" : "仅作为个人记录。"}</p>
        <Picks single label="服用原因" options={WHYS.map((w) => ({ id: w, label: WHY_NAME[w] }))} value={reason ? [reason] : []} onToggle={setReason} />
        {reason === "goal" && e ? <div className="mt-5"><p className={TYPE.secondary}>希望改善哪方面？</p><div className="mt-2"><Segments label="希望改善哪方面？" options={e.goals.map((g) => ({ id: g.id, label: g.id === "other" ? "其他" : g.label }))} value={it.whyDetail ?? null} onChange={(whyDetail) => setItem({ whyDetail })} /></div></div> : null}
      </Sheet>
      <FindingSheet f={finding} s={s} onClose={() => setFinding(null)} />
    </>
  );
}

export function SupplementPage({ s, set, id, tab }: { s: State; set: (p: Partial<State>) => void; id: string; tab: "use" | "learn" }) {
  const { go } = useNav();
  const e = EDUCATION[id];
  return (
    <Page title={s.items[id].name} aside={<ProductSlot id={id} className="-mt-9 h-[7.5rem]! w-[5.5rem]!" />}>
      <div className="mt-1">
        <Segments label="内容" options={[{ id: "use", label: "服用管理" }, { id: "learn", label: "补剂说明" }]} value={tab} onChange={(t) => go(`s=${id}&tab=${t}&swap=1`)} />
      </div>
      {tab === "use" ? <Use s={s} set={set} id={id} /> : e ? <Learn s={s} id={id} e={e} /> : <LearnAsIs id={id} />}
    </Page>
  );
}
