"use client";
import { useState, type ReactNode } from "react";
import { Button, Chip, Icon, Note, Screen, StatusTag, Tag, Title } from "@/components/ui";
import { subject } from "@/features/setup/Setup";
import { answers, dayOf, included, itemOf } from "@/lib/day";
import { allowedMoments, daysLeft, pillsPerDay, relevantFlags } from "@/lib/schedule";
import { FOOD_LABEL, byId, type Food, type MomentId } from "@/lib/supplements";
import { go, update, updateItem, type State } from "@/lib/store";

const MOMENT_NAME: Record<MomentId, string> = { morning: "早上", afternoon: "下午", evening: "晚上", bedtime: "睡前" };
const SINCE = ["刚开始", "1 到 3 个月", "3 到 6 个月", "半年以上"];

function openFlags(s: State) {
  return included(s).flatMap((x) => relevantFlags(x.flags, answers(s)).flags.map((f) => ({ ...f, id: x.id, name: s.items[x.id].name })));
}

/* 5. The proposed routine */
export function Routine({ s }: { s: State }) {
  const day = dayOf(s);
  const items = included(s);
  const flags = openFlags(s);
  const unverified = items.filter((x) => !s.items[x.id].verified);
  const who = s.who === "other" ? subject(s) : "我";
  const toConfirm = flags.length + (unverified.length > 0 ? 1 : 0);
  return (
    <Screen onBack={() => go("context")}
      footer={<>
        <Button onClick={() => go("alert", { momentId: day[0]?.id ?? null, remindIndex: 0 })}>预览每天的提醒</Button>
        {unverified.length > 0 ? <Button variant="ghost" onClick={() => go("card", { cardId: unverified[0].id })}>先对着瓶身核对（还有 {unverified.length} 样）</Button> : null}
      </>}>
      <Title sub={`${items.length} 样 · 每天 ${day.length} 次提醒 · ${pillsPerDay(day)} 粒 · ${toConfirm} 件事要确认`}>{who}的一天</Title>

      <div className="space-y-3">
        {day.map((m) => (
          <section key={m.id} className="rounded-[var(--radius-card)] bg-soft p-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[17px] text-muted">{m.label}</h2>
              <span className="text-[22px] font-semibold tabular-nums">{m.time}</span>
            </div>
            <ul className="mt-2 divide-y divide-line">
              {m.entries.map((e) => {
                const x = byId(e.id);
                const it = s.items[e.id];
                return (
                  <li key={e.id}>
                    <button type="button" onClick={() => go("card", { cardId: e.id })} className="flex w-full items-center gap-3 py-2.5 text-left">
                      {/* eslint-disable-next-line @next/next/no-img-element -- local crop of the reference photo */}
                      <img src={x.image} alt="" className="h-14 w-11 shrink-0 rounded-xl object-cover" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[19px] font-medium">{it.name}</span>
                        <span className="text-[15px] text-muted">{e.amount} {x.unit} · {FOOD_LABEL[it.food]}</span>
                      </span>
                      <StatusTag status={it.verified ? "confirmed" : "unverified"} />
                      <span className="text-faint"><Icon name="right" size={18} /></span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {s.extras.length > 0 ? (
        <div className="mt-3"><Note>还没排进去：{s.extras.join("、")}。等人工核对后会出现在这里。</Note></div>
      ) : null}

      <section className="mt-6">
        <h2 className="mb-2 text-[20px] font-medium">要确认的事</h2>
        {s.meds === null ? <Note tone="blush">你跳过了吃药的问题，所以没有检查和药物能不能一起吃。下面是每一样本身要留意的。</Note> : null}
        {flags.length > 0 ? (
          <ul className="mt-2 space-y-2">
            {flags.map((f, i) => (
              <li key={i}>
                <button type="button" onClick={() => go("card", { cardId: f.id })} className="w-full rounded-[18px] bg-blush-wash px-4 py-3 text-left text-[16px] text-blush-ink">
                  <span className="font-medium">{f.name}：</span>{f.text}
                </button>
              </li>
            ))}
          </ul>
        ) : s.meds !== null ? <Note>按你填的情况，没对上已经写下的提醒。自己买的药、还没人查过的那几样，不在其中。</Note> : null}
        {unverified.length > 0 ? <div className="mt-2"><Note tone="blush">{unverified.length} 样的用量还没对过瓶身。核对之前，它们不算正式的服用说明。</Note></div> : null}
        <p className="mt-3 text-[14px] text-muted">没有查到冲突，不等于一定安全。拿不准就问医生或药师。</p>
      </section>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-muted">
        <span className="flex items-center gap-1.5"><StatusTag status="sample" /> 演示用</span>
        <span className="flex items-center gap-1.5"><StatusTag status="unverified" /> 还没对过瓶身</span>
        <span className="flex items-center gap-1.5"><StatusTag status="confirmed" /> 你对过了</span>
      </div>
    </Screen>
  );
}

function Fold({ title, hint, children, open: initial = false }: { title: string; hint?: ReactNode; children: ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <div className="border-t border-line">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-3 py-4 text-left text-[18px]">
        <span>{title}</span>
        <span className="flex items-center gap-2 text-faint">{hint}<span className={`transition-transform ${open ? "rotate-180" : ""}`}><Icon name="down" size={18} /></span></span>
      </button>
      {open ? <div className="pb-4 text-[16px] leading-relaxed text-ink">{children}</div> : null}
    </div>
  );
}

/* 6. One supplement card */
export function Card({ s }: { s: State }) {
  const [editing, setEditing] = useState(false);
  const x = byId(s.cardId ?? included(s)[0].id);
  const it = s.items[x.id];
  const a = answers(s);
  const day = dayOf(s);
  const mine = day.filter((m) => m.entries.some((e) => e.id === x.id));
  const entry = mine[0]?.entries.find((e) => e.id === x.id);
  const allowed = allowedMoments(itemOf(s, x), a);
  const { checked, flags } = relevantFlags(x.flags, a);
  const list = included(s);
  const nextUnverified = list.find((y) => y.id !== x.id && !s.items[y.id].verified);
  const status = it.verified ? "confirmed" : "unverified";

  return (
    <Screen onBack={() => go("routine")}
      footer={it.verified
        ? <Button onClick={() => (nextUnverified ? go("card", { cardId: nextUnverified.id }) : go("routine"))}>{nextUnverified ? "下一样" : "都核对完了，回到安排"}</Button>
        : <><Button onClick={() => { updateItem(x.id, { verified: true }); setEditing(false); }}>对过瓶身了，是这样</Button>
            <Button variant="ghost" onClick={() => setEditing(!editing)}>{editing ? "收起" : "和瓶身不一样，我来改"}</Button></>}>
      <div className="flex gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- local crop of the reference photo */}
        <img src={x.image} alt={`${it.name} 的瓶子`} className="h-[150px] w-[112px] shrink-0 rounded-[var(--radius-card)] object-cover" />
        <div className="min-w-0 pt-1">
          <h1 className="text-[26px] font-semibold leading-tight">{it.name}</h1>
          <p className="mt-1 text-[13px] text-faint">{x.nameEn}</p>
          <div className="mt-3"><StatusTag status={status} /></div>
        </div>
      </div>

      <div className="mt-5 rounded-[var(--radius-card)] bg-soft p-4">
        <div className="flex items-baseline gap-3">
          <span className="text-[44px] font-semibold leading-none">{it.amount} {x.unit}</span>
          <span className="text-[18px] text-muted">{x.perDay === 2 ? "每天 2 次" : "每天 1 次"}</span>
        </div>
        <p className="mt-2 text-[17px]">{mine.map((m) => `${m.label} ${m.time}`).join("，")}</p>
        {!it.verified ? <p className="mt-2 text-[15px] text-blush-ink">这是照片和商品页面上查到的，还不是正式的服用说明。请对着瓶身背面核对。</p> : null}
        <p className="mt-2 text-[14px] text-muted">依据：{x.basis}</p>
      </div>

      {editing && !it.verified ? (
        <div className="mt-3 space-y-4 rounded-[var(--radius-card)] border border-line p-4">
          <div className="flex items-center justify-between">
            <span className="text-[17px]">每次几{x.unit}</span>
            <div className="flex items-center gap-4">
              <button type="button" aria-label="减少" onClick={() => updateItem(x.id, { amount: Math.max(1, it.amount - 1) })} className="h-11 w-11 rounded-full bg-soft text-[24px]">−</button>
              <span className="w-6 text-center text-[24px] font-semibold tabular-nums">{it.amount}</span>
              <button type="button" aria-label="增加" onClick={() => updateItem(x.id, { amount: Math.min(9, it.amount + 1) })} className="h-11 w-11 rounded-full bg-soft text-[24px]">+</button>
            </div>
          </div>
          <div>
            <p className="mb-2 text-[17px]">瓶身写的吃法</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(FOOD_LABEL) as Food[]).map((f) => <Chip key={f} selected={it.food === f} onClick={() => updateItem(x.id, { food: f })}>{FOOD_LABEL[f]}</Chip>)}
            </div>
          </div>
        </div>
      ) : null}

      <div className="mt-4">
        <Fold title="为什么排在这个时候" open hint={entry ? <Tag tone={entry.kind === "must" ? "lilac" : "outline"}>{entry.kind === "must" ? "商品页面写的" : "可以调"}</Tag> : null}>
          <p>{entry?.reason}</p>
          {x.perDay === 1 && allowed.length > 1 ? (
            <div className="mt-3">
              <p className="mb-2 text-[15px] text-muted">想换个时间？</p>
              <div className="flex flex-wrap gap-2">
                {allowed.map((m) => <Chip key={m} selected={mine[0]?.id === m} onClick={() => update({ overrides: { ...s.overrides, [x.id]: m } })}>{MOMENT_NAME[m]}</Chip>)}
              </div>
            </div>
          ) : <p className="mt-2 text-[15px] text-muted">这一样的时间是说明决定的，不建议自己挪。</p>}
        </Fold>
        <Fold title="它是做什么的" hint={<Tag>瓶身上的说法</Tag>}>
          <p>{x.claim}</p>
          <p className="mt-2 text-[15px] text-muted">这是厂家写在瓶子上的话，不代表对每个人都有用。需不需要吃，问医生。</p>
        </Fold>
        {x.overlap ? <Fold title="和别的有重叠" hint={<Tag tone="blush">留意</Tag>}><p>{x.overlap}</p><p className="mt-2 text-[15px] text-muted">具体含量要看两瓶的背面，目前还没核对。</p></Fold> : null}
        <Fold title="要问药师的事" hint={flags.length > 0 ? <Tag tone="blush">{flags.length} 件</Tag> : null} open={flags.length > 0}>
          {!checked ? <p className="mb-2 text-blush-ink">你跳过了吃药的问题，所以这里列的是通用提醒。</p> : null}
          {flags.length > 0 ? (
            <ul className="space-y-3">{flags.map((f, i) => <li key={i}>{f.text} <a href={f.url} target="_blank" rel="noreferrer" className="text-lilac underline">{f.source}</a></li>)}</ul>
          ) : <p>按你填的情况，没对上已经写下的提醒。这一样要是还没人查过，就带着瓶子问药师。</p>}
          <p className="mt-2 text-[15px] text-muted">没有查到，不等于一定安全。</p>
        </Fold>
        <Fold title="这一瓶能吃多久">
          <p>一瓶 {x.count} {x.unit}，按现在的吃法大约 {daysLeft(x.count, it.amount, x.perDay)} 天。</p>
        </Fold>
        <Fold title="吃了多久了？" hint={<span className="text-[15px]">{it.since || "还没填"}</span>}>
          <div className="flex flex-wrap gap-2">{SINCE.map((v) => <Chip key={v} selected={it.since === v} onClick={() => updateItem(x.id, { since: v })}>{v}</Chip>)}</div>
          {it.since === "半年以上" ? <p className="mt-3 text-[15px] text-muted">吃了有一阵子了。下次看医生或去药房时，可以顺口问一句：按我现在的情况，这个还合适吗？（“半年”是这个应用自己选的提醒时机，不是医学建议。）</p> : null}
        </Fold>
      </div>
    </Screen>
  );
}
