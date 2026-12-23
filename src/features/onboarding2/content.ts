// Text, steps and type classes of the revised first-time flow (/onboarding).
import { ALREADY_LISTED } from "@/lib/store";

export const STEPS = ["add", "photo", "products", "you", "routine"] as const;
export type StepId = (typeof STEPS)[number];
export const isStep = (v: string | null): v is StepId => (STEPS as readonly string[]).includes(v ?? "");

/**
 * Type scale of this flow, in rem so larger system text scales it.
 * Faces by role, as everywhere: the logo keeps its serif, times are numerals, names and headings are Medium,
 * the tagline is in the sheep's hand. The routine has its own compact rows in this type.
 */
export const TYPE = {
  wordmark: "font-brand text-[3.375rem] leading-none font-black [@media(max-height:700px)]:text-[2.625rem]", // 54px, 42px on a short screen
  pitch: "font-voice text-[1.3125rem] leading-[1.4] font-normal", // 21px
  h1: "font-name text-[1.6875rem] leading-[1.25] font-medium", // 27px
  question: "font-name text-[1.1875rem] leading-[1.35] font-medium", // 19px
  body: "font-body text-[1.0625rem] leading-[1.5] font-normal", // 17px
  secondary: "font-body text-[0.9375rem] leading-[1.45] font-normal text-ink-soft", // 15px
  meta: "font-body text-[0.875rem] leading-[1.4] font-normal text-ink-soft", // 14px
  button: "font-body text-[1.0625rem] leading-none font-medium", // 17px
  time: "font-numeral text-[1.4375rem] leading-none font-medium lining-nums", // 23px
  name: "font-name text-[1.125rem] leading-[1.3] font-medium", // 18px
} as const;

export const COPY = {
  back: "返回",
  stage: (n: number) => `第 ${n} 步，共 3 步`,
  last: "最后看一眼",
  add: {
    brand: "记得咩",
    mark: "？",
    pitch: ["记得吃，", "也记得有人惦记你。"],
    steps: ["拍下瓶身", "照着添加", "排进一天"],
    stepsLabel: "拍下瓶身，照着添加，再排进一天",
    // The one line that says what a photo does today: nothing is recognised, it only helps to copy the name
    demo: "演示版还不会认瓶子，照片不出手机。",
    primary: "拍下瓶身，照着添加",
    album: "从相册选",
    manual: "手动添加",
    sample: "看示例演示",
  },
  photo: {
    title: "照着这张添加",
    sub: "演示版还不会认瓶子，名字要你自己找。这张照片没有存，刷新就没了。",
    /* After a reload, when the photo is gone. */
    goneTitle: "照着瓶子添加",
    goneSub: "刚才那张没有存，已经没了。演示版还不会认瓶子，名字要你自己找。",
    alt: "你刚选的照片",
    tip: "瓶身正面最大的那行字，多半就是名字。",
    manual: "照着瓶子添加",
    again: "换一张",
    sample: "看示例演示",
  },
  manual: {
    title: "添加你的补剂",
    sub: "知道多少填多少，只知道是鱼油也行。",
    photoAlt: "你拍的瓶子，照着找",
    photoTip: "照着你拍的这张找。",
    search: "搜索品牌、产品或成分",
    clear: "清空搜索",
    kinds: "不知道牌子？先选种类",
    help: "什么都不清楚？拍下瓶身，照着找",
    // Results
    kindSub: "只记种类，哪一瓶以后再说",
    samples: "有图片，用量待核对",
    labels: "公开标签资料，没对过你这一瓶",
    count: (n: number | null) => (n ? `${n} 粒装` : ""),
    year: (y: number) => `${y} 年的标签`,
    offMarket: "资料标为停售",
    more: (n: number) => `还有 ${n} 样，多打几个字会更准。`,
    nothing: "手边的资料里没有它，照样能记。",
    byName: (q: string) => `找不到？手动添加「${q}」`,
    addOf: (name: string) => `添加${name}`,
    already: "已添加",
    // Confirming the bottle
    confirmSample: "和你手上这瓶一样吗？",
    confirmLabel: "没有图片。牌子和名字，和你手上这瓶一样吗？",
    yes: "一样，加上",
    unsure: (kind: string) => `说不准，先记「${kind}」`,
    no: "不是这瓶",
    // The list
    added: (n: number) => `已添加 ${n} 样`,
    kindRow: "只知道种类，用量照瓶身",
    typedRow: "你自己写的，用量照瓶身",
    labelRow: "标签资料，没对过瓶身",
    rename: (name: string) => `给${name}改名`,
    renameField: "新名字",
    remove: (name: string) => `移除${name}`,
    saidAdded: (name: string) => `加上了：${name}`,
    saidRenamed: (name: string) => `改成了：${name}`,
    saidRemoved: (name: string) => `拿掉了：${name}`,
    saidListed: `${ALREADY_LISTED}要是另一瓶，换个名字再加。`,
    empty: "还没添加。不知道牌子也行，先选个种类。",
    none: "先添加一样",
    next: (n: number) => `下一步，安排这 ${n} 样`,
  },
  /** One more, from the Journal. */
  more: {
    title: "再加一样",
    sub: "知道多少填多少，加上就在单子里。",
    added: "刚加上的",
    when: "放在什么时候？不急，以后再选也行。",
    done: "回到我的手记",
  },
  products: {
    title: "是这几瓶吗？",
    sub: (n: number) => `示例清单 · ${n} 样`,
    rename: (name: string) => `${name}的名字`,
    inList: "在单子里",
    notInList: "没算进去",
    uncertain: "标签被挡住了，是这一瓶吗？",
    yes: "是",
    no: "不是",
    removed: (name: string) => `${name}拿掉了。是别的补剂？从下面再加。`,
    add: "还有别的？再加一样",
    remove: "移除",
    empty: "至少留一样。",
    none: "先选一样",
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
    summary: (n: number, times: number) => (times > 0 ? `${n} 样，${times} 个时段。` : `${n} 样，时间还没选。`),
    notDose: "时间是照商品页面和饭点排的；吃多少，以瓶身为准。",
    notDoseTyped: "吃多少，以瓶身为准。",
    // The pharmacist block, directly under the title
    askCount: (n: number) => `有 ${n} 件事建议问药师`,
    askNone: "目前没有要特别问药师的事",
    overlapCount: (n: number) => `${n} 种成分重叠`,
    /** When some of them are in one product only, and it is the number that wants a look. */
    compareCount: (n: number) => `${n} 种成分要对照`,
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
    typedUnknown: (names: string[]) => `${names.join("、")}：我们还没查过。带着瓶子问药师。`,
    typedTitle: "你自己加的",
    unplaced: "还没排",
    unplacedSub: "我们不清楚这几样怎么吃，不替你排。选个时间就放进去。",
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
