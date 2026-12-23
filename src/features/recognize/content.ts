import type { MatchLevel } from "@/lib/product-search";

export const COPY = {
  source: "美国公开的标签资料，没对过你这一瓶。国内版和澳洲版的配方可能不一样。",
  opening: "正在打开标签资料…",
  failed: "标签资料没打开。照样能手动添加。",
  retry: "再试一次",
  // Search
  field: "品牌、产品、成分，或条形码数字",
  year: (y: number) => `${y} 年的标签`,
  offMarket: "资料标为停售",
  panelOnly: "名字里没有，只在成分表里列着",
  more: (n: number) => `还有 ${n.toLocaleString("en-US")} 样。多打几个字，会更准。`,
  slip: "这串数字有一位对不上，再看一眼条码下面的数字。",
  // Not found: what happened, then what can be done
  suggest: (q: string) => `没找到一模一样的字。你是不是想找「${q}」？`,
  suggestYes: "对，找这个",
  orElse: (q: string) => `也可能是「${q}」`,
  noBrand: (b: string) => `我们的标签库里没有「${b}」。这份资料只收在美国卖的产品。`,
  noProduct: (b: string) => `有「${b}」这个牌子，但没找到这一款。别的款不一定一样，就不拿来凑了。`,
  nothing: "这份资料里没找到它。",
  noNumber: (b: string | null, w: string) => `${b ? `有「${b}」这个牌子，但` : ""}资料里没有写着「${w}」的。`,
  without: (w: string) => `去掉「${w}」再找`,
  withoutNumber: "看看别的规格",
  // Which of several packages
  which: (n: number) => `有 ${n} 种包装，要挑一下`,
  whichCount: "瓶身上写着多少？",
  whichPack: "看看瓶身，是哪一种？",
  noneOfThese: "都不是",
  otherCount: "换个数量",
  // None of the packages is hers
  whichAgain: "再看一遍",
  notThese: "那你手上这种包装，资料里没有。别的包装配方可能不同，就不拿来凑了。",
  // Confirming
  confirm: "牌子、名字、粒数，和你手上这瓶都一样吗？",
  yes: "一样，加上",
  no: "不是这瓶",
  added: "已添加",
  // Barcode
  scan: "拍条形码查一查",
  scanAgain: "重拍条形码",
  scanTip: "只拍黑白条那一块，拍清楚，几瓶一起也行。照片只在这台手机上看，不上传，也不留。",
  reading: "正在看条形码…",
  unreadable: "没认出条形码。瓶子转一转，让黑白条正对镜头、别反光，再拍一次。也可以把下面那串数字打进去，或者直接打名字。",
  codesRead: (n: number) => `这张里读到 ${n} 个条码。数一数，少了哪瓶就单独拍哪瓶。`,
  unopened: "这张照片打不开，换一张试试。",
  code: (digits: string) => `条码 ${digits}`,
  codeFound: "这个条码对应的标签记录：",
  codeSeveral: "这个条码对应好几份标签记录，对着瓶子挑：",
  codeMissing: "认出了条码，但资料里没有它。国内买的多半查不到，打名字找找看，或者手动添加。",
  // Text copied from the front of the bottles
  paste: "把瓶身上的字贴在这里",
  pasteTip: "打开相机对准瓶子，一次几瓶也行。点右下角的文字按钮，全选、拷贝，再贴到这里。",
  pasteSeen: "先找到这些，对着瓶子一个个看：",
  pasteCount: "数一数，瓶子比这里多，就是有的没认出来。单独拍那一瓶，或者打名字。",
  pasteNothing: "这些字里没看出我们认识的牌子。把牌子和名字打出来找找看。",
  missingCount: (n: number) => `写着 ${n} 的包装，资料里没有。下面这些都是别的包装，不是你这一瓶。`,
  countOpen: "没看清这瓶是多少粒。下面的数量要是都对不上，就是资料里没有你这种包装。",
  otherEdition: (brand: string | null, edition: string) => `${brand ? `「${brand}」这一瓶` : "这一瓶"}像是${edition === "中文标签" ? "中文标签的" : edition}。我们只有美国版的资料，名字一样，配方也可能不同，就不拿来对了。`,
  // Keeping what is there
  keep: (name: string) => `先按「${name}」加上`,
} as const;

