// Words of Today that src/features/today/content.ts does not have. Everything else comes from there.
import type { DayPart } from "@/features/today/content";
import { hourPart, type HourPart } from "@/lib/daypart";

export const WEEKDAY_SHORT = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

/** One short line. 「咩」 appears once, on the all-done line. */
export function greeting2(part: DayPart, callName: string | null): string {
  const hello: Record<HourPart, string> = { morning: "早上好", noon: "中午好", afternoon: "下午好", evening: "晚上好", night: "夜深了" };
  if (part === "past") return "这一天记了这些";
  if (part === "future") return "这一天还没到";
  if (part === "done") return callName ? `${callName}，记好了，咩` : "今天记好了，咩";
  return callName ? `${callName}，${hello[part]}` : hello[part];
}

/** What the sheep on the date says, in the voice typeface. Only a morning has a word; at night above all it says nothing. */
const SHEEP_WORD: Partial<Record<HourPart, string>> = { morning: "早!" };

/** The greeting and the sheep's word at one time of day. */
export function helloAt(hhmm: string, callName: string | null): { greeting: string; word: string } {
  const part = hourPart(hhmm);
  return { greeting: greeting2(part, callName), word: SHEEP_WORD[part] ?? "" };
}

export const C = {
  sample: "示例",
  /* Counts are doses ("次"), the same unit as the Journal's line under the seven days. */
  planned: (n: number, times: number) => `今天 ${n} 次 · ${times} 个时段`,
  progress: (done: number, total: number) => `已记录 ${done} / ${total} 次`,
  nextAt: (label: string, time: string) => `${label} ${time}`,
  doneNext: (time: string) => `明天第一次 ${time}`,
  past: "想起什么，还可以补记或改。",
  future: "先看看安排，到那天再记。",
  nothingPlanned: "这一天的计划中没有需要服用的补剂。",
  earlier: "稍早",
  allRecorded: "都记了",
  count: (done: number, total: number) => `${done}/${total}`,
  countAria: (done: number, total: number) => `${total} 次里记了 ${done} 次`,
  expand: (label: string) => `展开${label}`,
  collapse: (label: string) => `收起${label}`,
  pending: "用量待核对",
  verify: "核对用量",
  dose: (n: number, unit: string) => `每次 ${n} ${unit}`,
  confirmBottle: "先确认瓶身信息",
  /** On the group whose time it is, by the clock and not by where the page is scrolled to. */
  now: "现在",
  ask: (name: string, what: string) => `${name}，${what}`,
  recorded: "已记录",
  /** Records everything still open in the group whose time it is. */
  allTaken: (n: number) => (n === 1 ? "吃好啦" : "都吃好啦"),
  amount: (n: number, unit: string, how: string) => `每次 ${n} ${unit} · ${how}`,
  open: (name: string) => `${name}，看说明和更多记法`,
  // Item sheet
  zoom: "放大看瓶子",
  labelHead: "瓶身怎么写",
  labelConfirmed: "你对着瓶身核对过",
  labelUnverified: "资料上写的，还没对过瓶身",
  verifyBottle: "核对瓶身",
  // A bottle whose label was hidden when it was added. "没认准" is the word of the first-time flow.
  unsure: "没认准",
  unsureHead: "先认一认瓶子",
  unsureAsk: "加进来的时候，标签被挡住了一部分。是这一瓶吗？",
  unsureYes: "是这一瓶",
  unsureNo: "不是，从单子里拿掉",
  unsureNote: "拿掉以后，以前记过的都还在。是别的补剂，到「我的手记」里再加。",
  unsureFirst: "先认准是不是这一瓶，再核对用量。",
  reviewAll: "和别的几样放在一起看",
  // Verify sheet. The same words as 核对瓶身 in the Journal (src/features/journal/Manage.tsx).
  verifyLead: "请照瓶身“服用方法”填写。这里只记录瓶身的说明，不提供用量建议。",
  verifyAmount: (unit: string) => `瓶身写每次几${unit}`,
  verifyBefore: (words: string) => `你之前写的是：${words}`,
  verifyCount: "瓶身写每次多少",
  verifyUnit: "单位",
  verifyFoods: { with: "随餐", empty: "空腹", any: "没有写" },
  verifyBadTyped: "请填写数量，并选择单位。",
  verifySaved: "已核对",
  eachTime: (amount: string, how: string) => `每次 ${amount}${how ? ` · ${how}` : ""}`,
  verifyFood: "瓶身写怎么吃",
  verifyConfirm: "已对照瓶身，确认",
  verifyBad: "数量请填整数。",
  verifyClose: "先不核对",
  manage: "到手记里管理这一样",
} as const;
