import type { Metadata } from "next";
import "./old.css";

export const metadata: Metadata = { title: "旧版" };

/** The earlier screens, kept for reference. Nothing links here. */
export default function OldLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="old-screens">
      <p className="mx-auto max-w-[430px] bg-surface px-5 pt-2 text-meta text-ink-soft">旧版</p>
      {children}
    </div>
  );
}
