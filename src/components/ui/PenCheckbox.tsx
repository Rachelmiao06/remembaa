import { penFilter } from "./PenFilterDefs";

export type CheckState = "empty" | "taken" | "skipped" | "unsure";

export const CHECK_STATE_LABELS: Record<CheckState, string> = {
  empty: "还没记",
  taken: "吃了",
  skipped: "这次没吃",
  unsure: "不确定",
};

const MARKS: Record<CheckState, { d: string; cls: string } | null> = {
  empty: null,
  taken: { d: "M14 21 l7.5 9 l19 -27", cls: "pen-tick" },
  skipped: { d: "M15 22.5 l14.5 -.5", cls: "pen-mark" },
  unsure: { d: "M17 17.5 q0 -5.5 5.5 -5.5 q5.5 0 5 5 q-.5 3.5 -5 5.5 v3 M22.5 31 v.7", cls: "pen-mark" },
};

/** The drawn box alone, for legends and static uses. */
export function PenCheckMark({ state, className = "size-(--tap)", write = false }: { state: CheckState; className?: string; /** The tick is drawn with a short pen stroke when it appears. */ write?: boolean }) {
  const mark = MARKS[state];
  return (
    <svg viewBox="0 0 44 44" className={`block overflow-visible ${className}`} style={{ filter: penFilter("small") }} aria-hidden="true" focusable="false">
      <path className="pen-d pen-w pen-box" d="M8.5 9.5 l26.5 -1 l1 26.5 l-27 .5 z" />
      {mark ? <path className={`pen-d ${mark.cls}${write && state === "taken" ? " pen-write" : ""}`} d={mark.d} /> : null}
    </svg>
  );
}

export type PenCheckboxProps = {
  state: CheckState;
  /** What is being recorded, usually the supplement name. The state is read out after it. */
  label: string;
  onPress?: () => void;
  /** "row" is a 44px drawing in a 48px target; "now" is 60px in 64px, for the item due now. */
  size?: "row" | "now";
  id?: string;
  disabled?: boolean;
  /** Draws the tick with a short pen stroke when it appears. */
  write?: boolean;
  className?: string;
};

export function PenCheckbox({ state, label, onPress, size = "row", id, disabled, write, className = "" }: PenCheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      id={id}
      aria-checked={state === "taken" ? true : state === "empty" ? false : "mixed"}
      aria-label={`${label}，${CHECK_STATE_LABELS[state]}`}
      disabled={disabled}
      onClick={onPress}
      className={`block shrink-0 rounded-flat border-0 bg-transparent p-[2px] ${size === "now" ? "size-[64px]" : "size-[48px]"} ${className}`}
    >
      <PenCheckMark state={state} write={write} className={size === "now" ? "size-[60px]" : "size-(--tap)"} />
    </button>
  );
}
