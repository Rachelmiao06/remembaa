// The library as it was in commit 112bd6c: every hit is one offer, and pressing it stored the newest label of that name.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

type Old = { brand: string; name: string; sizes: { dsldId: number; year: number }[] };
type OldLib = { parseIndex: (t: string) => unknown; searchLabels: (i: unknown, q: string, n: number) => { hits: { product: Old }[]; how: string; unread: string }; findByBarcode: (i: unknown, d: string) => Old[] };

export async function load() {
  const dir = new URL(".cache/before/", import.meta.url);
  const lib = (await import(new URL("product-search.ts", dir).href)) as OldLib;
  const { fromScan } = (await import(new URL("barcode.ts", dir).href)) as { fromScan: (t: string, f: string) => string | null };
  const index = lib.parseIndex(gunzipSync(readFileSync(new URL("index.gz", dir))).toString());
  const offer = (p: Old) => ({ title: `${p.brand} | ${p.name}`, packs: [{ ids: [p.sizes.reduce((a, b) => (b.year > a.year ? b : a)).dsldId] }] });
  return {
    fromScan,
    answerText: (text: string) => { const f = lib.searchLabels(index, text, 5); return { offers: f.hits.map((h) => offer(h.product)), said: f.unread || f.how }; },
    answerCode: (digits: string) => ({ offers: lib.findByBarcode(index, digits).map(offer), said: digits }),
  };
}
