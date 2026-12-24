import type { MatchLevel } from "@/lib/product-search";

export const COPY = {
  source: "美国公开标签资料，未与你这一瓶核对。中国版、澳洲版的配方可能不同。",
  opening: "正在打开标签资料…",
  failed: "标签资料未能打开，仍可手动添加。",
  retry: "重试",
  // Search
  field: "品牌、产品、成分，或条形码数字",
  year: (y: number) => `${y} 年的标签`,
  offMarket: "资料标为停售",
  panelOnly: "名称中没有，仅列在成分表中",
  more: (n: number) => `还有 ${n.toLocaleString("en-US")} 种，多输入几个字会更准确。`,
  slip: "这串数字有一位不对，请再核对条形码下方的数字。",
  // Not found: what happened, then what can be done
  suggest: (q: string) => `没有完全一致的结果。要找的是「${q}」吗？`,
  suggestYes: "是，查找这个",
  orElse: (q: string) => `也可能是「${q}」`,
  noBrand: (b: string) => `标签资料中没有「${b}」。这份资料只收录在美国销售的产品。`,
  noProduct: (b: string) => `有「${b}」这个品牌，但没有找到这一款。其他款配方可能不同，因此不作推荐。`,
  nothing: "资料中没有找到。",
  noNumber: (b: string | null, w: string) => `${b ? `有「${b}」这个品牌，但` : ""}资料中没有标注「${w}」的产品。`,
  without: (w: string) => `去掉「${w}」再查找`,
  withoutNumber: "看看别的规格",
  // Which of several packages
  which: (n: number) => `有 ${n} 种包装，请选择`,
  whichCount: "瓶身标注的数量是？",
  whichPack: "请对照瓶身，是哪一种？",
  noneOfThese: "都不是",
  otherCount: "换个数量",
  // None of the packages is hers
  whichAgain: "再看一遍",
  notThese: "资料中没有你手上的这种包装。其他包装配方可能不同，因此不作推荐。",
  // Confirming
  confirm: "品牌、名称和粒数，与你手上这瓶都一致吗？",
  yes: "一致，添加",
  no: "不是这瓶",
  added: "已添加",
  // Barcode
  scan: "拍条形码",
  scanAgain: "重拍条形码",
  scanTip: "请对准条形码并保持清晰，可同时拍几瓶。照片仅在本机处理，不上传，也不保存。",
  reading: "正在读取条形码…",
  unreadable: "没有读出条形码。请让条形码正对镜头、避开反光后重拍，也可以在上方输入条形码数字或名称。",
  codesRead: (n: number) => `读到 ${n} 个条形码。如有遗漏，请单独拍那一瓶。`,
  unopened: "照片无法打开，请换一张。",
  code: (digits: string) => `条码 ${digits}`,
  codeFound: "这个条码对应的标签记录：",
  codeSeveral: "这个条码对应多份标签记录，请对照瓶身选择：",
  codeMissing: "已读出条码，但资料中没有对应的产品。在中国购买的产品通常查不到，可以按名称查找或手动添加。",
  // Text copied from the front of the bottles
  paste: "在这里粘贴瓶身文字",
  pasteTip: "打开相机对准瓶身，点右下角的文字按钮，全选并拷贝，再粘贴到这里。",
  pasteSeen: "找到以下结果，请逐一对照瓶身：",
  pasteCount: "如果瓶子比这里多，说明有的没有读出。请单独拍那一瓶，或输入名称。",
  pasteNothing: "没有从文字中读出已收录的品牌。请输入品牌和名称查找。",
  missingCount: (n: number) => `资料中没有标注 ${n} 的包装。以下是其他包装，不是你这一瓶。`,
  countOpen: "没有读清这瓶的粒数。如果以下数量都不一致，说明资料中没有这种包装。",
  otherEdition: (brand: string | null, edition: string) => `${brand ? `「${brand}」这一瓶` : "这一瓶"}像是${edition === "中文标签" ? "中文标签的" : edition}。资料仅有美国版，名称相同配方也可能不同，因此不作对照。`,
  // Keeping what is there
  keep: (name: string) => `先以「${name}」添加`,
} as const;

