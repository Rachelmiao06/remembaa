import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Onboarding2 } from "@/features/onboarding2/Onboarding2";
import { titleOf } from "@/features/onboarding2/titles";

/** Each step has its own title, so it follows ?step=. */
export async function generateMetadata({ searchParams }: PageProps<"/onboarding">): Promise<Metadata> {
  return { title: titleOf(await searchParams) };
}

/** Tells Next that the title is meant to come per request; the page itself is still prerendered. */
async function PerRequest() {
  await connection();
  return null;
}

export default function Page() {
  return (
    <>
      <Onboarding2 />
      <Suspense fallback={null}><PerRequest /></Suspense>
    </>
  );
}
