"use client";
import { useState } from "react";
import { Button, Icon, Note, Screen, StatusTag } from "@/components/ui";
import { subject } from "@/features/setup/Setup";
import { dayOf, logKey, momentDone } from "@/lib/day";
import { FOOD_LABEL, byId } from "@/lib/supplements";
import type { Moment } from "@/lib/schedule";
import { go, update, type State } from "@/lib/store";

function greeting(s: State, m?: Moment) {
  if (s.who !== "other") return m?.id === "evening" ? "晚上好" : m?.id === "afternoon" ? "下午好" : "早上好";
  const name = subject(s);
  if (m?.id === "evening") return `${name}，晚饭吃过了吗？`;
  if (m?.id === "afternoon") return `${name}，下午歇一会儿吧`;
  return `${name}，早饭吃过了吗？`;
}

function current(s: State) {
  const day = dayOf(s);
  return { day, moment: day.find((m) => m.id === s.momentId) ?? day[0] };
}

/* The alert, as it would look on the lock screen */
export function Alert({ s }: { s: State }) {
  const { moment } = current(s);
  const [toast, setToast] = useState("");
  return (
    <Screen tone="lilac" onBack={() => go("routine")}
      footer={<p className="pb-2 text-center text-[14px] text-lilac-ink">这是预览。原型还不会到点自己响。</p>}>
      <p className="mt-6 text-center text-[17px] text-lilac-ink">提醒响起时</p>
      <p className="text-center text-[72px] font-semibold leading-none tabular-nums text-lilac-ink">{moment.time}</p>
      <div className="mt-10 rounded-[28px] bg-white p-5">
        <p className="flex items-center gap-2 text-[15px] text-lilac"><Icon name={s.who === "other" ? "heart" : "bell"} size={18} />{s.who === "other" ? "家里的小提醒" : "该吃保健品了"}</p>
        <p className="mt-2 text-[24px] font-semibold leading-snug">{greeting(s, moment)}</p>
        <p className="mt-1 text-[17px] text-muted">{moment.label}的 {moment.entries.length} 样，该吃啦</p>
        <div className="mt-5 space-y-1">
          <Button onClick={() => go("remind", { momentId: moment.id, remindIndex: 0 })}>看看吃哪个</Button>
          <Button variant="ghost" onClick={() => setToast("好，10 分钟后再叫你。")}>过 10 分钟再叫我</Button>
        </div>
        <p role="status" className="min-h-5 text-center text-[15px] text-lilac-ink">{toast}</p>
      </div>
    </Screen>
  );
}

