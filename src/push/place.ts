// Where these pages are open: on an iPhone real reminders exist only in the app on the home screen, and only Safari can put it there. Pure.
export type Place = "app" | "safari" | "wechat" | "other-ios" | "elsewhere";

export function placeOf(ua: string, touch: number, standalone: boolean): Place {
  if (standalone) return "app";
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1);
  if (/MicroMessenger/i.test(ua)) return ios ? "wechat" : "elsewhere";
  if (!ios) return "elsewhere";
  /* Other browsers and the pages inside other apps either name themselves or leave "Safari" out. */
  return /Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo|GSA\/|QQ|Weibo|DingTalk|AliApp|baidu|UCBrowser|Quark/i.test(ua) ? "safari" : "other-ios";
}

/** Asked again before the app was put on the home screen, everything entered here would stay behind: iOS keeps the two apart. */
export const mustMove = (p: Place) => p === "safari" || p === "wechat" || p === "other-ios";
