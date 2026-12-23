// Words and small helpers of the Journal. Nothing here sets a dose or says a combination is safe.
import type { LiteracyKind } from "@/lib/literacy";
import type { IntakeMark } from "@/lib/intake";
import type { Tri } from "@/lib/schedule";
import type { ItemLifecycle } from "@/lib/profile";

export type View =
  | { name: "index" }
  | { name: "article"; id: string; fromUrl?: boolean }
  | { name: "calendar" }
  | { name: "about" }
  | { name: "family" };

export const T = {
  title: "我的手记",
  kicker: "吃什么 · 为什么 · 怎么吃",
  back: "‹ 我的手记",
  editAbout: "改一改关于我",
  sample: "示例数据",
  week: "这一周",
  openMonth: "看整个月",
  list: "我的补剂",
  read: "读这一篇",
  openItem: "看这一样",
  unplaced: "还没排时间",
  add: "添加一样",
  addLabel: "它叫什么",
  addHint: "照瓶子上的名字写。我们不会去查它，也不替它排时间；加上以后你来选。",
  addPlaceholder: "比如：辅酶Q10",
  addSubmit: "加上",
  addCancel: "先不加",
  addEmpty: "先写个名字。",
  unverifiedAmount: "用量待核对",
  /** The same names as the rows of the index (src/features/journal2/content.ts). */
  about: "个人资料与作息",
  family: "分享给家人",
  paused: "提醒先停着",
  remove: "删除此补剂",
  removeAsk: (name: string) => `确定删除“${name}”？删除后，“今天”和提醒中不再显示。已有的服用记录会保留，可在月历中查看。`,
  removeYes: "删除",
  removeNo: "取消",
  removed: "此补剂已删除，服用记录仍保留在下方。",
  putBack: "重新添加",
  archivedHead: "收起来的",
  archivedNote: "不在每天的安排里了，记录都还在。",
  familyKicker: "家人的话",
  familyEmpty: "这里留给家人的一句话。还空着，不着急。",
  tagline: "记得吃，也记得有人惦记你。",
  familyOpen: "家人和分享",
  reviewHead: "需要重新查看",
  reviewNote: "用药的回答或近况已更改，以下补剂需要咨询的内容可能有变化。",
  reviewOne: "用药的回答或近况已更改，下方“咨询医生或药师”中的内容可能有变化。",
  reviewDone: "已查看",
} as const;

/** The small label in front of every paragraph of an article. */
export const KIND_SHORT: Record<LiteracyKind, string> = {
  body: "生理作用",
  evidence: "研究依据",
  label: "标签信息",
  schedule: "安排依据",
  uncertain: "尚不确定",
};

export const MARK_LABEL: Record<IntakeMark, string> = { taken: "吃了", skipped: "没吃", unsure: "不确定" };
export const MARKS: IntakeMark[] = ["taken", "skipped", "unsure"];

export const MOMENT_LABEL: Record<string, string> = { morning: "早上", afternoon: "下午", evening: "晚上" };

export const ABOUT = {
  lead: "更改将自动保存，内容仅保存在本机。",
  who: "你在为谁管理补剂？",
  self: "自己",
  other: "家人",
  name: "怎么称呼",
  nameNote: "用于问候和提醒。留空则不使用称呼。",
  nameHint: "例如：妈妈",
  names: ["妈妈", "妈咪", "爸爸"],
  size: "文字大小",
  sizes: [{ id: "standard", label: "标准" }, { id: "large", label: "大" }, { id: "larger", label: "特大" }],
  data: "数据",
  backup: "备份与恢复",
  notBackedUp: "还没有备份",
  meals: "用餐时间",
  mealsNote: "随餐服用的补剂将根据用餐时间安排。",
  skips: "通常不吃早餐",
  breakfast: "早餐",
  dinner: "晚餐",
  schedule: "当前安排",
  more: "健康与提醒",
  filled: "已填写",
  empty: "未填写",
  on: "已开启",
  off: "未开启",
  show: "显示",
  tips: "今天懂一点",
  tipsNote: "每天在“今天”页面显示一条补剂知识。",
} as const;

export const HEALTH = {
  title: "用药与健康状况",
  lead: "选填。用于列出需要咨询医生或药师的问题，不会更改服用安排。内容仅保存在本机，不会共享给家人。",
  meds: "当前用药",
  clear: "清除",
  unanswered: "未填写",
  answered: "需要咨询的问题列在各补剂的页面中。未列出不代表没有风险。",
  gapAll: "尚未填写，因此没有核对补剂与药物之间的相互影响。",
  gapSome: (what: string) => `尚未核对补剂与${what}之间的相互影响。`,
  thinner: "抗凝药",
  bp: "降压药",
  review: "查看需要留意的项目",
} as const;

