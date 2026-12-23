"use client";
import { useState } from "react";
import { Button, Chip, Icon, Note, Screen, StatusTag, Tag, Title } from "@/components/ui";
import { SUPPLEMENTS } from "@/lib/supplements";
import type { Tri } from "@/lib/schedule";
import { getOwnPhoto, go, setOwnPhoto, update, updateItem, type State } from "@/lib/store";

const TRI: { value: Tri; label: string }[] = [
  { value: "no", label: "没有" },
  { value: "yes", label: "有" },
  { value: "unsure", label: "不确定" },
];

export function subject(s: State) {
  return s.who === "other" ? s.callName.trim() || "TA" : "你";
}

/* 1. Photograph or upload */
export function Capture({ s }: { s: State }) {
  const src = s.photo === "own" ? getOwnPhoto() : s.photo === "sample" ? "/assets/supplements/group.jpg" : null;
  const pick = (file?: File) => {
    if (!file) return;
    setOwnPhoto(URL.createObjectURL(file));
    update({ photo: "own" });
  };
  return (
    <Screen
      step={1}
      footer={
        src ? (
          <>
            <Button onClick={() => go("confirm")}>认一认</Button>
            <label role="button" className="block w-full rounded-full py-2.5 text-center text-[16px] text-muted">
              换一张
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
            </label>
          </>
        ) : (
          <>
            <label role="button" className="flex w-full items-center justify-center gap-2 rounded-full bg-ink py-4 text-[19px] font-medium text-white">
              <Icon name="camera" /> 拍照或选一张
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
            </label>
            <Button variant="ghost" onClick={() => update({ photo: "sample" })}>用示例照片试试</Button>
          </>
        )
      }
    >
      <Title sub="瓶子正面朝前，一张合照就行。">把在吃的拍给我看</Title>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- a local or user-picked photo, not optimized on purpose
        <img src={src} alt="保健品瓶子的合照" className="aspect-[4/3] w-full rounded-[var(--radius-card)] object-cover" />
      ) : (
        <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] bg-lilac-wash text-lilac-ink">
          <Icon name="camera" size={40} />
          <p className="text-[16px]">所有瓶子排成一排</p>
        </div>
      )}
      <p className="mt-4 text-[15px] text-muted">照片只留在这部手机上，不会上传。</p>
      {s.photo === "own" ? (
        <div className="mt-3"><Note tone="blush">原型还不会真的识别照片。下一步用 5 个示例瓶子演示。</Note></div>
      ) : null}
    </Screen>
  );
}

