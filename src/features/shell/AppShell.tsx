"use client";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { TabBar, type TabId } from "@/components/ui";

const PATH: Record<TabId, string> = { today: "/", journal: "/journal" };

/** Phone-width column with the two-tab bar. Flows (no tab bar) pass tab={null}. */
export function AppShell({ tab, lifted, children }: { tab: TabId | null; lifted?: boolean; children: ReactNode }) {
  const router = useRouter();
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-surface text-ink">
      <main className="flex-1">{children}</main>
      {tab ? <div className="sticky bottom-0 z-10"><TabBar current={tab} lifted={lifted} onSelect={(t) => router.push(PATH[t])} /></div> : null}
    </div>
  );
}
