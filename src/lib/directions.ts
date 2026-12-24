// What a label says about taking it, read out of its own words. Pure. The same code reads the public label file (scripts/dsld/build_directions.mjs)
// and the back of a bottle on a photo. Four things stay apart: how much each time, how often a day, how much in a day, and the serving the facts
// panel counts in. A serving is never a direction, milligrams are never a count, and a text that says more than this can hold is not read at all.
import type { Unit } from "./typed-amount.ts";

export type Range = [number, number];
/** One way of taking it that the label names. `each` and `times` null: not said. `day`: the label only says how much in a day. */
export type Way = { unit: Unit; each: Range | null; times: Range | null; day: Range | null };
/** with also after a meal. before: before a meal. bed: at bedtime. null: not said, or it says two things. */
export type When = "with" | "empty" | "any" | "before" | "bed";
export type Directions = { ways: Way[]; when: When | null };
export type Serving = { n: number; unit: Unit };

const NUMBERS: Record<string, string> = { one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10", twelve: "12", half: "0.5" };
const KIND: [RegExp, Unit][] = [
  [/^(?:soft ?gels?|gel ?caps?|capsules?|caps?|v-?caps?|veg-?caps?|v-?gels?|liquid caps?|perles?|pearls?|fish gels?|vegi-softgels?|gummy|gummies|gummie|jell(?:y|ies)|lozenges?|chews?|pills?)$/, "粒"],
  [/^(?:tablets?|table|tabs?|caplets?|chewables?|wafers?)$/, "片"],
  [/^(?:packets?|sachets?|stick packs?|sticks?|stick packets?)$/, "袋"],
  [/^(?:scoops?|scoopfuls?)$/, "勺"],
  [/^(?:drops?)$/, "滴"],
  [/^(?:ml|milliliters?|millilitres?)$/, "毫升"],
];
const THING = "vegi-softgels?|soft ?gels?|gel ?caps?|liquid caps?|fish gels?|v-?gels?|v-?caps?|veg-?caps?|capsules?|caps?|perles?|pearls?|gummies|gummie|gummy|jelly|jellies|lozenges?|chews?|pills?|tablets?|table(?= daily)|tabs?|caplets?|chewables?|wafers?|stick packets?|stick packs?|packets?|sachets?|sticks?|scoopfuls?|scoops?|drops?|ml|milliliters?|millilitres?";
const LOOKS = "vegetarian|vegan|vegetable|veggie|veg|small|mini|liquid|chewable|delayed|release|easy|to|swallow|level|full|rounded|heaping|soft|convenient|tasty|delicious|great|tasting|enteric|coated|original|quick|dissolving";
const N = "(\\d+(?:\\.\\d+)?)(?:\\s*(?:-|to|or)\\s*(\\d+(?:\\.\\d+)?))?";
const TAKE = new RegExp(`${N}\\s*(?:(?:${LOOKS})\\s+){0,4}(${THING})(?![a-z])`, "g");
const DAY = "(?:daily|(?:a|per|each|every|in a)\\s*day)";
const TIMES = new RegExp(`${N}\\s*times?\\s*(?:-|,)?\\s*${DAY}`);
/** What makes one plain amount untrue: a course, a build-up, a weight, a split into unequal parts, or days that are not every day. */
const HARDER = /loading|first (?:\d+ )?(?:week|day|month)|(?:increase|gradual|build(?:ing)? up|work(?:ing)? up|start(?:ing)? (?:with|at|by|out)|begin(?:ning)? (?:with|at|by)|initial|then (?:take|reduce|continue)|maintenance|reduce to|reduced to)|week(?:ly)?\b|every other day|alternate days|body ?weight|\b(?:lbs?|pounds|kg)\b|additional|another|\bextra (?:capsule|tablet|softgel)|\d+ more\b|\btotal\b|training|rinse|gargle|cotton|topical|appl(?:y|ied) (?:to|\d)|every \d+(?:-\d+)? hours|hourly|half (?:a|of)|\bplus \d|on (?:training|workout|non)|work-?out|exercise/;
const KIDS = /child|kids|infant|toddler|\bteen|years? (?:old|of age)|\bage[sd]? \d|under (?:\d|the age)|pregnan|nursing|lactating/;
const LIMIT = /(?:do not|don't|not to|never) (?:exceed|take more)|maximum|no more than|up to/;
/** Numbers that may stand in the same sentence without being an amount: a glass, a wait, a strength. */
const HARMLESS = /\d+(?:\.\d+)?(?:\s*(?:-|to|or)\s*\d+(?:\.\d+)?)?\s*(?:fl\.?\s*)?(?:oz|ounces?|minutes?|mins?|hours?|hrs?|mg|mcg|iu|cups?|glass(?:es)?|full glass|%|g\b|grams?|servings?|per day formula)|\d\/\d (?:cup|glass)|\b\d+ ?\/ ?\d+\b/g;

const unitOf = (word: string): Unit => KIND.find(([rx]) => rx.test(word))![1];
const range = (a: string, b?: string): Range => { const [x, y] = [Number(a), Number(b ?? a)]; return x <= y ? [x, y] : [y, x]; };
const fits = (r: Range | null, most: number) => !r || (r[0] > 0 && r[1] <= most);

function plainWords(text: string): string {
  return text.normalize("NFKC").toLowerCase().replace(/[’‘`]/g, "'").replace(/[–—−]/g, "-").replace(/®|™|\*|†|‡/g, " ")
    /* The label file has ";" where the label has a comma, and "Usetake" where a heading ran into the text. */
    .replace(/(use|usage|directions?|dosage|adults?)(take|adult|one|two|three)/g, "$1: $2").replace(/([a-z])(\d)/g, "$1 $2").replace(/(\d)(?=(?:soft|cap|tab|times|gumm|packet|scoop|drop))/g, "$1 ")
    .replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|twelve)\b/g, (w) => NUMBERS[w]).replace(/\b(\d+)\s*\(\s*\1\s*\)/g, "$1")
    .replace(/\b1 serving\s*\(([^)]*)\)/g, "$1").replace(/\(s\)|\(ies\)/g, "").replace(/\([^)]*\)|\[[^\]]*\]/g, " ")
    .replace(/\btwice\b/g, "2 times").replace(/\bonce\b/g, "1 times").replace(/\bthrice\b/g, "3 times").replace(/\b(\d) x (?=daily|a day|per day)/g, "$1 times ").replace(/gel-cap/g, "gelcap").replace(/soft-gel/g, "softgel")
    .replace(/[;,:]/g, " ").replace(/\s+/g, " ");
}

function whenIn(t: string): When | null {
  if (/with or without (?:food|a meal|meals)|any ?time|even on an empty|regardless of (?:food|meals)/.test(t)) return "any";
  const said = new Set<When>();
  if (/not (?:be )?(?:take|taken|use|recommended)?(?: it)? ?on an empty stomach/.test(t)) said.add("with"); else
  if (/empty stomach|between meals|away from (?:food|meals)|without food/.test(t)) said.add("empty");
  if (/(?:before|prior to) (?:a |each |your |the |any |main )*(?:meals?|food|eating|breakfast|lunch|dinner)/.test(t)) said.add("before");
  if (/(?<!not )(?:\bwith|after|during|following) (?:(?!before|prior|between)\w+ ){0,3}?(?:food|meals?|breakfast|lunch|dinner|snack)|\bwith (?:or |immediately )*after/.test(t)) said.add("with");
  if (/bed ?time|before (?:going to )?(?:bed|sleep)|before retiring|prior to (?:bed|sleep)/.test(t)) said.add("bed");
  return said.size === 1 ? [...said][0] : null;
}

/** The directions in a text, or null when it gives none this can hold without leaving something out. */
export function readDirections(text: string): Directions | null {
  if (/[一-鿿]/.test(text)) return readChinese(text);
  const all = plainWords(text);
  if (/\bmen\b/.test(all) && /\bwomen\b/.test(all) && /\d[^.]*\bmen\b|\bmen\b[^.]*\d/.test(all)) return null;
  if (/work(?:ing)? up to|build(?:ing)? up|start(?:ing)? (?:slow|with|at)|gradual|tolerance|increase (?:to|the dose|dosage|dose|by)|may be repeated|first (?:\d+ )?(?:weeks?|months?)|loading/.test(all)) return null;
  const ways: Way[] = [];
  let amounts = 0;
  for (const s of all.split(/\.(?!\d)|\n|!/)) {
    /* A serving is what the facts panel counts by. It is never how many to take. */
    if (/servings?\s*size|servings? per|per serving|amount per/.test(s) && !/\b(?:take|chew|swallow)\b/.test(s)) continue;
    TAKE.lastIndex = 0;
    const found = [...s.matchAll(TAKE)];
    if (found.length === 0) continue;
    if (LIMIT.test(s)) { if (/up to/.test(s)) return null; continue; }
    if (HARDER.test(s)) return null;
    if (KIDS.test(s)) { if (/adult/.test(s) && found.length === 1) { /* "Adults and children 12 and over": one amount for both. */ } else if (/adult/.test(s)) return null; else continue; }
    amounts += found.length;
    for (const [i, m] of found.entries()) {
      const after = s.slice(m.index + m[0].length, found[i + 1]?.index ?? s.length);
      const before = i === 0 ? s.slice(0, m.index) : "";
      const how = TIMES.test(after) ? after : TIMES.test(before) ? before : after;
      const t = TIMES.exec(how);
      const n = range(m[1], m[2]);
      const daily = new RegExp(DAY).test(after) || new RegExp(DAY).test(before);
      const unit = unitOf(m[3]);
      /* "1 with each meal", "morning and evening": how often is said, but not as a number this can trust. */
      if (!t && /each meal|every meal|with meals|(?:morning|breakfast)\b.*\b(?:evening|night|dinner|bed|lunch)/.test(after) && !(daily && n[0] === n[1])) return null;
      if (/(?:morning|breakfast)\b.*\b(?:evening|night|dinner|bed|lunch)/.test(after)) return null;
      const way: Way = t ? { unit, each: n, times: range(t[1], t[2]), day: null }
        : daily ? (n[1] === 1 && !/divided/.test(s) ? { unit, each: [1, 1], times: [1, 1], day: null } : { unit, each: null, times: null, day: n })
        : { unit, each: n, times: null, day: null };
      if (!t && !daily && /divided|throughout the day|repeat/.test(after)) return null;
      const left = `${t ? how.replace(t[0], " ") : after}`.replace(HARMLESS, " ");
      if (/\d/.test(left.replace(/\b\d+ (?:years?|and (?:over|up|older)|or older)\b/g, " "))) return null;
      if (!fits(way.each, 20) && unit !== "滴") return null;
      if (!fits(way.each, 60) || !fits(way.times, 6) || !fits(way.day, 60)) return null;
      if (!ways.some((w) => sameWay(w, way))) ways.push(way);
    }
  }
  /* An amount without how often is only the whole story when it stands alone: "1 with breakfast and 1 with dinner" is not one. */
  if (ways.length === 0 || ways.length > 3) return null;
  if (ways.some((w) => !w.times && !w.day) && (amounts > 1 || TIMES.test(all))) return null;
  return { ways: ways.filter((w, i) => !ways.some((o, k) => k < i && o.unit !== w.unit && same(o.each, w.each) && same(o.times, w.times) && same(o.day, w.day))), when: whenIn(all) };
}

const CN: Record<string, string> = { 一: "1", 两: "2", 二: "2", 三: "3", 四: "4", 五: "5", 六: "6", 半: "0.5" };
/** 每日2次，每次1粒 / 一天一次，一次两片 / 每日2粒 */
function readChinese(text: string): Directions | null {
  const t = text.normalize("NFKC").replace(/\s+/g, "").replace(/[一两二三四五六半](?=[粒片袋包勺滴次])/g, (c) => CN[c]).replace(/(?<=[每日天到至~-])[一两二三四五六](?=[次日天到至~-])/g, (c) => CN[c]);
  if (/首周|第1周|逐渐|增加|体重|每周|隔日|隔天/.test(t)) return null;
  const n = "(\\d+(?:\\.\\d+)?)(?:[-~至到](\\d+(?:\\.\\d+)?))?";
  const each = [...t.matchAll(new RegExp(`(?:每次|1次)(?:服用|食用|口服|吃)?${n}(粒|片|袋|包|勺|滴|毫升)`, "g"))];
  const times = [...t.matchAll(new RegExp(`(?:每日|每天|1日|1天|日服)${n}次`, "g"))];
  const day = [...t.matchAll(new RegExp(`(?:每日|每天|1日|1天)(?:服用|食用|口服|吃)?${n}(粒|片|袋|包|勺|滴|毫升)`, "g"))];
  if (each.length + day.length !== 1 || times.length > 1) return null;
  const m = each[0] ?? day[0];
  const unit = (m[3] === "包" ? "袋" : m[3]) as Unit;
  const count = range(m[1], m[2]);
  const often = times[0] ? range(times[0][1], times[0][2]) : null;
  const way: Way = each[0] ? { unit, each: count, times: often, day: null } : often ? { unit, each: null, times: null, day: count } : count[1] === 1 ? { unit, each: [1, 1], times: [1, 1], day: null } : { unit, each: null, times: null, day: count };
  if (!fits(way.each, 60) || !fits(way.times, 6) || !fits(way.day, 60)) return null;
  const when: When | null = /空腹/.test(t) ? "empty" : /饭前|餐前/.test(t) ? "before" : /随餐|饭后|餐后|餐中|饭中|与餐/.test(t) ? "with" : /睡前/.test(t) ? "bed" : null;
  return { ways: [way], when };
}

/** "2 Softgel(s)", "0.25 mL [5 drops]": what the facts panel counts as one serving. Never how much to take. */
export function readServing(text: string): Serving[] {
  const t = text.toLowerCase().replace(/\(s\)|\(ies\)/g, "");
  TAKE.lastIndex = 0;
  return [...t.matchAll(TAKE)].filter((m) => !m[2] && Number(m[1]) > 0).map((m) => ({ n: Number(m[1]), unit: unitOf(m[3]) }));
}

const same = (a: Range | null, b: Range | null) => (!a && !b) || (!!a && !!b && a[0] === b[0] && a[1] === b[1]);
export const sameWay = (a: Way, b: Way) => a.unit === b.unit && same(a.each, b.each) && same(a.times, b.times) && same(a.day, b.day);
export const sameDirections = (a: Directions, b: Directions) => a.when === b.when && a.ways.length === b.ways.length && a.ways.every((w) => b.ways.some((o) => sameWay(w, o)));

/**
 * How many each time, when the label settles it. A label that only names a day's amount settles it when that is one serving:
 * "two soft gels daily" with a serving of two. Anything else is asked, never divided by us.
 */
export function eachOf(w: Way, serving: Serving | null): { n: number; times: number | null; fromDay: boolean } | null {
  if (w.each && w.each[0] === w.each[1]) return { n: w.each[0], times: w.times && w.times[0] === w.times[1] ? w.times[0] : null, fromDay: false };
  if (w.day && w.day[0] === w.day[1] && serving && serving.unit === w.unit && serving.n === w.day[0]) return { n: w.day[0], times: 1, fromDay: true };
  return null;
}

/* ---------- As one short code, for the file ---------- */

const LETTER: Record<Unit, string> = { 粒: "c", 片: "t", 袋: "p", 勺: "s", 滴: "d", 毫升: "m" };
const BACK = Object.fromEntries(Object.entries(LETTER).map(([u, l]) => [l, u as Unit]));
const WHEN: Record<When, string> = { with: "w", empty: "e", any: "a", before: "b", bed: "n" };
const WHENS = Object.fromEntries(Object.entries(WHEN).map(([k, l]) => [l, k as When]));
const put = (r: Range) => (r[0] === r[1] ? `${r[0]}` : `${r[0]}-${r[1]}`);
const take = (t: string): Range => { const [a, b] = t.split("-"); return range(a, b); };

/** "2c*1" two each time, once a day. "2c" two each time. "2c/" two in a day. */
export const encode = (d: Directions, serving: Serving | null): string =>
  `${d.ways.map((w) => (w.day ? `${put(w.day)}${LETTER[w.unit]}/` : `${put(w.each!)}${LETTER[w.unit]}${w.times ? `*${put(w.times)}` : ""}`)).join("|")};${d.when ? WHEN[d.when] : ""};${serving ? `${serving.n}${LETTER[serving.unit]}` : ""}`;

export function decode(code: string): { directions: Directions; serving: Serving | null } {
  const [ways, when, serving] = code.split(";");
  return {
    directions: {
      ways: ways.split("|").map((w): Way => {
        const [, n, l, day, times] = /^([\d.-]+)([a-z])(\/)?(?:\*([\d-]+))?$/.exec(w)!;
        return { unit: BACK[l], each: day ? null : take(n), times: times ? take(times) : null, day: day ? take(n) : null };
      }),
      when: WHENS[when] ?? null,
    },
    serving: serving ? { n: Number(serving.slice(0, -1)), unit: BACK[serving.slice(-1)] } : null,
  };
}