/* 2. Identify and confirm */
export function Confirm({ s }: { s: State }) {
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const shown = SUPPLEMENTS.filter((x) => s.items[x.id].included);
  const unsure = shown.filter((x) => !s.items[x.id].sure).length;
  const next = () => {
    if (shown.length === 0) return setError("至少留下一样。");
    if (unsure > 0) return setError(`还有 ${unsure} 样不太确定，点一下“是这个”或者移除。`);
    go("who");
  };
  return (
    <Screen step={1} onBack={() => go("capture")} footer={<><p role="alert" className="min-h-5 pb-1 text-center text-[15px] text-blush-ink">{error}</p><Button onClick={next}>都对，继续</Button></>}>
      <Title sub="名字可以直接改。背面的说明拍一下，用量才对得上。">认出了 {shown.length} 样</Title>
      <div className="mb-3 flex items-center gap-2 text-[14px] text-muted"><StatusTag status="sample" /> 识别结果是示例，正式版由人工核对</div>
      <ul className="space-y-3">
        {shown.map((x) => {
          const it = s.items[x.id];
          return (
            <li key={x.id} className="rounded-[var(--radius-card)] border border-line p-3">
              <div className="flex gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- local crop of the reference photo */}
                <img src={x.image} alt="" className="h-[84px] w-[64px] shrink-0 rounded-2xl object-cover" />
                <div className="min-w-0 flex-1">
                  <input
                    aria-label={`${x.nameEn} 的名字`}
                    value={it.name}
                    onChange={(e) => updateItem(x.id, { name: e.target.value })}
                    className="w-full rounded-lg bg-transparent text-[20px] font-medium outline-none focus:bg-soft focus:px-2"
                  />
                  <p className="truncate text-[13px] text-faint">{x.nameEn}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {it.sure ? <Tag tone="lilac">认出来了</Tag> : <Tag tone="blush">不太确定</Tag>}
                    {it.backPhoto ? <Tag tone="lilac">背面已拍</Tag> : null}
                  </div>
                </div>
              </div>
              {!it.sure ? <p className="mt-2 text-[15px] text-blush-ink">标签被挡住了一部分。是这一瓶吗？</p> : null}
              <div className="mt-3 flex gap-2 text-[15px]">
                {!it.sure ? <button type="button" onClick={() => { updateItem(x.id, { sure: true }); setError(""); }} className="rounded-full bg-ink px-4 py-2 text-white">是这个</button> : null}
                <label role="button" className="rounded-full bg-soft px-4 py-2">
                  {it.backPhoto ? "重拍背面" : "拍背面"}
                  <input type="file" accept="image/*" className="sr-only" onChange={(e) => { if (e.target.files?.[0]) updateItem(x.id, { backPhoto: true }); }} />
                </label>
                <button type="button" onClick={() => { updateItem(x.id, { included: false }); setError(""); }} className="ml-auto px-2 py-2 text-muted">移除</button>
              </div>
            </li>
          );
        })}
        {s.extras.map((name, i) => (
          <li key={`${name}-${i}`} className="flex items-center justify-between rounded-[var(--radius-card)] border border-dashed border-line p-4">
            <div><p className="text-[19px] font-medium">{name}</p><p className="text-[14px] text-muted">等人工核对后再排进去</p></div>
            <button type="button" onClick={() => update({ extras: s.extras.filter((_, j) => j !== i) })} className="px-2 py-2 text-[15px] text-muted">移除</button>
          </li>
        ))}
      </ul>
      {adding ? (
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!draft.trim()) return; update({ extras: [...s.extras, draft.trim()] }); setDraft(""); setAdding(false); }}>
          <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="比如：钙片" aria-label="保健品名字" className="min-w-0 flex-1 rounded-full bg-soft px-5 py-3 text-[17px] outline-none" />
          <button type="submit" className="rounded-full bg-ink px-5 text-white">加上</button>
        </form>
      ) : (
        <button type="button" onClick={() => setAdding(true)} className="mt-3 flex w-full items-center justify-center gap-1 rounded-full py-3 text-[16px] text-muted"><Icon name="plus" size={18} /> 少了一样？手动添加</button>
      )}
    </Screen>
  );
}

/* 3. Myself or someone I care about */
export function Who({ s }: { s: State }) {
  const [error, setError] = useState("");
  const option = (value: "self" | "other", title: string, sub: string) => (
    <button type="button" aria-pressed={s.who === value} onClick={() => { update({ who: value }); setError(""); }}
      className={`w-full rounded-[var(--radius-card)] p-5 text-left transition-colors ${s.who === value ? "bg-ink text-white" : "bg-soft text-ink"}`}>
      <p className="text-[22px] font-medium">{title}</p>
      <p className={`mt-1 text-[15px] ${s.who === value ? "text-white/70" : "text-muted"}`}>{sub}</p>
    </button>
  );
  return (
    <Screen step={2} onBack={() => go("confirm")} footer={<><p role="alert" className="min-h-5 pb-1 text-center text-[15px] text-blush-ink">{error}</p><Button onClick={() => (s.who ? go("context") : setError("先选一个。"))}>下一步</Button></>}>
      <Title sub="只影响称呼和提醒的口气。">这是给谁用的？</Title>
      <div className="space-y-3">
        {option("self", "我自己", "提醒直接发到这部手机")}
        {option("other", "我关心的人", "排好以后，发到对方手机上")}
      </div>
      {s.who === "other" ? (
        <label className="mt-6 block">
          <span className="text-[17px]">你平时怎么叫 TA？</span>
          <input value={s.callName} onChange={(e) => update({ callName: e.target.value })} placeholder="妈" className="mt-2 w-full rounded-full bg-soft px-5 py-3.5 text-[20px] outline-none" />
          <span className="mt-2 block text-[15px] text-muted">提醒会这样开头：{s.callName.trim() || "妈"}，早饭吃过了吗？</span>
        </label>
      ) : null}
    </Screen>
  );
}

