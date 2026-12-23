"use client";
// Component preview for Visual QA. Every shared component in every state, in the order and
// context of docs/design/system.html. Query: ?only=system|today|journal|states|long|finder, ?sheet=1, ?focus=tab|check|action.
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  Amount, DayMark, DAY_MARK_LABELS, IndexNumeral, NowBand, PenCheckbox, PenCheckMark, CHECK_STATE_LABELS,
  SectionHead, SevenDayStrip, Sheep, SheepWalk, Sheet, StatusMark, SupplementRow, TabBar, TextAction,
  TimelineEnd, TimelinePeriod, penFilter,
  type CheckState, type DayMarkKind, type SheepPose, type TabId,
} from "@/components/ui";
import { ProductSlot } from "@/components/ProductSlot";
import { FinderPreview } from "@/features/recognize/FinderPreview";
import { COLOURS, LONG, SCALE, SHEET, WEEK } from "./content";
import { focusRing, measure, type Target } from "./measure";

const CHECKS: CheckState[] = ["empty", "taken", "skipped", "unsure"];
const DAY_KINDS: DayMarkKind[] = ["complete", "partial", "skipped", "unrecorded", "none"];
const POSES: { pose: SheepPose; zh: string; note: string }[] = [
  { pose: "wait", zh: "等", note: "Waiting. Detail: butter cup." },
  { pose: "peek", zh: "探", note: "Peeking. Detail: the band under it." },
  { pose: "note", zh: "记", note: "Noting. Detail: butter pencil." },
  { pose: "read", zh: "读", note: "Reading. Detail: blue book." },
  { pose: "lift", zh: "举", note: "Lifting. Detail: blue headband." },
  { pose: "sleep", zh: "睡", note: "Asleep. Detail: sage pillow." },
];

const TARGETS: Target[] = [
  ["period header", "[data-m=p1] header"],
  ["period time", "[data-m=p1] header time"],
  ["period label", "[data-m=p1] header h2 > span"],
  ["period count", "[data-m=p1] header > span.type-latin"],
  ["period node", "[data-m=p1] header > span[aria-hidden]"],
  ["row", "[data-m=row-done] > div"],
  ["row picture box", "[data-m=row-done] > div > div:first-child"],
  ["row name", "[data-m=row-done] h3"],
  ["row purpose", "[data-m=row-done] h3 + p"],
  ["row amount line", "[data-m=row-done] h3 + p + p"],
  ["row numeral", "[data-m=row-done] h3 + p + p > span.font-display"],
  ["row unit", "[data-m=row-done] h3 + p + p > span.font-display + span"],
  ["row status", "[data-m=row-done] .type-status"],
  ["row checkbox", "[data-m=row-done] [role=checkbox]"],
  ["row checkbox drawing", "[data-m=row-done] [role=checkbox] svg"],
  ["row taken at", "[data-m=row-done] time"],
  ["row soft numeral", "[data-m=row-unverified] h3 + p + p > span.font-display"],
  ["row source", "[data-m=row-unverified] h3 + p + p > span.order-first"],
  ["now band", "[data-m=now] > div"],
  ["now picture box", "[data-m=now] > div > div:nth-of-type(1)"],
  ["now picture", "[data-m=now] > div > div:nth-of-type(1) img"],
  ["now sheep", "[data-m=now] > div > svg"],
  ["now kicker", "[data-m=now] .type-kicker"],
  ["now name", "[data-m=now] h3"],
  ["now purpose", "[data-m=now] h3 + p"],
  ["now numeral", "[data-m=now] h3 + p + p > span.font-display"],
  ["now status", "[data-m=now] .type-status"],
  ["now action row", "[data-m=now] > div > div:nth-of-type(3)"],
  ["now checkbox", "[data-m=now] [role=checkbox]"],
  ["now checkbox drawing", "[data-m=now] [role=checkbox] svg"],
  ["now taken label", "[data-m=now] label"],
  ["now text action", "[data-m=now] label + button"],
  ["timeline end", "[data-m=end] > div"],
  ["timeline end summary", "[data-m=end] .type-latin"],
  ["tab bar", "[data-m=tabs] nav"],
  ["tab on", "[data-m=tabs] button[aria-current]"],
  ["tab off", "[data-m=tabs] button:not([aria-current])"],
  ["lifted sheep", "[data-m=tabs-lifted] nav > svg"],
  ["section head", "[data-m=week] h2"],
  ["section meta", "[data-m=week] h2 + span"],
  ["strip day", "[data-m=week] li"],
  ["strip weekday", "[data-m=week] li > span"],
  ["strip number", "[data-m=week] li > span + span"],
  ["strip mark", "[data-m=week] li svg"],
  ["strip today", "[data-m=week] li[aria-current]"],
  ["strip today number", "[data-m=week] li[aria-current] > span + span"],
  ["strip legend", "[data-m=week] p"],
  ["strip legend mark", "[data-m=week] p svg"],
  ["index feature", "[data-m=feat] > div > span"],
  ["index list", "[data-m=li] > span"],
  ["index section", "[data-m=section-no] span"],
  ["text action", "[data-m=feat] a"],
];

