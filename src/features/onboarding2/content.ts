// Text, steps and type classes of the revised first-time flow (/onboarding-2).
export const STEPS = ["add", "products", "you", "routine"] as const;
export type StepId = (typeof STEPS)[number];
export const isStep = (v: string | null): v is StepId => (STEPS as readonly string[]).includes(v ?? "");

/**
 * Type scale of this flow, in rem so larger system text scales it.
 * Serif (font-display) is used for the wordmark only. The routine has its own compact rows in this type.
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
  time: "font-ui text-[1.4375rem] leading-none font-semibold lining-nums", // 23px
  name: "font-ui text-[1.125rem] leading-[1.3] font-medium", // 18px
} as const;

export const COPY = {
  back: "返回",
  stage: (n: number) => `第 ${n} 步，共 3 步`,
  last: "最后看一眼",
  more: "下面还有",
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
    sample: "不拍，用示例试试",
  },
  products: {
    title: "是这几瓶吗？",
    sub: (n: number) => `示例清单 · ${n} 样`,
    subManual: (n: number) => (n === 0 ? "还是空的。输入第一样的名字。" : `你输入的 · ${n} 样`),
    demoSample: "原型还不会认照片，下面是 5 样示例。",
    demoOwn: "还认不了你的照片，先用 5 样示例代替。照片不出这台手机。",
    photoAlt: "你刚选的照片",
    rename: (name: string) => `${name}的名字`,
    inList: "在单子里",
    notInList: "没算进去",
    uncertain: "标签被挡住了，是这一瓶吗？",
    yes: "是",
    no: "不是",
    removed: (name: string) => `${name}拿掉了。是别的补剂？用下面的「添加其他补剂」。`,
    add: "添加其他补剂",
    addLabel: "补剂名字",
    addPlaceholder: "比如：钙片",
    addSubmit: "加上",
    typed: "资料里没有，时间你来定",
    remove: "移除",
    empty: "至少留一样。",
    none: "先选一样",
    noneManual: "先输入一样",
    next: (n: number, pending: number) => (pending > 0 ? `确认 ${n - pending} 样，${pending} 样待定` : `确认这 ${n} 样`),
  },
  you: {
    title: "安排你的一天",
    who: "给谁用？",
    self: "自己",
    other: "家人",
    call: "平时怎么叫 TA？",
    meals: "平时几点吃饭？",
    breakfast: "早饭",
    dinner: "晚饭",
    skips: "不怎么吃早饭",
    on: "是",
    off: "不是",
    meds: (who: string) => `${who === "你" ? "" : who}在吃医生开的药吗？`,
    medsOpen: "不答也行，要问药师的事会全部留着。",
    because: { thinner: (names: string[]) => `单子里有${names.join("和")}`, bp: (names: string[]) => `${names.join("和")}可能让血压降低` },
    thinner: "在吃抗凝药吗？比如华法林",
    bp: "在吃降压药吗？",
    next: "查看计划草稿",
  },
  routine: {
    title: (who: string) => `${who}的一天`,
    sub: "先排个草稿。用量以瓶身为准，时间可以挪。",
    adjust: "调整",
    close: "收起",
    flex: "可以调",
    must: "商品页面写的",
    count: (n: number) => `${n} 样`,
    food: { with: "随餐吃", empty: "空腹吃", any: "饭前饭后都行" },
    summary: (n: number, times: number) => `${n} 样，${times} 个时间。`,
    notDose: "时间是照商品页面和饭点排的；吃多少，以瓶身为准。",
    notDoseTyped: "吃多少，以瓶身为准。",
    // The pharmacist block, directly under the title
    askCount: (n: number) => `有 ${n} 件事建议问药师`,
    askNone: "目前没有要特别问药师的事",
    overlapCount: (n: number) => `${n} 种成分重叠`,
    related: (who: string) => `和${who}的回答有关`,
    others: "其他",
    overlap: "成分对照",
    noProof: "没查到问题，不等于一起吃没问题。拿不准的，带着瓶子问药师。",
    noProofShort: "没查到问题，不等于一起吃没问题。",
    // What the answers changed, in one line
    changed: {
      lead: (who: string) => `按${who}的回答：`,
      skipped: (n: number) => (n > 0 ? `还没答用药的问题，${n} 件事都先留着。` : "还没答用药的问题。"),
      noMeds: "没在吃药，要问的先收起来了",
      first: (meds: string[], n: number) => `在吃${meds.join("和")}，有关的 ${n} 件排在最前`,
      dropped: (meds: string[], n: number) => `没在吃${meds.join("和")}，少了 ${n} 件`,
      unsure: (n: number) => `有 ${n} 件拿不准，先留着`,
      noBreakfast: "不怎么吃早饭，随餐的放到了晚饭后",
    },
    med: { thinner: "抗凝药", bp: "降压药", meds: "药" },
    // Typed items: the app knows nothing about them
    typedUnknown: (names: string[]) => `${names.join("、")}：资料里没有，什么都没查过。带着瓶子问药师。`,
    typedTitle: "自己输入的",
    unplaced: "还没排",
    unplacedSub: "这几样资料里没有，不替你排。选个时间就放进去。",
    pick: (name: string) => `${name}放在什么时候`,
    typedAmount: "吃多少照瓶身",
    typedReason: "时间是你选的。",
    unsure: "没认准",
    unsureFirst: "先认准是不是这一瓶，再核对用量。",
    start: "就这样开始",
    when: "放在什么时候",
    fixed: "时间是照商品页面写的吃法排的，还没对过瓶身，这里先不调。",
    amount: "实际每次吃多少",
    less: "少一点",
    more: "多一点",
    checked: "对过瓶身，是这个数",
    checkedOn: "对过了",
    checkedOff: "还没对",
    record: "记的是实际吃的量，不是建议。拿不准就问药师。",
  },
} as const;
