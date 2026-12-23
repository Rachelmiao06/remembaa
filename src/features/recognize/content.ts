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
  without: (w: string) => `去掉「${w}」再找`,
  // Which of several packages
  which: (n: number) => `有 ${n} 种包装，要挑一下`,
  whichCount: "瓶身上写着多少？",
  whichPack: "看看瓶身，是哪一种？",
  noneOfThese: "都不是",
  otherCount: "换个数量",
  // Confirming
  confirm: "牌子、名字、粒数，和你手上这瓶都一样吗？",
  yes: "一样，加上",
  no: "不是这瓶",
  added: "已添加",
  // Barcode
  scan: "拍条形码查一查",
  scanAgain: "重拍条形码",
  scanTip: "只拍黑白条那一块，拍清楚。照片只在这台手机上看，不上传，也不留。",
  reading: "正在看条形码…",
  unreadable: "没认出条形码。瓶子转一转，让黑白条正对镜头、别反光，再拍一次。也可以把下面那串数字打进去，或者直接打名字。",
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
  missingCount: (n: number) => `瓶身写着 ${n}，资料里没有这个数量的。下面是同一款的别种包装。`,
  otherEdition: (brand: string | null, edition: string) => `${brand ? `「${brand}」这一瓶` : "这一瓶"}像是${edition === "中文标签" ? "中文标签的" : edition}。我们只有美国版的资料，名字一样，配方也可能不同，就不拿来对了。`,
  // Keeping what is there
  keep: (name: string) => `先按「${name}」加上`,
} as const;

/** What the screen calls each level. It is about which product this is, never about how much to take. */
export const LEVEL: Record<MatchLevel, string> = {
  "confirmed-by-her": "你对过瓶子",
  candidate: "等你核对",
  "kind-only": "只知道种类",
  typed: "按你写的名字",
};
