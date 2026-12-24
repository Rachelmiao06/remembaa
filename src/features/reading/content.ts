/** The words around a reading. The texts themselves are in src/lib/readings.ts. */
export const R = {
  back: "今天",
  close: "关闭",
  is: "这是什么？",
  uses: "有什么用？",
  mine: "和你正在吃的药有关",
  care: "需要留意",
  opens: (name: string) => `回到${name}`,
} as const;
