import type { Metadata } from "next";
import { Onboarding2 } from "@/features/onboarding2/Onboarding2";

export const metadata: Metadata = { title: "添加补剂" };

export default function Page() {
  return <Onboarding2 />;
}
