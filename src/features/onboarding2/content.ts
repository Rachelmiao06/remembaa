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
  add: {
    brand: "记得咩",
    mark: "？",
    pitch: ["记得吃，", "也记得有人惦记你。"],
    steps: ["拍下瓶身", "列成清单", "排进一天"],
    stepsLabel: "拍下瓶身，列成清单，再排进一天",
    // The one line that says what a photo does: it is read here, it can be wrong, and she decides
    demo: "照片不出手机。识读结果由你核对，你说了算。",
    /** Before the one download, beside the button that starts it. */
    first: (mb: number) => `第一次会下载约 ${mb} MB 的识读工具。`,
    primary: "拍下瓶身",
    album: "从相册选",
    manual: "手动添加",
    sample: "看示例演示",
    restore: "从备份恢复",
  },
  photo: {
    looking: "正在看照片…",
    title: "对照一下瓶子",
    all: (n: number) => `一共 ${n} 瓶，看看名称对不对`,
    some: (n: number, left: number) => (n > 0 ? `认出了 ${n} 瓶，还有 ${left} 瓶待补充` : `有 ${left} 瓶待补充，写上名称就好`),
    left: (n: number) => `还有 ${n} 瓶没写名称`,
    skip: "没认出的先跳过",
    missed: "漏了哪瓶？看照片",
    fold: "收起照片",
    none: "照片里没找到瓶子",
    /** Nobody looked: no word about what is on it. */
    unread: "照片没读成",
    /** While it is being read. */
    sub: "照片仅在本机处理，不上传。",
    missedTap: "点一下照片里漏掉的那瓶。",
    tap: "点一下照片里的瓶子，或手动添加。",
    fetching: (p: number) => `第一次使用，正在下载识读工具，${p}%`,
    opening: "正在准备…",
    reading: (p: number) => `正在读瓶身上的字，${p}%`,
    wait: "请稍等",
    stop: "不等了，自己添加",
    failed: "可能是网络断了。",
    retry: "再试一次",
    unopened: "照片打不开，请换一张。",
    lost: "有的照片没能存下来，手机空间可能不足。",
    again: "再拍一张",
    /** Beside the cutouts: what to do about a poor one. */
    better: "没抠好？瓶子摆正，再拍一张重新抠",
    manual: "手动添加",
    alt: "你拍的瓶子。点一下漏掉的那瓶，就能加上",
    mark: (name: string) => `${name}，已在清单中`,
    tapped: "加了一瓶，写上名字就好。",
    // A row of the list
    name: "这瓶叫什么？",
    nameHint: "输入名称",
    words: (w: string) => `瓶身上写着 ${w}`,
    packs: (n: number) => `选具体包装（${n} 种，可以以后再选）`,
    packed: "已选包装",
  },
  /** The list without a photo beside it. */
  list: { title: "你的补剂" },
  manual: {
    title: "添加你的补剂",
    sub: "知道多少填多少，只知道种类也可以。",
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
    removeShort: "移除这一样",
    saidAdded: (name: string) => `已添加：${name}`,
    saidRenamed: (name: string) => `已改名：${name}`,
    saidRemoved: (name: string) => `已移除：${name}`,
    saidListed: `${ALREADY_LISTED}如果是另一瓶，请换个名称再添加。`,
    empty: "还没有添加。不确定品牌时，可以先选种类。",
    none: "先添加一种",
    next: "确认并继续",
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
  /** A bottle of the earlier list whose label was covered. */
  products: { uncertain: "标签被遮住了，是这一瓶吗？", yes: "是", no: "不是" },
  you: {
    who: "给谁用？",
    self: "自己",
    other: "家人",
    call: "平时怎么叫 TA？",
    callHint: "例如：妈妈",
    breakfast: "早饭",
    dinner: "晚饭",
    bed: "平时几点睡",
    bedEmpty: "选填",
    skips: "不怎么吃早饭",
    on: "是",
    off: "不是",
    edit: "改",
    close: "好了",
    line: (who: string, breakfast: string | null, dinner: string, bed: string | null) => `给${who}用 · ${breakfast ? `早饭 ${breakfast}` : "不吃早饭"} · 晚饭 ${dinner}${bed ? ` · ${bed} 睡` : ""}`,
    meds: (who: string) => `${who === "你" ? "" : who}在吃医生开的药吗？`,
    because: { thinner: (names: string[]) => `${names.join("、")}可能与抗凝药有关`, bp: (names: string[]) => `${names.join("、")}可能与降压药有关` },
    thinner: "在吃抗凝药吗？比如华法林",
    bp: "在吃降压药吗？",
  },
  routine: {
    title: (who: string) => `${who}的一天`,
    sub: "看看时间合不合适",
    summary: (n: number, times: number) => `${n} 样，${times} 个时段`,
    // What to ask a pharmacist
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
    shared: "几样里可能都有。请带着瓶子，让药师看看合起来的量。",
    noProof: "没有列出，不代表同时服用没有问题。",
    typedPartly: (names: string[]) => `${names.join("、")}：其中部分成分尚未查阅资料，请携带瓶身咨询药师。`,
    typedUnknown: (names: string[]) => `${names.join("、")}：尚未查阅资料，请携带瓶身咨询药师。`,
    arranging: "正在排…",
    // What nothing settles a time for
    place: "这几瓶你平时什么时候吃？",
    placeOne: "这一瓶你平时什么时候吃？",
    placeNote: "按你的习惯选就好。先不选也行，定了时间才会提醒。",
    placeAll: "都放在同一个时间",
    /** Taken more than once a day: one line for each time. */
    times: (n: number) => `每天 ${n} 次，每次选一个时间`,
    nth: (n: number) => `第 ${n} 次`,
    pick: (name: string) => `${name}放在什么时候`,
    fixed: "时间按瓶身的服用方式安排。",
    // The one question about days
    days: "这些都是每天吃的吗？",
    daysOne: "这一样是每天吃的吗？",
    answers: { all: "是的，每天都吃", some: "有几样不一样" },
    which: "哪几样不是每天吃？其余的按每天。",
    week: "哪几天吃？没定就先不选，也不会提醒。",
    weekOf: (name: string) => `${name}，每周哪几天吃`,
    openNote: "那就先不提醒。确定了，随时可以在“服用计划”里改。",
    no: "不是",
    next: "确认安排",
    nextOpen: "先选一下：是每天吃的吗？",
    nextWhich: "先点出哪几样不是每天吃。",
    undecided: "还没定，稍后再选",
  },
  ready: {
    title: "准备好啦",
    ask: "到点提醒你？",
    notice: "这是你会看到的提醒",
    lock: "锁屏显示",
    show: "补剂名称",
    hide: "不显示",
    on: "开启提醒",
    first: "先选锁屏上显示什么",
    later: "暂时不用",
    enter: "进入今天",
    noDays: "还没定哪几天吃，所以先不提醒。",
    some: (n: number) => `有 ${n} 样还没定哪几天吃，先不提醒。`,
    noTimes: "还没定什么时候吃，所以先不提醒。进入“今天”就能选。",
    someTimes: (n: number) => `有 ${n} 样还没定时间，先不提醒。进入“今天”就能选。`,
    /** Some of its times are there and one is not. */
    lessTimes: (n: number) => `有 ${n} 样每天不止一次，还差时间没选。没选的那次先不提醒。`,
    home: "把它放到主屏幕以后，才能收到提醒。进入“今天”就能看到怎么放。",
    here: "这台设备上还不能提醒。",
  },
} as const;
