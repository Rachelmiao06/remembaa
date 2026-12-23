import { useId, type ReactNode } from "react";
import { Amount, type AmountProps } from "./Amount";
import { PenCheckbox, type CheckState } from "./PenCheckbox";
import { Sheep } from "./Sheep";
import { TextAction } from "./TextAction";

export type NowBandProps = {
  /** The bottle goes here: a 96 by 150 box. Pass the product image component. */
  image?: ReactNode;
  name: string;
  purpose: ReactNode;
  amount: Omit<AmountProps, "size" | "statusTone" | "className">;
  /** Normally "empty": the band is for what is still due. */
  state?: CheckState;
  onTaken?: () => void;
  onLater?: () => void;
  onUnsure?: () => void;
  kicker?: string;
  takenLabel?: string;
  laterLabel?: string;
  unsureLabel?: string;
  /** The sheep peeking over the top edge. The band holds without it. */
  sheep?: boolean;
  className?: string;
};

/** The one butter thing on Today: the item due now, edge to edge, with its quiet secondary actions. */
export function NowBand({
  image, name, purpose, amount, state = "empty", onTaken, onLater, onUnsure,
  kicker = "现在", takenLabel = "吃了，记一下", laterLabel = "过会儿再提醒", unsureLabel = "不确定吃没吃",
  sheep = true, className = "",
}: NowBandProps) {
  const checkId = useId();
  return (
    <div className={`relative mt-2 grid grid-cols-[96px_1fr] items-start gap-x-[14px] bg-butter pt-[22px] pr-[14px] pb-[14px] pl-4 text-ink ${className}`}>
      {sheep ? <Sheep pose="peek" className="absolute -top-[71px] right-2 h-[80px] w-[106px]" /> : null}
      <div className="flex h-[150px] w-[96px] items-center justify-center">{image}</div>
      <div className="min-w-0">
        <span className="type-kicker">{kicker}</span>
        <h3 className="mt-1 font-display text-name-now font-black">{name}</h3>
        <p className="mt-[3px] leading-[1.45]">{purpose}</p>
        <Amount {...amount} size="now" statusTone="ink" className="mt-2" />
      </div>
      <div className="col-span-full mt-[14px] grid grid-cols-[96px_1fr] items-center gap-x-[14px] border-t-(length:--hairline) border-ink pt-2">
        <PenCheckbox id={checkId} state={state} label={name} onPress={onTaken} size="now" className="justify-self-center" />
        <div>
          <label htmlFor={checkId} className="block cursor-pointer font-display text-name font-black">{takenLabel}</label>
          <TextAction onPress={onLater}>{laterLabel}</TextAction>
          <TextAction onPress={onUnsure} className="ml-[18px]">{unsureLabel}</TextAction>
        </div>
      </div>
    </div>
  );
}
