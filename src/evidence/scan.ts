/** Finds wording that tells her everything is fine. A clean scan means none of these words appear; it says nothing about the science. */
const REASSURING = ["放心", "安全", "没问题", "不会有事", "没事", "不用担心", "别担心", "不要紧", "无害", "没有风险", "没有危险", "没有副作用", "可以一起吃", "没超", "没有高过", "在范围内", "没有重叠", "适合你", "还有余量", "多吃点也"];
/** Milder: it plays something down, which can be true and still needs a source. */
const SOFT = ["比较轻", "不常见", "很少见", "一般不会", "通常不会", "一般不太会", "没有发现", "没看到问题"];
const NEGATION = /(不等于|不能|不是|不代表|不说明|说明不了|证明不了|并不|没说|不算|不保证|未必)[^，。；！？\n]*$/;
const NAMES = ["欧洲食品安全局"];

export interface Hit { word: string; clause: string; level: "reassuring" | "soft"; negated: boolean }

export function scanReassurance(text: string): Hit[] {
  const clean = NAMES.reduce((t, n) => t.replaceAll(n, "某机构"), text);
  const find = (words: string[], level: Hit["level"]) => words.flatMap((word) => {
    const hits: Hit[] = [];
    for (let i = clean.indexOf(word); i >= 0; i = clean.indexOf(word, i + word.length)) {
      const before = clean.slice(0, i).split(/[，。；！？\n]/).at(-1)!;
      hits.push({ word, level, clause: before + clean.slice(i).split(/[，。；！？\n]/)[0], negated: NEGATION.test(before) });
    }
    return hits;
  });
  return [...find(REASSURING, "reassuring"), ...find(SOFT, "soft")];
}

/** 上限 may only be said of a UL, or to say that there is none. */
export const saysLimit = (text: string): boolean => /上限/.test(text.replace(/没有定上限|不是上限/g, ""));
