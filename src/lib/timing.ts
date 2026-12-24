// When a kind of supplement fits in the day, and why. Pure. It places a reminder: it sets no dose and promises no effect.
// The order in which reasons count is fixed (docs/INTELLIGENCE.md): what has to be kept apart, the confirmed words of the bottle,
// the time the person chose, what it is taken for, and only then few reminders.
// A study that gave capsules before bed says how it was done. It does not show that another time is worse, so such a time is offered, never required.
import type { Food, MomentId } from "./supplements.ts";
import type { When } from "./directions.ts";
import table from "./usual-times.json" with { type: "json" };

/** required: the bottle says so, confirmed. evidence: fits what was read, not a rule. preference: what the person takes it for. convenience: fewer reminders. */
export type TimingBasis = "required" | "evidence" | "preference" | "convenience";
export type Purpose = "sleep" | "calm" | "focus" | "relax" | "daily" | "unsure";
export type Aim = { moment: MomentId; reason: string; basis: TimingBasis };

type Source = { name: string; url: string };
type Timing = {
  /** Used only while no label and no product page said it. */
  rule?: { when: "with" | "bed"; reason: string };
  /** The purposes that have a time of their own. With them no time is right for everybody, so the person chooses: `hint` says between what. */
  asks?: { id: Purpose; label: string }[];
  hint?: string;
  /** What was read about the time of day and about meals, in short, for docs and tests. */
  note: string;
  sources: Source[];
};

const LPI = (name: string, path: string): Source => ({ name: `Linus Pauling Institute：${name}`, url: `https://lpi.oregonstate.edu/mic/${path}` });
const UNSURE = { id: "unsure", label: "暂时不确定" } as const;