/** One photo with one or several bottles, read inside this page. */
export const PHOTO = {
  alt: "你拍的瓶子",
  point: "点一下每个瓶子，点错了再点一下就取消。",
  one: "只有一瓶",
  look: (n: number) => (n > 0 ? `看看这 ${n} 瓶` : "先点一下瓶子"),
  dot: (n: number) => `第 ${n} 瓶，点一下取消`,
  // Before the one download
  ask: (mb: number) => `要在这台手机上认字，得先下载一个约 ${mb} MB 的小工具，只下这一次。照片一直留在手机里，不上传。`,
  fetch: "下载，然后认字",
  self: "不下载，我自己找",
  fetching: (p: number) => `正在下载，${p}%`,
  reading: (p: number) => `正在看瓶身上的字，${p}%`,
  cancel: "先不认了",
  failed: "没弄成，可能是网络断了，也可能是手机腾不出地方。再试一次，或者照着照片自己找。",
  unopened: "这张照片打不开，换一张试试。",
  retry: "再试一次",
  // Results: how many, always, and what to do about the rest
  count: (all: number, read: number) => (all === 1 ? (read ? "这一瓶看出了一点眉目。" : "这一瓶没认出来。") : read === all ? `你点了 ${all} 瓶，都看出了一点眉目。` : read === 0 ? `你点了 ${all} 瓶，这次都没认出来。` : `你点了 ${all} 瓶，看出 ${read} 瓶，还有 ${all - read} 瓶没认出来。`),
  check: "数一数手边的瓶子，和这里一样多吗？认出来的也可能认错，加之前对着瓶子看一眼。",
  more: "漏了一瓶，再点一下",
  nth: (n: number) => `第 ${n} 瓶`,
  compare: "可能是下面这款，对着瓶子看看。",
  unread: "这瓶没认出来。单独拍一张，或者照着瓶子把名字打在这里。",
  saw: (words: string) => `只看清了「${words}」。`,
  field: (n: number) => `第 ${n} 瓶的名字`,
  hint: "照着瓶子打名字",
  mine: "都不是？自己打名字",
  add: (name: string) => `就按「${name}」加上`,
  added: (name: string) => `加上了：${name}`,
  there: (name: string) => `单子里本来就有：${name}`,
  keep: "加上时，把照片里的这一瓶剪下来当图片",
  keepNote: "只存在这台手机里。",
} as const;

/** Something in the list looks like the same bottle. She decides. */
export const TWIN = {
  title: (name: string) => `单子里已经有「${name}」了。`,
  why: {
    name: "名字一样。是同一瓶吗？",
    label: "是同一份标签。是同一瓶吗？",
    product: "是同一个牌子的同一款，也许只是大小瓶。是同一瓶吗？",
    meaning: "说的是同一种东西。是同一瓶吗？",
    maybe: "可能就是这一瓶，也可能是另一瓶。",
  },
  same: "是同一瓶，不用再加",
  attach: "是同一瓶，把标签记给它",
  other: "是另一瓶，也加上",
  cancel: "先不加",
  saidSame: (name: string) => `没有重复加，还是「${name}」那一样。`,
  saidAttached: (name: string) => `标签记到「${name}」上了，用量还要照瓶身核对。`,
} as const;

/** The person's own picture of their own bottle. */
export const PICTURE = {
  title: "图片",
  none: "还没有图片。拍一张，在单子里一眼就能认出来。",
  own: "这是你拍的照片，只存在这台手机里。",
  packshot: "这是标签资料里同一款的商品图。",
  take: "拍一张",
  album: "从相册选",
  again: "重拍",
  remove: "拿掉照片",
  move: "点一下瓶子，把框挪过去。",
  frame: "照片，框住的部分会留下。方向键可以挪动",
  nearer: "框小一点",
  farther: "框大一点",
  save: "就用框里的",
  cancel: "不用了",
  failed: "这台手机没让我们存照片，可能是空间满了，或者开着无痕浏览。补剂还在，只是没有图片。",
  unopened: "这张照片打不开，换一张试试。",
  demo: "示例里不存照片。",
} as const;

/** Another label for a supplement that is already in the list. */
export const RELABEL = {
  title: "对应的标签",
  none: "还没有对应到标签资料。",
  now: (name: string, facts: string) => `${name}${facts ? `，${facts}` : ""}`,
  wrong: "认错了，重新找",
  find: "找一找对应的标签",
  bottle: "换了新的一瓶",
  lead: "找到手上这一瓶。名字、时间、计划和记录都不会变。",
  search: "品牌、产品或条形码数字",
  cancel: "不换了",
  same: "标签没变，只是新的一瓶",
  done: (label: string) => `换成了「${label}」。用量还没核对，照瓶身看一遍。`,
  amount: (text: string) => `你之前写的用量是「${text}」，新标签上可能不一样。`,
  rename: (name: string) => `名字也改成「${name}」`,
  renamed: (name: string) => `名字改成了「${name}」。`,
  taken: "单子里已经有这个名字了，先不改。",
} as const;

/** What the screen calls each level. It is about which product this is, never about how much to take. */
export const LEVEL: Record<MatchLevel, string> = {
  "confirmed-by-her": "你对过瓶子",
  candidate: "等你核对",
  "kind-only": "只知道种类",
  typed: "按你写的名字",
};
