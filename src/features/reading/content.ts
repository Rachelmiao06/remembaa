/** The words around the pieces. The pieces themselves are in src/lib/reading.ts. */
export const R = {
  back: "今天",
  close: "关闭",
  dose: "每次用量",
  check: "核对瓶身",
  add: "补充用量",
  recorded: "已记录",
  undo: "撤销",
  study: "看看研究怎么说",
  how: "研究怎么做的？",
  size: "差别有多大？",
  open: "还有几件事，值得知道",
  original: "查看研究原文",
  newTab: "在新页面打开",
  next: "接着看",
  care: "先看这里",
  opens: (name: string) => `回到${name}`,
} as const;
