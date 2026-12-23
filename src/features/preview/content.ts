// Sample strings for the component preview, taken from docs/design/system.html so the comparison is like for like.
import type { StripDay } from "@/components/ui";

export const WEEK: StripDay[] = [
  { weekday: "三", day: 16, mark: "complete" },
  { weekday: "四", day: 17, mark: "skipped" },
  { weekday: "五", day: 18, mark: "partial" },
  { weekday: "六", day: 19, mark: "unrecorded" },
  { weekday: "日", day: 20, mark: "none" },
  { weekday: "一", day: 21, mark: "complete" },
  { weekday: "今天", day: 22, mark: "partial", today: true },
];

export const LONG = {
  name: "氨基葡萄糖硫酸软骨素复合片（加强型）",
  latinName: "Glucosamine-Chondroitin MSM Complex",
  purpose: "关节软骨里本来就有的成分，资料说可能帮助关节活动得更顺一点，适不适合你要问药师。",
  how: "每天随早餐和晚餐各吃一次",
  source: "资料上写的，还没对过瓶身，下次拿到瓶子再核对",
};

export const SHEET = {
  title: "为什么随餐吃",
  body: "鱼油是油。吃饭时，身体才会放出消化油脂的胆汁和酶，鱼油这时候进来，更容易被吸收。",
  source: "来源：示例文字，待补出处。",
};

/** Literal class names, so Tailwind sees them. */
export const COLOURS = [
  { token: "--color-paper", cls: "bg-paper", use: "Page behind the screens" },
  { token: "--color-surface", cls: "bg-surface", use: "Every screen" },
  { token: "--color-ink", cls: "bg-ink", use: "All text, all lines" },
  { token: "--color-ink-soft", cls: "bg-ink-soft", use: "Meta text" },
  { token: "--color-line-soft", cls: "bg-line-soft", use: "Inner hairlines only" },
  { token: "--color-butter", cls: "bg-butter", use: "Today: due now" },
  { token: "--color-blue", cls: "bg-blue", use: "Journal" },
  { token: "--color-pink", cls: "bg-pink", use: "Articles" },
  { token: "--color-sage", cls: "bg-sage", use: "Rest and done" },
];

export const SCALE = [
  { token: "--text-meta", cls: "font-ui text-meta", sample: "下一次提醒 14" },
  { token: "--text-small", cls: "font-ui text-small", sample: "三 四 五 15" },
  { token: "--text-latin", cls: "type-latin", sample: "Vol. 1 — No. 12" },
  { token: "--text-body", cls: "font-ui text-body", sample: "正文 17px，行距 1.5。" },
  { token: "--text-lede", cls: "type-latin text-lede", sample: "4 样，3 个时间。" },
  { token: "--text-tab", cls: "font-display text-tab font-black", sample: "我的手记" },
  { token: "--text-name", cls: "font-display text-name font-black", sample: "鱼油" },
  { token: "--text-head", cls: "font-display text-head font-black", sample: "这一周" },
  { token: "--text-day", cls: "font-display text-day lining-nums", sample: "16 22" },
  { token: "--text-name-now", cls: "font-display text-name-now font-black", sample: "综合维生素" },
  { token: "--text-amount", cls: "font-display text-amount font-black lining-nums", sample: "2" },
  { token: "--text-time", cls: "font-display text-time font-black tracking-time lining-nums", sample: "08:30" },
  { token: "--text-amount-now", cls: "font-display text-amount-now font-black lining-nums", sample: "1" },
  { token: "--text-section-no", cls: "font-display text-section-no lining-nums", sample: "1" },
  { token: "--text-index", cls: "font-display text-index font-black tracking-index lining-nums", sample: "01" },
];
