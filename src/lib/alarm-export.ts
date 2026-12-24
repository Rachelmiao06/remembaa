// Turns the day's moments into a calendar file (RFC 5545) the iPhone's own Calendar can remind from.
// Pure functions: the caller passes the phone's clock in. Why a calendar file, and what is still
// unproven on an iPhone: docs/design/iphone-reminder-test.md.
//
// Privacy: a calendar may sync to iCloud and shows on the lock screen. By default a reminder says only
// 「记得咩？· 08:30」. Names go in only when the person asks. Amounts never do.

import { wall } from "./night.ts";

export const REMINDER_TITLE = "记得咩？";
/** Long enough to be a visible block in the calendar, short enough not to look like an appointment. */
const EVENT_MINUTES = 5;
/** The try-out rings this many whole minutes after the current one ends: two to three minutes from the tap. */
const TEST_MINUTES = 3;

const MOMENTS = ["morning", "afternoon", "evening", "bedtime"];

export type ReminderIn = { id: string; /** HH:MM on the phone */ time: string; /** Only when she opted in. */ names?: string[] };

/** Wall-clock time without a zone, "20261223T083000": the same hour wherever the phone is. */
type Local = string;

const pad = (n: number) => String(n).padStart(2, "0");

/** The phone's own clock as wall time, "20261223T1432". */
export const localStamp = (d: Date) =>
  `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}`;

/** Adds minutes to a wall time. Counted in UTC so that no daylight-saving rule of this machine interferes. */
function plus(local: Local, minutes: number): Local {
  const n = (a: number, b: number) => Number(local.slice(a, b));
  const d = new Date(Date.UTC(n(0, 4), n(4, 6) - 1, n(6, 8), n(9, 11), n(11, 13) + minutes));
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}`;
}

/** The first time HH:MM comes round strictly after `now`: today, or tomorrow when it has passed. */
export function firstAt(time: string, now: Local): Local {
  const today = `${now.slice(0, 8)}T${time.replace(":", "")}`;
  return today > now ? today : plus(today, 24 * 60);
}

// ---------------------------------------------------------------------------
// The address of the file. It carries moment ids and times, nothing else.
// ---------------------------------------------------------------------------

export function calendarHref(items: ReminderIn[], now: Local, test = false): string {
  const m = items.map((x) => `${x.id}-${wall(x.time).replace(":", "")}`).join("_");
  return `/alarm-poc/calendar?from=${now}&m=${m}${test ? "&test=1" : ""}`;
}

/** Reads that address back. null for anything it would not have written itself. */
export function parseCalendarQuery(q: URLSearchParams): { items: ReminderIn[]; now: Local; test: boolean } | null {
  const now = q.get("from") ?? "";
  if (!/^\d{8}T([01]\d|2[0-3])[0-5]\d$/.test(now) || plus(now, 0) !== now) return null;
  const items: ReminderIn[] = [];
  for (const part of (q.get("m") ?? "").split("_")) {
    const hit = /^([a-z]+)-((?:[01]\d|2[0-3]))([0-5]\d)$/.exec(part);
    if (!hit || !MOMENTS.includes(hit[1]) || items.some((x) => x.id === hit[1])) return null;
    items.push({ id: hit[1], time: `${hit[2]}:${hit[3]}` });
  }
  return { items, now, test: q.get("test") === "1" };
}

// ---------------------------------------------------------------------------
// The file
// ---------------------------------------------------------------------------

const escapeText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r\n|\r|\n/g, "\\n");
const octets = (s: string) => new TextEncoder().encode(s).length;

/** Lines over 75 octets are folded with CRLF and one space, never inside a character. */
function fold(line: string): string {
  const out: string[] = [""];
  let size = 0;
  for (const ch of line) {
    const n = octets(ch);
    if (size + n > 75) {
      out.push("");
      size = 1; // the space that starts a continuation line counts
    }
    out[out.length - 1] += ch;
    size += n;
  }
  return out.join("\r\n ");
}

type EventIn = { uid: string; start: Local; daily: boolean; title: string; note: string; url: string };

function eventLines(e: EventIn, instant: Date): string[] {
  const utc = instant.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  return [
    "BEGIN:VEVENT",
    `UID:${e.uid}`,
    `DTSTAMP:${utc}`,
    `LAST-MODIFIED:${utc}`,
    /* Grows with every export, so a reader that compares revisions sees the later file as the newer one. */
    `SEQUENCE:${Math.floor(instant.getTime() / 60000)}`,
    `DTSTART:${e.start}00`,
    `DTEND:${plus(e.start, EVENT_MINUTES)}00`,
    ...(e.daily ? ["RRULE:FREQ=DAILY"] : []),
    `SUMMARY:${escapeText(e.title)}`,
    `DESCRIPTION:${escapeText(e.note)}`,
    `URL:${e.url}`,
    "TRANSP:TRANSPARENT",
    /* One alarm only: a second one could show the same reminder twice. */
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "TRIGGER:PT0S",
    `DESCRIPTION:${escapeText(e.title)}`,
    "END:VALARM",
    "END:VEVENT",
  ];
}

/**
 * One daily event per moment; for a try-out, a single event a few minutes from now that does not repeat.
 * Times are floating (no TZID, no VTIMEZONE): 08:30 should mean 08:30 where she is, also when she travels.
 * A moment keeps its UID, so a later file is the same event with a new time. A try-out has a UID of its
 * own each time, or a second try could be taken for one that is already there.
 */
export function toCalendar(items: ReminderIn[], opts: { origin: string; now: Local; instant: Date; test?: boolean }): string {
  const link = (id: string) => `${opts.origin}/?moment=${id}`;
  let events: EventIn[];
  if (opts.test) {
    const start = plus(opts.now, TEST_MINUTES);
    const url = link(items[0]?.id ?? MOMENTS[0]);
    events = [{
      uid: `test-${start}@jidemie.local`, start, daily: false, url,
      title: `${REMINDER_TITLE}· 试一下 ${start.slice(9, 11)}:${start.slice(11, 13)}`,
      note: `点这里回到今天：\n${url}`,
    }];
  } else {
    events = items.map((x) => ({
      uid: `jdm-${x.id}@jidemie.local`, start: firstAt(wall(x.time), opts.now), daily: true, url: link(x.id),
      title: `${REMINDER_TITLE}· ${wall(x.time)}`,
      note: `${x.names?.length ? `${x.names.join("、")}\n` : ""}点这里回到今天：\n${link(x.id)}`,
    }));
  }
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//jidemie//reminder test 1//ZH", "CALSCALE:GREGORIAN",
    `X-WR-CALNAME:${REMINDER_TITLE}`,
    ...events.flatMap((e) => eventLines(e, opts.instant)),
    "END:VCALENDAR",
  ].map(fold).join("\r\n") + "\r\n";
}
