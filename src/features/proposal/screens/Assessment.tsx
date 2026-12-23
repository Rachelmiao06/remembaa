"use client";
import { useMemo, useState } from "react";
import type { State } from "@/lib/store";
import { assess, type Bar, type Conditional, type Finding, type Src } from "../assess";
import { CHECK_NAME, LEVEL_LABEL, LEVEL_NOTE, listNames } from "../copy";
import { TODAY } from "../fixtures";
import { Bottles, Chevron, css, Disclosure, Group, NavRow, Page, Sheet, State as Mark, StateGlyph, TYPE, useNav } from "../kit";
import type { Level } from "../assess";

/** What was read, what is unknown, and the public numbers, on one line. */
function BarFigure({ bar }: { bar: Bar }) {
  const sum = bar.known.reduce((n, k) => n + k.value, 0);
  const top = Math.max(sum, ...bar.marks.map((m) => m.value)) * 1.22;
  const at = (v: number) => `${(v / top) * 100}%`;
  return (
    <figure className="mt-4" aria-label={`已读取 ${sum} ${bar.unit}${bar.unknown.length ? "，另有含量未知" : ""}；${bar.marks.map((m) => `${m.label} ${m.value} ${bar.unit}`).join("；")}`}>
      <div aria-hidden="true">
        <div className="relative h-[1.625rem] overflow-hidden" style={{ background: "var(--p-fill)", borderRadius: 8 }}>
          <div className="absolute inset-y-0 left-0 bg-butter" style={{ width: at(sum) }} />
          {bar.unknown.length ? <div className={`absolute inset-y-0 ${css.unknownBar}`} style={{ left: at(sum), width: "14%" }} /> : null}
          {bar.marks.map((m) => <div key={m.label} className="absolute inset-y-0 w-0 border-l-2 border-ink" style={{ left: at(m.value) }} />)}
        </div>
        <div className="relative mt-1 h-[3.75rem]">
          {bar.marks.map((m) => (
            <span key={m.label} className={`absolute -translate-x-1/2 text-center whitespace-nowrap ${TYPE.meta} leading-[1.3]! lining-nums`} style={{ left: at(m.value) }}>
              <span className="block font-medium text-ink">{m.value}</span><span className="block">{m.place}</span><span className="block">{m.term}</span>
            </span>
          ))}
        </div>
      </div>
      <ul className={`mt-2 flex flex-col gap-1 ${TYPE.secondary} lining-nums`}>
        {bar.known.map((k) => <li key={k.id} className="flex items-center gap-2"><span className="size-3 rounded-[3px] bg-butter" />{k.name}：每日 <span className={k.confirmed ? "" : css.unverified}>{k.value} {bar.unit}</span>{k.confirmed ? "" : "（未核对）"}</li>)}
        {bar.unknown.length ? <li className="flex items-center gap-2"><span className={`size-3 rounded-[3px] ${css.unknownBar}`} />{listNames(bar.unknown)}：含量未知</li> : null}
      </ul>
    </figure>
  );
}

