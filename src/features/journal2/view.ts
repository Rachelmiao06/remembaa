// Which view of the Journal an address opens. Pure, so it can be tested without a page.
export type View2 =
  | { name: "index" }
  | { name: "article"; id: string; /** Opens at the place where the bottle is checked. */ check?: true }
  | { name: "about"; /** Opens at the medicines or the circumstances, both far down that page. */ part?: "medicines" | "context" }
  | { name: "calendar" | "family" | "family-preview" | "review" | "add" };

const NAMED = ["calendar", "about", "family", "family-preview", "review", "add"] as const;
/** A sample's id, or a typed supplement's ("extra-N"). The page itself says so when the id is not in the list. */
const ID = /^(multivitamin|omega|biosil|magnesium|theanine|extra-\d+)$/;

export function viewOf(params: Pick<URLSearchParams, "get">): View2 {
  const id = params.get("s");
  if (id && ID.test(id)) return params.get("check") ? { name: "article", id, check: true } : { name: "article", id };
  const v = NAMED.find((x) => x === params.get("v"));
  const part = params.get("part");
  if (v === "about" && (part === "medicines" || part === "context")) return { name: "about", part };
  return v ? { name: v } : { name: "index" };
}

export const hrefOf = (v: View2): string =>
  v.name === "index" ? "/journal" : v.name === "article" ? `/journal?s=${encodeURIComponent(v.id)}${v.check ? "&check=1" : ""}` : `/journal?v=${v.name}${v.name === "about" && v.part ? `&part=${v.part}` : ""}`;
