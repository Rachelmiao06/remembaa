"use client";
// What the locked phone may show: three choices, each with the notification it would give for this person's own next group.
import { useId } from "react";
import { css, TYPE } from "@/features/secondary/controls";
import { STRINGS } from "@/lib/reminders";
import type { State } from "@/lib/store";
import { PHONE } from "./content";
import { LOCKS, notificationText, previewGroup, type Lock } from "./plan";

/** One notification as the phone draws it. */
export function NotificationCard({ text, at, className = "" }: { text: { title: string; body: string }; /** The time it comes, when that is known. */ at?: string; className?: string }) {
  return (
    <span className={`flex items-start gap-3 px-3 py-3 ${css.panel} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/app-icon.png" alt="" width={36} height={36} className="mt-0.5 size-[2.25rem] shrink-0 rounded-[0.5rem]" />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className={`min-w-0 break-words ${TYPE.secondary} font-medium! text-ink!`}>{text.title}</span>
          <span className={`shrink-0 ${TYPE.meta}`}>{at ?? PHONE.justNow}</span>
        </span>
        <span className={`block break-words ${TYPE.secondary} text-ink! lining-nums`}>{text.body || STRINGS.privacyBody}</span>
      </span>
    </span>
  );
}

export function LockChoice({ s, now, value, onChange }: { s: State; now: { date: string; time: string }; value: Lock | null; onChange: (v: Lock) => void }) {
  const name = useId();
  const group = previewGroup(s, now.date, now.time);
  return (
    <div role="radiogroup" aria-label={PHONE.lockTitle} className="mt-4 flex flex-col gap-3">
      {LOCKS.map((lock) => {
        const text = notificationText(lock, group);
        const on = value === lock;
        return (
          <label key={lock} className={`block cursor-pointer rounded-[1.375rem] p-3.5 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ink ${on ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-line-soft)]"}`}>
            <span className="flex min-h-[1.75rem] items-center gap-3">
              <input type="radio" name={name} checked={on} onChange={() => onChange(lock)} className="size-[1.25rem] shrink-0 accent-ink" />
              <span className={`${TYPE.body} ${on ? "font-medium!" : ""}`}>{PHONE.locks[lock]}</span>
            </span>
            <NotificationCard text={text} className="mt-3" />
          </label>
        );
      })}
    </div>
  );
}