/** One entry for every kind the app can name (src/lib/kinds.ts). No `rule` and no `asks`: nothing that was read decides its time. */
export const TIMING: Record<string, Timing> = {
  茶氨酸: {
    asks: [{ id: "sleep", label: "改善睡眠" }, { id: "calm", label: "白天放松" }, { id: "focus", label: "帮助专注" }, UNSURE],
    hint: "为了睡眠可以选睡前，白天放松可以选下午。",
    note: "In a small sleep trial the tablets were taken before sleep (known from search results; the full text was not opened). No other time was compared. No known interaction with food.",
    sources: [{ name: "Hidese 等，2019，Nutrients", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6836118/" }, { name: "MedlinePlus：Theanine", url: "https://medlineplus.gov/druginfo/natural/1053.html" }],
  },
  镁: {
    asks: [{ id: "sleep", label: "改善睡眠" }, { id: "relax", label: "放松身体" }, { id: "daily", label: "日常补充" }, UNSURE],
    hint: "为了睡眠可以选睡前，日常补充可以跟着饭吃。",
    note: "In a sleep trial with magnesium bisglycinate the capsules were taken 30 to 60 minutes before bed. No other time was compared. Two hours apart from bisphosphonates.",
    sources: [{ name: "Schuster 等，2025，Nature and Science of Sleep", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12412596/" }, LPI("Magnesium", "minerals/magnesium")],
  },
  褪黑素: { rule: { when: "bed", reason: "褪黑素一般在睡前吃，具体看瓶身。" }, note: "Taken before bedtime.", sources: [{ name: "NHS：How and when to take melatonin", url: "https://www.nhs.uk/medicines/melatonin/how-and-when-to-take-melatonin/" }] },
  维生素D: {
    rule: { when: "with", reason: "维生素 D 跟着有油的一餐，吸收更好。" }, note: "Absorbed better with a meal that contains fat. No time of day.",
    sources: [{ name: "Dawson-Hughes 等，2015", url: "https://pubmed.ncbi.nlm.nih.gov/25441954/" }],
  },
  叶黄素: { rule: { when: "with", reason: "叶黄素跟着有油的一餐，吸收更好。" }, note: "Carotenoids need fat in the meal. No time of day.", sources: [LPI("Carotenoids", "dietary-factors/phytochemicals/carotenoids")] },
  虾青素: { rule: { when: "with", reason: "虾青素跟着有油的一餐，吸收更好。" }, note: "Fat-soluble, taken with a meal, as its explanation in readings.ts says. No time of day.", sources: [{ name: "WebMD：虾青素", url: "https://www.webmd.com/vitamins/ai/ingredientmono-1063/astaxanthin" }] },
  辅酶Q10: { rule: { when: "with", reason: "辅酶 Q10 跟着有油的一餐，吸收更好。" }, note: "Fat-soluble, best absorbed with fat in a meal. No time of day.", sources: [LPI("Coenzyme Q10", "dietary-factors/coenzyme-Q10")] },
  钙: {
    rule: { when: "with", reason: "钙片大多随餐吃，具体看瓶身。" }, note: "Most forms with a meal, citrate at any time. Two hours apart from iron.",
    sources: [LPI("Calcium", "minerals/calcium"), { name: "MedlinePlus：Calcium Carbonate", url: "https://medlineplus.gov/druginfo/meds/a601032.html" }],
  },
  铁: {
    rule: { when: "with", reason: "铁剂随餐吃，胃会舒服一些。" }, note: "With food or right after a meal is easier on the stomach. Two hours apart from calcium.",
    sources: [LPI("Iron", "minerals/iron"), { name: "MedlinePlus：Iron Supplements", url: "https://medlineplus.gov/druginfo/meds/a682778.html" }],
  },
  益生菌: { note: "Sources disagree on food and on the time; the label of the strain decides.", sources: [{ name: "Cleveland Clinic：Best time to take probiotics", url: "https://health.clevelandclinic.org/best-time-to-take-probiotics" }] },
  锌: { note: "Two hours apart from some antibiotics. Nothing on the time of day.", sources: [LPI("Zinc", "minerals/zinc")] },
  氨糖: { note: "No known interaction with food. Nothing on the time of day.", sources: [{ name: "MedlinePlus：Glucosamine", url: "https://medlineplus.gov/druginfo/natural/807.html" }] },
  /* Nothing was read about these: the bottle decides, then what most labels say. */
  鱼油: { note: "No page read on the time of day. With food is what the product page says.", sources: [] },
  磷虾油: { note: "No page read on the time of day.", sources: [] },
  复合维生素: { note: "No page read on the time of day.", sources: [] },
  维生素C: { note: "No page read on the time of day.", sources: [] },
  维生素E: { note: "No page read on the time of day.", sources: [] },
  维生素K: { note: "No page read on the time of day.", sources: [] },
  维生素B族: { note: "No page read on the time of day.", sources: [] },
  维生素B12: { note: "No page read on the time of day.", sources: [] },
  叶酸: { note: "No page read on the time of day.", sources: [] },
  胶原蛋白: { note: "No page read on the time of day.", sources: [] },
  护肝片: { note: "No page read on the time of day.", sources: [] },
};

/** For everything else. The answer is the person's own note: no time follows from it. */
export const PURPOSES: { id: Purpose; label: string }[] = [{ id: "sleep", label: "改善睡眠" }, { id: "relax", label: "放松身体" }, { id: "focus", label: "帮助专注" }, { id: "daily", label: "日常补充" }, UNSURE];

/** The purposes that change its time. Empty for most. */
export const purposesFor = (kind: string | null): { id: Purpose; label: string }[] => (kind && TIMING[kind]?.asks) || [];

/* ---------- What decides the time ---------- */

/** bottle: checked by the person. label: a label in the public file that may be theirs. listing: the page of a product with the same name. */
export type Said = { when: When; by: "bottle" | "label" | "listing" };
/** choose: nothing that is known settles it. It gets no time before the person gives one. */
export type Rule = { when: "with" | "empty" | "bed" | "any" | "choose"; reason: string; basis: TimingBasis };

const WHO = { bottle: "瓶身写", label: "商品标签写", listing: "同名商品页面写" };
const WHEN = { with: "随餐吃", empty: "空腹吃", bed: "睡前吃", any: "什么时候吃都可以", before: "饭前吃" };
/** What most brands print, a hint for a product without a label in the file (scripts/dsld/usual_times.mjs). */
const USUAL = table.usual as Record<string, { when: "with" | "empty" | "bed" }>;
export const NO_RULE = "没有查到固定的时间，按你平时的习惯选。";

/**
 * The one rule for every supplement, in this order: what its bottle or label says, what was read about an ingredient. What most labels
 * of that ingredient say is only a hint: the person chooses. `usual`: whether it may be given, which it may not for a mixture that is only partly understood.
 * A new ingredient needs a line in a table. Nothing here knows a name.
 */
export function ruleFor(inside: { code: string; name: string }[], said: Said | null, usual = true): Rule {
  const basis: TimingBasis = said?.by === "bottle" ? "required" : "evidence";
  const words = said && `${WHO[said.by]}${WHEN[said.when]}`;
  const care = said?.by === "bottle" ? "。" : "，以瓶身为准。";
  if (said?.when === "before") return { when: "choose", basis, reason: `${words}，选最近的那一餐${care}` };
  if (said && said.when !== "any") return { when: said.when, basis, reason: words + care };
  const known = inside.map((x) => TIMING[x.name]);
  const rule = known.find((t) => t?.rule?.when === "bed")?.rule ?? known.find((t) => t?.rule)?.rule;
  const hint = known.find((t) => t?.hint)?.hint;
  if (!said && rule) return { when: rule.when, basis: "evidence", reason: rule.reason };
  if (hint) return { when: "choose", basis: "preference", reason: hint };
  if (said) return { when: "any", basis: "convenience", reason: words + care };
  /* Other products say so, not this one: a hint beside the choice, never a time. */
  const by = usual ? inside.find((x) => USUAL[x.code]) : undefined;
  if (by) return { when: "choose", basis: "convenience", reason: `仅供参考：同类产品的标签大多写${WHEN[USUAL[by.code].when]}。` };
  return { when: "choose", basis: "convenience", reason: NO_RULE };
}

/** `when`: the words of the bottle, confirmed by the person. `food`: what a product page says, unconfirmed. */
export type TimingInput = { kind: string | null; purpose?: Purpose; when?: When | null; food?: Food; medicines?: boolean };

/** The time a purpose speaks for, in one sentence: an offer, never a rule. null: this purpose has no time of its own. */
export function aimOf({ kind, purpose, when, food, medicines }: TimingInput): Aim | null {
  if (when === "bed" || !purpose || !purposesFor(kind).some((x) => x.id === purpose)) return null;
  const meal = when === "with" || when === "before";
  const ask = medicines ? "；正在吃药的话，时间先问药师。" : null;
  if (purpose === "sleep") {
    if (meal) return { moment: "evening", basis: "required", reason: `瓶身写跟着饭吃，所以先跟着晚饭${ask ?? "，离睡觉近一些。"}` };
    return { moment: "bedtime", basis: "evidence", reason: `为了睡眠，先放在睡前${ask ?? (!when && food === "with" ? "；商品页面写随餐，想跟饭吃就选晚饭后。" : "，可以改。")}` };
  }
  if (purpose === "relax") return when === "empty" ? null : { moment: "evening", basis: "preference", reason: `想放松身体，先跟着晚饭${ask ?? "，可以改。"}` };
  const empty = when === "empty" || (!when && food === "empty");
  if (purpose === "calm" && !meal) return { moment: "afternoon", basis: "preference", reason: `想在白天放松，先放在下午${ask ?? "，可以改。"}` };
  if (purpose === "focus") return { moment: empty ? "afternoon" : "morning", basis: "preference", reason: `想帮助专注，先放在白天${ask ?? "，可以改。"}` };
  return null;
}

/** Calcium takes away from iron. Read at the Linus Pauling Institute: two hours between them. */
export const APART: { kinds: [string, string]; reason: (other: string) => string; choose: string } = { kinds: ["铁", "钙"], reason: (other) => `和${other}分开吃，各跟一餐。`, choose: "铁和钙要分开吃，别选同一个时间。" };
