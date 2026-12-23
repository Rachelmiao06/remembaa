// 〔实验〕 What the web app would hand to an iPhone Shortcut: the second thing to try, after the calendar file
// of src/lib/alarm-export.ts. Pure functions: no clock, no storage, no window. See docs/research/10-ios-alarm-workarounds.md.
//
// Nothing here carries an amount or a dose. In privacy mode it carries no supplement names either.

/** The Shortcut is found by this name. Renaming it on the phone breaks the link: the page says so. */
export const SHORTCUT_NAME = "记得咩闹钟";
/** The dedicated Reminders list, and the prefix of every Clock alarm label. Used to find and replace our own items only. */
export const CARRIER_NAME = "记得咩？";
export const PRIVACY_NOTE = "该看看今天的安排啦";
export const PAYLOAD_VERSION = 1;

export type AlarmMoment = {
  /** Stable per moment ("jdm-morning"), so an update replaces instead of adding a second one. */
  id: string;
  /** HH:MM, local time on the phone. */
  t: string;
  /** Short and safe to show on a lock screen. */
  title: string;
  /** The line under the title. Names when privacy mode is off; a neutral sentence when it is on. */
  note: string;
  /** Supplement names. Empty in privacy mode. Never an amount. */
  names: string[];
  /** Deep link back to the moment in the web app. */
  url: string;
};

export type AlarmPayload = { v: number; app: string; list: string; privacy: boolean; moments: AlarmMoment[] };

export type MomentIn = { id: string; label: string; time: string; names: string[] };

export function buildPayload(moments: MomentIn[], opts: { origin: string; privacy: boolean }): AlarmPayload {
  return {
    v: PAYLOAD_VERSION,
    app: CARRIER_NAME,
    list: CARRIER_NAME,
    privacy: opts.privacy,
    moments: moments
      .filter((m) => m.names.length > 0)
      .map((m) => ({
        id: `jdm-${m.id}`,
        t: m.time,
        title: opts.privacy ? CARRIER_NAME : `${CARRIER_NAME} ${m.label}`,
        note: opts.privacy ? PRIVACY_NOTE : m.names.join("、"),
        names: opts.privacy ? [] : m.names,
        url: `${opts.origin}/?moment=${encodeURIComponent(m.id)}`,
      })),
  };
}

export const toJson = (p: AlarmPayload) => JSON.stringify(p);

/** UTF-8 size, which is what the URL and the clipboard really carry. */
export const byteLength = (s: string) => new TextEncoder().encode(s).length;

/**
 * Apple's documented form: shortcuts://run-shortcut?name=[name]&input=text&text=[text].
 * encodeURIComponent, never URLSearchParams: Apple's examples write a space as %20, and "+" is not documented.
 */
export function runShortcutUrl(p: AlarmPayload, back?: string): string {
  const q = `name=${encodeURIComponent(SHORTCUT_NAME)}&input=text&text=${encodeURIComponent(toJson(p))}`;
  if (!back) return `shortcuts://run-shortcut?${q}`;
  return `shortcuts://x-callback-url/run-shortcut?${q}&x-success=${encodeURIComponent(back)}&x-cancel=${encodeURIComponent(back)}`;
}

/** The fallback when the payload was copied first: the Shortcut reads the clipboard itself. */
export const runShortcutFromClipboardUrl = () => `shortcuts://run-shortcut?name=${encodeURIComponent(SHORTCUT_NAME)}&input=clipboard`;
