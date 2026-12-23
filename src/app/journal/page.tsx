import type { Metadata } from "next";
import { Journal2 } from "@/features/journal2/Journal2";

export const metadata: Metadata = { title: "我的手记" };

export default function Page() {
  return <Journal2 />;
}
