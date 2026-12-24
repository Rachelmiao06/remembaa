// Text and settings of the first-time flow.
import type { MomentId } from "@/lib/supplements";
import type { Tri } from "@/lib/schedule";
import type { State } from "@/lib/store";

export const STEPS = ["who", "photo", "confirm", "meds", "why", "life", "handoff", "review", "extras"] as const;
export type StepId = (typeof STEPS)[number];

export const isStep = (v: string | null): v is StepId => (STEPS as readonly string[]).includes(v ?? "");

/** How far along the hairline each step sits, 0 to 1. */
export const progressOf = (step: StepId) => (STEPS.indexOf(step) + 1) / STEPS.length;

export const TRI: { value: Tri; label: string }[] = [
  { value: "no", label: "没有" },
  { value: "yes", label: "有" },
  { value: "unsure", label: "不确定" },
];

export const MOMENT_LABEL: Record<MomentId, string> = {
  morning: "早上，跟着早饭",
  afternoon: "下午，两餐之间",
  evening: "晚上，跟着晚饭", bedtime: "睡前",
};

export const SAMPLE_PHOTO = "/assets/supplements/group.jpg";

/** "你" or what the person calls the one they care about. */
export function subject(s: State): string {
  return s.who === "other" ? s.callName.trim() || "TA" : "你";
}

export const COPY = {
  sample: "示例数据",
  back: "返回",
  brand: { name: "记得咩", mark: "？", tagline: "记得吃，也记得有人惦记你。" },
  who: {
    title: "这是给谁用的？",
    sub: "只影响称呼和提醒的口气。之后随时能改。",
    self: "我自己",
    selfSub: "我来拍，我来记。",
    other: "我关心的人",
    otherSub: "我帮 TA 排好，TA 自己记。",
    callLabel: "你平时怎么叫 TA？",
  },
  photo: {
    title: "把在吃的拍给我看",
    sub: "瓶子正面朝前，排成一排，一张合照就行。",
    frame: "所有瓶子排成一排",
    pick: "拍照或选一张",
    again: "换一张",
    sample: "用示例照片试试",
    byName: "不拍照，直接写名字",
    local: "照片只留在这部手机上，不上传；刷新页面它就不在了。",
    honest: "说实话：原型还不会真的认照片。不管选哪一张，下一步都用 5 个示例瓶子来演示。",
    next: "下一步",
  },
  confirm: {
    sub: "名字可以直接改。用量是资料上查到的，还没对过瓶身，所以都标着未核对。",
    uncertain: "标签被挡住了一部分，没认准。是这一瓶吗？",
    uncertainOk: "拿不准也可以先往下走，它会一直标着未核对。",
    yes: "是这个",
    remove: "拿掉",
    back: "拍背面",
    backDone: "背面已拍",
    backWhy: "背面的说明是核对用量的依据。照片只留在这部手机上；原型不会读它，正式版由人来对。",
    edit: "改用量",
    checked: "我对着瓶身看过，是这个数",
    source: "资料上写的，还没对过瓶身",
    add: "少了一样？写个名字",
    addPlaceholder: "比如：钙片",
    waiting: "等人核对",
    waitingNote: "有人对着说明核对之后，才会排进一天里。",
    empty: "先留下一样，或者写一个名字。",
    next: "下一步",
  },
  meds: {
    title: "问一件和药有关的事",
    why: "只用来挑出哪些保健品要带去问药师。答案留在这部手机上。",
    skipNote: "跳过也可以。那样和药物的关系就没有核对，每一条提醒都会留着。",
    skip: "跳过这一题",
    thinner: "在吃抗凝药吗？比如华法林。",
    bp: "在吃降压药吗？",
    left: "现在还没核对的：",
  },
  why: {
    title: "最初为什么开始吃它？",
    why: "知道缘由，手记里的解释会更贴近你。不答的话，手记只讲通用的内容，别的不受影响。",
    skipAll: "都先不答",
    none: "先不答",
  },
  life: {
    title: "一般几点吃饭？",
    why: "写着“随餐吃”的那几样，会跟着这两顿饭走。别的不用问。",
    breakfast: "早饭",
    dinner: "晚饭",
    skips: "不怎么吃早饭",
    skipsNote: "那就都不放在早饭后。",
    next: "下一步",
  },
  handoff: {
    title: "有人会对着说明核对一遍",
    body: "正式版里，这一步由人来做，可能要等一等。原型里马上就好，用的是示例。",
    lines: ["认瓶子，读说明", "找出要问药师的事", "排进一天里"],
    next: "下一步",
  },
  review: {
    flex: "可以调",
    must: "有讲究",
    adjust: "调一调",
    overlapTitle: "成分对照",
    askTitle: "带去问药师",
    noProof: "没查到问题，不等于一起吃没问题。拿不准的，带着瓶子问药师。",
    start: "就这样开始",
    moveTitle: "放在什么时候",
    amountTitle: "每次吃多少",
    fixed: "时间是照商品页面写的吃法排的，还没对过瓶身，这里先不调。",
  },
  extras: {
    title: "排好了。还有三件小事",
    sub: "都不急，以后在手记里随时能弄。",
    later: "以后再说",
    remind: "到点提醒我",
    remindNote: "说实话：真正的通知还没做出来，手机不会响。勾上以后，到点打开“今天”，页面里会有一条模拟提醒。",
    share: "请家人一起看",
    shareNote: "只有你勾了才算数。原型里不会真的发给任何人。",
    shareLabel: "想请谁？",
    sharePlaceholder: "比如：女儿",
    noteSelf: "给自己留一句问候",
    noteOther: "留一句话",
    noteWhere: "会留在“我的手记”里；记完一个时间的那几样，也会在今天那一页看到。只存在这部手机上。",
    notePlaceholder: "比如：今天也慢慢来。",
    done: "去今天",
  },
  add: {
    title: "再加一样",
    sub: "拍一张，或者直接写名字。",
    honest: "原型认不出照片，所以还请写一下名字。有人对着说明核对之后，它才会排进一天里。",
    name: "它叫什么？",
    submit: "加上",
    waitingTitle: "等人核对的",
    done: "回到手记",
  },
} as const;
