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
  family: "家人共享",
  shareDaily: "每天记了几次",
  paused: "提醒先停着",
  removeHead: "从单子里拿掉",
  remove: "删掉这一样",
  removeAsk: (name: string) => `把“${name}”从单子里删掉？以后“今天”和提醒里不再有它。以前记过的都留着，月历里还看得到。`,
  removeYes: "删掉",
  removeNo: "先留着",
  removed: "这一样已经从单子里删掉了。以前记过的都还在下面。",
  putBack: "放回单子里",
  archivedHead: "收起来的",
  archivedNote: "不在每天的安排里了，记录都还在。",
  familyKicker: "家人的话",
  familyEmpty: "这里留给家人的一句话。还空着，不着急。",
  tagline: "记得吃，也记得有人惦记你。",
  familyOpen: "家人和分享",
  reviewHead: "这几样值得再看一眼",
  reviewNote: "你改过用药的回答或近况，要带去问的内容可能变了。在它们各自的“带去问药师”里，也在“我的补剂搭配”里。",
  reviewOne: "你改过用药的回答或近况。这一篇的“带去问药师”，或“我的补剂搭配”里要问的，可能变了。",
  reviewDone: "看过了",
} as const;

/** The small label in front of every paragraph of an article. */
export const KIND_SHORT: Record<LiteracyKind, string> = {
  body: "身体里的作用",
  evidence: "研究怎么说",
  label: "瓶身写的",
  schedule: "这份安排选的",
  uncertain: "还不确定",
};

export const MARK_LABEL: Record<IntakeMark, string> = { taken: "吃了", skipped: "没吃", unsure: "不确定" };
export const MARKS: IntakeMark[] = ["taken", "skipped", "unsure"];

export const MOMENT_LABEL: Record<string, string> = { morning: "早上", afternoon: "下午", evening: "晚上" };

/** Words of the reminder settings and the reminder preview. Title and body of a reminder come from src/lib/reminders.ts. */
export const REMIND = {
  honest: "这里的提醒只在“今天”那一页里，手机不会响。",
  phone: "让手机日历来提醒",
  phoneNote: "想让手机到点提醒，就把时间加进日历。还在试，先试一次看看。",
  off: "现在关着，页面里也不提醒。",
  privacyHead: "提醒上写什么",
  privacyOff: "写上名字",
  privacyOn: "不写名字",
  privacyNote: "选“不写名字”，提醒上只有一句“该看看今天的安排啦”，旁边的人看不出是什么。",
  quietLabel: "晚上几点以后不提醒",
  quietHint: "到了这个时间，当天就不再提醒。没记的就先放着。",
  preview: "预览提醒",
  previewTitle: "下一条提醒的样子",
  previewLead: "这是预览，不会真的发通知。到点的时候，它出现在“今天”那一页里。",
  previewNormal: "写上名字",
  previewPrivate: "不写名字",
  previewNow: "现在选的",
  previewNone: "现在没有在吃的，所以没有提醒。",
  when: (day: "today" | "tomorrow", time: string) => `${day === "today" ? "今天" : "明天"} ${time}`,
} as const;

export const TRI_LABEL: Record<Tri, string> = { no: "没有", yes: "有", unsure: "不确定" };
export const TRIS: Tri[] = ["no", "yes", "unsure"];

export const LIFECYCLE_LABEL: Record<ItemLifecycle, string> = { active: "照常", paused: "先停一停提醒", archived: "不吃了，收起来" };
export const LIFECYCLES: ItemLifecycle[] = ["active", "paused", "archived"];

export const GOALS = ["睡得好一点", "骨头和关节", "精神好一点", "心血管", "皮肤和头发", "日常保养"];

export const MED_QUESTIONS = [
  { key: "meds", ask: "现在有没有在吃医生开的药？", why: "有些补剂和药会互相影响。知道了，才能把该问药师的事列出来。" },
  { key: "thinner", ask: "有没有在吃抗凝药（比如华法林）？", why: "鱼油、维生素 K 这类成分和抗凝药的关系，值得先问药师。" },
  { key: "bp", ask: "有没有在吃降压药？", why: "资料提到有的补剂可能和降压药有关，所以单独问一句。" },
] as const;

export const CONTINUE = {
  head: "要不要继续吃",
  lead: "这件事这里回答不了，也不该由一个小应用来回答。它适合带去问医生或药师。",
  whenHead: "什么时候问",
  when: ["下次体检或复诊的时候", "医生新开了药，或者换了药的时候", "吃了几个月，想知道还需不需要的时候"],
  askHead: "可以这样问",
  ask: (name: string) => [`按我现在的饮食和身体情况，${name}还有必要吃吗？`, `它和我在吃的药、别的补剂放在一起，有要注意的吗？`, `如果继续吃，隔多久该再来问一次？`],
};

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
