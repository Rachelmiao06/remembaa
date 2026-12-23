"use client";
// 〔实验〕 Hands the real schedule to an iPhone Shortcut. It only hands over: nothing on this page rings,
// and nothing on this page can tell whether the phone accepted it. docs/research/10-ios-alarm-workarounds.md
import { useRef, useState, useSyncExternalStore } from "react";
import { useStore } from "@/lib/store";
import { dayOf } from "@/lib/day";
import { isActive } from "@/lib/profile";
import { SHORTCUT_NAME, buildPayload, byteLength, runShortcutFromClipboardUrl, runShortcutUrl, toIcs, toJson } from "./payload";

const BTN = "inline-flex min-h-(--tap) items-center rounded-flat border-(length:--hairline) border-ink px-4 text-body text-ink no-underline";
const H2 = "mt-8 text-lede font-medium";
const META = "mt-2 text-small text-ink-soft";

const noop = () => () => {};
/** The address this page was opened at: the deep links must point back to the same place. Empty on the server. */
const useOrigin = () => useSyncExternalStore(noop, () => window.location.origin, () => "");

export function AlarmPoc() {
  const s = useStore();
  const origin = useOrigin();
  const [privacy, setPrivacy] = useState<boolean | null>(null);
  const [copied, setCopied] = useState<"" | "ok" | "manual">("");
  const box = useRef<HTMLTextAreaElement>(null);

  const isPrivate = privacy ?? s.profile.reminderPrivacy;
  const moments = dayOf(s).map((m) => ({
    id: m.id,
    label: m.label,
    time: m.time,
    names: m.entries.filter((e) => isActive(s.profile, e.id)).map((e) => s.items[e.id].name),
  }));
  const payload = buildPayload(moments, { origin, privacy: isPrivate });
  const json = toJson(payload);
  const url = runShortcutUrl(payload);
  const urlBack = runShortcutUrl(payload, `${origin}/alarm-poc`);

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

  function download() {
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const href = URL.createObjectURL(new Blob([toIcs(payload, date, now.toISOString())], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = "jidemie.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }

  return (
    <main className="mx-auto min-h-dvh w-full max-w-[430px] bg-surface px-5 pb-16 pt-6 font-ui text-body text-ink">
      <p className="text-small text-ink-soft">〔实验〕不是正式功能</p>
      <h1 className="mt-1 text-head font-medium">把日程交给 iPhone 的闹钟</h1>
      <p role="status" className="mt-4 border-(length:--hairline) border-ink bg-butter px-4 py-3 text-small">
        这一页只负责把日程交出去。闹钟建没建好、到点响不响，在这台电脑上一样也验证不了，要拿 iPhone 试过才算数。
      </p>

      <h2 className={H2}>要交出去的日程</h2>
      {payload.moments.length === 0 ? (
        <p className={META}>现在还没有安排。先去「今天」把日常定下来，再回这里。</p>
      ) : (
        <ul className="mt-2 border-t-(length:--hairline) border-line-soft">
          {payload.moments.map((m) => (
            <li key={m.id} className="flex gap-4 border-b-(length:--hairline) border-line-soft py-3">
              <span className="w-14 shrink-0 tabular-nums">{m.t}</span>
              <span className="min-w-0">
                <span className="block">{m.title}</span>
                <span className="block text-small text-ink-soft">{m.note}</span>
                <span className="block break-all text-meta text-ink-soft">{m.id} · {m.url}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      <label className="mt-3 flex min-h-(--tap) items-center gap-3 text-small">
        <input type="checkbox" checked={isPrivate} onChange={(e) => setPrivacy(e.target.checked)} className="size-5 accent-ink" />
        锁屏上不显示补充剂的名字
      </label>
      <p className={META}>不管开不开，交出去的内容里都没有用量。</p>

      <h2 className={H2}>一、交给快捷指令</h2>
      <p className={META}>手机上要先有一个名字正好叫「{SHORTCUT_NAME}」的快捷指令。改了名字，这个按钮就找不到它了。</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <a href={url} className={`${BTN} bg-butter`}>设置闹钟</a>
        <a href={urlBack} className={`${BTN} bg-surface`}>设置完回到这里</a>
      </div>
      <p className={META}>链接长 {url.length} 个字符，其中日程 {byteLength(json)} 字节。</p>

      <h2 className={H2}>二、链接不灵时：复制日程</h2>
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" onClick={copy} className={`${BTN} bg-surface`}>复制日程</button>
        <a href={runShortcutFromClipboardUrl()} className={`${BTN} bg-surface`}>让快捷指令读剪贴板</a>
      </div>
      <p className={META} aria-live="polite">
        {copied === "ok" ? "复制好了。" : copied === "manual" ? "这里没法自动复制。下面的文字已经选中，长按再点「拷贝」。" : "先复制，再点右边那个按钮。"}
      </p>
      <textarea ref={box} readOnly value={json} rows={7} aria-label="日程内容" className="mt-2 block w-full rounded-flat border-(length:--hairline) border-line-soft bg-paper p-3 text-meta break-all" />

      <h2 className={H2}>三、对照组：日历文件</h2>
      <p className={META}>每个时段一个每天重复的日程，到点提醒。这是日历通知，不是闹钟：静音或专注模式下不保证响。</p>
      <div className="mt-3">
        <button type="button" onClick={download} className={`${BTN} bg-surface`}>下载 .ics</button>
      </div>
    </main>
  );
}
