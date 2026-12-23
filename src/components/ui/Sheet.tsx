"use client";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { TextAction } from "./TextAction";

export type SheetProps = {
  open: boolean;
  /** Called on Escape, on a tap outside, and on the close action. */
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  closeLabel?: string;
  className?: string;
};

/**
 * A bottom sheet, for the 30-second explanation. A native modal dialog: focus moves in,
 * stays in, Escape closes, and focus returns to whatever opened it.
 */
export function Sheet({ open, onClose, title, children, closeLabel = "关上", className = "" }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClose={() => { if (open) onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className={`fixed inset-x-0 top-auto bottom-0 mx-auto mt-auto mb-0 max-h-[85dvh] w-full max-w-[430px] overflow-y-auto overscroll-contain rounded-flat border-0 border-t-(length:--rule) border-ink bg-surface p-0 font-ui text-body text-ink backdrop:bg-ink/40 open:animate-sheet-rise motion-reduce:animate-none ${className}`}
    >
      <div className="px-5 pt-3 pb-[max(env(safe-area-inset-bottom),24px)]">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id={titleId} className="font-display text-head font-black">{title}</h2>
          <TextAction onPress={onClose} className="shrink-0">{closeLabel}</TextAction>
        </div>
        <div className="mt-2">{children}</div>
      </div>
    </dialog>
  );
}