/* 4. Medicine and routine */
export function Context({ s }: { s: State }) {
  const [error, setError] = useState("");
  const who = subject(s);
  const has = (id: string) => s.items[id]?.included;
  const asked = s.meds === "yes" || s.meds === "unsure";
  const tri = (value: Tri | null, set: (v: Tri) => void) => (
    <div className="mt-3 flex flex-wrap gap-2">{TRI.map((o) => <Chip key={o.value} selected={value === o.value} onClick={() => { set(o.value); setError(""); }}>{o.label}</Chip>)}</div>
  );
  return (
    <Screen step={3} onBack={() => go("who")}
      footer={<><p role="alert" className="min-h-5 pb-1 text-center text-[15px] text-blush-ink">{error}</p>
        <Button onClick={() => (s.meds ? go("preparing") : setError("先回答吃药的问题，或者点下面跳过。"))}>排一下时间</Button>
        <Button variant="ghost" onClick={() => go("preparing", { meds: null, thinner: null, bp: null })}>跳过（不会检查和药物能不能一起吃）</Button></>}>
      <Title sub="只问会影响安排的事。">两个小问题</Title>

      <section>
        <h2 className="text-[20px] font-medium">{who}在吃医生开的药吗？</h2>
        <p className="mt-1 text-[15px] text-muted">只用来查能不能和保健品一起吃。</p>
        {tri(s.meds, (v) => update({ meds: v, ...(v === "no" ? { thinner: null, bp: null } : {}) }))}
        {asked ? (
          <div className="mt-4 space-y-4 rounded-[var(--radius-card)] bg-soft p-4">
            <label className="block">
              <span className="text-[16px]">是什么药？想到什么写什么</span>
              <textarea value={s.medsNote} onChange={(e) => update({ medsNote: e.target.value })} rows={2} placeholder="每天早上吃一片降压药"
                className="mt-2 w-full resize-none rounded-2xl bg-white px-4 py-3 text-[17px] outline-none" />
            </label>
            {has("omega") || has("multivitamin") ? (
              <div><p className="text-[16px]">瓶子里有鱼油和维生素 K。{who}在吃抗凝药吗？比如华法林。</p>{tri(s.thinner, (v) => update({ thinner: v }))}</div>
            ) : null}
            {has("theanine") ? (
              <div><p className="text-[16px]">瓶子里有茶氨酸。{who}在吃降压药吗？</p>{tri(s.bp, (v) => update({ bp: v }))}</div>
            ) : null}
          </div>
        ) : null}
      </section>

      <section className="mt-8">
        <h2 className="text-[20px] font-medium">{who}一般几点吃饭？</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className={`rounded-[var(--radius-card)] bg-soft p-4 ${s.skipsBreakfast ? "opacity-40" : ""}`}>
            <span className="text-[15px] text-muted">早饭</span>
            <input type="time" value={s.breakfast} disabled={s.skipsBreakfast} onChange={(e) => e.target.value && update({ breakfast: e.target.value })} className="mt-1 block w-full bg-transparent text-[24px] font-medium outline-none" />
          </label>
          <label className="rounded-[var(--radius-card)] bg-soft p-4">
            <span className="text-[15px] text-muted">晚饭</span>
            <input type="time" value={s.dinner} onChange={(e) => e.target.value && update({ dinner: e.target.value })} className="mt-1 block w-full bg-transparent text-[24px] font-medium outline-none" />
          </label>
        </div>
        <div className="mt-3"><Chip selected={s.skipsBreakfast} onClick={() => update({ skipsBreakfast: !s.skipsBreakfast })}>不怎么吃早饭</Chip></div>
      </section>
    </Screen>
  );
}

/* Hand-off to the manually assisted backend */
export function Preparing({ s }: { s: State }) {
  const n = SUPPLEMENTS.filter((x) => s.items[x.id].included).length;
  const steps = ["认瓶子、读说明", "查能不能一起吃", `排进${subject(s)}的一天`];
  return (
    <Screen step={4} onBack={() => go("context")} footer={<Button onClick={() => go("routine")}>看看排好的一天</Button>}>
      <Title sub={`${n} 个瓶子，都收到了。`}>照片收到啦</Title>
      <ul className="space-y-2 rounded-[var(--radius-card)] bg-soft p-4">
        {steps.map((t) => (
          <li key={t} className="flex items-center justify-between text-[17px]"><span>{t}</span><span className="text-lilac"><Icon name="check" /></span></li>
        ))}
      </ul>
      <p className="mt-5 text-[17px]">每一条都会有人对着说明核对一遍。</p>
      <p className="mt-1 text-[15px] text-muted">正式版要等一会儿，一般当天排好，好了会通知你。</p>
      <div className="mt-4"><Note tone="blush"><span className="mr-2"><StatusTag status="sample" /></span>原型里马上就好，用的是示例安排。用量还没有对过瓶身。</Note></div>
    </Screen>
  );
}
