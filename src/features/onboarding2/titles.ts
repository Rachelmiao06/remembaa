// The browser title of each step. In a file of its own because the page reads the first one on the server.
const TITLES: Record<string, string> = {
  add: "开始设置",
  products: "拍一下",
  routine: "帮你安排",
  ready: "准备好啦",
};

export function titleOf(params: Record<string, string | string[] | undefined>): string {
  if (params.add === "1") return "再加一样";
  return typeof params.step === "string" && Object.hasOwn(TITLES, params.step) ? TITLES[params.step] : TITLES.add;
}
