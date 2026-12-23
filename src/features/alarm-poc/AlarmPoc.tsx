"use client";
// 手机日历提醒, opened from the Journal and from the reminder settings. Still being tried out. First: the calendar file (src/lib/alarm-export.ts). Second, folded
// away: the Shortcut. This page only hands times over; it cannot tell whether the phone took them.
// What to do with it: docs/design/iphone-reminder-test.md
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { css, Button, Fold, Group, Notice, Page, SwitchRow, TYPE, TIME } from "@/features/secondary/controls";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { dayOf, scheduleState } from "@/lib/day";
import { dateKey } from "@/lib/intake";
import { unevenItems, unevenMoments } from "@/lib/plan-notices";
import { isActive } from "@/lib/profile";
import { REMINDER_TITLE, calendarHref, localStamp, toCalendar } from "@/lib/alarm-export";
import { SHORTCUT_NAME, buildPayload, runShortcutFromClipboardUrl, runShortcutUrl, toJson } from "./payload";

const LINK = `inline-flex items-center justify-center px-4 no-underline min-h-(--tap) text-ink ${css.pick} ${TYPE.body}`;

const noop = () => () => {};
/** The address this page was opened at: the links must point back to the same place. Empty on the server. */
const useOrigin = () => useSyncExternalStore(noop, () => window.location.origin, () => "");

