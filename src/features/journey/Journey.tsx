"use client";
import { Capture, Confirm, Context, Preparing, Who } from "@/features/setup/Setup";
import { Card, Routine } from "@/features/routine/Routine";
import { Alert, Done, NotSure, Remind, Today } from "@/features/reminder/Reminder";
import { reset, useStore } from "@/lib/store";

/** Shows one screen at a time inside a phone-width column. */
export function Journey() {
  const s = useStore();
  const screen = {
    capture: <Capture s={s} />,
    confirm: <Confirm s={s} />,
    who: <Who s={s} />,
    context: <Context s={s} />,
    preparing: <Preparing s={s} />,
    routine: <Routine s={s} />,
    card: <Card s={s} />,
    today: <Today s={s} />,
    alert: <Alert s={s} />,
    remind: <Remind s={s} />,
    notsure: <NotSure s={s} />,
    done: <Done s={s} />,
  }[s.view];
  return (
    <div className="mx-auto min-h-dvh w-full max-w-[430px] bg-white sm:my-6 sm:min-h-[calc(100dvh-3rem)] sm:overflow-hidden sm:rounded-[36px] sm:border sm:border-line [&_.min-h-dvh]:sm:min-h-[calc(100dvh-3rem)]">
      <div className="flex items-center justify-between bg-soft px-4 py-1.5 text-[13px] text-muted">
        <span>原型 · 示例数据 · 只存在这部手机上</span>
        <button type="button" onClick={() => { if (window.confirm("清空刚才填的内容，从头开始？")) reset(); }} className="underline">从头开始</button>
      </div>
      <div key={s.view + (s.cardId ?? "") + s.remindIndex}>{screen}</div>
    </div>
  );
}
