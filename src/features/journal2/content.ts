// Words of the calm Journal index. The sub-views keep the current Journal's own words.
export const J = {
  title: "我的手记",
  sample: "示例",
  about: "个人资料与作息",
  phoneReminder: "手机提醒",
  phoneReminderHow: "用日历",
  record: "服用记录",
  week: "这一周",
  seeRecords: "查看记录",
  month: (m: number) => `${m}月`,
  monthAria: (m: number) => `看 ${m} 月的整月记录，补记或改正`,
  /* Doses ("次"), the same unit and words as the summary on Today (src/features/today2/content.ts). */
  todayPlanned: (total: number) => `今天 ${total} 次`,
  todayRecorded: (done: number, total: number) => `今天已记录 ${done} / ${total} 次`,
  todayNone: "今天没有安排",
  list: "我的补剂",
  add: "添加",
  addAria: "添加一样补剂",
  empty: "这里还空着。添一样，手记就开张了。",
  pending: "用量待核对",
  paused: "提醒先停着",
  review: "值得再看一眼",
  archived: "收起来的",
  family: "家人共享",
  familyOff: "未开启",
  familyOn: (who: string) => `在和${who}分享`,
  familyNote: "家人留的话",
} as const;

export const BACK_TO_JOURNAL = "‹ 我的手记";
