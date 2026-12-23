import { Suspense } from "react";
import { redirect } from "next/navigation";

export type Search = Promise<Record<string, string | string[] | undefined>>;

async function Go({ to, search }: { to: string; search: Search }): Promise<never> {
  const query = new URLSearchParams(Object.entries(await search).flatMap(([k, v]) => (v === undefined ? [] : [[k, Array.isArray(v) ? v[0] : v]])));
  redirect(query.size ? `${to}?${query}` : to);
}

/** An address used while the revised screens were previews. Goes to the main one, with its query (?s=, ?step=, ?now=). */
export function Moved({ to, search }: { to: string; search: Search }) {
  return <Suspense fallback={null}><Go to={to} search={search} /></Suspense>;
}
