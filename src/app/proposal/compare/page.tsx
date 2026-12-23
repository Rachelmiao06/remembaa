import type { Metadata } from "next";
import { Compare } from "@/features/proposal/Compare";

export const metadata: Metadata = { title: "改版对比" };

export default function Page() {
  return <Compare />;
}
