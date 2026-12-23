// How a plan and one of its days read. Facts the person confirmed, put into words; never an instruction to take or stop.
import type { DayMarkKind } from "@/components/ui";
import type { DayState, PlanTurn, ScheduleRule, ScheduleSource } from "@/lib/plan-schedule";
import { cycleDay, dayState, lastDay, nextActive } from "@/lib/plan-schedule";

const WEEK = ["日", "一", "二", "三", "四", "五", "六"];
/** Monday first, as in the months. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;
export const weekName = (d: number) => `周${WEEK[d]}`;

/** 12月30日, with the year when it is not this one. */
export function md(date: string, today?: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return `${today && !today.startsWith(String(y)) ? `${y}年` : ""}${m}月${d}日`;
}

export const SOURCE_NAME: Record<ScheduleSource, string> = { me: "自己确定", clinician: "医嘱", label: "瓶身标签" };

export function ruleText(r: ScheduleRule, today?: string): string {
  switch (r.kind) {
    case "daily": return r.unsure ? "每天，服用多久暂未确定" : "每天";
    case "weekdays": return `每${WEEK_ORDER.filter((d) => r.days.includes(d)).map((d, i) => (i ? WEEK[d] : weekName(d))).join("、")}`;
    case "fixed": return `每天，${md(r.start, today)}至${md(r.end, today)}`;
    case "cycle": return `服用 ${r.on} 天，暂停 ${r.off} 天，${r.cycles === null ? "持续循环" : `共 ${r.cycles} 个周期`}`;
    case "as-needed": return "需要时服用";
    case "unknown": return "日程待确认";
  }
}

/** Where `today` stands in the plan, or null when there is nothing to add to the rule itself. */
export function standing(r: ScheduleRule, today: string): string | null {
  const c = cycleDay(r, today);
  const next = nextActive(r, today);
  if (c) return c.part === "active" ? `第 ${c.cycle} 个周期，服用第 ${c.day} / ${c.of} 天` : `暂停第 ${c.day} / ${c.of} 天${next ? `，${md(next, today)}继续` : ""}`;
  const st = dayState(r, today);
  if (st === "before" && next) return `${md(next, today)}开始`;
  if (st === "off" && next) return `今天不在计划内，下次为${md(next, today)}`;
  const last = lastDay(r);
  if (st === "done" && last) return `已于${md(last, today)}结束`;
  return null;
}

/** Why something is not planned on a day. `held`: paused by hand, with no day of return. */
export const REST: Record<Exclude<DayState, "active"> | "held", string> = {
  pause: "周期暂停", off: "当天不在计划内", before: "计划尚未开始", done: "计划已结束", "as-needed": "需要时服用", unconfirmed: "日程待确认", held: "已暂停",
};

export const TURN: Record<PlanTurn["what"] | "review" | "ask", string> = {
  start: "计划开始", pause: "开始暂停", resume: "暂停结束，继续服用", end: "计划最后一天", review: "咨询医生或药师", ask: "确认是否恢复服用",
};

export const MARK_KIND: Record<DayMarkKind, string> = { complete: "全部记录", partial: "部分记录", skipped: "未服用", unrecorded: "未记录", none: "无安排" };

export const EDIT = {
  open: "设置服用日程",
  change: "更改服用日程",
  confirmFirst: "日程待确认，确认前不会提醒。",
  kind: "多久服用一次？",
  kinds: { daily: "每天", weekdays: "每周固定几天", fixed: "固定期限", cycle: "周期服用", "as-needed": "需要时服用", unknown: "暂不确定" },
  unsureAsk: "哪一点还不确定？",
  unsureLong: "服用多久",
  unsureDays: "哪几天服用",
  unsureLongNote: "先按每天安排，之后可随时设置结束日期。",
  unsureDaysNote: "确认日程之前，不会安排或提醒。",
  asNeededNote: "不会提醒，也不会计为未记录。需要时可在“今天”中记录。",
  weekdays: "每周哪几天？",
  start: "开始日期",
  end: "结束日期",
  on: "连续服用（天）",
  off: "暂停（天）",
  cycleNote: "请按医嘱或瓶身标签填写。应用不会建议周期长短。",
  repeat: "循环次数",
  endless: "持续循环",
  counted: "指定次数",
  count: "共几个周期",
  source: "依据",
  review: "咨询日期（选填）",
  reviewNote: "计划咨询医生或药师的日期，不是暂停或结束日期。",
  preview: "日程预览",
  previewNone: "填写完整后，这里会显示月历预览。",
  save: "确认并保存",
  cancel: "取消",
  effect: "从今天起生效，之前的记录和计划保持不变。",
  needSource: "请选择依据。",
  problems: {
    days: "请选择至少一天。", start: "请填写开始日期。", end: "请填写结束日期。", "end-before-start": "结束日期不能早于开始日期。",
    on: "请填写连续服用的天数（1 至 365）。", off: "请填写暂停的天数（1 至 365）。", cycles: "请填写周期数（1 至 99）。",
  },
  saved: "日程已保存。",
  history: "计划变更",
  since: (date: string) => `${date}起`,
  heldSpan: (from: string, to?: string) => (to ? `${from}至${to}` : `${from}起`),
  legendActive: "服用",
  legendPause: "暂停",
  legendEnd: "结束日",
  legendReview: "咨询日",
} as const;

