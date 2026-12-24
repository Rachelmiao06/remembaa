// Which view of the Journal an address opens. Pure, so it can be tested without a page.
export type View2 =
  | { name: "index" }
  | { name: "article"; id: string; /** Opens at the place where the bottle is checked. */ check?: true; /** Opens at the explanation, or at what to ask a pharmacist. */ at?: "learn" | "ask" }
  | { name: "about" | "health"; /** Opens at the medicines or the circumstances. With "about" it is the address used before 用药与健康状况 had its own page. */ part?: "medicines" | "context" }
  | { name: "calendar" | "plans" | "reminders" | "family" | "backup" | "review" | "add" };

const NAMED = ["calendar", "plans", "about", "health", "reminders", "family", "backup", "review", "add"] as const;
/** A sample's id, or a typed supplement's ("extra-N"). The page itself says so when the id is not in the list. */
const ID = /^(multivitamin|omega|biosil|magnesium|theanine|extra-\d+)$/;

export function viewOf(params: Pick<URLSearchParams, "get">): View2 {
  const id = params.get("s");
  if (id && ID.test(id)) {
    if (params.get("check")) return { name: "article", id, check: true };
    /* ?p= names a part of the text, so it opens there too. */
    if (params.get("t") === "ask") return { name: "article", id, at: "ask" };
    return params.get("t") === "learn" || params.get("p") ? { name: "article", id, at: "learn" } : { name: "article", id };
  }
  /* The address of the page that only showed what sharing would look like. */
  const v = params.get("v") === "family-preview" ? "family" : NAMED.find((x) => x === params.get("v"));
  const part = params.get("part");
  if ((v === "about" || v === "health") && (part === "medicines" || part === "context")) return { name: v, part };
  return v ? { name: v } : { name: "index" };
}

export const hrefOf = (v: View2): string =>
  v.name === "index" ? "/journal" : v.name === "article" ? `/journal?s=${encodeURIComponent(v.id)}${v.check ? "&check=1" : v.at ? `&t=${v.at}` : ""}` : `/journal?v=${v.name}${(v.name === "about" || v.name === "health") && v.part ? `&part=${v.part}` : ""}`;