function Sources({ list }: { list: Src[] }) {
  if (!list.length) return null;
  return (
    <div className="mt-6">
      <h3 className={`${TYPE.secondary} font-medium! text-ink!`}>资料来源</h3>
      <ul className="mt-1">
        {list.map((x) => (
          <li key={x.name} className={TYPE.secondary}>
            <a href={x.url} target="_blank" rel="noreferrer" className="inline-block py-2 text-ink underline decoration-1 underline-offset-4">{x.name}</a>
            <span className="block">{x.read ? "已阅读原文" : "原文未能打开，内容尚未核对"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FindingSheet({ f, s, onClose }: { f: Finding | Conditional | null; s: State; onClose: () => void }) {
  return (
    <Sheet open={f !== null} onClose={onClose} title={f?.title ?? ""}>
      {f ? (
        <>
          {f.level === "missing" ? <p className={TYPE.secondary}>如符合这一情况，请咨询医生或药师。</p> : <Mark level={f.level} />}
          {f.because ? <p className={`mt-3 ${TYPE.secondary}`}>{f.because}。</p> : null}
          <div className="mt-3 flex items-end gap-3"><Bottles ids={f.products} /><p className={`pb-1 ${TYPE.secondary} text-ink!`}>{f.products.length > 3 ? `涉及 ${f.products.length} 种补剂` : listNames(f.products.map((id) => s.items[id].name))}</p></div>
          {f.bar ? <BarFigure bar={f.bar} /> : null}
          {f.bar ? <p className="mt-4">{f.note}</p> : null}
          {f.detail.map((t) => <p key={t} className={f.bar ? `mt-2 ${TYPE.secondary}` : "mt-3"}>{t}</p>)}
          <div className="mt-5 px-4 py-3.5" style={{ background: "var(--p-wash)", borderRadius: 16 }}>
            <p className={`${TYPE.secondary} text-ink!`}>咨询时可以这样问</p>
            <p className="mt-1 font-medium">{f.ask}</p>
          </div>
          {f.bar ? <Disclosure title="两项参考数值为何不同" summary="各机构的计算范围不同">{f.bar.marks.map((m) => <p key={m.label} className={`mt-1 ${TYPE.secondary} lining-nums`}>{m.label} {m.value} {f.bar?.unit}：{m.counts}。</p>)}</Disclosure> : null}
          <Sources list={f.sources} />
        </>
      ) : null}
    </Sheet>
  );
}

const LEVELS: Level[] = ["confirmed", "concern", "partial", "missing", "none", "sample"];

export function Assessment({ s }: { s: State }) {
  const { go } = useNav();
  const a = useMemo(() => assess(s, TODAY), [s]);
  const [open, setOpen] = useState<Finding | null>(null);
  const [ask, setAsk] = useState(false);
  const [pick, setPick] = useState<string | null>(null);
  if (!a) {
    return <Page title="补剂组合评估"><p className={`pt-5 ${TYPE.body}`}>尚未添加补剂，暂时无法评估。</p><p className={`mt-1 ${TYPE.secondary}`}>请先在“我的手记”中添加补剂。</p></Page>;
  }
  const { day } = a.view;
  const incomplete = a.checks.some((c) => c.level !== "confirmed");
  const asks = [...a.findings.map((f) => f.ask), ...a.conditionals.map((c) => `如适用：${c.ask}`)];
  const list = a.todos.find((t) => t.id === pick);
  return (
    <Page title="补剂组合评估" aside={a.sample ? <span className={`shrink-0 pt-2 ${TYPE.meta}`}>〔示例数据〕</span> : null}
      lead={<span className="lining-nums">{day.products} 种补剂，每日 {day.times} 次，共 {day.units} 粒（片）{day.paused ? `；另有 ${day.paused} 种已暂停` : ""}</span>}>
      <p className={`mt-6 ${css.title} text-[1.375rem] leading-[1.45]`}>
        {a.findings.length ? <>有 {a.findings.length} 项需要咨询医生或药师{a.conditionals.length ? `，${a.conditionals.length} 种情况需要核对` : ""}。{incomplete ? "评估尚不完整。" : ""}</> : "目前没有列出需要咨询的内容，但评估尚不完整。"}
      </p>
      <p className={`mt-1.5 ${TYPE.secondary}`}>未发现问题，不代表没有风险。</p>

      <Group title="评估完整度">
        <ul className="mt-2">
          {a.checks.map((c) => (
            <li key={c.id} className="flex items-start gap-3 py-2">
              <StateGlyph level={c.level} className="mt-[0.2rem] size-[1.25rem]" />
              <div className="min-w-0 flex-1"><p className={TYPE.body}>{CHECK_NAME[c.id]}</p><p className={TYPE.meta}>{c.reason}</p></div>
              <span className={`shrink-0 pt-0.5 ${TYPE.secondary} text-ink!`}>{c.level === "confirmed" ? "已对照" : LEVEL_LABEL[c.level]}</span>
            </li>
          ))}
        </ul>
      </Group>

      {a.findings.length ? (
        <Group title="需要咨询的内容">
          <ul className="mt-1">
            {a.findings.map((f) => (
              <li key={f.id} className="border-t-(length:--hairline) border-line-soft first:border-t-0">
                <button type="button" onClick={() => setOpen(f)} className="flex w-full items-start gap-3 border-0 bg-transparent px-0 py-4 text-left text-ink">
                  <StateGlyph level={f.level} className="mt-[0.15rem] size-[1.375rem]" />
                  <span className="min-w-0 flex-1">
                    <span className={`block ${TYPE.name}`}>{f.title}</span>
                    <span className={`mt-0.5 block ${TYPE.secondary}`}>{f.note}</span>
                    <span className="mt-2 flex items-end gap-2"><Bottles ids={f.products} />{f.because ? <span className={`pb-0.5 ${TYPE.meta}`}>{f.because}</span> : null}</span>
                  </span>
                  <span className="pt-1"><Chevron /></span>
                </button>
              </li>
            ))}
          </ul>
        </Group>
      ) : null}

      {a.conditionals.length ? (
        <Group title="需要核对的情况" note="如符合以下任一情况，也请咨询医生或药师。">
          <div className="mt-1">
            {a.conditionals.map((c) => <NavRow key={c.id} lead={<StateGlyph level="missing" />} label={c.title} note={c.note} onPress={() => setOpen(c)} />)}
          </div>
        </Group>
      ) : null}

      <Group title="待补充的信息">
        <div className="mt-1">
          {a.todos.map((t) => <NavRow key={t.id} label={t.title} note={t.note} onPress={() => (t.to === "health" ? go("p=health") : t.products?.length === 1 ? go(`s=${t.products[0]}`) : setPick(t.id))} />)}
        </div>
        {a.fixed.length ? <Disclosure title="暂时无法补充的信息" summary={`${a.fixed.length} 项，建议向药师确认`}>{a.fixed.map((t) => <p key={t} className={`mt-2 first:mt-0 ${TYPE.secondary}`}>{t}</p>)}</Disclosure> : null}
      </Group>

      <div className="pt-8">
        <button type="button" onClick={() => setAsk(true)} className={`${css.button} w-full`}>查看咨询清单（{asks.length}）</button>
      </div>

      <Group title="评估依据">
        <Disclosure title="评估范围">
          <div className={`flex flex-col gap-2 ${TYPE.secondary}`}>
            <p>评估仅对照补剂的成分、你填写的信息和公开资料，不包括饮食、饮水和药品中的营养素。</p>
            <p>因此只能发现已超过参考数值的情况，不能证明总量没有超过。</p>
            <p>参考数值适用于一般成年人。孕期、哺乳期、未满 19 岁或肾功能不佳的情况未作对照。</p>
            <p>结果用于整理咨询问题，不能代替医生或药师的意见。</p>
          </div>
        </Disclosure>
        <Disclosure title="状态说明">
          <ul>{LEVELS.map((l) => <li key={l} className="flex gap-3 py-1.5"><StateGlyph level={l} className="mt-0.5 size-[1.125rem]" /><p className={TYPE.secondary}><span className="text-ink">{LEVEL_LABEL[l]}</span>：{LEVEL_NOTE[l]}</p></li>)}</ul>
        </Disclosure>
        <Disclosure title="参考数值与来源">
          {a.view.review.limits.filter((l) => l.limit?.values.length).map((l) => (
            <div key={l.key} className="mt-3 first:mt-0">
              <p className={TYPE.body}>{l.nameZh}</p>
              {l.limit?.values.map((v) => <p key={v.authority} className={`mt-1 ${TYPE.secondary} lining-nums`}><a href={v.readUrl ?? l.limit?.url} target="_blank" rel="noreferrer" className="text-ink underline decoration-1 underline-offset-4">{v.authority}（{v.edition}）</a>：{v.value} {l.limit?.unit === "mg" ? "毫克" : "微克"}，{v.counts}。</p>)}
            </div>
          ))}
          <p className={`mt-3 ${TYPE.secondary}`}>{a.view.review.limits.filter((l) => !l.limit?.values.length).map((l) => l.nameZh).join("、")}没有可对照的参考上限，因此未作对照。</p>
        </Disclosure>
        <Disclosure title="全部缺失信息" summary="按补剂列出，保留原始记录">
          {[...a.view.missingBy.map((m) => ({ id: m.id, name: m.name, rows: m.rows })), { id: "all", name: "整体", rows: a.view.missingAll }].map((m) => (
            <div key={m.id} className="mt-3 first:mt-0"><p className={TYPE.body}>{m.name}</p><ul className={`mt-1 list-disc pl-5 ${TYPE.meta}`}>{m.rows.map((r) => <li key={r}>{r}</li>)}</ul></div>
          ))}
        </Disclosure>
      </Group>

      <FindingSheet f={open} s={s} onClose={() => setOpen(null)} />
      <Sheet open={ask} onClose={() => setAsk(false)} title="咨询清单">
        <p className={TYPE.secondary}>咨询医生或药师时，请一并出示补剂瓶身和正在服用的药品。</p>
        <ol className="mt-4 flex list-decimal flex-col gap-3 pl-6 marker:font-numeral">{asks.map((q) => <li key={q}>{q}</li>)}</ol>
      </Sheet>
      <Sheet open={Boolean(list)} onClose={() => setPick(null)} title={list?.title ?? ""}>
        <p className={TYPE.secondary}>{list?.note}</p>
        <div className="mt-2">{list?.products?.map((id) => <NavRow key={id} lead={<Bottles ids={[id]} />} label={s.items[id].name} onPress={() => go(`s=${id}`)} />)}</div>
      </Sheet>
    </Page>
  );
}
