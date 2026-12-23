// Is what she is about to add already in her list, perhaps under another name? Pure. It only ever leads to a question.
import { alike, coreOf, flat, isAge, isStrength, isTimes, rootOf, type Pack } from "./label-index.ts";
import { labelOf, type Picked } from "./label.ts";
import { readQuery } from "./product-search.ts";
import { isUntouched } from "./resume.ts";
import { SUPPLEMENTS } from "./supplements.ts";
import type { State } from "./store.ts";

/**
 * name: the same name. label: the same label or barcode. product: the same product, in another size or strength, or as one of the samples.
 * meaning: other words for the same thing ("fish oil", 鱼油). maybe: one of the two is only a kind, so it may be the same bottle.
 */
export type Twin = { id: string; name: string; why: "name" | "label" | "product" | "meaning" | "maybe" };

type Named = { brand: string; name: string };
const packOf = (n: Named) => ({ hay: ` ${flat(`${n.brand} ${n.name}`)} `, brandHay: ` ${flat(n.brand)} ` }) as Pack;
const same = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join(" ") === [...b].sort().join(" ");
const marks = (p: Pack) => p.hay.split(" ").filter((w) => isStrength(w) || isAge(w) || isTimes(w));
const sameProduct = (a: Pack, b: Pack) => rootOf(a.brandHay) === rootOf(b.brandHay) && same(coreOf(a), coreOf(b));

/** What a name says, or null when it says nothing we can compare. */
const meaningOf = (name: string) => {
  const q = readQuery(name);
  return q.unread || q.absent || q.kinds.length === 0 ? null : q;
};

export function twinOf(s: State, name: string, picked?: Picked | null): Twin | null {
  /* The samples that only wait to be chosen are nobody's list yet. */
  const waiting = isUntouched(s);
  const list = Object.entries(s.items).filter(([, x]) => x.included && (x.custom || !waiting));
  const twin = (why: Twin["why"], is: (id: string, x: State["items"][string]) => boolean): Twin | null => {
    const hit = list.find(([id, x]) => is(id, x));
    return hit ? { id: hit[0], name: hit[1].name, why } : null;
  };
  const mine = picked ? packOf(picked.label.facts) : null;
  const byLabel = picked && twin("label", (_, x) => {
    const l = labelOf(x);
    return !!l && ((l.database === picked.label.database && (l.labelId === picked.label.labelId || l.others.includes(picked.label.labelId))) || (!!picked.identified.barcode && x.identified?.barcode === picked.identified.barcode));
  });
  if (byLabel) return byLabel;
  const byName = twin("name", (_, x) => x.name.trim() === name.trim());
  if (byName) return byName;
  if (mine) {
    const byProduct = twin("product", (id, x) => {
      const l = labelOf(x);
      if (l) return sameProduct(packOf(l.facts), mine);
      const sample = SUPPLEMENTS.find((o) => o.id === id);
      if (!sample) return false;
      const words = flat(sample.nameEn).split(" ").map(alike);
      return ` ${flat(sample.nameEn)} `.startsWith(rootOf(mine.brandHay)) && coreOf(mine).every((w) => words.includes(w)) && words.filter((w) => !mine.hay.split(" ").map(alike).includes(w) && !marks(mine).includes(w)).length <= 1;
    });
    if (byProduct) return byProduct;
  }
  const q = meaningOf(name);
  if (!q) return null;
  const bare = (o: NonNullable<ReturnType<typeof meaningOf>>) => o.brands.length + o.words.length + o.who.length === 0;
  if (!picked) {
    const byMeaning = twin("meaning", (_, x) => {
      const o = meaningOf(x.name);
      return !!o && same(o.kinds, q.kinds) && same(o.brands, q.brands) && same(o.words, q.words) && same(o.who.map(String), q.who.map(String));
    });
    if (byMeaning) return byMeaning;
  }
  return twin("maybe", (_, x) => {
    const o = meaningOf(x.name);
    return !!o && same(o.kinds, q.kinds) && bare(o) !== bare(q);
  });
}

/** A free name for a second bottle: "鱼油（第 2 瓶）". */
export function secondName(name: string, taken: (name: string) => boolean): string {
  for (let n = 2; ; n++) {
    const next = `${name.trim()}（第 ${n} 瓶）`;
    if (!taken(next)) return next;
  }
}
