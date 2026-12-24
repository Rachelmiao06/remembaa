export const TIMING_TEXT = {
  ask: (name: string) => `${name}主要是为了什么？`,
  why: "知道用途，时间才好排。",
  title: "主要用途",
  /** For most supplements a purpose has no time of its own. */
  own: "已记下。它没有固定的时间，按你习惯的来。",
  offer: (name: string, label: string, time: string) => `把${name}挪到${label} ${time}？`,
  move: "挪过去",
  keep: "保持现在的时间",
};
