import type { ReactNode } from "react";
import { Amount, type AmountProps } from "./Amount";
import { PenCheckbox, type CheckState } from "./PenCheckbox";

export type SupplementRowProps = {
  /** The bottle goes here: a 56 by 80 box. Pass the product image component. */
  image?: ReactNode;
  name: string;
  /** One line: what it is for. */
  purpose: ReactNode;
  amount: Omit<AmountProps, "size" | "statusTone" | "className">;
  state: CheckState;
  onCheck?: () => void;
  /** Accessible name of the checkbox. Defaults to the name. */
  checkLabel?: string;
  /** When it was actually recorded, e.g. 08:34. */
  takenAt?: string;
  className?: string;
};

/** One supplement on the Today timeline, with its own checkbox. */
export function SupplementRow({ image, name, purpose, amount, state, onCheck, checkLabel, takenAt, className = "" }: SupplementRowProps) {
  return (
    <div className={`relative grid grid-cols-[56px_1fr_48px] items-start gap-x-[14px] pt-[14px] pr-3 pb-[22px] pl-4 ${className}`}>
      <div className="flex h-[80px] w-[56px] items-center justify-center">{image}</div>
      <div className="min-w-0">
        <h3 className="font-display text-name font-black">{name}</h3>
        <p className={`mt-[3px] leading-[1.45] ${state === "taken" ? "text-ink-soft" : ""}`}>{purpose}</p>
        <Amount {...amount} className="mt-2" />
      </div>
      <div>
        <PenCheckbox state={state} label={checkLabel ?? name} onPress={onCheck} />
        {takenAt ? <time className="type-latin -mt-0.5 block text-center leading-[1.1]">{takenAt}</time> : null}
      </div>
    </div>
  );
}