/* 7. One item at a time */
export function Remind({ s }: { s: State }) {
  const { moment } = current(s);
  const [why, setWhy] = useState(false);
  const [toast, setToast] = useState("");
  const entry = moment.entries[Math.min(s.remindIndex, moment.entries.length - 1)];
  const x = byId(entry.id);
  const it = s.items[x.id];
  const mark = (value: "taken" | "skipped") => {
    const log = { ...s.log, [logKey(moment.id, entry.id)]: value };
    if (s.remindIndex + 1 < moment.entries.length) go("remind", { log, remindIndex: s.remindIndex + 1 });
    else go("done", { log });
  };
  const speak = () => {
    const text = `${it.name}，${entry.amount}${x.unit}，${FOOD_LABEL[it.food]}。`;
    const voice = window.speechSynthesis?.getVoices().find((v) => v.lang.startsWith("zh") && v.localService);
    if (!voice) return setToast("正式版这里会放你录的声音。");
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  };
  return (
    <Screen onBack={() => go("today")}
      footer={<>
        <Button onClick={() => mark("taken")}>吃好啦</Button>
        <div className="grid grid-cols-3 text-[15px] text-muted">
          <button type="button" className="py-3" onClick={() => go("today")}>过会儿</button>
          <button type="button" className="py-3" onClick={() => mark("skipped")}>今天不吃</button>
          <button type="button" className="py-3" onClick={() => go("notsure")}>不确定吃没吃</button>
        </div>
      </>}>
      <div className="flex items-center justify-between text-[16px] text-muted">
        <span>{moment.label}</span><span>第 {s.remindIndex + 1} 样，共 {moment.entries.length} 样</span>
      </div>
      <div className="mt-3 flex gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- local crop of the reference photo */}
        <img src={x.image} alt={`${it.name} 的瓶子`} className="h-[230px] min-w-0 flex-[3] rounded-[var(--radius-card)] object-cover" />
        <div className="flex flex-[2] flex-col items-center justify-center gap-2 rounded-[var(--radius-card)] bg-lilac-wash p-3 text-center text-[14px] text-lilac-ink">
          <span className="h-7 w-14 rounded-full bg-white" />
          药片的照片<br />还没拍
          <StatusTag status="sample" />
        </div>
      </div>
      <h1 className="mt-4 text-[30px] font-semibold leading-tight">{it.name}</h1>
      <div className="mt-1 flex items-baseline gap-3">
        <span className="text-[60px] font-semibold leading-none">{entry.amount} {x.unit}</span>
        <span className="text-[20px]">{FOOD_LABEL[it.food]}</span>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <StatusTag status={it.verified ? "confirmed" : "unverified"} />
        {!it.verified ? <span className="text-[14px] text-blush-ink">还没对过瓶身，正式提醒前要先核对</span> : null}
      </div>
      <div className="mt-4 flex gap-2 text-[16px]">
        <button type="button" onClick={speak} className="flex items-center gap-1.5 rounded-full bg-soft px-4 py-2.5"><Icon name="play" size={16} /> 听一遍</button>
        <button type="button" aria-expanded={why} onClick={() => setWhy(!why)} className="rounded-full bg-soft px-4 py-2.5">为什么现在吃？</button>
      </div>
      <p role="status" className="mt-2 min-h-5 text-[15px] text-muted">{why ? entry.reason : toast}</p>
    </Screen>
  );
}

/* "I'm not sure whether I took it" */
export function NotSure({ s }: { s: State }) {
  const { moment } = current(s);
  const entry = moment.entries[Math.min(s.remindIndex, moment.entries.length - 1)];
  const it = s.items[entry.id];
  const finish = (value: "taken" | "skipped") => {
    const log = { ...s.log, [logKey(moment.id, entry.id)]: value };
    if (s.remindIndex + 1 < moment.entries.length) go("remind", { log, remindIndex: s.remindIndex + 1 });
    else go("done", { log });
  };
  return (
    <Screen onBack={() => go("remind")}
      footer={<><Button onClick={() => finish("skipped")}>好，这次先不吃</Button><Button variant="ghost" onClick={() => finish("taken")}>我想起来了，吃过了</Button></>}>
      <h1 className="mt-2 text-[28px] font-semibold">不确定吃没吃？</h1>
      <div className="mt-5 rounded-[var(--radius-card)] bg-soft p-4">
        <p className="text-[18px]">{it.name}：今天还没有记到“吃好啦”。</p>
        <p className="mt-1 flex items-center gap-2 text-[15px] text-muted">上一次：昨天 <StatusTag status="sample" /></p>
      </div>
      <p className="mt-5 text-[20px] leading-relaxed">拿不准的话，这次先不补，下一次照常吃就好。</p>
      <p className="mt-3 text-[16px] text-muted">医生开的药拿不准时，请问药师。</p>
    </Screen>
  );
}

