export type InfoDotProps = {
  /** What it leads to, in full: the drawing is only an "i". */
  label: string;
  onPress: () => void;
  className?: string;
};

/**
 * A small butter "i" beside a name: there is something to ask about this one. Drawn at 20px, tapped at 44px.
 * The tap area reaches up more than down, so a link on the line below keeps its own.
 */
export function InfoDot({ label, onPress, className = "" }: InfoDotProps) {
  return (
    <button type="button" aria-haspopup="dialog" aria-label={label} onClick={onPress}
      className={`relative inline-flex size-[1.25rem] items-center justify-center rounded-dot border-(length:--pen-box) border-ink bg-butter p-0 font-brand text-[0.8125rem] leading-none font-bold text-ink italic after:absolute after:-inset-x-[0.8rem] after:-top-[1.4rem] after:-bottom-[0.2rem] after:content-[''] ${className}`}>
      <span aria-hidden="true">i</span>
    </button>
  );
}
