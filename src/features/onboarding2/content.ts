// Text, steps and type classes of the revised first-time flow (/onboarding-2).
export const STEPS = ["add", "products", "you", "routine"] as const;
export type StepId = (typeof STEPS)[number];
export const isStep = (v: string | null): v is StepId => (STEPS as readonly string[]).includes(v ?? "");

/**
 * Type scale of this flow, in rem so larger system text scales it.
 * Serif (font-display) is used for the wordmark only; the routine reuses Today's own components.
 */
export const TYPE = {
  wordmark: "font-display text-[2.625rem] leading-none font-black", // 42px
  pitch: "font-ui text-[1.6875rem] leading-[1.4] font-normal", // 27px
  h1: "font-ui text-[1.6875rem] leading-[1.25] font-semibold", // 27px
  question: "font-ui text-[1.1875rem] leading-[1.35] font-medium", // 19px
  body: "font-ui text-[1.0625rem] leading-[1.5] font-normal", // 17px
  secondary: "font-ui text-[0.9375rem] leading-[1.45] font-normal text-ink-soft", // 15px
  meta: "font-ui text-[0.875rem] leading-[1.4] font-normal text-ink-soft", // 14px
  button: "font-ui text-[1.0625rem] leading-none font-medium", // 17px
} as const;

export const COPY = {
  back: "返回",
  stage: (n: number) => `第 ${n} 步，共 3 步`,
  demo: { tag: "演示", line: "原型还不会认照片，先用 5 样示例演示。照片不上传。" },
  add: {
    brand: "记得咩",
    mark: "？",
    pitch: ["弄懂每一瓶，", "记得每一次。"],
    steps: ["拍一张", "认出每一瓶", "排进一天"],
    stepsLabel: "拍一张合照，认出每一瓶，再排进一天",
    primary: "拍下你的补剂",
    album: "从相册选",
    manual: "手动输入",
    sample: "先看看示例",
  },
  products: {
    title: "核对补剂",
    sub: (n: number) => `示例清单 · ${n} 样`,
    photoAlt: "补剂合照",
    rename: (name: string) => `${name}的名字`,
    uncertain: "标签被挡住了，是这一瓶吗？",
    yes: "是",
    no: "不是",
    add: "添加其他补剂",
    addLabel: "补剂名字",
    addPlaceholder: "比如：钙片",
    addSubmit: "加上",
    waiting: "待核对",
    remove: "移除",
    empty: "至少留一样。",
    next: (n: number) => `确认这 ${n} 样`,
  },
  you: {
    title: "安排你的一天",
    who: "给谁用？",
    self: "自己",
    other: "家人",
    call: "怎么称呼家人？",
    meals: "平时几点吃饭？",
    breakfast: "早饭",
    dinner: "晚饭",
    skips: "不怎么吃早饭",
    meds: (who: string) => `${who === "你" ? "" : who}在吃医生开的药吗？`,
    medsOpen: "不答也行，要问药师的事会全部留着。",
    because: (names: string[]) => `单子里有${names.join("和")}`,
    thinner: "在吃抗凝药吗？比如华法林",
    bp: "在吃降压药吗？",
    next: "查看计划草稿",
  },
  routine: {
    title: (who: string) => `${who}的一天`,
    sub: "草稿。用量还没对过瓶身，都可以调。",
    adjust: "调整",
    flex: "可以调",
    must: "说明要求",
    summary: (n: number, times: number) => `${n} 样，${times} 个时间。`,
    waiting: (names: string[]) => `${names.join("、")}还没核对，先不排。`,
    notDose: "时间按说明和两顿饭排，不是给你定的量。",
    overlap: "有重叠的成分",
    ask: "带去问药师",
    noProof: "没查到问题，不等于一起吃没问题。拿不准的，带着瓶子问药师。",
    start: "就这样开始",
    sheetClose: "好了",
    when: "放在什么时候",
    fixed: "说明对时间有要求，挪不了。",
    amount: "每次吃多少",
    less: "少一点",
    more: "多一点",
    checked: "对过瓶身，是这个数",
    record: "记的是实际吃的量，不是建议。拿不准就问药师。",
  },
} as const;
