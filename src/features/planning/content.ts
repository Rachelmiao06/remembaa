// Words around the long-term plan, the whole-routine review, the personal context and the family preview.
// The findings themselves come from src/lib/plan.ts, review.ts, safety.ts and reminders.ts, word for word.
import type { ContextKey } from "@/lib/plan";
import type { CheckId, CheckState } from "@/lib/planning-view";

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

export const REVIEW = {
  title: "整体看一看",
  entry: "整体看一看",
  entryAsks: (n: number) => `${n} 件可以问`,
  entryNone: "还有没查到的",
  lead: "把单子上的几样放在一起对照，挑出值得问的，也写明哪些没查到。",
  empty: "单子里还没有东西，所以没有可以对照的。",
  day: (d: { products: number; times: number; units: number; typed: number; paused: number }) =>
    (d.products ? `每天的安排里有 ${d.products} 样，分 ${d.times} 次${d.units ? `，合起来 ${d.units} 粒（片）` : ""}。` : "现在每天的安排里没有东西。")
    + (d.typed ? `其中 ${d.typed} 样是你自己加的，不知道几粒，没算进去。` : "")
    + (d.paused ? `提醒停着的 ${d.paused} 样，也一起对照了。` : ""),
  checksHead: "对照了什么",
  check: {
    duplicates: "几样之间，有没有重复的成分",
    amounts: "每天加起来多少，和公开的数字比",
    medicines: "你答的用药情况，和已经写下的提醒",
    context: "你填的近况，该问医生什么",
  } satisfies Record<CheckId, string>,
  state: { ran: "对照过", partial: "只对照了一部分", "not-run": "还没对照" } satisfies Record<CheckState, string>,
  missingHead: "还没查到的",
  missingLead: "这些不知道，所以下面的对照都不完整。",
  missingCount: (n: number) => `${n} 处`,
  openItem: "去看这一样",
  someContext: "近况里没选的那几项，我们不知道，也没有对照。",
  asksHead: "可以带去问的",
  asksNone: "能对照的那部分里，没有挑出要问的事。上面写着“还没对照”的，就是真的没查，别的也没查。",
  typed: (names: string) => `你自己加的${names}，成分和用药提醒都还没有人查过，没算进任何一项对照。带着瓶子问药师。`,
  fromContext: (label: string) => `因为你写了“${label}”`,
  duplicatesHead: "重复的成分",
  duplicatesNone: "读到的成分里没有重复的。没读到的不在其中。",
  totalsHead: "每天加起来",
  totalsUnchecked: "下面这些还没对着瓶子核对过，所以没有加总，也没有对照。",
  prompts: (n: number) => `吃了有一阵子的 ${n} 样，可以顺口问一句`,
  totalsNone: "没有读到能加的数字。",
  limits: "用来对照的公开数字",
  datesHead: "日子和时长",
  editMeds: "用药和近况，在“个人资料与作息”里改",
} as const;

export const CONTEXT = {
  head: "近况有变化（想说再说）",
  private: "只有你自己看得到",
  lead: "只存在这台手机上，不会分享给家人。填了，“整体看一看”里会多几句该问医生的话。时间、数量和提醒都不会因此改动。",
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
  nothing: "“每天记了几样”没有选，所以没有东西会给家人看。",
  changes: "“安排有了变化”这一项还没做出来，现在选了也没有内容。",
  hiddenHead: "这些不会分享",
  hidden: ["每一样叫什么", "在吃的药，和用药的回答", "当初为什么开始吃", "近况：月经、怀孕、哺乳、手术、新的药和不舒服", "“整体看一看”里的内容"],
  hiddenMine: (labels: string) => `你写过的“${labels}”也在里面，只有你看得到。`,
  noticeHead: "家人留话时，你会看到",
  noticeOff: "提醒现在关着，所以它不会跳出来。留的话在手记里看得到。",
} as const;
