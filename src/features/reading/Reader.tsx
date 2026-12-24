"use client";
// The full-height page a supplement opens in from Today.
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { css } from "@/features/secondary/controls";
import { Icon, TYPE } from "@/features/today2/calm";
import { R } from "./content";

const TOP = "inline-flex min-h-(--tap) min-w-(--tap) items-center rounded-flat border-0 bg-transparent p-0 text-ink";

/** A native modal dialog: focus stays inside, Escape closes it, and closing gives the focus back. */
export function Reader({ name, onClose, children }: { name: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  /* Closing it while it is still in the document is what gives the focus back to the row it came from. */
  useLayoutEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => { if (d?.open) d.close(); };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={name}
      /* React also brings up the cancel of a sheet or a file picker inside the page. That one closes only itself. */
      onCancel={(e) => { if (e.target !== e.currentTarget) return; e.preventDefault(); onClose(); }}
      className="fixed inset-0 mx-auto my-0 h-dvh max-h-none w-full max-w-[430px] overflow-y-auto overscroll-contain rounded-flat border-0 bg-surface p-0 font-body text-ink backdrop:bg-ink/40 open:animate-sheet-rise motion-reduce:animate-none"
    >
      <div className={`px-6 pt-[max(env(safe-area-inset-top),8px)] pb-[max(env(safe-area-inset-bottom),32px)] ${css.root} ${TYPE.body}`}>
        <div className="sticky top-0 z-10 -mx-6 flex items-center justify-between gap-4 bg-surface px-6">
          <button type="button" onClick={onClose} aria-label={R.opens(R.back)} className={`${TOP} -ml-1.5 min-w-0 gap-1`}><Icon name="left" className="size-[1.125rem]" /><span className="truncate">{R.back}</span></button>
          <button type="button" onClick={onClose} aria-label={R.close} className={`${TOP} -mr-2.5 shrink-0 justify-center`}>
            <svg viewBox="0 0 24 24" className="size-[1.375rem]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" focusable="false"><path d="M5.5 5.5l13 13 M18.5 5.5l-13 13" /></svg>
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