/** Words of the reminder settings and the reminder preview. Title and body of a reminder come from src/lib/reminders.ts. */
export const REMIND = {
  title: "服用提醒",
  inApp: "应用内提醒",
  honest: "仅在打开应用时显示，暂不支持系统通知。",
  phone: "手机日历提醒",
  phoneNote: "试用功能，将服用时间添加到手机日历。",
  how: "提醒方式",
  quietLabel: "此时间后不再提醒",
  privacy: "隐藏补剂名称",
  privacyNote: "避免他人从提醒中看到服用内容。",
  previewTitle: "下一条提醒",
  previewLead: "预览，不会实际发送。",
  previewNone: "目前没有需要提醒的安排。",
  when: (day: "today" | "tomorrow", time: string) => `${day === "today" ? "今天" : "明天"} ${time}`,
} as const;

export const TRI_LABEL: Record<Tri, string> = { no: "否", yes: "是", unsure: "不确定" };
export const TRIS: Tri[] = ["no", "yes", "unsure"];

export const LIFECYCLE_LABEL: Record<ItemLifecycle, string> = { active: "服用中", paused: "暂停", archived: "已停用" };
export const LIFECYCLES: ItemLifecycle[] = ["active", "paused", "archived"];

export const MED_QUESTIONS = [
  { key: "meds", ask: "目前是否服用处方药？", why: "部分补剂可能与药物相互影响。" },
  { key: "thinner", ask: "是否服用抗凝药（如华法林）？", why: "鱼油、维生素 K 等成分可能与抗凝药有关。" },
  { key: "bp", ask: "是否服用降压药？", why: "部分补剂可能与降压药有关。" },
] as const;

/** Whether to go on taking it is never answered here: when to ask, and what. */
export const CONTINUE = {
  head: "咨询时可以问什么",
  lead: "是否需要继续服用，请由医生或药师判断。",
  whenHead: "适合咨询的时机",
  when: ["体检或复诊时", "新开或更换药物时", "服用数月后，想确认是否仍有需要时"],
  askHead: "可以这样问",
  ask: (name: string) => [`按我目前的饮食和身体情况，还有必要服用${name}吗？`, "它与我正在服用的药物和其他补剂同时服用，需要注意什么？", "如果继续服用，多久后需要再次咨询？"],
};

