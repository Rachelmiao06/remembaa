/** The words around a reading. The texts themselves are in src/lib/readings.ts. */
export const R = {
  back: "今天",
  close: "关闭",
  dose: "每次用量",
  check: "核对瓶身",
  add: "补充用量",
  recorded: "已记录",
  undo: "撤销",
  is: "这是什么？",
  uses: "有什么用？",
  mine: "和你正在吃的药有关",
  care: "需要留意",
  opens: (name: string) => `回到${name}`,
} as const;
