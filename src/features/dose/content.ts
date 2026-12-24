// Words of the amount: what a label says, what the person takes, and how to find out. Used in setup, on Today and in the Journal.
import type { AdviceSource, Choice, FromLabel } from "@/lib/label-directions";
import type { Range, Way, When } from "@/lib/directions";
import type { Food } from "@/lib/supplements";
import type { Unit } from "@/lib/typed-amount";

const num = (r: Range) => (r[0] === r[1] ? `${r[0]}` : `${r[0]} 到 ${r[1]}`);
export const WHEN_SHORT: Record<When, string> = { with: "随餐吃", empty: "空腹吃", any: "随不随餐都可以", before: "饭前吃", bed: "睡前吃" };

/** What the label says, in one line. With `each`, how it comes out for one time. */
export function sayWay(way: Way, each: Choice["each"], when: When | null): string {
  const parts = each ? [`每次 ${each.n} ${way.unit}`, each.times ? `每天 ${each.times} 次` : way.times ? `每天 ${num(way.times)} 次` : ""]
    : way.each ? [`每次 ${num(way.each)} ${way.unit}`, way.times ? `每天 ${num(way.times)} 次` : ""] : [`每天 ${num(way.day!)} ${way.unit}`];
  return [...parts, when ? WHEN_SHORT[when] : ""].filter(Boolean).join("，");
}

export const foodOf = (when: When | null): Food => (when === "with" || when === "empty" ? when : "any");

/** "随餐吃", "饭前吃 · 一天 2 次": beside a checked amount. What was on the label counts only while the person takes what it says. `once`: every time of the day has its own row already. `perDay`: what the person said. */
export function howOf(food: Food, from: FromLabel | null, once = false, perDay?: number): string {
  const label = from?.same ? from : null;
  const when = label?.when && label.when !== "any" ? WHEN_SHORT[label.when] : food === "any" ? "" : WHEN_SHORT[food];
  const times = once ? null : perDay ? [perDay, perDay] as Range : label?.way.times;
  return [when, times && times[1] > 1 ? `一天 ${num(times)} 次` : ""].filter(Boolean).join(" · ");
}

export const D = {
  suggested: "标签建议",
  photo: "照片上读到",
  same: "和我的瓶子一致",
  edit: "修改",
  other: "不是这个产品",
  now: (amount: string) => `现在记的是：每次 ${amount}`,
  // What the label leaves open, said in one line each
  fromDay: (way: Way) => `标签原话是“每天 ${num(way.day!)} ${way.unit}”，没写分几次，这里按一次吃完记。`,
  also: (line: string) => `标签还写了：${line}。`,
  /** Not compared with the bottle yet: said, never planned. */
  twice: (n: string) => `标签写每天 ${n} 次。和瓶子对上后，每次都会单独排时间、单独提醒。`,
  /** The label leaves it open: once, until the person says otherwise. */
  range: (n: string) => `标签写每天 ${n} 次。先排 1 次，要多排就点“修改”。`,
  tooMany: "这里一天最多排 4 次。",
  times: (r: Range) => num(r),
  emptyAt: (label: string) => `标签写空腹吃，现在排在“${label}”，时间可以再调。`,
  howMany: "你每次吃几粒？",
  howManyOf: (unit: Unit) => (unit === "粒" ? "你每次吃几粒？" : `你每次吃几${unit}？`),
  // Which bottle
  which: "先确认是哪一款",
  whichNote: "这几款写的用量不一样。照瓶身正面选。",
  guess: "是这一瓶吗？",
  yes: "是这一瓶",
  no: "不是",
  none: "都不是，或看不出来",
  // Nothing found
  nothing: "没有查到这一瓶的服用说明。",
  serving: (n: number, unit: string, facts: string) => `正面写每 ${n} ${unit}含${facts}。这是一份的含量，不等于该吃几${unit}。`,
  shoot: "拍一下瓶身背面",
  byHand: "手动填写",
  later: "以后再说",
  // Reading the back
  fetching: (p: number) => `第一次使用，正在下载识读工具，${p}%`,
  reading: (p: number) => `正在读瓶身上的字，${p}%`,
  stop: "取消",
  local: "照片只在这台设备上识读，不上传，也不保存。",
  unclear: "没读清服用方法。靠近一点、避开反光再拍一张，或手动填写。",
  noNumber: "读到了这一段，但没认准每次吃多少。请照着瓶身填。",
  failed: "识读工具没有打开，可能是网络断了。",
  again: "再拍一张",
  // By hand
  form: "我每次吃多少",
  formLead: "照瓶身“服用方法”填。平时吃的和标签不一样，就填平时吃的。",
  labelSays: (line: string) => `标签写：${line}`,
  before: (words: string) => `你之前写的是：${words}`,
  count: "每次",
  unit: "单位",
  perDay: "每天几次",
  timesOf: (n: number) => `${n} 次`,
  food: "怎么吃",
  foods: { with: "随餐", empty: "空腹", any: "没有写" } as Record<Food, string>,
  bad: "数量请填整数。",
  badTyped: "请填写数量，并选择单位。",
  badTimes: "请选择每天几次。",
  differs: "和标签写的不一样。可以这样记，拿不准就问药师。",
  save: "就这样记",
  saved: "已确认",
  back: "返回",
  // Where it comes from
  source: "资料来源",
  from: (s: AdviceSource): string => (s.kind === "dsld" ? `美国 NIH 标签库 ${s.labelId} 号，${s.year} 年录入${s.offMarket ? "，资料标为停售" : ""}` : s.kind === "maker" ? `${s.name}，${s.readOn} 查看` : `${s.on} 拍的瓶身背面`),
  alike: (n: number) => `同一产品另有 ${n} 份标签，写法相同。`,
  version: "标签会改版。以你手上这一瓶为准。",
  oneServing: (n: number, unit: string) => `成分表按 ${n} ${unit}一份计算。这是计量单位，不是服用建议。`,
  open: "看这份标签",
  // In setup
  head: "每次吃几粒",
  lead: "这是从产品标签查到的，和瓶子对一下就好。以后再核对也可以。",
  leadNone: "标签资料里没查到，可以拍瓶身背面。以后再补也可以。",
  looking: "正在查标签…",
  unloaded: "标签资料没有打开，可能是网络断了。",
  retry: "再试一次",
  pick: "选一下是哪一款",
  pickCount: "选每次吃几粒",
  noneRow: "没查到服用说明",
  change: "改",
} as const;