/** One photo with one or several bottles, read inside this page. */
export const PHOTO = {
  alt: "你拍的瓶子",
  point: "请点一下每个瓶子。再点一次可以取消。",
  one: "只有一瓶",
  look: (n: number) => (n > 0 ? `读取这 ${n} 瓶` : "先点一下瓶子"),
  dot: (n: number) => `第 ${n} 瓶，点一下取消`,
  // Before the one download
  ask: (mb: number) => `首次使用需下载约 ${mb} MB 的文字识读工具，只需一次。照片始终留在本机，不上传。`,
  fetch: "下载并读取",
  self: "不下载，手动查找",
  fetching: (p: number) => `正在下载，${p}%`,
  /** In the iPhone app nothing is downloaded. */
  opening: "正在准备…",
  reading: (p: number) => `正在读取瓶身文字，${p}%`,
  cancel: "取消",
  failed: "没有完成，可能是网络中断或手机空间不足。可以重试，或对照照片手动查找。",
  unopened: "照片无法打开，请换一张。",
  retry: "再试一次",
  // Results: how many, always, and what to do about the rest
  count: (all: number, read: number) => (all === 1 ? (read ? "这一瓶找到了可能的产品。" : "这一瓶没认出来。") : read === all ? `共 ${all} 瓶，都找到了可能的产品。` : read === 0 ? `共 ${all} 瓶，这次都没认出来。` : `共 ${all} 瓶，${read} 瓶找到了可能的产品，${all - read} 瓶没认出来。`),
  check: "请数一数，是否与手边的瓶数一致。读取结果也可能认错，添加前请对照瓶身。",
  more: "有遗漏，继续点选",
  nth: (n: number) => `第 ${n} 瓶`,
  compare: "可能是以下产品，请对照瓶身。",
  unread: "这一瓶没认出来。可以单独拍一张，或在这里输入名称。",
  saw: (words: string) => `仅读出「${words}」。`,
  field: (n: number) => `第 ${n} 瓶的名字`,
  hint: "输入瓶身上的名称",
  mine: "都不是？输入名称",
  add: (name: string) => `以「${name}」添加`,
  added: (name: string) => `已添加：${name}`,
  there: (name: string) => `清单中已有：${name}`,
  keep: "添加时，截取照片中的这一瓶作为图片",
  keepNote: "仅保存在本机。",
} as const;

/** Something in the list looks like the same bottle. She decides. */
export const TWIN = {
  title: (name: string) => `清单中已有「${name}」。`,
  why: {
    name: "名称相同。是同一瓶吗？",
    label: "标签相同。是同一瓶吗？",
    product: "品牌和产品相同，可能只是规格不同。是同一瓶吗？",
    meaning: "可能是同一种补剂。是同一瓶吗？",
    maybe: "可能就是这一瓶，也可能是另一瓶。",
  },
  same: "是同一瓶",
  attach: "是同一瓶，补上标签",
  other: "是另一瓶，继续添加",
  cancel: "暂不添加",
  saidSame: (name: string) => `没有重复添加「${name}」。`,
  saidAttached: (name: string) => `已为「${name}」补上标签，用量仍需对照瓶身核对。`,
} as const;

/** The person's own picture of their own bottle. */
export const PICTURE = {
  title: "图片",
  none: "还没有图片。拍一张，方便在清单中辨认。",
  own: "这是你拍的照片，仅保存在本机。",
  /** The cutout may miss a cap or keep a bit of the table. What helps is a straight, single shot. */
  better: "没抠好？把瓶子摆正，正面单独重拍一张，会重新抠图。",
  betterKept: "没抠好？可以用原来的照片重新抠图，或者把瓶子摆正，正面单独重拍一张。",
  recut: "重新抠图",
  cutting: "正在抠图，请稍等。",
  cutDone: "抠好了。",
  notCut: "这次没抠干净，照片没有变。可以移动选框再试，或者重拍一张。",
  packshot: "这是标签资料里同一款的商品图。",
  drawn: "现在是示意图。拍一张，换成你手上这一瓶。",
  take: "拍一张",
  album: "从相册选",
  again: "重拍",
  remove: "移除照片",
  move: "点一下瓶子，移动选框。",
  frame: "照片，框住的部分会留下。方向键可以挪动",
  nearer: "框小一点",
  farther: "框大一点",
  save: "使用框内部分",
  cancel: "取消",
  failed: "照片未能保存，可能是空间不足，或正在使用无痕浏览。补剂已保留，只是没有图片。",
  unopened: "照片无法打开，请换一张。",
  demo: "示例中不保存照片。",
} as const;

/** Another label for a supplement that is already in the list. */
export const RELABEL = {
  title: "对应的标签",
  none: "还没有对应到标签资料。",
  now: (name: string, facts: string) => `${name}${facts ? `，${facts}` : ""}`,
  wrong: "选错了，重新查找",
  find: "查找对应的标签",
  bottle: "换了新的一瓶",
  lead: "查找手上这一瓶。名称、时间、计划和记录都不会改变。",
  search: "品牌、产品或条形码数字",
  cancel: "取消",
  same: "标签没变，只是新的一瓶",
  done: (label: string) => `已改为「${label}」。用量尚未核对，请对照瓶身。`,
  amount: (text: string) => `你之前写的用量是「${text}」，新标签上可能不一样。`,
  rename: (name: string) => `名字也改成「${name}」`,
  renamed: (name: string) => `名字改成了「${name}」。`,
  taken: "清单中已有这个名称，未作修改。",
} as const;

/** What the screen calls each level. It is about which product this is, never about how much to take. */
export const LEVEL: Record<MatchLevel, string> = {
  "confirmed-by-her": "已对照瓶身",
  candidate: "待核对",
  "kind-only": "只知道种类",
  typed: "自行填写",
};
