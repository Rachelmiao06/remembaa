import type { Metadata } from "next";
import { Proposal } from "@/features/proposal/Proposal";

export const metadata: Metadata = { title: "体验改版提案" };

export default function Page() {
  return <Proposal />;
}