export const PLANS = {
  title: "记录与计划",
  tabs: { records: "记录", plans: "计划" },
  back: "我的手记",
  prev: "上个月",
  next: "下个月",
  legend: "图例",
  period: "经期",
  planned: "已安排",
  pick: "选择日期，可查看、补记或修改。",
  futureDay: "这一天尚未到来，以下为计划。",
  nothing: "这一天没有安排。",
  beforeStart: "这一天早于开始使用的日期，没有安排。",
  rest: "当天不服用",
  addRecord: "补记",
  clear: "清除记录",
  time: "服用时间",
  addedLater: "补记",
  chart: "本月安排",
  chartNote: "每行是一种补剂，横向为一个月的日期。",
  ahead: "即将到来",
  aheadNone: "未来 90 天内没有暂停、咨询或结束日期。",
  current: "进行中",
  waiting: "日程待确认",
  waitingNote: "已保留在“今天”中，确认之前不会提醒。",
  daily: "每天",
  other: "其他安排",
  allDaily: (n: number) => `这 ${n} 种都是每天服用`,
  held: "已暂停",
  ended: "已结束",
  heldSince: (date: string) => `${date}起暂停`,
  askOn: (date: string) => `，${date}询问是否恢复`,
  empty: "还没有添加补剂。",
  periodRow: "记录经期（选填）",
  periodNote: "仅自己可见，不会更改服用计划。",
} as const;

/** Asked where a supplement is added. */
export const DAYS = {
  title: "哪几天服用？",
  sub: "选填。未确认的不会提醒。按周、按周期或有期限的安排，可稍后在“服用计划”中设置。",
  all: "全部每天服用",
  rest: "其余都是每天服用",
  of: (name: string) => `${name}哪几天服用`,
  kinds: { daily: "每天", "as-needed": "需要时", unknown: "还没定" },
} as const;

export const NOTES = {
  confirmTitle: "请确认服用日程",
  confirmBody: (n: number) => `有 ${n} 种补剂还没有确认哪几天服用，确认之前不会提醒。`,
  confirm: "确认日程",
  waiting: (n: number) => `${n} 种补剂的日程待确认，暂不提醒`,
  resumeTitle: (name: string) => `${name}仍处于暂停状态`,
  resumeBody: (since: string, askOn: string) => `你于${since}暂停，并选择在${askOn}确认是否恢复。`,
  resume: "恢复服用",
  stay: "继续暂停",
  ok: "知道了",
  see: "查看计划",
  today: "计划提醒",
  restHead: "今天不需要记录",
  recordOnce: "记录一次",
  askOnLabel: "到时询问我（选填）",
  askOnNote: "到了这一天，会询问你是否恢复。不会自动恢复，也不会提醒服用。",
} as const;

export const PERIOD = {
  head: "经期记录",
  note: "选填，仅自己可见。不会预测日期，也不会更改服用计划和提醒。",
  start: "开始日期",
  end: "结束日期（可稍后填写）",
  add: "添加经期",
  save: "保存",
  cancel: "取消",
  remove: "删除",
  ongoing: "结束日期未填写",
  setEnd: "填写结束日期",
  clinician: "医生的说明（选填）",
  clinicianNote: "原样保存，应用不会据此更改服用计划。",
  about: "与在用补剂相关的提示",
  iron: "如果经量明显变化，请开启下方选项，会列出需要咨询医生的问题。",
  noneFound: "已查阅的资料中，没有关于月经与在用补剂的具体说明。这不代表没有影响，如有疑问请咨询医生或药师。",
  dropAsk: "取消选择会删除已记录的经期和说明。确定删除吗？",
  dropYes: "删除",
  problems: { start: "请填写开始日期。", end: "结束日期不能早于开始日期。", future: "不能填写今天之后的日期。", overlap: "与已有记录的日期重叠。" },
} as const;
