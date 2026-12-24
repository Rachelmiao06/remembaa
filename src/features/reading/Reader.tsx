"use client";
// The full-height page the reading opens in: the first screen of a supplement, and each of its questions.
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { css } from "@/features/secondary/controls";
import { Icon, TYPE } from "@/features/today2/calm";
import type { Reading } from "@/lib/reading";
import { R } from "./content";
import { Piece, Questions } from "./Parts";

const TOP = "inline-flex min-h-(--tap) min-w-(--tap) items-center rounded-flat border-0 bg-transparent p-0 text-ink";

const Open = createContext<(id: string) => void>(() => {});

/** The questions on the first screen inside a reader. */
export function OpenQuestions({ reading, className }: { reading: Reading; className?: string }) {
  return <Questions reading={reading} onOpen={useContext(Open)} className={className} />;
}

/**
 * `children`: the first screen, when there is one. Without it the reader starts at the question `first`, and going back closes it.
 * It is a native modal dialog: focus stays inside, Escape goes one step back, and closing gives the focus back.
 */
export function Reader({ reading, name, first = null, onClose, children }: { reading: Reading; name: string; first?: string | null; onClose: () => void; children?: ReactNode }) {
  const [at, setAt] = useState<string | null>(first);
  const ref = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  /** Where the first screen was left, and by which question. */
  const left = useRef<{ top: number; q: string } | null>(null);
  const q = reading.questions.find((x) => x.id === at) ?? null;

  /* Closing it while it is still in the document is what gives the focus back to the row it came from. */
  useLayoutEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => { if (d?.open) d.close(); };
  }, []);

  const shown = useRef(at);
  useEffect(() => {
    const d = ref.current;
    if (!d || shown.current === at) return;
    shown.current = at;
    if (at === null && left.current) {
      d.scrollTop = left.current.top;
      d.querySelector<HTMLElement>(`[data-q="${left.current.q}"]`)?.focus({ preventScroll: true });
    } else {
      d.scrollTop = 0;
      title.current?.focus({ preventScroll: true });
    }
  }, [at]);

  const open = (id: string) => {
    if (at === null) left.current = { top: ref.current?.scrollTop ?? 0, q: id };
    setAt(id);
  };
  const back = () => { if (at !== null && children) setAt(null); else onClose(); };
  const to = at !== null ? name : R.back;
  return (
    <dialog
      ref={ref}
      aria-label={name}
      onCancel={(e) => { e.preventDefault(); back(); }}
      className="fixed inset-0 mx-auto my-0 h-dvh max-h-none w-full max-w-[430px] overflow-y-auto overscroll-contain rounded-flat border-0 bg-surface p-0 font-body text-ink backdrop:bg-ink/40 open:animate-sheet-rise motion-reduce:animate-none"
    >
      <div className={`px-6 pt-[max(env(safe-area-inset-top),8px)] pb-[max(env(safe-area-inset-bottom),32px)] ${css.root} ${TYPE.body}`}>
        <div className="sticky top-0 z-10 -mx-6 flex items-center justify-between gap-4 bg-surface px-6">
          <button type="button" onClick={back} aria-label={R.opens(to)} className={`${TOP} -ml-1.5 min-w-0 gap-1`}><Icon name="left" className="size-[1.125rem]" /><span className="truncate">{to}</span></button>
          <button type="button" onClick={onClose} aria-label={R.close} className={`${TOP} -mr-2.5 shrink-0 justify-center`}>
            <svg viewBox="0 0 24 24" className="size-[1.375rem]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" focusable="false"><path d="M5.5 5.5l13 13 M18.5 5.5l-13 13" /></svg>
          </button>
        </div>
        {q ? <><h1 ref={title} tabIndex={-1} className="sr-only outline-none!">{name}：{q.ask}</h1><Piece key={q.id} reading={reading} q={q} onOpen={open} /></> : <Open value={open}>{children}</Open>}
      </div>
    </dialog>
  );
}