const noop = () => () => {};
const useQuery = () => useSyncExternalStore(noop, () => window.location.search, () => "");

function Cap({ children }: { children: ReactNode }) {
  return <p className="type-kicker mt-10 mb-3 border-t-(length:--rule) border-ink px-5 pt-3 uppercase">{children}</p>;
}
function Small({ children }: { children: ReactNode }) {
  return <small className="block text-meta text-ink-soft">{children}</small>;
}

/* ---------- 1. The system strip: tokens, type, marks, sheep ---------- */
function SystemStrip() {
  return (
    <>
      <Cap>Palette, from the tokens</Cap>
      <ul className="grid grid-cols-3 gap-y-4 px-5" data-m="palette">
        {COLOURS.map((c) => (
          <li key={c.token} className="pr-[10px] text-meta leading-[1.4]">
            <span className={`mb-2 block h-[74px] border-(length:--hairline) border-ink ${c.cls}`} data-token={c.token} />
            <b className="block font-mono font-semibold">{c.token.replace("--color-", "")}</b>
            <span className="text-ink-soft">{c.use}</span>
          </li>
        ))}
      </ul>

      <Cap>Type, as in the demonstration</Cap>
      <div className="grid grid-cols-[auto_1fr] items-end gap-x-[22px] gap-y-[6px] px-5" data-m="spec">
        <span className="row-span-3 font-display text-[132px] leading-[0.8] font-black tracking-index lining-nums">22</span>
        <p className="font-display text-[34px] leading-[1.15] font-black">鱼油，到底在补什么？</p>
        <p className="font-ui text-body">正文 17px，行距 1.5。给心脏和血管用的好油脂，随早餐吃。</p>
        <p className="flex flex-wrap items-baseline gap-[18px]">
          <span className="type-kicker">下一次提醒</span>
          <span className="type-latin">Vol. 1 — No. 12</span>
          <StatusMark status="confirmed" />
        </p>
      </div>

      <Cap>Type scale, every size token</Cap>
      <ul className="px-5" data-m="scale">
        {SCALE.map((s) => (
          <li key={s.token} className="grid grid-cols-[112px_1fr] items-baseline gap-x-3 border-t-(length:--hairline) border-line-soft py-2">
            <span className="font-mono text-meta text-ink-soft">{s.token.replace("--text-", "")}</span>
            <span className={s.cls} data-token={s.token}>{s.sample}</span>
          </li>
        ))}
      </ul>

      <Cap>Amount status</Cap>
      <div className="flex flex-wrap gap-x-[26px] gap-y-[10px] px-5" data-m="status">
        <div><StatusMark status="confirmed" /><Small>Confirmed: solid underline</Small></div>
        <div><StatusMark status="unverified" /><Small>Unverified: dotted</Small></div>
        <div><StatusMark status="sample" /><Small>Sample: bracketed</Small></div>
        <div><StatusMark status="unverified">用量未核对</StatusMark><Small>Custom label</Small></div>
        <div><StatusMark status="sample">示例数据</StatusMark><Small>Custom label</Small></div>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-[26px] gap-y-[10px] bg-butter px-5 py-3">
        <StatusMark status="confirmed" tone="ink" />
        <StatusMark status="unverified" tone="ink" />
        <StatusMark status="sample" tone="ink" />
        <Small>tone ink, on butter</Small>
      </div>

      <Cap>Amount, row and now sizes</Cap>
      <div className="px-5" data-m="amounts">
        <Amount value={2} unit="粒" how="随餐吃" status="confirmed" />
        <Amount value={1} unit="粒" how="空腹" status="unverified" source="资料上写的，还没对过瓶身" className="mt-3" />
        <Amount value={3} unit="粒" how="随餐吃" status="sample" className="mt-3" />
        <Amount value={1280} unit="毫克" status="sample" statusLabel="示例数据" className="mt-3" />
      </div>
      <div className="mt-3 bg-butter px-5 py-3">
        <Amount value={1} unit="片" how="随餐吃" status="confirmed" size="now" statusTone="ink" />
        <Amount value={1} unit="片" how="随餐吃" status="unverified" size="now" statusTone="ink" className="mt-3" />
        <Amount value={1} unit="片" how="随餐吃" status="sample" size="now" statusTone="ink" className="mt-3" />
      </div>

      <Cap>Checkbox, 44px drawing in a 48px target</Cap>
      <div className="flex flex-wrap items-center gap-x-[26px] gap-y-[10px] px-5" data-m="checks">
        {CHECKS.map((s) => (
          <div key={s}><PenCheckMark state={s} /><Small>{CHECK_STATE_LABELS[s]}</Small></div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-[22px] gap-y-[10px] px-5" data-focus="check">
        {CHECKS.map((s) => <PenCheckbox key={s} state={s} label="鱼油" />)}
        <PenCheckbox state="empty" label="鱼油" disabled />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-[22px] bg-butter px-5 py-3">
        {CHECKS.map((s) => <PenCheckbox key={s} state={s} label="综合维生素" size="now" />)}
      </div>
      <PressMe />

      <Cap>Day marks</Cap>
      <div className="flex flex-wrap items-center gap-x-[22px] gap-y-[10px] px-5" data-m="daymarks">
        {DAY_KINDS.map((k) => (
          <div key={k}><DayMark kind={k} label={DAY_MARK_LABELS[k]} /><Small>{DAY_MARK_LABELS[k]}</Small></div>
        ))}
        {DAY_KINDS.map((k) => <DayMark key={k} kind={k} className="size-[15px]" />)}
      </div>

      <Cap>The sheep: 慢慢</Cap>
      <ul className="grid grid-cols-2 items-end gap-y-6 px-5 min-[700px]:grid-cols-3" data-m="poses">
        {POSES.map((p) => (
          <li key={p.pose} className="px-[18px]">
            {p.pose === "peek" ? (
              <div className="relative mx-auto aspect-[90/68] w-full max-w-[172px]">
                <Sheep pose="peek" className="size-full" />
                <span className="absolute inset-x-0 top-[88.2%] border-t-(length:--pen) border-ink" />
              </div>
            ) : (
              <Sheep pose={p.pose} className="h-[130px] w-full" />
            )}
            <b className="mt-2 block font-display text-[22px] font-black">{p.zh}</b>
            <Small>{p.note}</Small>
          </li>
        ))}
        <li className="px-[18px]">
          <svg viewBox="0 0 150 100" className="block h-[130px] w-full overflow-visible" style={{ filter: penFilter("line") }} aria-hidden="true">
            <SheepWalk />
          </svg>
          <b className="mt-2 block font-display text-[22px] font-black">走</b>
          <Small>SheepWalk part, no colour.</Small>
        </li>
      </ul>
    </>
  );
}

function PressMe() {
  const [i, setI] = useState(0);
  return (
    <div className="mt-4 flex items-center gap-3 px-5">
      <PenCheckbox state={CHECKS[i]} label="鱼油" onPress={() => setI((n) => (n + 1) % CHECKS.length)} />
      <span className="text-ink-soft">按一下，四种状态轮着换：{CHECK_STATE_LABELS[CHECKS[i]]}</span>
    </div>
  );
}

/* ---------- 2. Today, as in the demonstration ---------- */
function TodayContext({ tabs = true }: { tabs?: boolean }) {
  return (
    <div data-origin className="relative bg-surface">
      <div data-m="p1">
        <TimelinePeriod time="08:30" label="随早餐" count="1 / 2">
          <div data-m="row-done">
            <SupplementRow
              image={<ProductSlot id="omega" alt="鱼油的瓶子" />}
              name="鱼油" purpose="补 Omega-3，身体自己造不了的好油脂。"
              amount={{ value: 2, unit: "粒", how: "随餐吃", status: "confirmed" }}
              state="taken" takenAt="08:34"
            />
          </div>
          <div data-m="now">
            <NowBand
              image={<ProductSlot id="multivitamin" size="feature" alt="综合维生素的瓶子" />}
              name="综合维生素" purpose="把饭菜里可能缺的补齐一点。"
              amount={{ value: 1, unit: "片", how: "随餐吃", status: "confirmed" }}
            />
          </div>
        </TimelinePeriod>
      </div>
      <TimelinePeriod time="15:30" label="下午" count="1" rule={false}>
        <div data-m="row-unverified">
          <SupplementRow
            image={<ProductSlot id="theanine" alt="茶氨酸的瓶子" />}
            name="茶氨酸" purpose="茶里的氨基酸，可能影响大脑信号。"
            amount={{ value: 1, unit: "粒", how: "空腹", status: "unverified", source: "资料上写的，还没对过瓶身" }}
            state="empty"
          />
        </div>
      </TimelinePeriod>
      <TimelinePeriod time="19:00" label="晚饭后" count="1">
        <div data-m="row-sample">
          <SupplementRow
            image={<ProductSlot id="magnesium" alt="镁的瓶子" />}
            name="镁" purpose="肌肉和神经放松时要用到它。"
            amount={{ value: 3, unit: "粒", how: "随餐吃", status: "sample" }}
            state="empty"
          />
        </div>
      </TimelinePeriod>
      <div data-m="end"><TimelineEnd summary="4 样，3 个时间。" /></div>
      {tabs ? <div data-m="tabs" data-focus="tab"><TabBar current="today" /></div> : null}
    </div>
  );
}

/* ---------- 3. Journal, as in the demonstration (list rows are composed here from the shared parts) ---------- */
function JournalContext() {
  const [tab, setTab] = useState<TabId>("journal");
  return (
    <div data-origin className="relative bg-surface">
      <section className="border-b-(length:--hairline) border-ink px-5 pt-[22px] pb-5" data-m="week">
        <SectionHead title="这一周" meta="12.16 — 12.22" />
        <SevenDayStrip days={WEEK} className="mt-[14px]" />
      </section>
      <section className="pt-[22px]">
        <SectionHead title="我的补剂" meta="4 样" className="px-5" />
        <div className="mt-3 grid grid-cols-[1fr_158px] gap-x-3 border-t-(length:--hairline) border-ink pl-5" data-m="feat">
          <div>
            <IndexNumeral value={1} size="feature" className="mt-[22px]" />
            <h3 className="mt-3 font-display text-amount leading-[1.15] font-black">鱼油</h3>
            <p className="mt-1 leading-[1.45]">到底在补什么？为什么要随餐吃？</p>
            <TextAction href="#feat">读这一篇</TextAction>
          </div>
          <ProductSlot id="omega" size="hero" alt="鱼油的瓶子" className="max-h-[268px] max-w-[158px]" />
        </div>
        {[
          { n: 2, id: "multivitamin", name: "综合维生素", line: "饭菜里可能缺的，补齐一点。", mark: null },
          { n: 3, id: "theanine", name: "茶氨酸", line: "茶叶里的成分。", mark: <StatusMark status="unverified">用量未核对</StatusMark> },
          { n: 4, id: "magnesium", name: "镁", line: "晚饭后的那一样。", mark: <StatusMark status="sample" /> },
        ].map((r, i) => (
          <div
            key={r.id} data-m={i === 0 ? "li" : undefined}
            className={`grid min-h-[92px] grid-cols-[72px_1fr_48px] items-center border-t-(length:--hairline) py-[14px] pl-5 ${i === 0 ? "border-ink" : "border-line-soft"}`}
          >
            <IndexNumeral value={r.n} />
            <div>
              <h3 className="font-display text-[24px] leading-[1.2] font-black">{r.name}</h3>
              <p className="leading-[1.4]">{r.line}{r.mark}</p>
            </div>
            <ProductSlot id={r.id} className="max-h-[64px] max-w-[48px]" />
          </div>
        ))}
        <p className="border-t-(length:--hairline) border-line-soft pt-1 pr-5 pb-3 pl-[92px]"><TextAction>添加一样</TextAction></p>
      </section>
      <section className="px-5 pt-[30px] pb-6" data-m="section-no">
        <h2 className="grid grid-cols-[62px_1fr] items-end border-b-(length:--hairline) border-ink pb-[10px]">
          <IndexNumeral value={1} size="section" />
          <span className="font-display text-[29px] leading-[1.2] font-black">它是什么</span>
        </h2>
        <div className="flex min-h-(--tap) items-center justify-between" data-focus="action">
          <TextAction underline={false} href="#back">‹ 我的手记</TextAction>
          <span className="type-latin">01 / 04</span>
        </div>
      </section>
      <div className="bg-blue px-5 pt-6 pb-[120px]">
        <SectionHead as="h3" title="家人的话" meta="12.20" />
        <TextAction>在蓝色上的文字动作</TextAction>
      </div>
      <div data-m="tabs-lifted"><TabBar current={tab} onSelect={setTab} lifted /></div>
    </div>
  );
}

/* ---------- Every other state ---------- */
function States() {
  return (
    <div data-origin className="relative bg-surface">
      <TimelinePeriod time="08:30" label="随早餐" count="0 / 4">
        {CHECKS.map((s) => (
          <SupplementRow
            key={s}
            image={<ProductSlot id="biosil" alt="" />}
            name={`鱼油 · ${CHECK_STATE_LABELS[s]}`} purpose="补 Omega-3，身体自己造不了的好油脂。"
            amount={{ value: 2, unit: "粒", how: "随餐吃", status: "confirmed" }}
            state={s} takenAt={s === "taken" ? "08:34" : undefined}
          />
        ))}
        <SupplementRow name="没有图片的一行" purpose="图片位留空时，文字不动。" amount={{ value: 1, unit: "粒", status: "sample" }} state="empty" />
        <NowBand
          sheep={false}
          image={<ProductSlot id="theanine" size="feature" alt="" />}
          name="茶氨酸" purpose="不带小羊，用量未核对。"
          amount={{ value: 1, unit: "粒", how: "空腹", status: "unverified", source: "资料上写的，还没对过瓶身" }}
        />
        <NowBand
          name="镁" purpose="没有图片，已经记下。" state="taken"
          amount={{ value: 3, unit: "粒", how: "随餐吃", status: "sample" }}
        />
      </TimelinePeriod>
      <TimelineEnd />
      <div className="mt-[120px]"><TabBar current="today" lifted /></div>
      <div className="mt-6"><TabBar current="journal" /></div>
      <div className="px-5 py-6">
        <SevenDayStrip days={WEEK.map((d) => ({ ...d, today: false, weekday: d.today ? "二" : d.weekday }))} legend={false} />
      </div>
    </div>
  );
}

/* ---------- Long strings ---------- */
function LongStrings() {
  return (
    <div data-origin className="relative bg-surface">
      <TimelinePeriod time="08:30" label="随早餐和午餐之间" count="10 / 12">
        <div data-m="long-row">
          <SupplementRow
            image={<ProductSlot id="omega" alt="" />}
            name={LONG.name} purpose={LONG.purpose}
            amount={{ value: 1280, unit: "毫克", how: LONG.how, status: "unverified", statusLabel: "用量未核对", source: LONG.source }}
            state="empty"
          />
        </div>
        <div data-m="long-latin">
          <SupplementRow
            image={<ProductSlot id="biosil" alt="" />}
            name={LONG.latinName} purpose="Supercalifragilistic-Pneumonoultramicroscopic 这样的长词。"
            amount={{ value: 2, unit: "capsules", how: "with breakfast", status: "confirmed" }}
            state="taken" takenAt="08:34"
          />
        </div>
        <div data-m="long-now">
          <NowBand
            image={<ProductSlot id="multivitamin" size="feature" alt="" />}
            name={LONG.name} purpose={LONG.purpose}
            amount={{ value: 1280, unit: "毫克", how: LONG.how, status: "unverified", statusLabel: "用量未核对" }}
          />
        </div>
      </TimelinePeriod>
      <div className="px-5 py-6" data-m="long-head">
        <SectionHead title="这一周和上一周和再上一周的记录" meta="12.16 — 12.22, 2026" />
      </div>
    </div>
  );
}

export function Preview() {
  const query = useQuery();
  const params = new URLSearchParams(query);
  const only = params.get("only");
  const focus = params.get("focus");
  const [sheet, setSheet] = useState<boolean | null>(null);
  const sheetOpen = sheet ?? params.get("sheet") === "1";
  const readout = useRef<HTMLPreElement>(null);

  useEffect(() => {
    let live = true;
    document.fonts.ready.then(() => {
      if (!live || !readout.current) return;
      const tab = document.querySelector<HTMLElement>("[data-focus=tab] button");
      const check = document.querySelector<HTMLElement>("[data-focus=check] button");
      const action = document.querySelector<HTMLElement>("[data-focus=action] a");
      const dialog = document.querySelector("dialog");
      const tokens = Array.from(document.querySelectorAll<HTMLElement>("[data-token]"))
        .map((el) => `${el.dataset.token} | ${el.dataset.token?.startsWith("--color") ? getComputedStyle(el).backgroundColor : `${getComputedStyle(el).fontSize}/${getComputedStyle(el).lineHeight}`}`);
      readout.current.textContent = [
        measure(TARGETS),
        `focus tab | ${focusRing(tab)}`,
        `focus checkbox | ${focusRing(check)}`,
        `focus text action | ${focusRing(action)}`,
        dialog ? `sheet | open ${dialog.open} | animation ${getComputedStyle(dialog).animationName} ${getComputedStyle(dialog).animationDuration} | ${Math.round(dialog.getBoundingClientRect().width)}x${Math.round(dialog.getBoundingClientRect().height)}` : "sheet | MISSING",
        ...tokens,
      ].join("\n");
      if (focus) document.querySelector<HTMLElement>(`[data-focus=${focus}] :is(button, a)`)?.focus({ preventScroll: true });
    });
    return () => { live = false; };
  }, [query, focus, sheetOpen]);

  const show = (name: string) => !only || only === name;
  return (
    <div className="mx-auto w-full max-w-[430px] bg-surface pb-10 text-ink">
      {show("system") ? <SystemStrip /> : null}
      {show("today") ? <>{only ? null : <Cap>Today, as in the demonstration</Cap>}<TodayContext /></> : null}
      {show("journal") ? <>{only ? null : <Cap>Journal, as in the demonstration</Cap>}<JournalContext /></> : null}
      {show("states") ? <>{only ? null : <Cap>Every other state</Cap>}<States /></> : null}
      {show("long") ? <>{only ? null : <Cap>Long strings</Cap>}<LongStrings /></> : null}

      {show("finder") ? <><Cap>Product finder, not on the add screen yet</Cap><FinderPreview /></> : null}

      {show("sheet") ? (
        <>
          <Cap>Sheet</Cap>
          <p className="px-5"><TextAction onPress={() => setSheet(true)}>打开说明</TextAction></p>
          <Sheet open={sheetOpen} onClose={() => setSheet(false)} title={SHEET.title}>
            <p>{SHEET.body}</p>
            <p className="mt-3 text-small text-ink-soft">{SHEET.source}</p>
            <TextAction onPress={() => setSheet(false)}>知道了</TextAction>
          </Sheet>
        </>
      ) : null}

      <pre ref={readout} id="qa-readout" className="sr-only" />
    </div>
  );
}