export function AlarmPoc() {
  const s = useStore();
  const origin = useOrigin();
  const [withNames, setWithNames] = useState(false);
  const [copied, setCopied] = useState<"" | "ok" | "manual">("");
  const box = useRef<HTMLTextAreaElement>(null);

  /* The calendar repeats every day. What is not planned every day stays out of it, by moment and by name. */
  const [today, setToday] = useState("");
  useEffect(() => { const id = window.setTimeout(() => setToday(dateKey(new Date())), 0); return () => window.clearTimeout(id); }, []);
  const uneven = today ? unevenItems(s, today).filter((id) => isActive(s.profile, id)) : [];
  const unconfirmed = uneven.filter((id) => scheduleState(s, id, today) === "unconfirmed");
  const notDaily = uneven.filter((id) => !unconfirmed.includes(id));
  const skip = new Set(today ? unevenMoments(s, today) : []);
  const moments = dayOf(s)
    .filter((m) => !skip.has(m.id))
    .map((m) => ({
      id: m.id,
      label: m.label,
      time: m.time,
      names: m.entries.filter((e) => isActive(s.profile, e.id) && !uneven.includes(e.id)).map((e) => s.items[e.id].name),
    }))
    .filter((m) => m.names.length > 0);
  const payload = buildPayload(moments, { origin, privacy: !withNames });
  const json = toJson(payload);
  const macOnly = /\/\/(localhost|127\.)/.test(origin);
  /* Before setup the times are the sample day's: fine to try once, not to put in a calendar for every day. */
  const none = !today || !s.onboarded || moments.length === 0;

  /** Opens the file as a page. The clock is read here, at the tap. */
  function open(test: boolean) {
    window.location.assign(calendarHref(moments, localStamp(new Date()), test));
  }

  /** Makes the file inside the page. The only way that may carry names: they never go into an address. */
  function save() {
    const now = new Date();
    const text = toCalendar(moments.map((m) => ({ ...m, names: withNames ? m.names : [] })), { origin, now: localStamp(now), instant: now });
    const href = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = "jidemie.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }

  async function copy() {
    try {
      // Only exists on https or localhost. A phone reaching this Mac by its Wi-Fi address gets the fallback.
      await navigator.clipboard.writeText(json);
      setCopied("ok");
    } catch {
      box.current?.focus();
      box.current?.select();
      setCopied(document.execCommand("copy") ? "ok" : "manual");
    }
  }

  return (
    <main className="mx-auto min-h-dvh w-full max-w-[430px] bg-surface pt-3 text-ink">
      <Page title="手机日历提醒" back="我的手记" backHref="/journal" lead="试用功能。将服用时间添加到手机日历，由日历按时提醒。能否准时响起，请先测试一次。">
        {macOnly ? <div role="status"><Notice className="mt-5">当前在电脑上打开。请用 iPhone 的 Safari 访问这台电脑的 Wi-Fi 地址，否则提醒中的链接无法在手机上打开。</Notice></div> : null}

        <Group title="测试提醒" note="约 2 至 3 分钟后提醒一次，不会重复。添加后请锁定屏幕等待。">
          <Button quiet disabled={moments.length === 0} onPress={() => open(true)} className="mt-3 w-full">添加测试提醒</Button>
        </Group>

        <Group title="每日提醒" note={none ? (s.onboarded ? unconfirmed.length ? "确认服用日程后，即可添加每日提醒。" : "目前没有服用安排。请先在“今天”中为补剂选择时间。" : "当前为示例数据。完成自己的设置后即可添加。") : withNames ? "将先保存为文件，打开文件后即可添加到日历。" : "日历中只显示时间，不显示补剂名称。"}>
          {none ? null : (
            <ul className="mt-3 flex flex-col gap-3.5">
              {moments.map((m) => (
                <li key={m.id} className="flex gap-4">
                  <span className={`w-[4.25rem] shrink-0 ${TIME}`}>{m.time}</span>
                  <span className="min-w-0">
                    <span className={`block ${TYPE.body} lining-nums`}>{REMINDER_TITLE}· {m.time}</span>
                    <span className={`block break-words ${TYPE.meta}`}>{withNames ? m.names.join("、") : m.label}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {notDaily.length ? <Notice className="mt-3">{`日历提醒每天重复，无法按暂停或固定日期调整，因此不包括：${notDaily.map((id) => s.items[id].name).join("、")}。请在应用内查看这些补剂的计划。`}</Notice> : null}
          {s.onboarded && unconfirmed.length ? <Notice className="mt-3">{`尚未确认哪几天服用，因此不包括：${unconfirmed.map((id) => s.items[id].name).join("、")}。`}<Link href="/journal?v=plans" className="inline-flex min-h-(--tap) items-center text-ink underline decoration-1 underline-offset-4">确认日程</Link></Notice> : null}
          <Button disabled={none} onPress={() => (withNames ? save() : open(false))} className="mt-4 w-full">添加到日历</Button>
          <p className={`mt-2 ${TYPE.meta}`}>更改服用时间或计划后，日历不会自动更新。请先删除日历中的旧提醒，再重新添加。</p>
        </Group>

        <Fold title="其他选项" className="mt-6">
          <SwitchRow label="显示补剂名称" note="如果日历开启了 iCloud 同步，名称会一并上传，共用日历的家人也能看到。不包含用量。" on={withNames} onChange={setWithNames} />
          {!withNames ? <Button quiet disabled={none} onPress={save} className="mt-2 w-full">无法添加？保存为文件</Button> : null}

          <h2 className={`mt-7 ${TYPE.name}`}>使用快捷指令设置闹钟</h2>
          <p className={`mt-1 ${TYPE.secondary}`}>手机上需要有名为“{SHORTCUT_NAME}”的快捷指令。</p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            <a href={runShortcutUrl(payload)} className={LINK}>设置闹钟</a>
            <a href={runShortcutUrl(payload, `${origin}/alarm-poc`)} className={LINK}>设置后返回此页</a>
            <button type="button" onClick={copy} className={LINK}>复制日程</button>
            <a href={runShortcutFromClipboardUrl()} className={LINK}>从剪贴板设置</a>
          </div>
          <p className={`mt-3 ${TYPE.meta}`} aria-live="polite">
            {copied === "ok" ? "已复制。" : copied === "manual" ? "无法自动复制。下方文字已选中，请长按并选择“拷贝”。" : "如果链接无法打开，请先复制日程，再选择“从剪贴板设置”。"}
          </p>
          <textarea ref={box} readOnly value={json} rows={5} aria-label="日程内容" className={`mt-2 w-full break-all ${css.field} ${TYPE.meta}`} />
        </Fold>
      </Page>
    </main>
  );
}
