// Every string on Today. Warm, spoken, never scolding. 「咩」 appears once, on the all-done line.
import type { ItemStatus } from "@/lib/intake";
import { UNKNOWN } from "@/lib/day";
import type { HourPart } from "@/lib/daypart";

export const MONTHS = ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];
export const WEEKDAYS_ZH = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
export const WEEKDAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export type DayPart = HourPart | "done" | "past" | "future";

/** Two short lines, at most six characters each, so the headline never wraps on a 390pt phone. */
export function greeting(part: DayPart, callName: string | null): [string, string] {
  if (part === "past") return ["这一天，", "记了这些。"];
  if (part === "future") return ["这一天", "还没到。"];
  if (callName) {
    return {
      morning: [`${callName}，早饭`, "吃过了吗？"],
      noon: [`${callName}，中午`, "歇一会儿吧。"],
      afternoon: [`${callName}，下午`, "歇一会儿吧。"],
      evening: [`${callName}，晚饭`, "吃过了吗？"],
      night: [`${callName}，`, "夜深了。"],
      done: [`${callName}，今天的`, "记好了，咩。"],
    }[part] as [string, string];
  }
  return {
    morning: ["早上好。", "早饭吃了吗？"],
    noon: ["中午好。", "歇一会儿吧。"],
    afternoon: ["下午好。", "歇一会儿吧。"],
    evening: ["晚上好。", "晚饭吃了吗？"],
    night: ["夜深了。", "早点歇着。"],
    done: ["今天的，", "记好了，咩。"],
  }[part] as [string, string];
}

export const T = {
  setup: "还没设置？从添加第一样开始",
  sampleData: "示例数据",
  prevDay: "前一天",
  nextDay: "后一天",
  backToday: "回到今天",
  dayNav: "换一天看",
  nextReminder: "下一次提醒",
  nextPlain: "下一次",
  now: "现在",
  tomorrow: "明天第一次",
  viewing: "在看",
  subNone: (n: number, times: number) => `今天有 ${n} 样，分 ${times} 个时间。慢慢来。`,
  subSome: (done: number, left: number) => `记了 ${done} 次，还有 ${left} 次。不急。`,
  subDone: (time: string) => `今天的都记下了。明天第一次是 ${time}。`,
  subPast: "这一天的记录。想起什么，还可以补上或改。",
  subFuture: "先看看安排。到了那天再记。",
  sourceUnverified: "资料上写的，还没对过瓶身",
  why: "为什么吃它",
  later: "过会儿再提醒",
  thisTime: "这一次",
  skip: "今天不吃",
  skipPast: "那天没吃",
  unsure: "不确定吃没吃",
  takenLabel: "吃了，记一下",
  snoozed: (time: string) => `好，${time} 再提醒。`,
  snoozedTonight: "今晚不再提醒了，想起来随时来记。",
  notScheduled: "这一天，安排还没开始。",
  // The simulated reminder. Title, body and the snooze words come from src/lib/reminders.ts.
  simKicker: "模拟提醒",
  simNote: "只在这一页里，手机不会响",
  simAria: "模拟提醒，不是真的通知",
  simClose: "收起",
  snoozeTitle: "过会儿再提醒",
  snoozeLead: (label: string) => `${label}的这几样，什么时候再叫你？`,
  snoozeSim: "到点以后，提醒会出现在这一页里。手机不会响：真的通知还没做出来。",
  snoozeNone: "这个时间今天提醒过几次了，不再提醒。先放着，想起来再记。",
  snoozeLate: (quiet: string) => `${quiet} 以后不提醒，过会儿就来不及叫你了。先放着，想起来随时来记。`,
  snoozeLateOk: "好，今晚不用提醒了",
  snoozeOff: "提醒现在关着，所以到点不会叫你。先放着，想起来再记。",
  snoozeTurnOn: "打开提醒",
  snoozeCancel: "先不用",
  edited: "补记",
  toldAsk: "与正在用的药有关，先问药师",
  askPharmacist: (n: number) => `有 ${n} 件事要问药师`,
  photo: (name: string) => `放大看${name}的瓶子`,
  photoClose: "点一下，或按 Esc 关上",
  undoAsk: (what: string) => `这条记的是「${what}」。记错了可以改。`,
  undoAskAt: (what: string, at: string) => `${at} 记的「${what}」。记错了可以改。`,
  undo: "撤销这条",
  keep: "留着",
  toTaken: "改成吃了",
  periodDone: (label: string) => `${label}的，都记好了。`,
  familyNote: "家人留的话",
  tipKicker: "今天懂一点",
  endSummary: (n: number, times: number) => `${n} 样，${times} 个时段。`,
  endToday: "今天就这些。没记的不算漏，想起来再记。",
  endDone: (time: string) => `今天的都记下了，这一页留着随时看。明天第一次是 ${time}。`,
  endPast: "这一天就这些。没记的不算漏，只是没记。",
  endFuture: "到了那天，再一样一样记。",
  empty: "现在没有在吃的。到「我的手记」里可以加。",
  // Explanation sheet
  sheetLead: "三十秒看懂",
  source: "来源",
  readAll: "读完整的一篇",
  pharmacistHead: "带去问药师的事",
  uncheckedSource: "这条依据的瓶身信息还没核对",
  // A supplement the person typed in: nothing was looked up, and every line says so.
  unknownPurpose: UNKNOWN.purpose,
  unknownSheet: "它是做什么的、怎么吃、和别的能不能一起，这里都不知道，也不会替你猜。吃没吃，照常可以记。",
  unknownAsk: UNKNOWN.questions,
  unknownAmount: "吃多少",
  unknownManage: "到手记里改名字、换时间",
  noPicture: "没有图片",
  unplaced: UNKNOWN.unplaced,
  unplacedLead: "时间由你来定。选一个，它就排进今天。",
  place: (name: string) => `${name}放在什么时候`,
  more: (perDay: number, left: number) => `每天 ${perDay} 次，还差 ${left} 次没选时间。`,
  enough: (n: number) => `先只排 ${n} 次`,
  // Unsure sheet
  unsureTitle: "不确定吃没吃？",
  unsureLast: "上一次记下的：",
  unsureNone: "这一样还没有记过。",
  unsureBody: "想不起来很正常。记成「不确定」就好，我不会替你猜，也不会替你补一条。",
  unsureAsk: "要不要再做什么，这里不给建议；拿不准就问问药师。",
  unsureMark: "记成不确定",
  unsureTaken: "想起来了，吃过了",
  unsureCancel: "先不记",
};

export const MARK_WORD = { taken: "吃了", skipped: "没吃", unsure: "不确定" } as const;

/** The word over the next time. "提醒" only when one will really appear at that time. */
export const nextLabel = (time: string, remindersOn: boolean, quietAfter: string) => (remindersOn && time < quietAfter ? T.nextReminder : T.nextPlain);

/** The small word above a name. An item with no record is never called missed. */
export const KICKER: Partial<Record<ItemStatus, string>> = {
  due: "现在",
  overdue: "稍早的，还没记",
  unrecorded: "没记",
};
export const KICKER_SNOOZED = "稍后";
