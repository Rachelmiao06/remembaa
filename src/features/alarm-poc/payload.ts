// 〔实验〕 What the web app would hand to an iPhone Shortcut, and the two other carriers we compare
// it with. Pure functions: no clock, no storage, no window. See docs/research/10-ios-alarm-workarounds.md.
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

// ---------------------------------------------------------------------------
// Calendar file (RFC 5545), the comparison carrier
// ---------------------------------------------------------------------------

const escapeText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Lines longer than 75 octets are folded with CRLF + one space, never inside a UTF-8 character. */
function fold(line: string): string {
  const out: string[] = [];
  let cur = "";
  let size = 0;
  for (const ch of line) {
    const n = byteLength(ch);
    if (size + n > (out.length === 0 ? 75 : 74)) {
      out.push(cur);
      cur = "";
      size = 0;
    }
    cur += ch;
    size += n;
  }
  out.push(cur);
  return out.join("\r\n ");
}

/**
 * One event per moment, repeating daily, with a display alarm and a sound alarm at the start.
 * `date` is YYYY-MM-DD (the first day) and `stamp` an ISO instant: both come from the caller, who reads the clock.
 * Times are "floating" (no time zone): 08:30 means 08:30 wherever the phone is. The UID is stable per moment.
 */
export function toIcs(p: AlarmPayload, date: string, stamp: string): string {
  const day = date.replace(/-/g, "");
  const dtstamp = stamp.replace(/[-:]/g, "").replace(/\.\d+/, "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//jidemie//alarm-poc 1//ZH", "CALSCALE:GREGORIAN", `X-WR-CALNAME:${escapeText(p.list)}`];
  for (const m of p.moments) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${m.id}@jidemie.local`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART:${day}T${m.t.replace(":", "")}00`,
      "DURATION:PT5M",
      "RRULE:FREQ=DAILY",
      `SUMMARY:${escapeText(m.title)}`,
      `DESCRIPTION:${escapeText(m.note)}`,
      `URL:${m.url}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "TRIGGER:PT0S",
      `DESCRIPTION:${escapeText(m.title)}`,
      "END:VALARM",
      "BEGIN:VALARM",
      "ACTION:AUDIO",
      "TRIGGER:PT0S",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
