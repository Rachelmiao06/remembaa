// Runs every case in manifest.json and scores what a person would be OFFERED. Nothing is ever chosen for her, so the best outcome is
// "one offer, the right one", which she still compares with the bottle.
//   node scripts/recognition-benchmark/run.ts [--before] [--split tune|holdout] [--list]
// --before scores the code of commit 112bd6c, unpacked into .cache/before (see README.md).
import { readFileSync } from "node:fs";
import { readBarcodes } from "zxing-wasm/reader";

type Expected = { name: string; accept: number[]; product: string };
type Case = { id: string; type: "front" | "group" | "barcode" | "text"; category: string; split: string; accept: number[]; product: string; query?: string; expect?: Expected[] };
/** One product offered, with the packages of it she can choose between. `ids`: every label the package stands for. */
type Offer = { title: string; packs: { ids: number[] }[]; /** The screen says that the size on her bottle is not in the data. */ sizeMissing?: boolean };
type Answer = { offers: Offer[]; said: string; afterSuggestion?: string };
export type Outcome = "exact" | "asked" | "among" | "variant" | "wrong" | "none";

const here = new URL("./", import.meta.url);
const arg = (n: string) => process.argv.includes(n);
const split = arg("--split") ? process.argv[process.argv.indexOf("--split") + 1] : null;
const manifest = JSON.parse(readFileSync(new URL("manifest.json", here), "utf8")) as { cases: Case[] };
const texts = JSON.parse(readFileSync(new URL(".cache/text.json", here), "utf8")) as Record<string, string>;
const { answerText, answerCode, fromScan } = arg("--before") ? await (await import("./before.ts")).load() : await (await import("./after.ts")).load();

/** The app's own reader settings and picture sizes (src/features/recognize/decode.ts). */
async function scan(id: string): Promise<string[]> {
  for (const pass of arg("--before") ? ["1600", "3000"] : ["1600", "3000", "1200", "2200-8", "2200--8"]) {
    const found = await readBarcodes(new Blob([readFileSync(new URL(`.cache/case/${id}-${pass}.png`, here))]), { formats: ["EAN13", "EAN8", "UPCA", "UPCE", "ITF14"], tryHarder: true, tryRotate: true, tryInvert: false, maxNumberOfSymbols: 4 });
    const digits = [...new Set(found.flatMap((c) => (c.isValid ? fromScan(c.text, c.format) ?? [] : [])))];
    if (digits.length > 0) return digits;
  }
  return [];
}

const right = (o: Offer, e: Expected) => o.packs.some((p) => p.ids.some((i) => e.accept.includes(i)));
const same = (o: Offer, e: Expected) => e.product !== "" && new RegExp(e.product, "i").test(o.title);
const belongs = (o: Offer, e: Expected) => right(o, e) || same(o, e);

function judge(e: Expected, offers: Offer[]): Outcome {
  if (offers.length === 0) return "none";
  const hit = offers.find((o) => right(o, e));
  if (hit) return offers.length > 1 ? "among" : hit.packs.length === 1 ? "exact" : "asked";
  return offers.some((o) => same(o, e)) ? "variant" : "wrong";
}

const rows: { c: Case; e: Expected; got: Outcome; wrong: string[]; said: string; suggested: boolean; sizeMissing: boolean; shown: string }[] = [];
for (const c of manifest.cases) {
  if (split && c.split !== split) continue;
  let a: Answer;
  if (c.type === "barcode") {
    const digits = await scan(c.id);
    a = digits.length === 0 ? { offers: [], said: "no barcode read" } : digits.map(answerCode).reduce((x, y) => ({ offers: [...x.offers, ...y.offers], said: `${x.said}; ${y.said}` }));
  } else a = answerText(c.type === "text" ? c.query! : texts[c.id], c.type !== "text");
  const expect = c.expect ?? [{ name: "", accept: c.accept, product: c.product }];
  const strays = a.offers.filter((o) => !expect.some((e) => belongs(o, e))).map((o) => o.title);
  expect.forEach((e, i) => {
    const mine = c.expect ? a.offers.filter((o) => belongs(o, e)) : a.offers;
    rows.push({ c, e, got: judge(e, mine), wrong: i === 0 ? strays : [], said: a.said, suggested: Boolean(a.afterSuggestion), sizeMissing: mine.length > 0 && mine.every((o) => o.sizeMissing), shown: mine.map((o) => `${o.title} (${o.packs.length})`).join("; ") });
  });
}

const HEAD = ["exact", "asked", "among", "variant", "wrong", "none"] as const;
function table(title: string, key: (r: (typeof rows)[number]) => string, only: (r: (typeof rows)[number]) => boolean) {
  console.log(`\n${title}\n| | n | ${HEAD.join(" | ")} |`);
  const groups = new Map<string, typeof rows>();
  for (const r of rows.filter(only)) groups.set(key(r), [...(groups.get(key(r)) ?? []), r]);
  for (const [k, l] of [...groups, ["all", rows.filter(only)] as const]) console.log(`| ${k} | ${l.length} | ${HEAD.map((h) => l.filter((r) => r.got === h).length).join(" | ")} |`);
}
const inData = (r: (typeof rows)[number]) => r.e.accept.length > 0;
table("PACKAGE IS IN THE DATA, by input", (r) => r.c.type, inData);
table("PACKAGE IS IN THE DATA, by category", (r) => r.c.category, inData);
table("PACKAGE IS NOT IN THE DATA (none is right), by input", (r) => r.c.type, (r) => !inData(r));
table("PACKAGE IS NOT IN THE DATA (none is right), by category", (r) => r.c.category, (r) => !inData(r));
const said = rows.filter((r) => !inData(r) && r.got === "variant");
console.log(`\nNot in the data, other size of the same product shown: ${said.length}, of which the screen says her size is missing: ${said.filter((r) => r.sizeMissing).length}`);
console.log(`Reached only after tapping a "did you mean": ${rows.filter((r) => r.suggested).map((r) => r.c.id).join(", ") || "none"}`);
console.log(`\nWRONG PRODUCTS OFFERED (every one)`);
for (const r of rows) for (const w of r.wrong) console.log(`- ${r.c.id}: ${w}`);
if (arg("--list")) for (const r of rows) console.log(`${r.c.split}\t${r.c.id}${r.e.name ? ` [${r.e.name}]` : ""}\t${r.got}${r.sizeMissing ? "+said" : ""}\t${r.shown || "-"}\t${r.said}`);
