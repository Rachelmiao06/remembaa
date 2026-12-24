// The library as it is in the app now: a product with several packages is one offer, and she is asked which.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { fromScan } from "../../src/lib/barcode.ts";
import { readBottle, shareOut, type SeenLine, type Spot } from "../../src/lib/bottle-text.ts";
import { isLabelText, readLabelText } from "../../src/lib/label-text.ts";
import { findByBarcode, parseIndex, searchLabels, type Candidate } from "../../src/lib/product-search.ts";

let index: ReturnType<typeof parseIndex> | null = null;

export async function load() {
  index ??= parseIndex(gunzipSync(readFileSync(new URL("../../public/data/dsld-index.tsv.gz", import.meta.url))).toString());
  const offer = (c: Candidate, sizeMissing = false, countOpen = false) => ({ title: `${c.packs[0].brand} | ${c.packs[0].name}`, packs: c.packs.map((p) => ({ ids: [p.dsldId] })), sizeMissing, countOpen });
  type Answer = { offers: ReturnType<typeof offer>[]; said: string; afterSuggestion?: string };
  const typed = (text: string): Answer => {
    const f = searchLabels(index!, text);
    if (f.is === "found") return { offers: f.candidates.map((c) => offer(c, f.missingCount !== null)), said: "found" };
    if (f.is === "suggest") return { ...typed(f.query), said: `did you mean ${f.query}`, afterSuggestion: f.query };
    return { offers: [], said: "brand" in f ? `${f.is}: ${f.brand}` : f.is };
  };
  return {
    fromScan,
    answerText: (text: string, picture: boolean): Answer => {
      if (!picture && !isLabelText(text)) return typed(text);
      const sections = readLabelText(index!, text);
      return { offers: sections.flatMap((s) => (s.is === "found" ? s.candidates.map((c) => offer(c, s.missingCount !== null, s.countOpen)) : [])), said: sections.map((s) => `${s.is}: ${s.brand}${s.is === "found" && s.missingCount ? ` (${s.missingCount} not in data)` : ""}`).join("; ") || "no brand seen" };
    },
    answerLines: (lines: (SeenLine & { w: number })[], spots: Spot[]): Answer[] => shareOut(lines, spots).map((mine) => {
      const s = readBottle(index!, mine);
      return { offers: s.is === "found" ? s.candidates.map((c) => offer(c, s.missingCount !== null, s.countOpen)) : [], said: s.is === "unread" ? `unread: ${s.words}` : `${s.is}: ${s.brand}${s.is === "found" && s.missingCount ? ` (${s.missingCount} not in data)` : ""}` };
    }),
    answerCode: (digits: string): Answer => ({ offers: findByBarcode(index!, digits).map((c) => offer(c)), said: digits }),
  };
}
