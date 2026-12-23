import type { ReactNode } from "react";

export type TextActionProps = {
  children: ReactNode;
  /** With href it is a link; without, a button. */
  href?: string;
  onPress?: () => void;
  /** The back link in an article is the one place without an underline. */
  underline?: boolean;
  className?: string;
};

/** The system's quiet action: underlined text in the surrounding colour, 44px tall. */
export function TextAction({ children, href, onPress, underline = true, className = "" }: TextActionProps) {
  const cls = `inline-flex min-h-(--tap) items-center rounded-flat border-0 bg-transparent p-0 font-ui text-body font-normal text-inherit ${
    underline ? "underline decoration-1 underline-offset-[5px]" : "no-underline"
  } ${className}`;
  if (href !== undefined) {
    return <a href={href} onClick={onPress} className={cls}>{children}</a>;
  }
  return <button type="button" onClick={onPress} className={cls}>{children}</button>;
}
