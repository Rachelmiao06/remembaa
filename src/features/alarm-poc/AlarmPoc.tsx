"use client";
// The phone reminder, opened from the Journal (手机提醒) and from the reminder settings. Still being tried out. First: the calendar file (src/lib/alarm-export.ts). Second, folded
// away: the Shortcut. This page only hands times over; it cannot tell whether the phone took them.
// What to do with it: docs/design/iphone-reminder-test.md
import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { dayOf } from "@/lib/day";
import { isActive } from "@/lib/profile";
import { REMINDER_TITLE, calendarHref, localStamp, toCalendar } from "@/lib/alarm-export";
import { SHORTCUT_NAME, buildPayload, runShortcutFromClipboardUrl, runShortcutUrl, toJson } from "./payload";

const BTN = "inline-flex min-h-(--tap) items-center justify-center rounded-flat border-(length:--hairline) border-ink px-4 text-body text-ink no-underline disabled:opacity-40";
const H2 = "mt-8 text-lede font-medium";
const META = "mt-2 text-small text-ink-soft";

const noop = () => () => {};
/** The address this page was opened at: the links must point back to the same place. Empty on the server. */
const useOrigin = () => useSyncExternalStore(noop, () => window.location.origin, () => "");

export function AlarmPoc() {
  const s = useStore();
  const origin = useOrigin();
  const [withNames, setWithNames] = useState(false);
  const [copied, setCopied] = useState<"" | "ok" | "manual">("");
  const box = useRef<HTMLTextAreaElement>(null);

  const moments = dayOf(s)
    .map((m) => ({
      id: m.id,
      label: m.label,
      time: m.time,
      names: m.entries.filter((e) => isActive(s.profile, e.id)).map((e) => s.items[e.id].name),
    }))
    .filter((m) => m.names.length > 0);
  const payload = buildPayload(moments, { origin, privacy: !withNames });
  const json = toJson(payload);
  const macOnly = /\/\/(localhost|127\.)/.test(origin);
  /* Before setup the times are the sample day's: fine to try once, not to put in a calendar for every day. */
  const none = !s.onboarded || moments.length === 0;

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
    <main className="mx-auto min-h-dvh w-full max-w-[430px] bg-surface px-5 pb-16 pt-6 font-ui text-body text-ink">
      <Link href="/journal" className="inline-flex min-h-(--tap) items-center text-ink no-underline">‹ 我的手记</Link>
      <p className="text-small text-ink-soft">还在试</p>
      <h1 className="mt-1 text-head font-medium">让手机日历来提醒</h1>
      <p className={META}>到点响不响，要在 iPhone 上试过才算数。</p>
      {macOnly ? (
        <p role="status" className="mt-4 border-(length:--hairline) border-ink bg-butter px-4 py-3 text-small">
          你现在是在电脑上打开的。请用 iPhone 的 Safari 打开这台电脑的 Wi-Fi 地址，不然提醒里的链接在手机上点不开。
        </p>
      ) : null}

      <h2 className={H2}>一、先试一次</h2>
      <p className={META}>两三分钟后提醒一次，不重复。加好就锁屏等着。</p>
      <button type="button" disabled={moments.length === 0} onClick={() => open(true)} className={`${BTN} mt-3 w-full bg-butter`}>两三分钟后提醒我</button>

      <h2 className={H2}>二、每天的提醒</h2>
      {none ? (
        <p className={META}>{s.onboarded ? "现在还没有安排。先去「今天」给补剂选好时间，再回这里。" : "现在还是示例。先设置好你自己的，再回这里。"}</p>
      ) : (
        <ul className="mt-2 border-t-(length:--hairline) border-line-soft">
          {moments.map((m) => (
            <li key={m.id} className="flex gap-4 border-b-(length:--hairline) border-line-soft py-3">
              <span className="w-14 shrink-0 tabular-nums">{m.time}</span>
              <span className="min-w-0">
                <span className="block">{REMINDER_TITLE}· {m.time}</span>
                <span className="block text-small text-ink-soft">{withNames ? m.names.join("、") : m.label}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      <button type="button" disabled={none} onClick={() => (withNames ? save() : open(false))} className={`${BTN} mt-4 w-full bg-butter`}>加到日历</button>
      <p className={META}>{withNames ? "这样会先存成一个文件，点开它再加进日历。" : "日历里只有时间，没有补充剂的名字。"}</p>
      <p className={META}>改过时间的话，先在日历里删掉旧的，再加一次。</p>

      <details className="mt-8 border-t-(length:--hairline) border-line-soft pt-3">
        <summary className="flex min-h-(--tap) cursor-pointer items-center">别的选项</summary>
        <label className="mt-2 flex min-h-(--tap) items-center gap-3 text-small">
          <input type="checkbox" checked={withNames} onChange={(e) => setWithNames(e.target.checked)} className="size-5 accent-ink" />
          把补充剂的名字也写进去
        </label>
        <p className={META}>日历如果开了 iCloud 同步，名字会跟着上传，家里共用日历的人也看得到。用量不会写进去。</p>
        {!withNames ? <button type="button" disabled={none} onClick={save} className={`${BTN} mt-3 bg-surface`}>「加到日历」没反应？存成文件</button> : null}

        <h2 className={H2}>备用办法：快捷指令</h2>
        <p className={META}>手机上要先有一个名字正好叫「{SHORTCUT_NAME}」的快捷指令。</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <a href={runShortcutUrl(payload)} className={`${BTN} bg-surface`}>设置闹钟</a>
          <a href={runShortcutUrl(payload, `${origin}/alarm-poc`)} className={`${BTN} bg-surface`}>设置完回到这里</a>
          <button type="button" onClick={copy} className={`${BTN} bg-surface`}>复制日程</button>
          <a href={runShortcutFromClipboardUrl()} className={`${BTN} bg-surface`}>让快捷指令读剪贴板</a>
        </div>
        <p className={META} aria-live="polite">
          {copied === "ok" ? "复制好了。" : copied === "manual" ? "这里没法自动复制。下面的文字已经选中，长按再点「拷贝」。" : "链接不灵时：先复制，再让快捷指令读剪贴板。"}
        </p>
        <textarea ref={box} readOnly value={json} rows={5} aria-label="日程内容" className="mt-2 block w-full rounded-flat border-(length:--hairline) border-line-soft bg-paper p-3 text-meta break-all" />
      </details>
    </main>
  );
}
