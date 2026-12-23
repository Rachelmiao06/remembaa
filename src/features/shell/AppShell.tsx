"use client";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { TabBar, type TabId } from "@/components/ui";

const PATH: Record<TabId, string> = { today: "/old", journal: "/old/journal" };

/** Phone-width column with the earlier two-tab bar, which leads to the earlier screens. The product uses Shell2 in src/features/today2/calm.tsx. Flows (no tab bar) pass tab={null}. */
export function AppShell({ tab, lifted, children }: { tab: TabId | null; lifted?: boolean; children: ReactNode }) {
  const router = useRouter();
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-surface text-ink">
      <main className="flex-1">{children}</main>
      {tab ? <div className="sticky bottom-0 z-10"><TabBar current={tab} lifted={lifted} onSelect={(t) => router.push(PATH[t])} /></div> : null}
    </div>
  );
}