/** The page of one supplement. */
export const ITEM = {
  use: "服用管理",
  learn: "补剂说明",
  tabs: "页面内容",
  schedule: "服用安排",
  time: "服用时间",
  amount: "每次用量",
  perDay: "每日次数",
  times: (n: number) => `${n} 次`,
  how: "服用方式",
  none: "未安排",
  unread: "尚未核实",
  unreadNote: "服用数量和方式尚未核实，请以瓶身背面为准。",
  checked: "已与瓶身核对",
  unchecked: "以上信息来自公开资料，尚未与瓶身核对。",
  paused: "已暂停，“今天”和提醒中不显示。",
  archived: "已停用，“今天”和提醒中不显示。",
  must: "未与瓶身核对。",
  flexible: "此时间仅为方便安排，可以调整。",
  tentative: "此时间为暂定，请在核对瓶身后确认。",
  moment: "服用时段",
  momentNote: "仅调整记录和提醒的时间，不改变用量。",
  momentFirst: "选择时段后，才会出现在“今天”和提醒中。",
  fixed: "此补剂的时段不可调整。",
  check: "与瓶身核对",
  checkOpen: "核对用量和服用方式",
  checkLocked: "请先确认是否为这一瓶，再核对用量。",
  checkLead: "请对照瓶身背面的“服用方法”填写。这里只记录标签内容，不提供用量建议。",
  look: (names: string) => `同时查看成分表（Supplement Facts）中的${names}含量，并填写在下方。`,
  panel: "成分表",
  panelLead: "照着瓶身背面的成分表（Supplement Facts）填写。只填看得清的，没有填写的仍为待核对。",
  panelServing: (unit: string) => `每份数量（Serving Size，${unit}）`,
  panelAmount: (name: string, unit: string) => `每份${name}（${unit}）`,
  panelUnits: { mg: "毫克", mcg: "微克" },
  panelBadServing: "每份数量请填写 1 至 20 之间的整数。",
  panelBad: (name: string) => `${name}请填写大于 0 的数字，不清楚可以留空。`,
  panelNone: "请至少填写一项含量。",
  panelSave: "保存成分含量",
  panelSaved: "已保存，会用于“我的补剂搭配”。",
  panelClear: "清除填写的含量",
  panelOpen: "未填写",
  panelDone: "已填写",
  labelAmount: (unit: string) => `瓶身标注的每次用量（${unit}）`,
  labelFood: "瓶身标注的服用方式",
  checkBad: "请填写 1 至 20 之间的整数。",
  checkSave: "确认与瓶身一致",
  checkSaved: "已保存，与瓶身核对一致。",
  ask: "咨询医生或药师",
  overlap: "成分重复与总量",
  overlapNone: "已读取的成分中，没有与其他补剂重复或需要对照的项目。未读取的成分不在其中。",
  overlapAlso: (names: string) => `同时含有：${names}`,
  overlapTyped: (names: string) => `未包括${names}，因为暂无成分资料。`,
  gapNote: "填写用药情况",
  records: "个人记录",
  started: "开始服用时间",
  why: "服用原因",
  status: "服用状态",
  statusActive: "按安排显示在“今天”和提醒中。",
  statusPaused: "“今天”和提醒中暂不显示，可随时恢复。是否停用药物，请咨询医生。",
  statusArchived: "“今天”和提醒中不再显示，历史记录会保留。如需恢复，选择“服用中”。",
  newBottle: "更换为新的一瓶",
  newBottleNote: "新瓶的标签可能不同，需要重新核对。",
  newBottleDone: "已标记为待核对。",
  history: "服用记录",
  historyNone: "暂无记录。",
  historyAll: (n: number) => `查看全部 ${n} 条`,
  historyCalendar: "在月历中补记或修改",
  notReviewed: "内容尚未经药师审阅。",
  sources: (n: number) => `参考资料 ${n} 份。`,
  noArticle: "暂无此补剂的说明。",
  typed: "自行添加",
  typedLead: "暂无此补剂的资料，因此不提供作用、用量或相互影响的说明。请以瓶身标签和药师意见为准。",
  typedAmount: "以瓶身为准",
  typedAmountNote: "由你填写，未经核对。",
  typedAsk: "尚未查阅此补剂与药物的关系，请携带瓶身咨询药师。未列出问题不代表没有需要注意的事项。",
  typedOverlap: "暂无成分资料，无法与其他补剂对照。",
  edit: "编辑名称和用量",
  name: "名称",
  nameNote: "修改名称不影响已有记录。",
  nameSave: "保存名称",
  nameEmpty: "名称不能为空。",
  nameTaken: "已有同名补剂，请使用其他名称。",
  nameSaved: "名称已保存。",
  amountLabel: "瓶身标注的用量（选填）",
  amountHint: "例如：每次 1 粒，每日 1 次",
  missing: "未找到此补剂",
  missingLead: "它可能已被删除。请返回“我的手记”查看其他补剂。",
} as const;

const NUM = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];

export function zhNum(n: number): string {
  if (n <= 10) return NUM[n];
  if (n < 20) return `十${NUM[n - 10]}`;
  return `${NUM[Math.floor(n / 10)]}十${n % 10 ? NUM[n % 10] : ""}`;
}

/** 08:00 → 八点, 18:30 → 六点半. Twelve-hour, because the meal already says which half of the day. */
export function zhClock(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return hhmm;
  const hour = h > 12 ? h - 12 : h;
  return `${hour === 2 ? "两" : zhNum(hour)}点${m === 0 ? "" : m === 30 ? "半" : `${zhNum(m)}分`}`;
}

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];

export function partsOf(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return { y, m, d, weekday: WEEKDAYS[new Date(y, m - 1, d).getDay()] };
}

export const WEEKDAY_ROW = ["一", "二", "三", "四", "五", "六", "日"];

/** 12.16 */
export function dotDate(date: string): string {
  const { m, d } = partsOf(date);
  return `${m}.${String(d).padStart(2, "0")}`;
}

export function zhDate(date: string): string {
  const { m, d, weekday } = partsOf(date);
  return `${m}月${d}日 星期${weekday}`;
}

/** The time a record carries, or null when it was added on a later day without a time. */
export function recordTime(date: string, at: string): string | null {
  const t = new Date(at);
  if (Number.isNaN(t.getTime())) return null;
  const p = (n: number) => String(n).padStart(2, "0");
  const local = `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}`;
  return local === date ? `${p(t.getHours())}:${p(t.getMinutes())}` : null;
}

export function durationText(months: number | null): string {
  if (months === null) return "";
  if (months === 0) return "这个月刚开始";
  if (months < 12) return `吃了 ${months} 个月`;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return m ? `吃了 ${y} 年 ${m} 个月` : `吃了 ${y} 年`;
}