/* After the last item */
export function Done({ s }: { s: State }) {
  const { day, moment } = current(s);
  const next = day[day.findIndex((m) => m.id === moment.id) + 1];
  const taken = moment.entries.filter((e) => s.log[logKey(moment.id, e.id)] === "taken").length;
  const family = s.who === "other";
  return (
    <Screen footer={<Button onClick={() => go("today")}>好的</Button>}>
      <h1 className="mt-4 text-center text-[30px] font-semibold">{taken > 0 ? (family ? "今天也吃好啦" : "这一次吃好啦") : "好，这次先跳过"}</h1>
      {family ? (
        <>
          <div className="relative mt-5 flex aspect-[4/5] items-center justify-center rounded-[28px] bg-blush-bg">
            <span className="absolute left-3 top-3"><StatusTag status="sample" /></span>
            <svg width="170" height="140" viewBox="0 0 126 104" aria-hidden="true"><circle cx="42" cy="36" r="22" fill="#fff" /><path d="M4 104a38 38 0 0176 0z" fill="#fff" /><circle cx="88" cy="46" r="19" fill="#9c5a4c" /><path d="M54 104a34 34 0 0168 0z" fill="#9c5a4c" /></svg>
            <span className="absolute bottom-4 text-[15px] text-blush-ink">你们的合照放这里</span>
          </div>
          <p className="mt-4 text-center text-[22px] font-medium">今天有点想你啦</p>
          <p className="mt-1 text-center text-[15px] text-muted">这句话和照片，正式版由你来放。</p>
        </>
      ) : (
        <div className="mx-auto mt-8 flex h-28 w-28 items-center justify-center rounded-full bg-lilac-wash text-lilac"><Icon name="check" size={56} /></div>
      )}
      <p className="mt-6 text-center text-[17px] text-muted">{next ? `下一次：${next.label} ${next.time}` : "今天的都吃完了，明天见"}</p>
    </Screen>
  );
}

/* Home: now, done, next */
export function Today({ s }: { s: State }) {
  const day = dayOf(s);
  const [toast, setToast] = useState("");
  const now = day.find((m) => !momentDone(s, m));
  const needsFood = now?.entries.some((e) => s.items[e.id].food === "with");
  const names = (m: Moment) => m.entries.map((e) => s.items[e.id].name).join(" · ");
  return (
    <Screen onBack={() => go("routine")}
      footer={now ? (<>
        <Button onClick={() => go("remind", { momentId: now.id, remindIndex: 0 })}>看看吃哪个</Button>
        {needsFood ? <Button variant="ghost" onClick={() => setToast("好，30 分钟后再叫你。")}>还没吃饭，过会儿再叫我</Button> : null}
        <p role="status" className="min-h-5 text-center text-[15px] text-lilac-ink">{toast}</p>
      </>) : <Button variant="soft" onClick={() => update({ log: {} })}>再预览一遍今天</Button>}>
      <p className="text-[16px] text-muted">今天</p>
      <h1 className="mt-1 text-[30px] font-semibold leading-tight">{now ? greeting(s, now) : "今天的都吃完了"}</h1>

      {now ? (
        <section className="mt-5 rounded-[var(--radius-card)] bg-lilac-bg p-5 text-lilac-ink">
          <p className="text-[15px]">现在 · {now.time}</p>
          <p className="mt-1 text-[24px] font-semibold">{now.label}的 {now.entries.length} 样</p>
          <p className="mt-1 text-[16px]">{names(now)}</p>
        </section>
      ) : null}

      <section className="mt-5">
        <h2 className="mb-1 text-[16px] text-muted">今天的安排</h2>
        <ul className="divide-y divide-line">
          {day.map((m) => {
            const done = momentDone(s, m);
            return (
              <li key={m.id} className="flex items-center gap-3 py-3.5">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${done ? "bg-ink text-white" : "border-2 border-line text-transparent"}`}><Icon name="check" size={18} /></span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-[18px] ${done ? "text-muted" : ""}`}>{m.label}</span>
                  <span className="block truncate text-[14px] text-muted">{names(m)}</span>
                </span>
                <span className="text-[18px] tabular-nums text-muted">{done ? "吃好啦" : m.time}</span>
              </li>
            );
          })}
        </ul>
      </section>
      <div className="mt-4"><Note>这是提醒的预览。到点自动响的功能还在研究，原型里不会真的响。</Note></div>
    </Screen>
  );
}
