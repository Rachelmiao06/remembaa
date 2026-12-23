import { test } from "node:test";
import assert from "node:assert/strict";
import { pickedFrom } from "./label.ts";
import { flat, type Pack } from "./label-index.ts";
import { secondName, twinOf } from "./duplicates.ts";
import { hydrate, type State } from "./store.ts";
import { SUPPLEMENTS } from "./supplements.ts";

const TODAY = "2026-12-23";
const pack = (dsldId: number, brand: string, name: string, count = 60): Pack => ({
  dsldId, brand, name, own: [], inside: [], year: 2024, offMarket: false, count, form: "胶囊", size: null, codes: "", hay: ` ${flat(`${brand} ${name}`)} `, brandHay: ` ${flat(brand)} `,
});
const META = { source: "DSLD", dataDate: "2026-12-01", retrievedOn: TODAY, zipSha256: "x" };
const pick = (p: Pack) => pickedFrom(p, META, { by: "name" }, TODAY);
const none = Object.fromEntries(SUPPLEMENTS.map((x) => [x.id, { included: false }]));
const base = hydrate({}, TODAY);
/** A list of one's own: typed names, some with a label. */
const list = (entries: [string, Pack?][], samples: string[] = []): State => ({
  ...base, extras: entries.map(([n]) => n),
  items: {
    ...Object.fromEntries(SUPPLEMENTS.map((x) => [x.id, { ...base.items[x.id], ...none[x.id], included: samples.includes(x.id) }])),
    ...Object.fromEntries(entries.map(([name, p], i) => [`extra-${i + 1}`, { ...base.items.omega, name, included: true, custom: true, ...(p ? { identified: pick(p).identified, label: pick(p).label } : {}) }])),
  },
});
const why = (s: State, name: string, p?: Pack) => { const t = twinOf(s, name, p && pick(p)); return t && `${t.why} ${t.name}`; };
const KIRKLAND = pack(1, "Kirkland Signature", "Fish Oil 1000 mg", 400);

test("the same label under another name", () => {
  assert.equal(why(list([["妈妈的鱼油", KIRKLAND]]), "Kirkland 鱼油", KIRKLAND), "label 妈妈的鱼油");
});

test("the same product in another size is asked about; another product of the brand is not", () => {
  const s = list([["鱼油大瓶", KIRKLAND]]);
  assert.equal(why(s, "x", pack(2, "Kirkland Signature", "Fish Oil 1000 mg", 180)), "product 鱼油大瓶");
  assert.equal(why(s, "x", pack(3, "Kirkland Signature", "Vitamin D3 2000 IU")), null);
});

test("other words for the same thing", () => {
  assert.equal(why(list([["鱼油"]]), "fish oil"), "meaning 鱼油");
  assert.equal(why(list([["维生素D3"]]), "维生素B3"), null);
  assert.equal(why(list([["鱼油"]]), "鱼油"), "name 鱼油");
});

test("a kind and a brand of that kind may be one bottle; two brands are two", () => {
  assert.equal(why(list([["鱼油"]]), "Kirkland 鱼油", KIRKLAND), "maybe 鱼油");
  assert.equal(why(list([["Kirkland 鱼油", KIRKLAND]]), "鱼油"), "maybe Kirkland 鱼油");
  assert.equal(why(list([["Kirkland 鱼油", KIRKLAND]]), "NOW 鱼油", pack(4, "NOW", "Fish Oil")), null);
});

test("one of the app's own bottles, only when it is in the list", () => {
  const p = pack(5, "Nordic Naturals", "Ultimate Omega 1280 mg Lemon");
  assert.match(why(list([], ["omega"]), "x", p) ?? "", /^product /);
  assert.equal(why(list([["钙片"]]), "x", p), null);
  assert.equal(why(base, "x", p), null, "the samples waiting on the first screen are nobody's list");
  assert.equal(why(list([], ["omega"]), "x", pack(6, "Nordic Naturals", "Ultimate Omega D3 Sport")), null);
});

test("a second bottle gets a free name", () => {
  const taken = new Set(["鱼油（第 2 瓶）"]);
  assert.equal(secondName("鱼油", (n) => taken.has(n)), "鱼油（第 3 瓶）");
});
