// Text, steps and type classes of the revised first-time flow (/onboarding).
import { DRAWN } from "@/lib/drawn";
import { ALREADY_LISTED } from "@/lib/store";
import { isSetupStep, type SetupStep } from "@/lib/resume";

export type StepId = SetupStep;
export const isStep = isSetupStep;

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
    steps: ["拍下瓶身", "对着瓶子加", "排进一天"],
    stepsLabel: "拍下瓶身，对着瓶子添加，再排进一天",
    // The one line that says what a photo does: it is read here, it can be wrong, and she decides
    demo: "照片不出手机。识读结果由你核对，你说了算。",
    primary: "拍下瓶身",
    album: "从相册选",
    manual: "手动添加",
    sample: "看示例演示",
    restore: "从备份恢复",
  },
  photo: {
    title: "照片里有哪几瓶？",
    sub: "照片仅在本机处理，不上传。标签正对镜头、字迹清楚时更容易读出。",
    /* After a reload, when the photo is gone. */
    goneTitle: "照着瓶子添加",
    goneSub: "刚才的照片没有保存。可以重新拍一张，或照着瓶身手动添加。",
    tip: "瓶身正面最大的一行字，通常就是名称。",
    manual: "手动添加",
    on: (n: number) => `已添加 ${n} 种，查看清单`,
    again: "换一张",
    sample: "看示例演示",
  },
  manual: {
    title: "添加你的补剂",
    sub: "知道多少填多少，只知道种类也可以。",
    photoAlt: "你拍的瓶子，照着找",
    photoTip: "可以对照这张照片查找。",
    search: "搜索品牌、产品或成分",
    clear: "清空搜索",
    kinds: "不确定品牌？先选种类",
    help: "拍瓶身",
    byCode: "扫条形码",
    byCodeNote: "拍下条形码，查找对应的标签资料",
    byText: "粘贴瓶身文字",
    byTextNote: "已经用相机复制了文字时使用",
    // Results
    kindSub: "先记种类，具体产品以后再补",
    samples: DRAWN ? "图片为示意图，用量待核对" : "有图片，用量待核对",
    labels: "公开标签资料，未与你这一瓶核对",
    count: (n: number | null) => (n ? `${n} 粒装` : ""),
    year: (y: number) => `${y} 年的标签`,
    offMarket: "资料标为停售",
    more: (n: number) => `还有 ${n} 种，多输入几个字会更准确。`,
    nothing: "资料中没有找到，仍可手动添加。",
    byName: (q: string) => `找不到？手动添加「${q}」`,
    addOf: (name: string) => `添加${name}`,
    already: "已添加",
    // Confirming the bottle
    confirmSample: DRAWN ? "图片为示意图。品牌和名称与你手上这瓶一致吗？" : "与你手上这瓶一致吗？",
    confirmLabel: "暂无图片。品牌和名称与你手上这瓶一致吗？",
    yes: "一致，添加",
    unsure: (kind: string) => `不确定，先记为「${kind}」`,
    no: "不是这瓶",
    // The list
    added: (n: number) => `已添加 ${n} 种`,
    kindRow: "仅记录种类，用量以瓶身为准",
    typedRow: "自行填写，用量以瓶身为准",
    labelRow: "标签资料，未与瓶身核对",
    rename: (name: string) => `给${name}改名`,
    renameField: "新名字",
    remove: (name: string) => `移除${name}`,
    saidAdded: (name: string) => `已添加：${name}`,
    saidRenamed: (name: string) => `已改名：${name}`,
    saidRemoved: (name: string) => `已移除：${name}`,
    saidListed: `${ALREADY_LISTED}如果是另一瓶，请换个名称再添加。`,
    empty: "还没有添加。不确定品牌时，可以先选种类。",
    none: "先添加一种",
    next: (n: number) => `下一步，安排这 ${n} 种`,
  },
  /** One more, from the Journal. */
  more: {
    title: "添加补剂",
    sub: "知道多少填多少，其余以后再补。",
    added: "刚刚添加",
    when: "什么时候服用？也可以以后再选。",
    done: "回到我的手记",
    noPhoto: "收起照片，手动查找",
  },
  products: {
    title: "是这几瓶吗？",
    sub: (n: number) => `示例清单 · ${n} 样`,
    rename: (name: string) => `${name}的名字`,
    inList: "在清单中",
    notInList: "未加入清单",
    uncertain: "标签被遮住了，是这一瓶吗？",
    yes: "是",
    no: "不是",
    removed: (name: string) => `已移除${name}。如果是其他补剂，可以从下方添加。`,
    add: "添加其他补剂",
    remove: "移除",
    empty: "至少保留一种。",
    none: "先选一种",
    next: (n: number, pending: number) => (pending > 0 ? `确认 ${n - pending} 种，${pending} 种待定` : `确认这 ${n} 种`),
  },
  you: {
    title: "安排你的一天",
    who: "给谁用？",
    self: "自己",
    other: "家人",
    call: "平时怎么叫 TA？",
    callHint: "例如：妈妈",
    meals: "平时几点吃饭？",
    breakfast: "早饭",
    dinner: "晚饭",
    skips: "不怎么吃早饭",
    on: "是",
    off: "不是",
    meds: (who: string) => `${who === "你" ? "" : who}在吃医生开的药吗？`,
    medsOpen: "可以不回答，需要咨询药师的事项会全部保留。",
    because: { thinner: (names: string[]) => `清单中的${names.join("、")}可能与抗凝药有关`, bp: (names: string[]) => `清单中的${names.join("、")}可能与降压药有关` },
    thinner: "在吃抗凝药吗？比如华法林",
    bp: "在吃降压药吗？",
    next: "查看计划草稿",
  },
  routine: {
    title: (who: string) => `${who}的一天`,
    sub: "这是初步安排。用量以瓶身为准，时间可以调整。",
    adjust: "调整",
    close: "收起",
    flex: "可以调",
    must: "商品页面写的",
    count: (n: number) => `${n} 样`,
    food: { with: "随餐吃", empty: "空腹吃", any: "饭前饭后都行" },
    summary: (n: number, times: number) => (times > 0 ? `${n} 样，${times} 个时段。` : `${n} 样，时间还没选。`),
    notDose: "时间参考商品页面和用餐时间安排，用量以瓶身为准。",
    notDoseTyped: "吃多少，以瓶身为准。",
    // The pharmacist block, directly under the title
    askCount: (n: number) => `有 ${n} 件事建议问药师`,
    askNone: "目前没有要特别问药师的事",
    /** A medicine is taken, or may be, and the app does not know which: an empty list must not read as "nothing to ask". */
    askMeds: { yes: "正在用处方药，请先问药师", unsure: "不确定用药情况，请先问药师" },
    overlapCount: (n: number) => `${n} 种成分重叠`,
    /** When some of them are in one product only, and it is the number that wants a look. */
    compareCount: (n: number) => `${n} 种成分要对照`,
    related: (who: string) => `和${who}的回答有关`,
    others: "其他",
    overlap: "成分对照",
    noProof: "没有列出，不代表同时服用没有问题。如有疑问，请携带瓶身咨询药师。",
    noProofShort: "没有列出，不代表同时服用没有问题。",
    // What the answers changed, in one line
    changed: {
      lead: (who: string) => `按${who}的回答：`,
      skipped: (n: number) => (n > 0 ? `还没答用药的问题，${n} 件事都先留着。` : "还没答用药的问题。"),
      noMeds: "没在吃药，与处方药有关的先不列出",
      first: (meds: string[], n: number) => `在吃${meds.join("和")}，有关的 ${n} 件排在最前`,
      dropped: (meds: string[], n: number) => `没在吃${meds.join("和")}，少了 ${n} 件`,
      unsure: (n: number) => `有 ${n} 件拿不准，先留着`,
      noBreakfast: "不怎么吃早饭，随餐的放到了晚饭后",
    },
    med: { thinner: "抗凝药", bp: "降压药", meds: "药" },
    // Typed items: the app knows nothing about them
    typedPartly: (names: string[]) => `${names.join("、")}：其中部分成分尚未查阅资料，请携带瓶身咨询药师。`,
    typedUnknown: (names: string[]) => `${names.join("、")}：尚未查阅资料，请携带瓶身咨询药师。`,
    typedTitle: "你自己加的",
    unplaced: "未安排时间",
    unplacedSub: "请按瓶身或医嘱选择时间。",
    pick: (name: string) => `${name}放在什么时候`,
    checkHead: "核对用量（可以以后再做）",
    typedReason: "时间是你选的。",
    pending: "用量待核对",
    unsure: "没认准",
    unsureFirst: "先认准是不是这一瓶，再核对用量。",
    start: "开始使用",
    when: "放在什么时候",
    fixed: "时间按瓶身的服用方式安排。",
    amount: "实际每次吃多少",
    less: "少一点",
    more: "多一点",
    checked: "对过瓶身，是这个数",
    checkedOn: "对过了",
    checkedOff: "还没对",
    record: "记的是实际吃的量，不是建议。拿不准就问药师。",
  },
} as const;
