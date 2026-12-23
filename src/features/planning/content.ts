// Words around the long-term plan, the whole-routine review, the personal context and the family preview.
// The findings themselves come from src/lib/plan.ts, review.ts, safety.ts and reminders.ts, word for word.
import type { ContextKey } from "@/lib/plan";

export const BACK = "‹ 返回";

export const PLAN = {
  head: "长期来看",
  so: "吃了多久",
  now: "现在的计划",
  why: "当初为什么吃",
  noWhy: "还没记",
  whoSaid: "医生怎么说的",
  sourcesHead: "该吃多久",
  noDuration: "没有资料说该吃多久。",
  readNothing: "读过的那几份里都没写。关于长期吃，能查到的是：",
  nobodyLooked: "这一样还没有人查过，所以长期吃会怎样，也不知道。带着瓶子问药师最直接。",
  checkedOn: (date: string) => `${date} 读的`,
  promptHead: "下次见医生，可以顺口问",
  edit: "写下或改我的计划",
  editNote: "都可以空着。写了日子，到时候只会提一句，什么都不会自动改。",
  startHint: "开始的月份和原因，在上面的“管理这一样”里写。",
  kind: "打算怎么吃",
  review: "哪天想去问一问",
  reviewHint: "这是去问医生或药师的日子，不是停的日子。",
  until: "计划写到哪天",
  untilHint: "只有你或医生定过，才填。",
  setBy: "谁定的",
  me: "我自己",
  clinician: "医生说的",
  clear: "清掉这个日子",
  recurrence: "医生怎么说的，用你自己的话记",
} as const;

export const COMBO = {
  title: "我的补剂搭配",
  entry: "我的补剂搭配",
  entryAsks: (n: number) => `${n} 件先问问`,
  entryNone: "还没看全",
  empty: "单子里还没有东西。加上几样，再来看它们放在一起怎么样。",
  head: (n: string) => `有${n}件事，值得先问问`,
  headNone: "这次没挑出要问的事",
  /** Always under the headline, whatever was found. */
  partial: "这次没有看全。没提到的，不等于没问题。",
  unseen: (names: string) => `${names}还没有资料，这次没看进去。带着瓶子问药师。`,
  next: "下一步",
  unverified: "数字还没对过瓶身",
  why: "为什么提这件",
  addMeds: "说一下在吃什么药",
  told: "你说在吃这类药",
  ifSo: (condition: string) => `如果${condition}`,
  requestHead: "对一对瓶子，少猜一点",
  request: (n: string) => `还有${n}样没对过。照着瓶子看一眼：是不是这一瓶，一次几粒，怎么吃。`,
  requestGo: (name: string) => `从${name}开始`,
  requestAria: (name: string) => `去核对${name}`,
  context: "最近怀孕、要手术，或者换了新药？想说的话可以写下来，会多看一眼。不写也没关系。",
  contextGo: "写一句近况",
  datesHead: "你记下的日子",
  prompts: (n: number) => `吃了有一阵子的 ${n} 样，可以顺口问一句`,
  moreHead: "想看细一点",
  sums: "数字怎么算的",
  sumsNote: "这些数来自瓶身照片和公开资料，没有对过瓶身的，都不能当成你每天实际吃进去的量。",
  others: "别的成分，没有拿来下结论",
  refs: "拿来对照的公开数字",
  sources: "依据和来源",
  sourceUnread: "原文还没读到",
  limits: "这次没做到的",
} as const;

export const CONTEXT = {
  head: "近况有变化（想说再说）",
  private: "只有你自己看得到",
  lead: "只存在这台手机上，不会分享给家人。填了，“我的补剂搭配”里会多几句该问医生的话。时间、数量和提醒都不会因此改动。",
  optional: "都可以不填。点一下选上，再点一下就清掉。",
  label: "近况",
  updated: (date: string) => `你写的，${date} 更新`,
  menstruationNote: "想记一句的话",
  significant: "出血量明显变了",
  significantNote: "选了这个，才会多一句该问医生的话。",
  medicine: "是什么药",
  medicineHint: "照药盒上的名字写。可以空着。",
  surgery: "哪一天",
  surgeryHint: "还没定就空着。",
  concern: "哪里不舒服，或者担心什么",
  concernHint: "这里判断不了原因。不舒服得厉害，直接去看医生。",
  result: (n: number) => (n ? `多了 ${n} 句该问医生的话。` : "暂时没有多出该问的话。"),
} as const satisfies Record<string, unknown>;

/** The entries that open a field of their own. */
export const WITH_FIELD: ContextKey[] = ["menstruation", "newMedication", "upcomingSurgery", "newConcern"];

export const FAMILY = {
  title: "家人会看到什么",
  rowOff: "先看看会分享什么",
  explainOff: "打开分享以后，家人看到的只有当天的几个数：记了吃过的、这次不吃的、记不清的、还没记的。不写名字。",
  explainOn: "看看现在选的内容，到家人眼里是什么样。",
  demo: "演示版：不会真的发出去。",
  off: "分享现在关着。打开以后，会是这样：",
  on: (who: string) => `分享开着，给${who}看的是：`,
  nothing: "“每天记了几次”没有选，所以没有东西会给家人看。",
  changes: "“安排有了变化”这一项还没做出来，现在选了也没有内容。",
  hiddenHead: "这些不会分享",
  hidden: ["每一样叫什么", "在吃的药，和用药的回答", "当初为什么开始吃", "近况：月经、怀孕、哺乳、手术、新的药和不舒服", "“我的补剂搭配”里的内容"],
  hiddenMine: (labels: string) => `你写过的“${labels}”也在里面，只有你看得到。`,
  noticeHead: "家人留话时，你会看到",
  noticeOff: "提醒现在关着，所以它不会跳出来。留的话在手记里看得到。",
} as const;
