// Words of the calm Today that the current Today does not have. Everything else comes from @/features/today/content.
import type { DayPart } from "@/features/today/content";

export const WEEKDAY_SHORT = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

/** One short line. 「咩」 appears once, on the all-done line. */
export function greeting2(part: DayPart, callName: string | null): string {
  const hello = { morning: "早上好", afternoon: "下午好", evening: "晚上好" } as const;
  if (part === "past") return "这一天记了这些";
  if (part === "future") return "这一天还没到";
  if (part === "done") return callName ? `${callName}，记好了，咩` : "今天记好了，咩";
  return callName ? `${callName}，${hello[part]}` : hello[part];
}

export const C = {
  sample: "示例",
  /** What the sheep on the date says, mornings only. Set in the voice typeface. */
  sheepMorning: "早!",
  /* Counts are doses ("次"), the same unit as the Journal's line under the seven days. */
  planned: (n: number, times: number) => `今天 ${n} 次 · ${times} 个时段`,
  progress: (done: number, total: number) => `已记录 ${done} / ${total} 次`,
  nextAt: (time: string) => `下一次 ${time}`,
  doneNext: (time: string) => `明天第一次 ${time}`,
  past: "想起什么，还可以补记或改。",
  future: "先看看安排，到那天再记。",
  later: "接下来",
  earlier: "稍早",
  allRecorded: "都记了",
  count: (done: number, total: number) => `${done}/${total}`,
  countAria: (done: number, total: number) => `${total} 样里记了 ${done} 样`,
  expand: (label: string) => `展开${label}`,
  collapse: (label: string) => `收起${label}`,
  pending: "用量待核对",
  verify: "核对",
  verifyAria: (name: string) => `核对${name}的用量`,
  recorded: "已记录",
  amount: (n: number, unit: string, how: string) => `每次 ${n} ${unit} · ${how}`,
  open: (name: string) => `${name}，看说明和更多记法`,
  // Item sheet
  labelHead: "瓶身怎么写",
  labelConfirmed: "你对着瓶身核对过",
  labelUnverified: "资料上写的，还没对过瓶身",
  verifyBottle: "核对瓶身",
  // Verify sheet. The same words as 核对瓶身 in the Journal (src/features/journal/Manage.tsx).
  verifyLead: "拿着瓶子，照背面“服用方法”上写的填。这里只是抄下瓶身的话，不是给你定量。",
  verifyAmount: (unit: string) => `瓶身写每次几${unit}`,
  verifyFood: "瓶身写怎么吃",
  verifyConfirm: "我对着瓶身看过了，就是这样",
  verifyBad: "数量填一个整数就好。",
  verifyClose: "先不核对",
  manage: "到手记里管理这一样",
} as const;
